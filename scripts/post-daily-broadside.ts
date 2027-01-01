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
      '  --dry-run           Print the exact Telegram HTML payload to stdout without posting',
      '  --date=YYYY-MM-DD   Override the America/New_York calendar date',
      '  --no-header         Omit the optional top bold title/serial header',
      '  --banner-as-photo   When TELEGRAM_BANNER_URL is set, post via sendPhoto instead of link preview',
      '  -h, --help          Show this help message',
      '',
      'Environment variables:',
      '  TELEGRAM_BOT_TOKEN        Required for live posting (GitHub Actions Secret)',
      '  TELEGRAM_CHAT_ID          Required for live posting (GitHub Actions Secret)',
      `  BROADSIDE_URL             Optional override (default: ${DEFAULT_BROADSIDE_URL})`,
      '  TELEGRAM_BANNER_URL       Optional decorative banner image URL fallback',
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

  const visibleLength = measureTelegramVisibleLength(html);
  if (visibleLength > TELEGRAM_MESSAGE_MAX_CHARS) {
    throw new Error(
      `Formatted broadside (${visibleLength} visible chars) exceeds Telegram's ${TELEGRAM_MESSAGE_MAX_CHARS}-char limit.`
    );
  }

  if (cli.dryRun) {
    process.stdout.write(`${html}\n`);
    return;
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken) {
    throw new Error('Missing required environment variable TELEGRAM_BOT_TOKEN.');
  }
  if (!chatId) {
    throw new Error('Missing required environment variable TELEGRAM_CHAT_ID.');
  }

  const photoHeaderCaption = `<b>${escapeTelegramHtml(vignette.title.toUpperCase())} — ${escapeTelegramHtml(vignette.serial)}</b>`;
  const requests = buildTelegramPublishPlan(html, {
    chatId,
    broadsideUrl,
    bannerUrl,
    bannerAsPhoto: cli.bannerAsPhoto,
    photoHeaderCaption,
  });

  for (const request of requests) {
    const res = await sendTelegramRequest(botToken, request);
    const messageId = res.result?.message_id;
    console.log(
      `Published Today's Broadside (${dateKey}, ${vignette.serial}) via ${request.method}${
        messageId !== undefined ? ` (message_id=${messageId})` : ''
      }.`
    );
  }
}

main().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Error: ${redactTelegramToken(message, process.env.TELEGRAM_BOT_TOKEN)}`);
  process.exit(1);
});
