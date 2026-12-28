import { isBarajaDeck, isTarotDeck, type PlayingCard } from './decks';

/**
 * Standard ISO/UEB 2x3 Braille dot positions:
 *   1  4
 *   2  5
 *   3  6
 */
export type BrailleDot = 1 | 2 | 3 | 4 | 5 | 6;
export type BrailleCell = readonly BrailleDot[];

export interface EncodedBrailleLabel {
  /** Human-readable compact ASCII/token form (never contains U+2800-U+28FF). */
  code: string;
  /** Authentic UEB / Grade-1 2x3 dot cells for strictly visual blind-embossing. */
  cells: BrailleCell[];
}

const UEB_LETTERS: Record<string, BrailleCell> = {
  a: [1],
  b: [1, 2],
  c: [1, 4],
  d: [1, 4, 5],
  e: [1, 5],
  f: [1, 2, 4],
  g: [1, 2, 4, 5],
  h: [1, 2, 5],
  i: [2, 4],
  j: [2, 4, 5],
  k: [1, 3],
  l: [1, 2, 3],
  m: [1, 3, 4],
  n: [1, 3, 4, 5],
  o: [1, 3, 5],
  p: [1, 2, 3, 4],
  q: [1, 2, 3, 4, 5],
  r: [1, 2, 3, 5],
  s: [2, 3, 4],
  t: [2, 3, 4, 5],
  u: [1, 3, 6],
  v: [1, 2, 3, 6],
  w: [2, 4, 5, 6],
  x: [1, 3, 4, 6],
  y: [1, 3, 4, 5, 6],
  z: [1, 3, 5, 6],
};

const UEB_NUMBER_SIGN: BrailleCell = [3, 4, 5, 6];

const UEB_DIGITS: Record<string, BrailleCell> = {
  '1': [1],
  '2': [1, 2],
  '3': [1, 4],
  '4': [1, 4, 5],
  '5': [1, 5],
  '6': [1, 2, 4],
  '7': [1, 2, 4, 5],
  '8': [1, 2, 5],
  '9': [2, 4],
  '0': [2, 4, 5],
};

const BRAILLE_UNICODE_REGEX = new RegExp(
  `[${String.fromCharCode(0x2800)}-${String.fromCharCode(0x28ff)}]`,
  'g'
);

/** Returns true if text contains any Unicode Braille pattern characters (U+2800-U+28FF). */
export function containsBrailleUnicode(text: string): boolean {
  BRAILLE_UNICODE_REGEX.lastIndex = 0;
  return BRAILLE_UNICODE_REGEX.test(text);
}

/** Strips Unicode Braille pattern characters so screen readers and Braille translators never break. */
export function sanitizeAccessibleText(text: string): string {
  return text.replace(BRAILLE_UNICODE_REGEX, '').replace(/\s{2,}/g, ' ').trim();
}

/**
 * Encodes an alphanumeric token using authentic UEB / Grade-1 rules:
 * numbers emit a leading number indicator (dots 3,4,5,6) followed by a-j digit cells;
 * letters emit lowercase UEB Grade-1 cells (kept concise for card-margin embossing).
 */
export function encodeUebToken(raw: string): BrailleCell[] {
  const cells: BrailleCell[] = [];
  let inNumber = false;

  for (const ch of raw.toLowerCase()) {
    if (ch >= '0' && ch <= '9') {
      if (!inNumber) {
        cells.push(UEB_NUMBER_SIGN);
        inNumber = true;
      }
      const digitCell = UEB_DIGITS[ch];
      if (digitCell) cells.push(digitCell);
      continue;
    }
    inNumber = false;
    const letterCell = UEB_LETTERS[ch];
    if (letterCell) cells.push(letterCell);
  }
  return cells;
}

function getCardSuitInitial(card: PlayingCard): string {
  const s = card.suit.toLowerCase();
  if (isBarajaDeck(card.deckType)) {
    if (s.startsWith('o')) return 'o';
    if (s.startsWith('c')) return 'c';
    if (s.startsWith('e')) return 'e';
    if (s.startsWith('b')) return 'b';
    return s.charAt(0) || 'o';
  }
  if (isTarotDeck(card.deckType)) {
    if (s.startsWith('w')) return 'w';
    if (s.startsWith('c')) return 'c';
    if (s.startsWith('s')) return 's';
    if (s.startsWith('d')) return 'd'; // Thoth Disks
    if (s.startsWith('p')) return 'p'; // Woodblock Pentacles
    return s.charAt(0) || 'w';
  }
  if (s.startsWith('c')) return 'c';
  if (s.startsWith('d')) return 'd';
  if (s.startsWith('h')) return 'h';
  if (s.startsWith('s')) return 's';
  return s.charAt(0) || 's';
}

function getTarotRankToken(card: PlayingCard): string {
  const nameLower = card.name.toLowerCase();
  if (nameLower.startsWith('king')) return 'k';
  if (nameLower.startsWith('queen')) return 'q';
  if (nameLower.startsWith('prince')) return 'pr';
  if (nameLower.startsWith('princess')) return 'pn';
  if (nameLower.startsWith('knight')) return 'pr';
  if (nameLower.startsWith('page')) return 'pn';
  if (card.numericValue === 1) return 'a';
  if (card.numericValue >= 2 && card.numericValue <= 10) return String(card.numericValue);
  return card.shortRank.toLowerCase().replace(/[^a-z0-9]/g, '') || 'a';
}

/**
 * Encodes a PlayingCard from any Riffleroller deck into compact, authentic UEB Grade-1
 * Braille cells suitable for blind-embossing into the card's warm-ivory border margin.
 *
 * - Standard 52 & Euchre: rank + suit (e.g., "kh", "10c", "as")
 * - Spanish 48 / Truco:   rank + suit initial O/C/E/B (e.g., "7o", "1e", "12b")
 * - Tarot / Thoth:        Major numeral ("0"-"21") or Minor rank + suit W/C/S/P/D
 *                         (Courts: k, q, pr, pn)
 */
export function encodeCardBrailleCells(card: PlayingCard): EncodedBrailleLabel {
  if (card.isJoker) {
    return {
      code: 'jk',
      cells: encodeUebToken('jk'),
    };
  }

  if (isTarotDeck(card.deckType)) {
    if (card.isMajorArcana) {
      const code = String(Math.max(0, Math.min(21, Math.trunc(card.numericValue))));
      return {
        code,
        cells: encodeUebToken(code),
      };
    }
    const rankToken = getTarotRankToken(card);
    const suitToken = getCardSuitInitial(card);
    const cells = [...encodeUebToken(rankToken), ...encodeUebToken(suitToken)];
    return {
      code: `${rankToken}${suitToken}`,
      cells,
    };
  }

  if (isBarajaDeck(card.deckType)) {
    const rankToken = String(card.numericValue || card.shortRank);
    const suitToken = getCardSuitInitial(card);
    return {
      code: `${rankToken}${suitToken}`,
      cells: [...encodeUebToken(rankToken), ...encodeUebToken(suitToken)],
    };
  }

  // Standard 52 & Euchre
  const rankUpper = card.shortRank.toUpperCase();
  const rankToken =
    rankUpper === 'A' || rankUpper === 'K' || rankUpper === 'Q' || rankUpper === 'J'
      ? rankUpper.toLowerCase()
      : String(card.numericValue || rankUpper.toLowerCase());
  const suitToken = getCardSuitInitial(card);
  return {
    code: `${rankToken}${suitToken}`,
    cells: [...encodeUebToken(rankToken), ...encodeUebToken(suitToken)],
  };
}

/** Concise Unicode suit glyph for front-loaded screen-reader / Braille card labels. */
export function formatCardShortLabel(card: PlayingCard): string {
  if (card.isJoker) {
    return card.jokerVariant === 'harlequin' ? 'Jkr H' : 'Jkr G';
  }
  if (isTarotDeck(card.deckType)) {
    if (card.isMajorArcana) {
      return `${card.shortRank} ${card.name}`;
    }
    return card.name;
  }
  if (isBarajaDeck(card.deckType)) {
    return `${card.shortRank} ${card.suit}`;
  }
  // Standard & Euchre: compact "K♥", "Q♦", "10♠", "9♣"
  return `${card.shortRank}${card.suitSymbol}`;
}

export interface CardAriaLabelParams {
  card: PlayingCard;
  faceUp: boolean;
  /** Optional 0-based grid coordinates (e.g., Golf 3x3). */
  row?: number;
  col?: number;
  selected?: boolean;
  marked?: boolean;
  playable?: boolean;
  blocked?: boolean;
  reversed?: boolean;
  linkedCount?: number;
  points?: string | number;
  /** Compact action tag such as "swap", "flip", "discard", "play", "trump", "left bower". */
  tag?: string;
}

/**
 * Formats a tight, front-loaded accessible card label built for 20/40/80-cell Braille displays.
 * Examples:
 *   "K♥ · facedown"
 *   "Q♦ · R1 C3 · selected"
 *   "9♣ · playable"
 */
export function formatCardAriaLabel(params: CardAriaLabelParams): string {
  const {
    card,
    faceUp,
    row,
    col,
    selected = false,
    marked = false,
    playable = false,
    blocked = false,
    reversed = false,
    linkedCount = 0,
    points,
    tag,
  } = params;

  const parts: string[] = [];

  if (faceUp) {
    parts.push(formatCardShortLabel(card));
  } else {
    parts.push('Facedown');
  }

  if (typeof row === 'number' && typeof col === 'number') {
    parts.push(`R${row + 1} C${col + 1}`);
  }
  if (!faceUp && !parts.includes('Facedown')) {
    parts.push('facedown');
  }
  if (faceUp && reversed) {
    parts.push('rev');
  }
  if (points !== undefined && points !== null && faceUp) {
    parts.push(`${points} pts`);
  }
  if (tag) {
    parts.push(tag);
  }
  if (blocked) {
    parts.push('blocked');
  } else if (playable) {
    parts.push('playable');
  }
  if (marked) {
    parts.push('marked');
  } else if (selected) {
    parts.push('selected');
  }
  if (faceUp && linkedCount > 0) {
    parts.push(`${linkedCount} ${linkedCount === 1 ? 'tie' : 'ties'}`);
  }

  return sanitizeAccessibleText(parts.join(' · '));
}

export interface DominoAriaLabelParams {
  a: number;
  b: number;
  faceUp?: boolean;
  posture?: 'flat' | 'standing' | 'fallen';
  playable?: boolean;
  selected?: boolean;
  linkedTo?: string | null;
  stagedStep?: number | null;
  canExtend?: boolean;
}

/**
 * Tight, front-loaded domino label for refreshable Braille displays.
 * Examples: "6|4 · playable", "3|3 · double", "6|4 · facedown"
 */
export function formatDominoAriaLabel(params: DominoAriaLabelParams): string {
  const {
    a,
    b,
    faceUp = true,
    posture,
    playable = false,
    selected = false,
    linkedTo = null,
    stagedStep = null,
    canExtend = false,
  } = params;

  const parts: string[] = [];
  if (!faceUp) {
    parts.push('Bone · facedown');
  } else {
    parts.push(`${a}|${b}`);
    if (a === b) parts.push('double');
  }
  if (posture && posture !== 'flat') {
    parts.push(posture);
  }
  if (linkedTo) {
    parts.push(`linked ${linkedTo}`);
  }
  if (typeof stagedStep === 'number' && stagedStep > 0) {
    parts.push(`run ${stagedStep}`);
  } else if (canExtend) {
    parts.push('extends');
  } else if (playable) {
    parts.push('playable');
  }
  if (selected) {
    parts.push('selected');
  }
  return sanitizeAccessibleText(parts.join(' · '));
}

/**
 * Tight, front-loaded die label for refreshable Braille displays.
 * Examples: "d6: 1 · held", "d20: 19", "d6: 2 · dropped"
 */
export function formatDieAriaLabel(params: {
  sides: number;
  value: number;
  held?: boolean;
  dropped?: boolean;
  unrolled?: boolean;
}): string {
  const { sides, value, held = false, dropped = false, unrolled = false } = params;
  const parts: string[] = [unrolled ? `d${sides} · unrolled` : `d${sides}: ${value}`];
  if (held) parts.push('held');
  if (dropped) parts.push('dropped');
  return sanitizeAccessibleText(parts.join(' · '));
}

/**
 * Tight, front-loaded Yacht ledger row label for refreshable Braille displays.
 * Examples: "Full House · open · 25 pts", "Sixes · scored · 18", "Yacht · open · scratch 0"
 */
export function formatYachtRowAriaLabel(params: {
  label: string;
  scored: boolean;
  committed?: number;
  canPreview?: boolean;
  preview?: number;
  confirming?: boolean;
}): string {
  const { label, scored, committed, canPreview = false, preview, confirming = false } = params;
  if (scored) {
    return sanitizeAccessibleText(`${label} · scored · ${committed ?? 0}`);
  }
  if (!canPreview || typeof preview !== 'number') {
    return sanitizeAccessibleText(`${label} · open`);
  }
  if (preview === 0) {
    return sanitizeAccessibleText(
      confirming ? `${label} · confirm scratch 0` : `${label} · open · scratch 0`
    );
  }
  return sanitizeAccessibleText(
    confirming ? `${label} · confirm ${preview} pts` : `${label} · open · ${preview} pts`
  );
}
