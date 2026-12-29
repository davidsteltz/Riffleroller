import type { DeckType } from './decks';

export type CardFormatMode = 'standard' | 'tarot78';

export interface CardFormatSpec {
  mode: CardFormatMode;
  label: string;
  /** Intrinsic width / height ratio (e.g., 2.75 / 4.75 for traditional Tarot 78). */
  aspectRatio: number;
  /** CSS aspect-ratio string. */
  aspectRatioCss: string;
  /** Reference plate width used by scaled card templates. */
  baseWidth: number;
  /** Reference plate height matching `aspectRatio`. */
  baseHeight: number;
  /** Top cardstock margin percentage on Tarot 78 faces. */
  topBandPct: number;
  /** Inner artwork core height percentage on Tarot 78 faces (fits 848:1264 at full width). */
  coreHeightPct: number;
  /** Bottom thumb-rest grip band percentage on Tarot 78 faces (~7-9% taller than topBandPct). */
  bottomBandPct: number;
  /** Strictly symmetric top/bottom cardstock margin percentage on Tarot 78 backs (no upright/reversed cue). */
  backVerticalMarginPct: number;
  /** Whether to suppress any programmatic center monogram overlay on the card back. */
  suppressBackMonogram: boolean;
}

export interface TarotSealToken {
  monogram: string;
  /** Wax body tint sampled from each deck's established palette. */
  sealColor: string;
  /** Outer pressed rim accent. */
  sealRimColor: string;
  /** Debossed highlight/glyph ink. */
  sealHighlight: string;
  /** Cardstock paper ground across the full Tarot 78 silhouette. */
  cardstockBg: string;
  /** Subtle outer cardstock edge border. */
  cardstockBorder: string;
  /** Set when monogram uses Hebrew glyphs for balanced baseline/font choice. */
  isHebrew?: boolean;
}

export const STANDARD_CARD_FORMAT: CardFormatSpec = {
  mode: 'standard',
  label: 'Standard / Baraja / Euchre',
  aspectRatio: 176 / 248,
  aspectRatioCss: '176 / 248',
  baseWidth: 176,
  baseHeight: 248,
  topBandPct: 0,
  coreHeightPct: 100,
  bottomBandPct: 0,
  backVerticalMarginPct: 0,
  suppressBackMonogram: false,
};

/**
 * Traditional Tarot 78 silhouette: 2.75" x 4.75" (11:19 ~= 1:1.727).
 * At baseWidth = 176, baseHeight = 304 gives the exact 11/19 ratio.
 * An 848:1264 plate at full width occupies 262.3px (86.3% of height), leaving
 * a tight 2.8% top margin and a 10.9% bottom thumb-rest grip band (+8.1% extra).
 */
export const TAROT_78_CARD_FORMAT: CardFormatSpec = {
  mode: 'tarot78',
  label: 'Tarot 78',
  aspectRatio: 2.75 / 4.75,
  aspectRatioCss: '2.75 / 4.75',
  baseWidth: 176,
  baseHeight: 304,
  topBandPct: 2.8,
  coreHeightPct: 86.3,
  bottomBandPct: 10.9,
  backVerticalMarginPct: 6.85,
  suppressBackMonogram: true,
};

/**
 * All Tarot 78 decks (shipped public decks + upcoming studio decks).
 * Kept local to cardFormat so decks.ts's public `isTarotDeck` predicate remains unchanged.
 */
export const TAROT_78_DECK_IDS = [
  'tarot',
  'thoth',
  'venetia',
  'grimm',
  'masorah',
  'ben-day',
] as const;

const TAROT_78_DECK_SET = new Set<string>(TAROT_78_DECK_IDS);

/** Card back IDs associated with Tarot 78 decks (including paired alternate backs). */
export const TAROT_78_BACK_IDS = [
  'tarot',
  'armillary',
  'botanical',
  'thoth',
  'rose',
  'alchemical',
  'ziggurat',
  'venetia',
  'grimm',
  'masorah',
  'ben-day',
] as const;

const TAROT_78_BACK_SET = new Set<string>(TAROT_78_BACK_IDS);

export const TAROT_SEAL_TOKENS: Record<string, TarotSealToken> = {
  tarot: {
    monogram: 'V',
    sealColor: '#2B3E52',
    sealRimColor: '#1B2836',
    sealHighlight: '#DFC58A',
    cardstockBg: '#F6EFE0',
    cardstockBorder: '#C9B794',
  },
  thoth: {
    monogram: 'F',
    sealColor: '#24334C',
    sealRimColor: '#162133',
    sealHighlight: '#D9BC7E',
    cardstockBg: '#F5EDE0',
    cardstockBorder: '#C6B089',
  },
  venetia: {
    monogram: 'B',
    sealColor: '#1E2D45',
    sealRimColor: '#131D2E',
    sealHighlight: '#D8B772',
    cardstockBg: '#F3EBD6',
    cardstockBorder: '#C7B28B',
  },
  grimm: {
    monogram: 'G',
    sealColor: '#3B2822',
    sealRimColor: '#261814',
    sealHighlight: '#D8BA82',
    cardstockBg: '#F3EBDA',
    cardstockBorder: '#C2AD88',
  },
  masorah: {
    monogram: 'ד',
    sealColor: '#7A2228',
    sealRimColor: '#4F1418',
    sealHighlight: '#E6CA8C',
    cardstockBg: '#F4ECE0',
    cardstockBorder: '#C8B492',
    isHebrew: true,
  },
  'ben-day': {
    monogram: 'BD',
    sealColor: '#1F3A5C',
    sealRimColor: '#13243B',
    sealHighlight: '#E4C57A',
    cardstockBg: '#F4EFE4',
    cardstockBorder: '#C4B59A',
  },
};

export function isTarot78Format(deckType: DeckType | string | null | undefined): boolean {
  if (!deckType) return false;
  return TAROT_78_DECK_SET.has(String(deckType));
}

export function isTarot78BackId(backId: string | null | undefined): boolean {
  if (!backId) return false;
  return TAROT_78_BACK_SET.has(String(backId));
}

export function shouldSuppressBackMonogram(
  backId: string | null | undefined,
  deckType?: DeckType | string | null,
): boolean {
  return isTarot78Format(deckType) || isTarot78BackId(backId);
}

export function getCardFormatByMode(mode: CardFormatMode): CardFormatSpec {
  return mode === 'tarot78' ? TAROT_78_CARD_FORMAT : STANDARD_CARD_FORMAT;
}

export function getCardFormat(deckType: DeckType | string | null | undefined): CardFormatSpec {
  return isTarot78Format(deckType) ? TAROT_78_CARD_FORMAT : STANDARD_CARD_FORMAT;
}

export function getCardDimensionsForWidth(
  deckType: DeckType | string | null | undefined,
  widthPx: number,
): { width: number; height: number } {
  const fmt = getCardFormat(deckType);
  return {
    width: Math.round(widthPx),
    height: Math.round(widthPx / fmt.aspectRatio),
  };
}

export function getTarotSealTokens(deckType: DeckType | string | null | undefined): TarotSealToken {
  if (!deckType) return TAROT_SEAL_TOKENS.venetia;
  return TAROT_SEAL_TOKENS[String(deckType)] ?? TAROT_SEAL_TOKENS.venetia;
}

/**
 * Sampled edge-matched paper ground color tokens for Tarot 78 backs (Layer 1).
 * Directly matches the sampled average border pixels of each Tarot 78 back art plate
 * so the cardstock margins and illustration plate background read as one continuous sheet.
 */
export const TAROT_78_BACK_GROUND_COLORS: Record<string, string> = {
  tarot: '#F7EFDD', // Virgil · Arcadian Astral Indigo
  armillary: '#F7EFDD', // Armillary Astrolabe (Arcadian alternate)
  botanical: '#F7EFDD', // Botanical Knotwork (Arcadian alternate)
  thoth: '#F6EFDD', // Ferriss · Meridian Solar Lithograph
  rose: '#F4EAD3', // Stained-Glass Rose (Ferriss alternate)
  alchemical: '#F3EAD4', // Prismatic Hexagram / Alchemical (Ferriss alternate)
  ziggurat: '#E8E1CE', // Draftsman's Ziggurat (Ferriss alternate)
  venetia: '#DCC9A9', // Bauta · Venetia Lagoon & Mirror
  grimm: '#F4ECD6', // Grimm · Folklore Raven & Briar
  masorah: '#F6E8C9', // David · Masorah Carpet & Seal
  'ben-day': '#EEDDBF', // Ben-Day Heroes & Halftone
};

export interface Tarot78BackAccentToken {
  stroke: string;
  opacity: number;
}

/**
 * Restrained stroke and opacity tokens for the Quiet 180°-symmetrical frame (Layer 4).
 * Sourced from the deck's muted ink and foil accent tones.
 */
export const TAROT_78_BACK_ACCENTS: Record<string, Tarot78BackAccentToken> = {
  tarot: { stroke: '#9F7A36', opacity: 0.44 },
  armillary: { stroke: '#9F7A36', opacity: 0.44 },
  botanical: { stroke: '#947230', opacity: 0.44 },
  thoth: { stroke: '#9C7736', opacity: 0.44 },
  rose: { stroke: '#967030', opacity: 0.44 },
  alchemical: { stroke: '#947032', opacity: 0.44 },
  ziggurat: { stroke: '#8C6C38', opacity: 0.44 },
  venetia: { stroke: '#987532', opacity: 0.44 },
  grimm: { stroke: '#8E6A38', opacity: 0.45 },
  masorah: { stroke: '#9C7436', opacity: 0.45 },
  'ben-day': { stroke: '#9A7232', opacity: 0.44 },
};

export function getTarot78BackGroundColor(
  backId: string | null | undefined,
  deckType?: DeckType | string | null,
): string {
  const id = backId ? String(backId) : deckType ? String(deckType) : 'tarot';
  return (
    TAROT_78_BACK_GROUND_COLORS[id] ??
    TAROT_SEAL_TOKENS[id]?.cardstockBg ??
    (deckType ? TAROT_SEAL_TOKENS[String(deckType)]?.cardstockBg : null) ??
    '#F6EFE0'
  );
}

export function getTarot78BackAccentToken(
  backId: string | null | undefined,
  deckType?: DeckType | string | null,
): Tarot78BackAccentToken {
  const id = backId ? String(backId) : deckType ? String(deckType) : 'tarot';
  if (TAROT_78_BACK_ACCENTS[id]) {
    return TAROT_78_BACK_ACCENTS[id];
  }
  const sealToken = getTarotSealTokens(deckType ?? id);
  return {
    stroke: sealToken.sealHighlight ?? '#DFC58A',
    opacity: 0.44,
  };
}

