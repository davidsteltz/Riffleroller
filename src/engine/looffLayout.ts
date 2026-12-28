import type { PlayingCard } from './decks';

export type LayerNumber = 1 | 2 | 3 | 4 | 5;

export interface LayerMeta {
  id: LayerNumber;
  shortLabel: string;
  label: string;
}

export const FIVE_LAYER_META: readonly LayerMeta[] = [
  { id: 1, shortLabel: 'L1 Ground', label: 'Paper stock & ground' },
  { id: 2, shortLabel: 'L2 Art', label: 'Raster art core' },
  { id: 3, shortLabel: 'L3 Pips', label: 'Pip vectors & counts' },
  { id: 4, shortLabel: 'L4 Frame', label: 'Frame, indices & orientation' },
  { id: 5, shortLabel: 'L5 Sheen', label: 'Textural sheen & overlays' },
] as const;

export type LayerVisibilityMap = Record<LayerNumber, boolean>;

export const DEFAULT_LAYER_VISIBILITY: LayerVisibilityMap = {
  1: true,
  2: true,
  3: true,
  4: true,
  5: true,
};

/**
 * Looff (Providence) raster plate registry — uses exact public paths from /public/assets/aistudio/.
 * Key format: `${suit}:${numericValue}` (e.g. `Spades:1` = Ace of Spades) or `joker:1`/`joker:2`.
 */
export const LOOFF_RASTER_PLATES: Record<string, string> = {
  'Diamonds:1': '/assets/aistudio/Ace_of_Diamonds_ff7de7b7.png',
  'Hearts:1': '/assets/aistudio/Ace_of_Hearts_75b26837.png',
  'Clubs:1': '/assets/aistudio/Ace_of_Clubs_38a06790.png',
  'Spades:1': '/assets/aistudio/Ace_of_Spades_134ba81f.png',
  'Spades:11': '/assets/aistudio/Jack_of_Spades_94771cdc.png',
  'Clubs:11': '/assets/aistudio/Jack_of_Clubs_f7aee96f.png',
  'Diamonds:11': '/assets/aistudio/Jack_of_Diamonds_e6f60ec8.png',
  'Hearts:11': '/assets/aistudio/Jack_of_Hearts_8b4282ad.png',
  'Spades:12': '/assets/aistudio/Queen_of_Spades_38a3657c.png',
  'Hearts:12': '/assets/aistudio/Queen_of_Hearts_e6df19b9.png',
  'Diamonds:12': '/assets/aistudio/Queen_of_Diamonds_8455e47c.png',
  'Clubs:12': '/assets/aistudio/Queen_of_Clubs_ebdb97a0.png',
  'Spades:13': '/assets/aistudio/King_of_Spades_6bf272a8.png',
  'Hearts:13': '/assets/aistudio/King_of_Hearts_6663d432.png',
  'Diamonds:13': '/assets/aistudio/King_of_Diamonds_d87ca51c.png',
  'Clubs:13': '/assets/aistudio/King_of_Clubs_cb7c0263.png',
  'joker:1': '/assets/aistudio/Joker_01_c2b5a3d2.jpg',
  'joker:2': '/assets/aistudio/Joker_02_c4340bd4.jpg',
};

export function getLooffRasterPlate(card: PlayingCard): string | null {
  if (card.deckType !== 'providence') return null;
  if (card.isJoker) {
    const rawIdx = card.jokerIndex ?? (card.jokerVariant === 'harlequin' ? 2 : 1);
    const wrapped = rawIdx % 2 === 1 ? 1 : 2;
    return LOOFF_RASTER_PLATES[`joker:${wrapped}`] ?? LOOFF_RASTER_PLATES['joker:1'];
  }
  return LOOFF_RASTER_PLATES[`${card.suit}:${card.numericValue}`] ?? null;
}

/** High-contrast wampum-plum & storm-navy suit inks harmonized with Looff's beaded palette */
export function getLooffSuitInk(suit: string): { hex: string; name: string } {
  switch (suit) {
    case 'Hearts':
      return { hex: '#6A2348', name: 'Wampum Claret' };
    case 'Diamonds':
      return { hex: '#552146', name: 'Deep Amethyst' };
    case 'Grand':
      return { hex: '#6A2348', name: 'Wampum Claret' };
    case 'Harlequin':
      return { hex: '#1A2634', name: 'Storm Navy' };
    case 'Clubs':
      return { hex: '#1E333E', name: 'Harbor Slate' };
    default:
      return { hex: '#182433', name: 'Storm Navy' };
  }
}

export type PipCoord = readonly [xPct: number, yPct: number, inverted: boolean];

/**
 * Symmetrical 2–10 pip grids calibrated to sit inside Looff's notched beaded frame
 * with clear margins around corner indices and scaled slightly for 8s, 9s, and 10s.
 */
export const LOOFF_PIP_LAYOUTS: Record<number, readonly PipCoord[]> = {
  2: [
    [50, 21, false],
    [50, 79, true],
  ],
  3: [
    [50, 21, false],
    [50, 50, false],
    [50, 79, true],
  ],
  4: [
    [34, 21, false],
    [66, 21, false],
    [34, 79, true],
    [66, 79, true],
  ],
  5: [
    [34, 21, false],
    [66, 21, false],
    [50, 50, false],
    [34, 79, true],
    [66, 79, true],
  ],
  6: [
    [34, 21, false],
    [66, 21, false],
    [34, 50, false],
    [66, 50, false],
    [34, 79, true],
    [66, 79, true],
  ],
  7: [
    [34, 20, false],
    [66, 20, false],
    [50, 35, false],
    [34, 50, false],
    [66, 50, false],
    [34, 80, true],
    [66, 80, true],
  ],
  8: [
    [34, 20, false],
    [66, 20, false],
    [50, 35, false],
    [34, 50, false],
    [66, 50, false],
    [50, 65, true],
    [34, 80, true],
    [66, 80, true],
  ],
  9: [
    [33, 18.5, false],
    [67, 18.5, false],
    [33, 39.5, false],
    [67, 39.5, false],
    [50, 50, false],
    [33, 60.5, true],
    [67, 60.5, true],
    [33, 81.5, true],
    [67, 81.5, true],
  ],
  10: [
    [33, 18.5, false],
    [67, 18.5, false],
    [50, 29, false],
    [33, 39.5, false],
    [67, 39.5, false],
    [33, 60.5, true],
    [67, 60.5, true],
    [50, 71, true],
    [33, 81.5, true],
    [67, 81.5, true],
  ],
};

export function getLooffPipCoordinates(numericValue: number): readonly PipCoord[] {
  return LOOFF_PIP_LAYOUTS[numericValue] ?? [];
}

/**
 * Steps pip dimensions slightly down for 8, 9, and especially 10 so dense pip ranks
 * stay well clear of the inner wampum rail while staying bold at ~80px table scale.
 */
export function getLooffPipSizeClass(numericValue: number): string {
  if (numericValue >= 10) {
    return 'w-[13.8%] aspect-square';
  }
  if (numericValue >= 8) {
    return 'w-[15%] aspect-square';
  }
  return 'w-[16.8%] aspect-square';
}
