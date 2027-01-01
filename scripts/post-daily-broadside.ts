import {
  DEFAULT_BROADSIDE_URL,
  TELEGRAM_MESSAGE_MAX_CHARS,
  buildTelegramPublishPlan,
  escapeTelegramHtml,
  formatBroadsideTelegramHtml,
  generateDailyBroadsideForNewYorkDate,
  measureTelegramVisibleLength,
  redactTelegramToken,
  type TelegramApiRequest,
} from '../src/engine/telegramBroadside';
import {
  buildBroadsideDiscordPayload,
  deliverBroadsideIndependently,
  redactBroadsideSecrets,
  type DiscordWebhookPayload,
} from '../src/engine/discordBroadside';

interface CliOptions {
  dryRun: boolean;
  dateKey?: string;
  includeHeader: boolean;
  bannerAsPhoto: boolean;
  help: boolean;
}

function parseCliArgs(argv: readonly string[]): CliOptions {
  const options: CliOptions = {
    dryRun: false,
    includeHeader: true,
    bannerAsPhoto: /^(1|true|yes)$/i.test(process.env.TELEGRAM_BANNER_AS_PHOTO ?? ''),
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--no-header') {
      options.includeHeader = false;
    } else if (arg === '--banner-as-photo') {
      options.bannerAsPhoto = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg.startsWith('--date=')) {
      options.dateKey = arg.slice('--date='.length).trim();
    } else if (arg === '--date') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('Missing value for --date (expected YYYY-MM-DD).');
      }
      options.dateKey = next.trim();
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function printUsage(): void {
  console.log(
    [
      'Usage: npx tsx scripts/post-daily-broadside.ts [options]',
      '',
      'Options:',
      '  --dry-run           Print both Telegram HTML and Discord JSON payloads without posting',
      '  --date=YYYY-MM-DD   Override the America/New_York calendar date',
      '  --no-header         Omit the optional top bold title/serial header in Telegram HTML',
      '  --banner-as-photo   When TELEGRAM_BANNER_URL is set, post Telegram via sendPhoto',
      '  -h, --help          Show this help message',
      '',
      'Environment variables (GitHub Actions Secrets / Variables):',
      '  TELEGRAM_BOT_TOKEN        Telegram bot token (optional if Discord is configured)',
      '  TELEGRAM_CHAT_ID          Telegram target chat ID (paired with TELEGRAM_BOT_TOKEN)',
      '  DISCORD_WEBHOOK_URL       Discord channel webhook URL (skipped silently if unset)',
      `  BROADSIDE_URL             Optional override (default: ${DEFAULT_BROADSIDE_URL})`,
      '  TELEGRAM_BANNER_URL       Optional public banner image URL (used by Telegram & Discord)',
      '  TELEGRAM_BANNER_AS_PHOTO  Optional "true" to post TELEGRAM_BANNER_URL via sendPhoto',
    ].join('\n')
  );
}

interface TelegramApiResponse {
  ok?: boolean;
  description?: string;
  error_code?: number;
  result?: { message_id?: number };
}

async function sendTelegramRequest(
  botToken: string,
  request: TelegramApiRequest
): Promise<TelegramApiResponse> {
  const endpoint = `https://api.telegram.org/bot${botToken}/${request.method}`;
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request.payload),
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Network error calling Telegram ${request.method}: ${redactTelegramToken(rawMsg, botToken)}`
    );
  }

  const rawBody = await response.text();
  let parsed: TelegramApiResponse | null = null;
  try {
    parsed = JSON.parse(rawBody) as TelegramApiResponse;
  } catch {
    // Non-JSON response body handled below
  }

  if (!response.ok || !parsed?.ok) {
    const detail = parsed?.description
      ? `${parsed.description}${parsed.error_code ? ` (code ${parsed.error_code})` : ''}`
      : rawBody.slice(0, 400) || response.statusText;
    throw new Error(
      `Telegram ${request.method} failed with HTTP ${response.status}: ${redactTelegramToken(detail, botToken)}`
    );
  }

  return parsed;
}

async function sendDiscordWebhook(
  webhookUrl: string,
  payload: DiscordWebhookPayload
): Promise<number> {
  let response: Response;
  try {
    response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Network error calling Discord webhook: ${redactBroadsideSecrets(rawMsg, { discordWebhookUrl: webhookUrl })}`
    );
  }

  if (!response.ok) {
    const rawBody = await response.text();
    const detail = rawBody.slice(0, 400) || response.statusText;
    throw new Error(
      `Discord webhook failed with HTTP ${response.status}: ${redactBroadsideSecrets(detail, { discordWebhookUrl: webhookUrl })}`
    );
  }

  return response.status;
}

async function main(): Promise<void> {
  const cli = parseCliArgs(process.argv.slice(2));
  if (cli.help) {
    printUsage();
    return;
  }

  const broadsideUrl = process.env.BROADSIDE_URL?.trim() || DEFAULT_BROADSIDE_URL;
  const bannerUrl = process.env.TELEGRAM_BANNER_URL?.trim() || undefined;

  const { dateKey, vignette } = generateDailyBroadsideForNewYorkDate(new Date(), cli.dateKey);
  const html = formatBroadsideTelegramHtml(vignette, {
    broadsideUrl,
    includeHeader: cli.includeHeader,
  });
  const discordPayload = buildBroadsideDiscordPayload(vignette, {
    broadsideUrl,
    bannerUrl,
  });

  const visibleLength = measureTelegramVisibleLength(html);
  if (visibleLength > TELEGRAM_MESSAGE_MAX_CHARS) {
    throw new Error(
      `Formatted broadside (${visibleLength} visible chars) exceeds Telegram's ${TELEGRAM_MESSAGE_MAX_CHARS}-char limit.`
    );
  }

  if (cli.dryRun) {
    process.stdout.write(
      [
        '=== TELEGRAM HTML ===',
        html,
        '',
        '=== DISCORD WEBHOOK JSON ===',
        JSON.stringify(discordPayload, null, 2),
        '',
      ].join('\n')
    );
    return;
  }

  const photoHeaderCaption = `<b>${escapeTelegramHtml(vignette.title.toUpperCase())} — ${escapeTelegramHtml(vignette.serial)}</b>`;

  const result = await deliverBroadsideIndependently({
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
    telegramChatId: process.env.TELEGRAM_CHAT_ID,
    discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL,
    sendTelegram: async (botToken, chatId) => {
      const requests = buildTelegramPublishPlan(html, {
        chatId,
        broadsideUrl,
        bannerUrl,
        bannerAsPhoto: cli.bannerAsPhoto,
        photoHeaderCaption,
      });

      const details: string[] = [];
      for (const request of requests) {
        const res = await sendTelegramRequest(botToken, request);
        const messageId = res.result?.message_id;
        details.push(
          `${request.method}${messageId !== undefined ? ` (message_id=${messageId})` : ''}`
        );
      }
      return details.join(', ');
    },
    sendDiscord: async (webhookUrl) => {
      const status = await sendDiscordWebhook(webhookUrl, discordPayload);
      return `HTTP ${status}`;
    },
  });

  for (const outcome of result.outcomes) {
    if (outcome.status === 'sent') {
      const target = outcome.destination === 'telegram' ? 'Telegram' : 'Discord';
      console.log(
        `Published Today's Broadside (${dateKey}, ${vignette.serial}) to ${target}${
          outcome.detail ? ` via ${outcome.detail}` : ''
        }.`
      );
    } else if (outcome.status === 'failed') {
      const target = outcome.destination === 'telegram' ? 'Telegram' : 'Discord';
      console.error(`[${target}] Error: ${outcome.error ?? 'Unknown error'}`);
    }
  }

  if (!result.ok) {
    process.exit(1);
  }
}

main().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(
    `Error: ${redactBroadsideSecrets(message, {
      telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
      discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL,
    })}`
  );
  process.exit(1);
});
