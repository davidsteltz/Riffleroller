import {
  generateStandaloneDailyBroadside,
  parseDateKey,
  type BroadsideAlmanacDates,
  type BroadsideVignette,
} from './vignettePress';
import type { PlayingCard } from './decks';

export const DEFAULT_BROADSIDE_URL = 'https://riffleroller.art/#/broadside';
export const DEFAULT_GALLERY_NAME = 'The Woodblock Gallery';
export const BROADSIDE_TIMEZONE = 'America/New_York';
export const TELEGRAM_MESSAGE_MAX_CHARS = 4096;
export const TELEGRAM_CAPTION_MAX_CHARS = 1024;

export interface TelegramFormatOptions {
  broadsideUrl?: string;
  galleryName?: string;
  includeHeader?: boolean;
}

export interface TelegramLinkPreviewOptions {
  is_disabled: boolean;
  url?: string;
  prefer_large_media?: boolean;
  show_above_text?: boolean;
}

export interface TelegramSendMessagePayload {
  chat_id: string;
  text: string;
  parse_mode: 'HTML';
  link_preview_options: TelegramLinkPreviewOptions;
  disable_notification?: boolean;
}

export interface TelegramSendPhotoPayload {
  chat_id: string;
  photo: string;
  caption: string;
  parse_mode: 'HTML';
}

export type TelegramApiRequest =
  | { method: 'sendMessage'; payload: TelegramSendMessagePayload }
  | { method: 'sendPhoto'; payload: TelegramSendPhotoPayload };

export interface TelegramPublishPlanOptions {
  chatId: string;
  broadsideUrl?: string;
  bannerUrl?: string;
  bannerAsPhoto?: boolean;
  photoHeaderCaption?: string;
}

/**
 * Escapes dynamic text for Telegram HTML parse mode (`&`, `<`, `>`).
 */
export function escapeTelegramHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Escapes an HTML attribute value (such as `href="..."`) for Telegram HTML parse mode.
 */
export function escapeTelegramAttr(input: string): string {
  return escapeTelegramHtml(input).replace(/"/g, '&quot;');
}

/**
 * Computes the calendar date key (`YYYY-MM-DD`) for the given instant in `America/New_York`.
 */
export function getNewYorkDateKey(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BROADSIDE_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  if (!year || !month || !day) {
    throw new Error('Unable to resolve America/New_York calendar date.');
  }

  return `${year}-${month}-${day}`;
}

/**
 * Reuses the existing deterministic daily broadside generator for an `America/New_York` date.
 */
export function generateDailyBroadsideForNewYorkDate(
  now: Date = new Date(),
  explicitDateKey?: string
): {
  dateKey: string;
  vignette: BroadsideVignette;
  cards: PlayingCard[];
  deckCards: PlayingCard[];
  dateLabel: string;
  almanacDates: BroadsideAlmanacDates;
} {
  const dateKey = explicitDateKey?.trim() || getNewYorkDateKey(now);
  const targetDate = parseDateKey(dateKey);
  if (!targetDate) {
    throw new Error(`Invalid broadside date "${dateKey}". Expected YYYY-MM-DD.`);
  }
  const result = generateStandaloneDailyBroadside(targetDate);
  return { dateKey, ...result };
}

function normalizeSentenceForDedup(sentence: string): string {
  return sentence
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[—–-]+/g, ' ')
    .replace(/[^a-z0-9\u0590-\u05ff\u4e00-\u9fff\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return trimmed
    .split(/(?<=[.!?…]["”’)]?)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Combines summary and synthesis text blocks while removing any repeated sentences
 * (ignoring minor casing, smart-quote, dash, or whitespace differences).
 */
export function deduplicateSentences(parts: readonly (string | undefined | null)[]): string {
  const seen = new Set<string>();
  const kept: string[] = [];

  for (const part of parts) {
    if (!part) continue;
    for (const sentence of splitSentences(part)) {
      const key = normalizeSentenceForDedup(sentence);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      kept.push(sentence);
    }
  }

  return kept.join(' ');
}

/**
 * Approximates Telegram's visible UTF-16 character count for HTML-formatted text
 * (used to guard against Telegram's 1,024-char `sendPhoto` caption limit).
 */
export function measureTelegramVisibleLength(html: string): number {
  const stripped = html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
  return stripped.length;
}

/**
 * Formats a `BroadsideVignette` using Telegram HTML parse mode with exact escaping
 * and sentence deduplication between tie/instrument summary and closing synthesis.
 */
export function formatBroadsideTelegramHtml(
  vignette: BroadsideVignette,
  options: TelegramFormatOptions = {}
): string {
  const broadsideUrl = (options.broadsideUrl ?? DEFAULT_BROADSIDE_URL).trim() || DEFAULT_BROADSIDE_URL;
  const galleryName = (options.galleryName ?? DEFAULT_GALLERY_NAME).trim() || DEFAULT_GALLERY_NAME;
  const includeHeader = options.includeHeader ?? true;

  const blocks: string[] = [];

  // Masthead block: optional bold header, triple-calendar date in <pre>, bold subtitle
  const mastheadLines: string[] = [];
  if (includeHeader) {
    mastheadLines.push(
      `<b>${escapeTelegramHtml(vignette.title.toUpperCase())} — ${escapeTelegramHtml(vignette.serial)}</b>`
    );
  }
  if (vignette.almanacDates?.line) {
    mastheadLines.push(`<pre>${escapeTelegramHtml(vignette.almanacDates.line)}</pre>`);
  }
  mastheadLines.push(
    `<b>${escapeTelegramHtml(`${vignette.subtitle} · ${vignette.tone.label} Register`)}</b>`
  );
  blocks.push(mastheadLines.join('\n'));

  // Italic opening epigraph
  if (vignette.epigraph.trim()) {
    blocks.push(`<i>${escapeTelegramHtml(vignette.epigraph.trim())}</i>`);
  }

  // Narrative beats: I. OMEN, II. TURN, III. RECKONING
  for (const beat of vignette.beats) {
    const headingText = beat.isReversed
      ? `${beat.roman}. ${beat.role.toUpperCase()} — ${beat.heading} (Reversed)`
      : `${beat.roman}. ${beat.role.toUpperCase()} — ${beat.heading}`;
    blocks.push(`<b>${escapeTelegramHtml(headingText)}</b>\n${escapeTelegramHtml(beat.prose)}`);
  }

  // Tie / Instrument label(s) + deduplicated synthesis blockquote with colophon
  const closingLines: string[] = [];
  for (const tie of vignette.tieHighlights) {
    const categoryTag = tie.categoryLabel.toUpperCase();
    const label = `${tie.title}: ${tie.nameA} & ${tie.nameB}`;
    closingLines.push(`<b>[${escapeTelegramHtml(categoryTag)}] ${escapeTelegramHtml(label)}</b>`);
  }

  const synthesisCopy = deduplicateSentences([
    ...vignette.tieHighlights.map((t) => t.scene),
    vignette.coda,
  ]);

  const colophon = `— Pressed by Riffleroller™ · ${galleryName}`;
  const blockquoteBody = synthesisCopy
    ? `${escapeTelegramHtml(synthesisCopy)}\n\n${escapeTelegramHtml(colophon)}`
    : escapeTelegramHtml(colophon);

  closingLines.push(`<blockquote>${blockquoteBody}</blockquote>`);
  blocks.push(closingLines.join('\n'));

  // Footer link
  blocks.push(`<a href="${escapeTelegramAttr(broadsideUrl)}">Open Today's Broadside →</a>`);

  return blocks.join('\n\n');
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
 * Builds the Telegram Bot API request sequence for publishing Today's Broadside.
 *
 * - Default: single `sendMessage` with `parse_mode: "HTML"` and large link preview
 *   above text pointing to `BROADSIDE_URL`.
 * - Optional `TELEGRAM_BANNER_URL`:
 *   - By default, routes `link_preview_options.url` to `TELEGRAM_BANNER_URL` so the
 *     decorative banner renders above the full broadside without hitting `sendPhoto`'s
 *     1,024-character caption limit, while keeping the footer link on `BROADSIDE_URL`.
 *   - With `bannerAsPhoto: true`, sends `sendPhoto` directly (single request if visible
 *     text <= 1,024 chars, or photo + quiet `sendMessage` otherwise).
 */
export function buildTelegramPublishPlan(
  html: string,
  options: TelegramPublishPlanOptions
): TelegramApiRequest[] {
  const chatId = options.chatId.trim();
  if (!chatId) {
    throw new Error('TELEGRAM_CHAT_ID is required.');
  }

  const broadsideUrl = validateHttpUrl(
    options.broadsideUrl?.trim() || DEFAULT_BROADSIDE_URL,
    'BROADSIDE_URL'
  );
  const bannerUrl = options.bannerUrl?.trim()
    ? validateHttpUrl(options.bannerUrl, 'TELEGRAM_BANNER_URL')
    : undefined;

  if (bannerUrl && options.bannerAsPhoto) {
    if (measureTelegramVisibleLength(html) <= TELEGRAM_CAPTION_MAX_CHARS) {
      return [
        {
          method: 'sendPhoto',
          payload: {
            chat_id: chatId,
            photo: bannerUrl,
            caption: html,
            parse_mode: 'HTML',
          },
        },
      ];
    }

    const headerCaption =
      options.photoHeaderCaption?.trim() ||
      `<b>Today's Broadside</b> · <a href="${escapeTelegramAttr(broadsideUrl)}">riffleroller.art</a>`;

    return [
      {
        method: 'sendPhoto',
        payload: {
          chat_id: chatId,
          photo: bannerUrl,
          caption: headerCaption,
          parse_mode: 'HTML',
        },
      },
      {
        method: 'sendMessage',
        payload: {
          chat_id: chatId,
          text: html,
          parse_mode: 'HTML',
          link_preview_options: {
            is_disabled: true,
          },
          disable_notification: true,
        },
      },
    ];
  }

  return [
    {
      method: 'sendMessage',
      payload: {
        chat_id: chatId,
        text: html,
        parse_mode: 'HTML',
        link_preview_options: {
          url: bannerUrl ?? broadsideUrl,
          is_disabled: false,
          show_above_text: true,
          prefer_large_media: true,
        },
      },
    },
  ];
}

/**
 * Redacts a bot token from any string before writing error diagnostics.
 */
export function redactTelegramToken(text: string, token?: string): string {
  let sanitized = text.replace(/\/bot[^/\s]+\//g, '/bot[REDACTED]/');
  if (token && token.length > 0) {
    sanitized = sanitized.split(token).join('[REDACTED]');
  }
  return sanitized;
}
