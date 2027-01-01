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

export type TarotWaxMarkId =
  | 'virgil-star'
  | 'ferriss-spire'
  | 'bauta-mask'
  | 'benday-sunburst'
  | 'sweetgrass-braid'
  | 'harvey-star'
  | 'masorah-star'
  | 'hesse-compass'
  | 'rosette';

export interface TarotSealToken {
  /** Bespoke 24x24 blind-debossed maker's mark glyph identifier. */
  markId: TarotWaxMarkId;
  /** Wax body tint sampled from each deck's established material palette. */
  sealColor: string;
  /** Outer pressed rim accent. */
  sealRimColor: string;
  /** Faint top-left catchlight edge inside the deck's wax palette. */
  sealCatchlight: string;
  /** Slightly deeper bottom-right recess shadow inside the deck's wax palette. */
  sealRecess: string;
  /** Tone-on-tone pressed wax glyph fill/stroke inside the cavity. */
  sealMarkBody: string;
  /** Subtle warm metallic accent kept for paired card-back frame fallbacks. */
  sealHighlight: string;
  /** Cardstock paper ground across the full Tarot 78 silhouette. */
  cardstockBg: string;
  /** Subtle outer cardstock edge border. */
  cardstockBorder: string;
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
  suppressBackMonogram: false,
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
  'sweetgrass',
  'harvey',
  'hesse',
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
  'sweetgrass',
  'harvey',
  'hesse',
] as const;

const TAROT_78_BACK_SET = new Set<string>(TAROT_78_BACK_IDS);

export const DEFAULT_TAROT_SEAL_TOKEN: TarotSealToken = {
  markId: 'rosette',
  sealColor: '#4C4034',
  sealRimColor: '#2E251D',
  sealCatchlight: '#8E7F6F',
  sealRecess: '#1B1510',
  sealMarkBody: '#3B3127',
  sealHighlight: '#D6BC88',
  cardstockBg: '#F5EFE2',
  cardstockBorder: '#C6B390',
};

export const TAROT_SEAL_TOKENS: Record<string, TarotSealToken> = {
  tarot: {
    markId: 'virgil-star',
    sealColor: '#25374D',
    sealRimColor: '#152130',
    sealCatchlight: '#6D86A6',
    sealRecess: '#0C1420',
    sealMarkBody: '#1D2C40',
    sealHighlight: '#DFC58A',
    cardstockBg: '#F6EFE0',
    cardstockBorder: '#C9B794',
  },
  thoth: {
    markId: 'ferriss-spire',
    sealColor: '#2E261E',
    sealRimColor: '#18130E',
    sealCatchlight: '#7C6851',
    sealRecess: '#0E0B08',
    sealMarkBody: '#231D16',
    sealHighlight: '#D9BC7E',
    cardstockBg: '#F5EDE0',
    cardstockBorder: '#C6B089',
  },
  venetia: {
    markId: 'bauta-mask',
    sealColor: '#5A1E24',
    sealRimColor: '#360F13',
    sealCatchlight: '#9E585E',
    sealRecess: '#1E0609',
    sealMarkBody: '#48161B',
    sealHighlight: '#D8B772',
    cardstockBg: '#F3EBD6',
    cardstockBorder: '#C7B28B',
  },
  'ben-day': {
    markId: 'benday-sunburst',
    sealColor: '#8C2F23',
    sealRimColor: '#581A12',
    sealCatchlight: '#C96F60',
    sealRecess: '#380D08',
    sealMarkBody: '#732319',
    sealHighlight: '#E4C57A',
    cardstockBg: '#F4EFE4',
    cardstockBorder: '#C4B59A',
  },
  sweetgrass: {
    markId: 'sweetgrass-braid',
    sealColor: '#485A42',
    sealRimColor: '#2A3626',
    sealCatchlight: '#8B9C82',
    sealRecess: '#172014',
    sealMarkBody: '#394934',
    sealHighlight: '#CBB682',
    cardstockBg: '#F5EFE0',
    cardstockBorder: '#C4B998',
  },
  harvey: {
    markId: 'harvey-star',
    sealColor: '#2E3446',
    sealRimColor: '#1B1F2C',
    sealCatchlight: '#747E96',
    sealRecess: '#12151E',
    sealMarkBody: '#242938',
    sealHighlight: '#D8BA7C',
    cardstockBg: '#F4ECDD',
    cardstockBorder: '#C8B899',
  },
  grimm: {
    markId: 'rosette',
    sealColor: '#3B2822',
    sealRimColor: '#261814',
    sealCatchlight: '#7D6359',
    sealRecess: '#160D0A',
    sealMarkBody: '#2E1E19',
    sealHighlight: '#D8BA82',
    cardstockBg: '#F3EBDA',
    cardstockBorder: '#C2AD88',
  },
  masorah: {
    markId: 'masorah-star',
    sealColor: '#7A2228',
    sealRimColor: '#4F1418',
    sealCatchlight: '#B55E64',
    sealRecess: '#2B080A',
    sealMarkBody: '#63191E',
    sealHighlight: '#E6CA8C',
    cardstockBg: '#F4ECE0',
    cardstockBorder: '#C8B492',
  },
  hesse: {
    markId: 'hesse-compass',
    sealColor: '#24221F',
    sealRimColor: '#161513',
    sealCatchlight: '#DCD5C7',
    sealRecess: '#12110F',
    sealMarkBody: '#1D1B18',
    sealHighlight: '#B6985C',
    cardstockBg: '#F4F0E6',
    cardstockBorder: '#DCD5C7',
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

/**
 * Card backs that already carry an integrated center seal, crest, or sculpted/floral
 * focal mark baked into the Layer 2 artwork plate and therefore omit the Layer 4 RR overlay.
 */
export const BACK_IDS_WITH_INTEGRATED_CENTER_SEAL = new Set<string>([
  'thousand-islands',
  'ben-day',
  'quiet-hours',
  'mizan',
  'wilder',
  'audubon',
  'amenhotep',
  'urnes',
  'edo',
  'providence',
  'sweetgrass',
  'harvey',
  'hesse',
  'north-country',
]);

export function isTarot78BackLayout(
  backId: string | null | undefined,
  deckType?: DeckType | string | null,
): boolean {
  return isTarot78Format(deckType) || isTarot78BackId(backId);
}

export function shouldSuppressBackMonogram(
  backId: string | null | undefined,
  deckType?: DeckType | string | null,
): boolean {
  const effectiveId = backId ? String(backId) : deckType ? String(deckType) : '';
  return BACK_IDS_WITH_INTEGRATED_CENTER_SEAL.has(effectiveId);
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
  if (!deckType) return DEFAULT_TAROT_SEAL_TOKEN;
  return TAROT_SEAL_TOKENS[String(deckType)] ?? DEFAULT_TAROT_SEAL_TOKEN;
}

export function getTarotWaxMarkId(deckType: DeckType | string | null | undefined): TarotWaxMarkId {
  return getTarotSealTokens(deckType).markId;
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
  sweetgrass: '#F5DDBC', // Sweetgrass · Braid & Basket
  harvey: '#E2CCAE', // Harvey · Quilt & Silk
  hesse: '#F4F0E6', // Hesse · Cotton & Line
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
  sweetgrass: { stroke: '#7A6334', opacity: 0.44 },
  harvey: { stroke: '#9B7C3E', opacity: 0.44 },
  hesse: { stroke: '#B6985C', opacity: 0.44 },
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

/**
 * Crisp 1px ink-toned hairline matte border colors framing the mounted Tarot 78
 * art plate inside the outer double-hairline rules so top/bottom transitions read
 * as an intentional museum-mounted plate rather than an overlapping rectangle.
 */
export const TAROT_78_BACK_MATTE_BORDERS: Record<string, string> = {
  tarot: 'rgba(34, 44, 62, 0.42)',
  armillary: 'rgba(34, 44, 62, 0.42)',
  botanical: 'rgba(42, 48, 36, 0.42)',
  thoth: 'rgba(42, 34, 24, 0.44)',
  rose: 'rgba(48, 34, 24, 0.44)',
  alchemical: 'rgba(42, 34, 24, 0.44)',
  ziggurat: 'rgba(40, 36, 30, 0.44)',
  venetia: 'rgba(43, 33, 20, 0.48)',
  grimm: 'rgba(48, 34, 24, 0.44)',
  masorah: 'rgba(62, 34, 24, 0.44)',
  'ben-day': 'rgba(28, 36, 50, 0.44)',
  sweetgrass: 'rgba(66, 46, 26, 0.46)',
  harvey: 'rgba(45, 44, 50, 0.48)',
  hesse: 'rgba(36, 34, 31, 0.36)',
};

export function getTarot78BackMatteBorderColor(
  backId: string | null | undefined,
  deckType?: DeckType | string | null,
): string {
  const id = backId ? String(backId) : deckType ? String(deckType) : 'tarot';
  return (
    TAROT_78_BACK_MATTE_BORDERS[id] ??
    (deckType ? TAROT_78_BACK_MATTE_BORDERS[String(deckType)] : null) ??
    'rgba(43, 33, 20, 0.44)'
  );
}

/**
 * Sampled outer-margin paper/lacquer edge colors (Layer 1) for every card back plate.
 * Allows contain-fitted card backs inside a safe inset frame to blend seamlessly with
 * the outer card shell as one continuous sheet.
 */
export const CARD_BACK_EDGE_GROUNDS: Record<string, string> = {
  standard: '#F7F0DD',
  guilloche: '#F7F0DD',
  marbled: '#F7F0DD',
  adirondack: '#F8EDD3',
  'thousand-islands': '#F0E9D7',
  tarija: '#F0E4CC',
  'la-tigra': '#F8F2DD',
  mizan: '#F1DEC3',
  edo: '#080808',
  venetia: '#DCC9A9',
  providence: '#F3E8D2',
  cimarron: '#F1EAD7',
  masorah: '#F5E8C8',
  'observatory-52': '#F6E6C8',
  grimm: '#FAF3E2',
  wonderland: '#F9F6E8',
  encore: '#180929',
  wilder: '#F8F6EA',
  'ben-day': '#EEDDBE',
  sweetgrass: '#F5DDBC',
  harvey: '#E2CCAE',
  hesse: '#F4F0E6',
  'north-country': '#0C1422',
  'quiet-hours': '#F6EEDB',
  audubon: '#FAE4C1',
  amenhotep: '#DAC5A7',
  urnes: '#2E261F',
  spanish: '#F7EFDD',
  azulejo: '#F7F0DD',
  courtyard: '#F7EFDD',
  euchre: '#F7EFDD',
  observatory: '#F7EFDD',
  damask: '#F7EFDD',
  tarot: '#F7EFDD',
  armillary: '#F7F0DD',
  botanical: '#F7EFDD',
  thoth: '#F6EEDC',
  rose: '#F3EAD2',
  alchemical: '#F3EAD6',
  ziggurat: '#EAE3D0',
};

/** Dark lacquer / indigo / carved-timber card backs that should skip warm ivory PaperStockTint. */
export const DARK_BLEED_CARD_BACK_IDS = new Set<string>(['edo', 'encore', 'urnes', 'north-country']);

/** Card back raster plates carrying small rounded-card corner triangles outside their artwork frame. */
export const CORNER_CLIP_CARD_BACK_IDS = new Set<string>([
  'providence',
  'quiet-hours',
  'urnes',
  'tarija',
  'venetia',
  'cimarron',
  'observatory-52',
  'rose',
]);

/** Balanced safe inset padding (percentage of card dimensions) keeping all 4 hairline corners clear of rounded card silhouettes. */
export const STANDARD_BACK_SAFE_INSET = {
  paddingXPercent: 2.5,
  paddingYPercent: 2.5,
} as const;

/**
 * Horizontal safe inset for Tarot 78 card backs (percentage of card width).
 * On the 176×304 silhouette, the outer/inner double-hairline rules sit at x=5.5 (3.125%)
 * and x=8.0 (4.545%), and corner L-ticks align at x=12.0 (6.818%). Using 6.8% clears
 * both double-hairline rules evenly and aligns the mounted plate frame flush with the L-ticks.
 */
export const TAROT_78_BACK_SAFE_HORIZONTAL_PCT = 6.8;

/**
 * Percentage trim applied via `clip-path: inset(...)` to raster plates carrying tiny
 * white curved corner arcs, erasing the arcs cleanly while preserving a square 90° edge.
 */
export const PLATE_CORNER_TRIM_PCT = 1.8;

export interface CardBackPlateSpec {
  groundColor: string;
  isDarkStock: boolean;
  clipPlateCorners: boolean;
  /** Inset trim percentage for `clip-path: inset(...)` (0 when no corner trim is needed). */
  cornerTrimPercent: number;
  /** Compensating scale factor so trimmed edges sit flush inside an `overflow-hidden` matte frame. */
  cornerTrimScale: number;
  /** Crisp 1px ink-toned hairline matte border color for mounted Tarot 78 plates. */
  matteBorderColor: string;
  paddingXPercent: number;
  paddingYPercent: number;
}

export function getCardBackPlateSpec(
  backId: string | null | undefined,
  deckType?: DeckType | string | null,
): CardBackPlateSpec {
  const id = backId ? String(backId) : deckType ? String(deckType) : 'standard';
  const isTarot78 = isTarot78BackLayout(backId, deckType);
  const groundColor = isTarot78
    ? getTarot78BackGroundColor(backId, deckType)
    : CARD_BACK_EDGE_GROUNDS[id] ?? '#F6EFE0';
  const clipPlateCorners = CORNER_CLIP_CARD_BACK_IDS.has(id);
  const cornerTrimPercent = clipPlateCorners ? PLATE_CORNER_TRIM_PCT : 0;
  // Tiny +0.002 bleed ensures zero subpixel gap between clipped edge and 1px matte border at all zoom levels
  const cornerTrimScale =
    cornerTrimPercent > 0 ? 1 / (1 - (2 * cornerTrimPercent) / 100) + 0.002 : 1;

  return {
    groundColor,
    isDarkStock: DARK_BLEED_CARD_BACK_IDS.has(id),
    clipPlateCorners,
    cornerTrimPercent,
    cornerTrimScale,
    matteBorderColor: isTarot78
      ? getTarot78BackMatteBorderColor(backId, deckType)
      : 'rgba(43, 33, 20, 0.36)',
    paddingXPercent: isTarot78
      ? TAROT_78_BACK_SAFE_HORIZONTAL_PCT
      : STANDARD_BACK_SAFE_INSET.paddingXPercent,
    paddingYPercent: isTarot78
      ? TAROT_78_CARD_FORMAT.backVerticalMarginPct
      : STANDARD_BACK_SAFE_INSET.paddingYPercent,
  };
}

/**
 * Sampled Layer 1 face paper grounds harmonized with each deck's illustrated front plates.
 */
export const DECK_FACE_GROUND_COLORS: Record<string, string> = {
  adirondack: '#F3ECD6',
  'thousand-islands': '#F4EDE0',
  providence: '#F5EEE0',
  tarija: '#F0E3C6',
  wonderland: '#F5EED8',
  'la-tigra': '#F5EFE0',
  cimarron: '#F4ECE0',
  mizan: '#F2E5CE',
};

export function getDeckFaceGroundColor(deckType: DeckType | string | null | undefined): string {
  if (!deckType) return '#F6EFE0';
  return DECK_FACE_GROUND_COLORS[String(deckType)] ?? '#F6EFE0';
}


