import type { PlayingCard } from './decks';
import type { PipCoord } from './looffLayout';

export type { PipCoord };

/**
 * Warm archival klaf vellum stock (`#F4ECE0`) harmonized with דוד — Masorah's
 * carpet-page back (`Masorah_Carpet_Seal_Extended_T78_4680de21.png`) and
 * illuminated Major Arcana plates.
 */
export const MASORAH_FACE_PAPER_HEX = '#F4ECE0';

/** Burnished sepia-gilt border ruling ink for klaf manuscript framing. */
export const MASORAH_BORDER_INK_HEX = '#6B4E23';

/** Deep tekhelet lapis ink used across carpet-page headers and seals. */
export const MASORAH_TEKHELET_INK_HEX = '#142A54';

/** Single canonical URL for the 180-degree rotationally symmetrical Tarot 78 carpet-page card back. */
export const MASORAH_CARD_BACK_URL =
  '/assets/aistudio/Masorah_Carpet_Seal_Extended_T78_4680de21.png';

/**
 * Approved illustrated raster plate registry for דוד — Masorah (Tarot 78).
 *
 * Batch 1 (Major Arcana 00–03) is wired cleanly to `/assets/aistudio/`.
 * The remaining 38 illustrated plates (Majors 04–21, 4 Minor Aces, and 16 Courts)
 * are explicitly staged as `null` until their approved plates arrive in upcoming
 * batches — while null, `MasorahCardPlate` renders a graceful klaf manuscript
 * fallback with no broken image requests and zero cross-deck substitutions.
 */
export const MASORAH_RASTER_PLATES: Record<string, string | null> = {
  // Major Arcana (Batch 1 approved: 00–03)
  'major:0': '/assets/aistudio/00_The_Fool_7ed17ee5.jpg',
  'major:1': '/assets/aistudio/01_The_Magician_b793be34.jpg',
  'major:2': '/assets/aistudio/02_The_High_Priestess_c3c33902.jpg',
  'major:3': '/assets/aistudio/03_The_Empress_bd04fc75.jpg',
  // Pending Major Arcana plates (04–21)
  'major:4': null,
  'major:5': null,
  'major:6': null,
  'major:7': null,
  'major:8': null,
  'major:9': null,
  'major:10': null,
  'major:11': null,
  'major:12': null,
  'major:13': null,
  'major:14': null,
  'major:15': null,
  'major:16': null,
  'major:17': null,
  'major:18': null,
  'major:19': null,
  'major:20': null,
  'major:21': null,

  // Direct card IDs for Major Arcana
  'mas-major-0': '/assets/aistudio/00_The_Fool_7ed17ee5.jpg',
  'mas-major-1': '/assets/aistudio/01_The_Magician_b793be34.jpg',
  'mas-major-2': '/assets/aistudio/02_The_High_Priestess_c3c33902.jpg',
  'mas-major-3': '/assets/aistudio/03_The_Empress_bd04fc75.jpg',
  'mas-major-4': null,
  'mas-major-5': null,
  'mas-major-6': null,
  'mas-major-7': null,
  'mas-major-8': null,
  'mas-major-9': null,
  'mas-major-10': null,
  'mas-major-11': null,
  'mas-major-12': null,
  'mas-major-13': null,
  'mas-major-14': null,
  'mas-major-15': null,
  'mas-major-16': null,
  'mas-major-17': null,
  'mas-major-18': null,
  'mas-major-19': null,
  'mas-major-20': null,
  'mas-major-21': null,

  // Minor Arcana — 4 Aces (pending future upload batches)
  'Wands:1': null,
  'Cups:1': null,
  'Swords:1': null,
  'Pentacles:1': null,
  'mas-wands-a': null,
  'mas-cups-a': null,
  'mas-swords-a': null,
  'mas-pentacles-a': null,

  // Minor Arcana — 16 Courts (pending future upload batches)
  'Wands:11': null,
  'Cups:11': null,
  'Swords:11': null,
  'Pentacles:11': null,
  'Wands:12': null,
  'Cups:12': null,
  'Swords:12': null,
  'Pentacles:12': null,
  'Wands:13': null,
  'Cups:13': null,
  'Swords:13': null,
  'Pentacles:13': null,
  'Wands:14': null,
  'Cups:14': null,
  'Swords:14': null,
  'Pentacles:14': null,
  'mas-wands-p': null,
  'mas-cups-p': null,
  'mas-swords-p': null,
  'mas-pentacles-p': null,
  'mas-wands-kn': null,
  'mas-cups-kn': null,
  'mas-swords-kn': null,
  'mas-pentacles-kn': null,
  'mas-wands-q': null,
  'mas-cups-q': null,
  'mas-swords-q': null,
  'mas-pentacles-q': null,
  'mas-wands-k': null,
  'mas-cups-k': null,
  'mas-swords-k': null,
  'mas-pentacles-k': null,
};

export interface MasorahPlateTrimSpec {
  clipPath: string;
  scale: number;
}

/**
 * Non-destructive per-plate optical trim specification so small dark corner
 * triangles (`00`, `01`, `02`) or bright outer card-shadow padding (`03_The_Empress`)
 * blend flush onto `#F4ECE0` klaf vellum without modifying original asset files.
 */
const MASORAH_PLATE_TRIMS: Record<string, MasorahPlateTrimSpec> = {
  '/assets/aistudio/03_The_Empress_bd04fc75.jpg': {
    clipPath: 'inset(5.2% 5.8% round 4.5% / 3.0%)',
    scale: 1.12,
  },
};

const DEFAULT_MASORAH_PLATE_TRIM: MasorahPlateTrimSpec = {
  clipPath: 'inset(0.8% round 4.5% / 3.0%)',
  scale: 1.015,
};

export function getMasorahPlateTrim(plateSrc: string | null): MasorahPlateTrimSpec {
  if (!plateSrc) return DEFAULT_MASORAH_PLATE_TRIM;
  return MASORAH_PLATE_TRIMS[plateSrc] ?? DEFAULT_MASORAH_PLATE_TRIM;
}

/**
 * Resolves an approved Masorah raster plate URL, or returns `null` for
 * programmatic pip cards (2–10) and un-uploaded plates awaiting future batches.
 */
export function getMasorahRasterPlate(card: PlayingCard): string | null {
  if (card.deckType !== 'masorah') return null;

  if (card.isMajorArcana || card.suit === 'Major Arcana') {
    const byId = MASORAH_RASTER_PLATES[card.id];
    if (byId !== undefined) return byId;

    const byKey = MASORAH_RASTER_PLATES[`major:${card.numericValue}`];
    if (byKey !== undefined) return byKey;
  }

  return (
    MASORAH_RASTER_PLATES[card.id] ??
    MASORAH_RASTER_PLATES[`${card.suit}:${card.numericValue}`] ??
    null
  );
}

/**
 * Jewel-tone Hebrew manuscript & carpet-page inks calibrated for sharp
 * distinction on warm klaf parchment (`#F4ECE0`), kept visually separate
 * from `mizan` and `amenhotep`:
 * - Wands: Pomegranate Carmine (`#9B2B23`)
 * - Cups: Tekhelet Lapis (`#1A4A7A`)
 * - Swords: Cedar Verdigris (`#2D4C45`)
 * - Pentacles: Burnished Temple Gold (`#9C6D1E`)
 * - Major Arcana: Deep Tekhelet Ink (`#142A54`)
 */
export function getMasorahSuitInk(suit: string): { hex: string; name: string } {
  switch (suit) {
    case 'Wands':
      return { hex: '#9B2B23', name: 'Pomegranate Carmine' };
    case 'Cups':
      return { hex: '#1A4A7A', name: 'Tekhelet Lapis' };
    case 'Swords':
      return { hex: '#2D4C45', name: 'Cedar Verdigris' };
    case 'Pentacles':
      return { hex: '#9C6D1E', name: 'Burnished Temple Gold' };
    case 'Major Arcana':
      return { hex: '#142A54', name: 'Deep Tekhelet' };
    case 'Grand':
      return { hex: '#7A2228', name: 'Crimson Sealing Wax' };
    case 'Harlequin':
      return { hex: '#142A54', name: 'Deep Tekhelet' };
    default:
      return { hex: '#142A54', name: 'Deep Tekhelet' };
  }
}

/**
 * Standard uppercase plate titles for the 22 Major Arcana cards.
 */
export const MASORAH_MAJOR_TITLES: Record<number, string> = {
  0: 'THE FOOL',
  1: 'THE MAGICIAN',
  2: 'THE HIGH PRIESTESS',
  3: 'THE EMPRESS',
  4: 'THE EMPEROR',
  5: 'THE HIEROPHANT',
  6: 'THE LOVERS',
  7: 'THE CHARIOT',
  8: 'STRENGTH',
  9: 'THE HERMIT',
  10: 'WHEEL OF FORTUNE',
  11: 'JUSTICE',
  12: 'THE HANGED MAN',
  13: 'DEATH',
  14: 'TEMPERANCE',
  15: 'THE DEVIL',
  16: 'THE TOWER',
  17: 'THE STAR',
  18: 'THE MOON',
  19: 'THE SUN',
  20: 'JUDGEMENT',
  21: 'THE WORLD',
};

export function getMasorahMajorTitle(numericValue: number): string {
  return MASORAH_MAJOR_TITLES[numericValue] ?? `TRUMP ${numericValue}`;
}

/**
 * Balanced Tarot 78 symmetrical pip coordinates (x %, y %, inverted?)
 * inside Masorah's double-ruled klaf margin.
 */
export const MASORAH_PIP_LAYOUTS: Record<number, readonly PipCoord[]> = {
  2: [
    [50, 26, false],
    [50, 74, true],
  ],
  3: [
    [50, 26, false],
    [50, 50, false],
    [50, 74, true],
  ],
  4: [
    [32, 26, false],
    [68, 26, false],
    [32, 74, true],
    [68, 74, true],
  ],
  5: [
    [32, 26, false],
    [68, 26, false],
    [50, 50, false],
    [32, 74, true],
    [68, 74, true],
  ],
  6: [
    [32, 26, false],
    [68, 26, false],
    [32, 50, false],
    [68, 50, false],
    [32, 74, true],
    [68, 74, true],
  ],
  7: [
    [32, 24, false],
    [68, 24, false],
    [50, 37, false],
    [32, 50, false],
    [68, 50, false],
    [32, 76, true],
    [68, 76, true],
  ],
  8: [
    [32, 24, false],
    [68, 24, false],
    [50, 36, false],
    [32, 50, false],
    [68, 50, false],
    [50, 64, true],
    [32, 76, true],
    [68, 76, true],
  ],
  9: [
    [32, 24, false],
    [68, 24, false],
    [32, 41, false],
    [68, 41, false],
    [50, 50, false],
    [32, 59, true],
    [68, 59, true],
    [32, 76, true],
    [68, 76, true],
  ],
  10: [
    [32, 22, false],
    [68, 22, false],
    [50, 33, false],
    [32, 44, false],
    [68, 44, false],
    [32, 56, true],
    [68, 56, true],
    [50, 67, true],
    [32, 78, true],
    [68, 78, true],
  ],
};

export function getMasorahPipCoordinates(numericValue: number): readonly PipCoord[] {
  return MASORAH_PIP_LAYOUTS[numericValue] ?? [];
}

export function getMasorahPipSizeClass(numericValue: number): string {
  if (numericValue <= 3) return 'w-[15.5%] h-[15.5%]';
  if (numericValue <= 6) return 'w-[13.8%] h-[13.8%]';
  if (numericValue <= 8) return 'w-[12.2%] h-[12.2%]';
  return 'w-[11.2%] h-[11.2%]';
}
