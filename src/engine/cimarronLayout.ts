import type { PlayingCard } from './decks';
import type { PipCoord } from './looffLayout';

/**
 * Cimarron (Signature Edition · Standard 52) raster plate registry.
 * Key format: `${suit}:${numericValue}` (e.g. `Spades:1` = Ace of Spades) or `joker:1`/`joker:2`.
 * Complete 18-plate Cimarron gallery: 4 Aces, 12 Courts (Jacks, Queens, Kings), and 2 Jokers
 * mounted directly from /public/assets/aistudio/.
 */
export const CIMARRON_RASTER_PLATES: Record<string, string> = {
  'Spades:1': '/assets/aistudio/Ace_of_Spades_98e3ca4f.jpeg',
  'Hearts:1': '/assets/aistudio/Ace_of_Hearts_c8be0996.jpeg',
  'Clubs:1': '/assets/aistudio/Ace_of_Clubs_4c41ce30.jpeg',
  'Diamonds:1': '/assets/aistudio/Ace_of_Diamonds_8ad5ca66.jpeg',
  'Spades:11': '/assets/aistudio/Jack_of_Spades_7d1d7949.jpg',
  'Hearts:11': '/assets/aistudio/Jack_of_Hearts_94ab2690.jpg',
  'Clubs:11': '/assets/aistudio/Jack_of_Clubs_3ae82ee2.jpg',
  'Diamonds:11': '/assets/aistudio/Jack_of_Diamonds_f6d5e8c9.jpg',
  'Spades:12': '/assets/aistudio/Queen_of_Spades_4f5bf1bc.jpg',
  'Hearts:12': '/assets/aistudio/Queen_of_Hearts_a875d406.jpg',
  'Clubs:12': '/assets/aistudio/Queen_of_Clubs_834be523.jpg',
  'Diamonds:12': '/assets/aistudio/Queen_of_Diamonds_578c1f3c.jpg',
  'Spades:13': '/assets/aistudio/King_of_Spades_620e0365.jpg',
  'Hearts:13': '/assets/aistudio/King_of_Hearts_1435ce98.jpg',
  'Clubs:13': '/assets/aistudio/King_of_Clubs_2b82a69c.jpg',
  'Diamonds:13': '/assets/aistudio/King_of_Diamonds_f66816b6.jpg',
  'joker:1': '/assets/aistudio/Joker_1_Raven_Hourglass_78534865.jpg',
  'joker:2': '/assets/aistudio/Joker_2_Mirage_Boot_88eec1cf.jpg',
};

export interface CimarronJokerDetailSpec {
  slot: 1 | 2;
  plateTitle: string;
  surveyCode: string;
  accentHex: string;
  secondaryAccentHex: string;
}

export function getCimarronJokerDetail(card: PlayingCard): CimarronJokerDetailSpec {
  const isHarlequin =
    card.jokerVariant === 'harlequin' || (card.jokerIndex !== undefined && card.jokerIndex % 2 === 0);
  if (isHarlequin) {
    return {
      slot: 2,
      plateTitle: 'MIRAGE BOOT',
      surveyCode: 'NO. II · TRAIL MIRAGE',
      accentHex: '#A62B28',
      secondaryAccentHex: '#85623B',
    };
  }
  return {
    slot: 1,
    plateTitle: 'HOURGLASS RAVEN',
    surveyCode: 'NO. I · THIN AIR',
    accentHex: '#1D192B',
    secondaryAccentHex: '#3B868C',
  };
}

export function getCimarronRasterPlate(card: PlayingCard): string | null {
  if (card.deckType !== 'cimarron') return null;
  if (card.isJoker) {
    const rawIdx = card.jokerIndex ?? (card.jokerVariant === 'harlequin' ? 2 : 1);
    const wrapped = rawIdx % 2 === 1 ? 1 : 2;
    return CIMARRON_RASTER_PLATES[`joker:${wrapped}`] ?? null;
  }
  return CIMARRON_RASTER_PLATES[`${card.suit}:${card.numericValue}`] ?? null;
}

/**
 * Warm desert gypsum-rag ground sampled from outer borders of the four Cimarron Ace plates.
 */
export const CIMARRON_FACE_PAPER_HEX = '#F4ECE0';

/**
 * High-contrast, greyscale-legible Cimarron suit inks drawn from the Ace & Tooth-of-Time palette.
 */
export function getCimarronSuitInk(suit: string): { hex: string; name: string } {
  switch (suit) {
    case 'Hearts':
      return { hex: '#A62B28', name: 'Canyon Terracotta' };
    case 'Diamonds':
      return { hex: '#B84722', name: 'Mesa Vermilion' };
    case 'Clubs':
      return { hex: '#1E3F38', name: 'Ponderosa Sage-Ink' };
    case 'Grand':
      return { hex: '#1D192B', name: 'Night-Sky Obsidian' };
    case 'Harlequin':
      return { hex: '#A62B28', name: 'Canyon Terracotta' };
    default:
      return { hex: '#1D192B', name: 'Night-Sky Obsidian' };
  }
}

/**
 * Balanced Standard 52 symmetrical pip coordinates calibrated to sit inside Cimarron's
 * topographic contour & hairline frame with generous margin around Layer 4 S52 indices.
 */
export const CIMARRON_PIP_LAYOUTS: Record<number, readonly PipCoord[]> = {
  2: [
    [50, 21.5, false],
    [50, 78.5, true],
  ],
  3: [
    [50, 21.5, false],
    [50, 50, false],
    [50, 78.5, true],
  ],
  4: [
    [34, 21.5, false],
    [66, 21.5, false],
    [34, 78.5, true],
    [66, 78.5, true],
  ],
  5: [
    [34, 21.5, false],
    [66, 21.5, false],
    [50, 50, false],
    [34, 78.5, true],
    [66, 78.5, true],
  ],
  6: [
    [34, 21.5, false],
    [66, 21.5, false],
    [34, 50, false],
    [66, 50, false],
    [34, 78.5, true],
    [66, 78.5, true],
  ],
  7: [
    [34, 20.5, false],
    [66, 20.5, false],
    [50, 35.25, false],
    [34, 50, false],
    [66, 50, false],
    [34, 79.5, true],
    [66, 79.5, true],
  ],
  8: [
    [34, 20.5, false],
    [66, 20.5, false],
    [50, 35.25, false],
    [34, 50, false],
    [66, 50, false],
    [50, 64.75, true],
    [34, 79.5, true],
    [66, 79.5, true],
  ],
  9: [
    [33.5, 19, false],
    [66.5, 19, false],
    [33.5, 39.5, false],
    [66.5, 39.5, false],
    [50, 50, false],
    [33.5, 60.5, true],
    [66.5, 60.5, true],
    [33.5, 81, true],
    [66.5, 81, true],
  ],
  10: [
    [33.5, 19, false],
    [66.5, 19, false],
    [50, 29.25, false],
    [33.5, 39.5, false],
    [66.5, 39.5, false],
    [33.5, 60.5, true],
    [66.5, 60.5, true],
    [50, 70.75, true],
    [33.5, 81, true],
    [66.5, 81, true],
  ],
};

export function getCimarronPipCoordinates(numericValue: number): readonly PipCoord[] {
  return CIMARRON_PIP_LAYOUTS[numericValue] ?? [];
}

/**
 * Scales programmatic pips slightly down on 8, 9, and 10 so multi-pip clusters
 * sit cleanly clear of corner indices and topographic corner brackets.
 */
export function getCimarronPipSizeClass(numericValue: number): string {
  if (numericValue >= 10) {
    return 'w-[13.8%] aspect-square';
  }
  if (numericValue >= 8) {
    return 'w-[15%] aspect-square';
  }
  return 'w-[16.8%] aspect-square';
}
