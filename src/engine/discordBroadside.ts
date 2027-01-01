import {
  DEFAULT_BROADSIDE_URL,
  DEFAULT_GALLERY_NAME,
  deduplicateSentences,
  redactTelegramToken,
} from './telegramBroadside';
import type { BroadsideVignette } from './vignettePress';

/** Warm parlor brass accent for Discord embeds (#C9A227). */
export const DISCORD_PARLOR_BRASS_COLOR = 0xc9a227;
export const DISCORD_EMBED_TITLE_MAX_CHARS = 256;
export const DISCORD_EMBED_DESCRIPTION_MAX_CHARS = 4096;
export const DISCORD_EMBED_FIELD_NAME_MAX_CHARS = 256;
export const DISCORD_EMBED_FIELD_VALUE_MAX_CHARS = 1024;
export const DISCORD_EMBED_FOOTER_MAX_CHARS = 2048;
export const DISCORD_EMBED_TOTAL_MAX_CHARS = 6000;

export interface DiscordEmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface DiscordEmbed {
  title: string;
  url: string;
  color: number;
  description?: string;
  fields: DiscordEmbedField[];
  image?: { url: string };
  footer: { text: string };
}

export interface DiscordWebhookPayload {
  embeds: DiscordEmbed[];
}

export interface DiscordFormatOptions {
  broadsideUrl?: string;
  galleryName?: string;
  bannerUrl?: string;
}

function validateHttpUrl(raw: string, label: string): string {
  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`${label} must be a valid http(s) URL.`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`${label} must use http: or https: protocol.`);
  }
  return parsed.toString();
}

/**
 * Truncates text safely to stay within a Discord character limit, preferring
 * a clean word boundary and appending an ellipsis when clipped.
 */
export function truncateDiscordText(input: string, maxChars: number): string {
  const trimmed = input.trim();
  if (maxChars <= 0) return '';
  if (trimmed.length <= maxChars) return trimmed;
  if (maxChars === 1) return '…';

  const slice = trimmed.slice(0, maxChars - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const candidate =
    lastSpace >= Math.floor((maxChars - 1) * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${candidate.trimEnd()}…`;
}

/**
 * Formats multi-line or single-line copy as a clean Discord Markdown blockquote (`> ...`).
 */
export function formatDiscordBlockquote(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  return trimmed
    .split(/\r?\n/)
    .map((line) => (line.trim().length > 0 ? `> ${line.trim()}` : '>'))
    .join('\n');
}

/**
 * Computes Discord's aggregate embed character count across title, description,
 * fields, and footer (Discord enforces a 6,000-character total cap per embed).
 */
export function measureDiscordEmbedLength(embed: DiscordEmbed): number {
  let total = embed.title.length + (embed.description?.length ?? 0) + embed.footer.text.length;
  for (const field of embed.fields) {
    total += field.name.length + field.value.length;
  }
  return total;
}

/**
 * Builds a Discord webhook JSON payload reusing the deterministic daily broadside output.
 */
export function buildBroadsideDiscordPayload(
  vignette: BroadsideVignette,
  options: DiscordFormatOptions = {}
): DiscordWebhookPayload {
  const broadsideUrl = validateHttpUrl(
    options.broadsideUrl?.trim() || DEFAULT_BROADSIDE_URL,
    'broadsideUrl'
  );
  const galleryName = (options.galleryName ?? DEFAULT_GALLERY_NAME).trim() || DEFAULT_GALLERY_NAME;
  const bannerUrl = options.bannerUrl?.trim()
    ? validateHttpUrl(options.bannerUrl, 'bannerUrl')
    : undefined;

  const title = truncateDiscordText(
    `${vignette.title.toUpperCase()} — ${vignette.serial}`,
    DISCORD_EMBED_TITLE_MAX_CHARS
  );

  // Description: inline-code triple-calendar date, bold subtitle, and italic epigraph
  const descriptionParts: string[] = [];
  if (vignette.almanacDates?.line) {
    const safeDate = vignette.almanacDates.line.replace(/`/g, "'");
    descriptionParts.push(`\`${safeDate}\``);
  }
  descriptionParts.push(`**${vignette.subtitle} · ${vignette.tone.label} Register**`);
  if (vignette.epigraph.trim()) {
    descriptionParts.push(`\n*${vignette.epigraph.trim()}*`);
  }
  const description = truncateDiscordText(
    descriptionParts.join('\n'),
    DISCORD_EMBED_DESCRIPTION_MAX_CHARS
  );

  // Narrative beat fields: I. OMEN, II. TURN, III. RECKONING
  const fields: DiscordEmbedField[] = vignette.beats.map((beat) => {
    const headingText = beat.isReversed
      ? `${beat.roman}. ${beat.role.toUpperCase()} — ${beat.heading} (Reversed)`
      : `${beat.roman}. ${beat.role.toUpperCase()} — ${beat.heading}`;
    return {
      name: truncateDiscordText(headingText, DISCORD_EMBED_FIELD_NAME_MAX_CHARS),
      value: truncateDiscordText(beat.prose.trim() || '—', DISCORD_EMBED_FIELD_VALUE_MAX_CHARS),
      inline: false,
    };
  });

  // Closing instrument / tie synthesis formatted cleanly as a blockquote
  const synthesisCopy = deduplicateSentences([
    ...vignette.tieHighlights.map((t) => t.scene),
    vignette.coda,
  ]);

  if (vignette.tieHighlights.length > 0 || synthesisCopy) {
    const [primaryTie, ...extraTies] = vignette.tieHighlights;
    const fieldName = primaryTie
      ? `[${primaryTie.categoryLabel.toUpperCase()}] ${primaryTie.title}: ${primaryTie.nameA} & ${primaryTie.nameB}`
      : 'SYNTHESIS';

    const valueLines: string[] = [];
    for (const extra of extraTies) {
      valueLines.push(
        `**[${extra.categoryLabel.toUpperCase()}] ${extra.title}: ${extra.nameA} & ${extra.nameB}**`
      );
    }
    if (synthesisCopy) {
      valueLines.push(formatDiscordBlockquote(synthesisCopy));
    }

    const rawValue = valueLines.join('\n');
    const boundedValue =
      rawValue.length <= DISCORD_EMBED_FIELD_VALUE_MAX_CHARS
        ? rawValue
        : truncateDiscordText(rawValue, DISCORD_EMBED_FIELD_VALUE_MAX_CHARS);

    fields.push({
      name: truncateDiscordText(fieldName, DISCORD_EMBED_FIELD_NAME_MAX_CHARS),
      value: boundedValue || '> —',
      inline: false,
    });
  }

  const embed: DiscordEmbed = {
    title,
    url: broadsideUrl,
    color: DISCORD_PARLOR_BRASS_COLOR,
    description,
    fields,
    ...(bannerUrl ? { image: { url: bannerUrl } } : {}),
    footer: {
      text: truncateDiscordText(
        `Pressed by Riffleroller™ · ${galleryName}`,
        DISCORD_EMBED_FOOTER_MAX_CHARS
      ),
    },
  };

  // Guard against Discord's 6,000-character aggregate embed cap if prose is unexpectedly long
  if (measureDiscordEmbedLength(embed) > DISCORD_EMBED_TOTAL_MAX_CHARS) {
    const overflow = measureDiscordEmbedLength(embed) - DISCORD_EMBED_TOTAL_MAX_CHARS;
    const lastField = embed.fields[embed.fields.length - 1];
    if (lastField && lastField.value.length > overflow + 32) {
      lastField.value = truncateDiscordText(lastField.value, lastField.value.length - overflow);
    } else if (embed.description && embed.description.length > overflow + 32) {
      embed.description = truncateDiscordText(
        embed.description,
        embed.description.length - overflow
      );
    }
  }

  return { embeds: [embed] };
}

/**
 * Validates a Discord webhook URL before dispatching HTTP requests.
 */
export function validateDiscordWebhookUrl(raw: string): string {
  const validated = validateHttpUrl(raw, 'DISCORD_WEBHOOK_URL');
  const parsed = new URL(validated);
  if (!parsed.hostname) {
    throw new Error('DISCORD_WEBHOOK_URL must include a valid host.');
  }
  return validated;
}

/**
 * Redacts Discord webhook credentials (and any Telegram bot tokens) from diagnostic strings.
 */
export function redactBroadsideSecrets(
  text: string,
  secrets: { telegramBotToken?: string; discordWebhookUrl?: string } = {}
): string {
  let sanitized = redactTelegramToken(text, secrets.telegramBotToken);
  sanitized = sanitized.replace(
    /\/webhooks\/[^/\s]+\/[^/\s?#]+/gi,
    '/webhooks/[REDACTED]/[REDACTED]'
  );
  if (secrets.discordWebhookUrl && secrets.discordWebhookUrl.trim().length > 0) {
    sanitized = sanitized.split(secrets.discordWebhookUrl.trim()).join('[REDACTED_WEBHOOK_URL]');
  }
  return sanitized;
}

export type DestinationStatus = 'sent' | 'skipped' | 'failed';

export interface DestinationOutcome {
  destination: 'telegram' | 'discord';
  status: DestinationStatus;
  detail?: string;
  error?: string;
}

export interface IndependentDeliveryResult {
  ok: boolean;
  outcomes: DestinationOutcome[];
}

export interface IndependentDeliveryOptions {
  telegramBotToken?: string;
  telegramChatId?: string;
  discordWebhookUrl?: string;
  sendTelegram: (botToken: string, chatId: string) => Promise<string | void>;
  sendDiscord: (webhookUrl: string) => Promise<string | void>;
}

/**
 * Runs Telegram and Discord delivery independently so missing or failing one
 * never blocks the other.
 *
 * - Skips Discord silently if `discordWebhookUrl` is empty.
 * - Fails loudly if an enabled destination errors, if Telegram is only partially
 *   configured, or if no destination is configured at all.
 */
export async function deliverBroadsideIndependently(
  options: IndependentDeliveryOptions
): Promise<IndependentDeliveryResult> {
  const botToken = options.telegramBotToken?.trim() || '';
  const chatId = options.telegramChatId?.trim() || '';
  const discordWebhookUrl = options.discordWebhookUrl?.trim() || '';

  const telegramAttempted = Boolean(botToken || chatId);
  const discordEnabled = Boolean(discordWebhookUrl);

  if (!telegramAttempted && !discordEnabled) {
    return {
      ok: false,
      outcomes: [
        {
          destination: 'telegram',
          status: 'failed',
          error:
            'No publishing destination is configured. Set TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID and/or DISCORD_WEBHOOK_URL.',
        },
        {
          destination: 'discord',
          status: 'skipped',
        },
      ],
    };
  }

  const outcomes: DestinationOutcome[] = [];

  // 1. Telegram (independent)
  if (!telegramAttempted) {
    outcomes.push({ destination: 'telegram', status: 'skipped' });
  } else if (!botToken) {
    outcomes.push({
      destination: 'telegram',
      status: 'failed',
      error: 'Missing required environment variable TELEGRAM_BOT_TOKEN.',
    });
  } else if (!chatId) {
    outcomes.push({
      destination: 'telegram',
      status: 'failed',
      error: 'Missing required environment variable TELEGRAM_CHAT_ID.',
    });
  } else {
    try {
      const detail = await options.sendTelegram(botToken, chatId);
      outcomes.push({
        destination: 'telegram',
        status: 'sent',
        detail: detail || undefined,
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      outcomes.push({
        destination: 'telegram',
        status: 'failed',
        error: redactBroadsideSecrets(raw, {
          telegramBotToken: botToken,
          discordWebhookUrl,
        }),
      });
    }
  }

  // 2. Discord (independent — skipped silently when DISCORD_WEBHOOK_URL is empty)
  if (!discordEnabled) {
    outcomes.push({ destination: 'discord', status: 'skipped' });
  } else {
    try {
      const validatedUrl = validateDiscordWebhookUrl(discordWebhookUrl);
      const detail = await options.sendDiscord(validatedUrl);
      outcomes.push({
        destination: 'discord',
        status: 'sent',
        detail: detail || undefined,
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      outcomes.push({
        destination: 'discord',
        status: 'failed',
        error: redactBroadsideSecrets(raw, {
          telegramBotToken: botToken,
          discordWebhookUrl,
        }),
      });
    }
  }

  const ok = outcomes.every((o) => o.status !== 'failed');
  return { ok, outcomes };
}
