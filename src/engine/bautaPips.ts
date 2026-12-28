export type BautaPipSuit = 'Wands' | 'Cups' | 'Swords' | 'Pentacles';

export const BAUTA_PIP_SUITS: readonly BautaPipSuit[] = [
  'Wands',
  'Cups',
  'Swords',
  'Pentacles',
] as const;

export const BAUTA_PIP_RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export type BautaPipRank = (typeof BAUTA_PIP_RANKS)[number];

const RANK_WORDS: Record<BautaPipRank, string> = {
  2: 'TWO',
  3: 'THREE',
  4: 'FOUR',
  5: 'FIVE',
  6: 'SIX',
  7: 'SEVEN',
  8: 'EIGHT',
  9: 'NINE',
  10: 'TEN',
};

export interface PipRelicCoordinate {
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  flipX?: boolean;
  flipY?: boolean;
}

export interface BautaPipSpec {
  id: string;
  batch: 'pips';
  rank: BautaPipRank;
  suit: BautaPipSuit;
  numeral: string;
  title: string;
  caption: string;
  relics: readonly PipRelicCoordinate[];
}

/**
 * Generates calibrated symmetrical layout coordinates for the 36 Venetian tarocchi pip cards.
 * Usable bounding box inside Bauta frame (viewBox 0 0 848 1264):
 * - Center X = 424
 * - Center Y = 636
 * - Top clearance: y >= 165 (safely below top oval cartouche cy=82, ry=46)
 * - Bottom clearance: y <= 1115 (safely above bottom ribbon cy=1182, h=56)
 * - Left/Right clearance: 100 <= x <= 748
 */
export function getPipCoordinates(suit: BautaPipSuit, rank: BautaPipRank): PipRelicCoordinate[] {
  if (suit === 'Pentacles') {
    switch (rank) {
      case 2:
        return [
          { x: 424, y: 380, scale: 1.15 },
          { x: 424, y: 890, scale: 1.15 },
        ];
      case 3:
        return [
          { x: 424, y: 370, scale: 1.08 },
          { x: 290, y: 880, scale: 1.08 },
          { x: 558, y: 880, scale: 1.08 },
        ];
      case 4:
        return [
          { x: 290, y: 410, scale: 1.04 },
          { x: 558, y: 410, scale: 1.04 },
          { x: 290, y: 860, scale: 1.04 },
          { x: 558, y: 860, scale: 1.04 },
        ];
      case 5:
        return [
          { x: 285, y: 390, scale: 0.98 },
          { x: 563, y: 390, scale: 0.98 },
          { x: 424, y: 636, scale: 1.05 },
          { x: 285, y: 880, scale: 0.98 },
          { x: 563, y: 880, scale: 0.98 },
        ];
      case 6:
        return [
          { x: 285, y: 350, scale: 0.94 },
          { x: 563, y: 350, scale: 0.94 },
          { x: 285, y: 636, scale: 0.94 },
          { x: 563, y: 636, scale: 0.94 },
          { x: 285, y: 920, scale: 0.94 },
          { x: 563, y: 920, scale: 0.94 },
        ];
      case 7:
        return [
          { x: 275, y: 350, scale: 0.9 },
          { x: 573, y: 350, scale: 0.9 },
          { x: 424, y: 636, scale: 1.02 },
          { x: 275, y: 636, scale: 0.9 },
          { x: 573, y: 636, scale: 0.9 },
          { x: 275, y: 920, scale: 0.9 },
          { x: 573, y: 920, scale: 0.9 },
        ];
      case 8:
        return [
          { x: 285, y: 290, scale: 0.86 },
          { x: 563, y: 290, scale: 0.86 },
          { x: 285, y: 520, scale: 0.86 },
          { x: 563, y: 520, scale: 0.86 },
          { x: 285, y: 750, scale: 0.86 },
          { x: 563, y: 750, scale: 0.86 },
          { x: 285, y: 980, scale: 0.86 },
          { x: 563, y: 980, scale: 0.86 },
        ];
      case 9:
        return [
          { x: 260, y: 340, scale: 0.84 },
          { x: 424, y: 340, scale: 0.84 },
          { x: 588, y: 340, scale: 0.84 },
          { x: 260, y: 636, scale: 0.84 },
          { x: 424, y: 636, scale: 0.94 },
          { x: 588, y: 636, scale: 0.84 },
          { x: 260, y: 930, scale: 0.84 },
          { x: 424, y: 930, scale: 0.84 },
          { x: 588, y: 930, scale: 0.84 },
        ];
      case 10:
        return [
          { x: 285, y: 265, scale: 0.8 },
          { x: 563, y: 265, scale: 0.8 },
          { x: 285, y: 450, scale: 0.8 },
          { x: 563, y: 450, scale: 0.8 },
          { x: 285, y: 635, scale: 0.8 },
          { x: 563, y: 635, scale: 0.8 },
          { x: 285, y: 820, scale: 0.8 },
          { x: 563, y: 820, scale: 0.8 },
          { x: 285, y: 1005, scale: 0.8 },
          { x: 563, y: 1005, scale: 0.8 },
        ];
    }
  }

  if (suit === 'Cups') {
    switch (rank) {
      case 2:
        return [
          { x: 424, y: 390, scale: 1.15 },
          { x: 424, y: 880, scale: 1.15 },
        ];
      case 3:
        return [
          { x: 424, y: 380, scale: 1.08 },
          { x: 290, y: 880, scale: 1.08 },
          { x: 558, y: 880, scale: 1.08 },
        ];
      case 4:
        return [
          { x: 290, y: 420, scale: 1.04 },
          { x: 558, y: 420, scale: 1.04 },
          { x: 290, y: 850, scale: 1.04 },
          { x: 558, y: 850, scale: 1.04 },
        ];
      case 5:
        return [
          { x: 285, y: 400, scale: 0.98 },
          { x: 563, y: 400, scale: 0.98 },
          { x: 424, y: 636, scale: 1.06 },
          { x: 285, y: 870, scale: 0.98 },
          { x: 563, y: 870, scale: 0.98 },
        ];
      case 6:
        return [
          { x: 285, y: 360, scale: 0.94 },
          { x: 563, y: 360, scale: 0.94 },
          { x: 285, y: 636, scale: 0.94 },
          { x: 563, y: 636, scale: 0.94 },
          { x: 285, y: 910, scale: 0.94 },
          { x: 563, y: 910, scale: 0.94 },
        ];
      case 7:
        return [
          { x: 275, y: 360, scale: 0.9 },
          { x: 573, y: 360, scale: 0.9 },
          { x: 424, y: 636, scale: 1.02 },
          { x: 275, y: 636, scale: 0.9 },
          { x: 573, y: 636, scale: 0.9 },
          { x: 275, y: 910, scale: 0.9 },
          { x: 573, y: 910, scale: 0.9 },
        ];
      case 8:
        return [
          { x: 285, y: 300, scale: 0.86 },
          { x: 563, y: 300, scale: 0.86 },
          { x: 285, y: 525, scale: 0.86 },
          { x: 563, y: 525, scale: 0.86 },
          { x: 285, y: 750, scale: 0.86 },
          { x: 563, y: 750, scale: 0.86 },
          { x: 285, y: 975, scale: 0.86 },
          { x: 563, y: 975, scale: 0.86 },
        ];
      case 9:
        return [
          { x: 255, y: 350, scale: 0.84 },
          { x: 424, y: 350, scale: 0.84 },
          { x: 593, y: 350, scale: 0.84 },
          { x: 255, y: 636, scale: 0.84 },
          { x: 424, y: 636, scale: 0.94 },
          { x: 593, y: 636, scale: 0.84 },
          { x: 255, y: 920, scale: 0.84 },
          { x: 424, y: 920, scale: 0.84 },
          { x: 593, y: 920, scale: 0.84 },
        ];
      case 10:
        return [
          // 3 top tier
          { x: 260, y: 340, scale: 0.8 },
          { x: 424, y: 340, scale: 0.8 },
          { x: 588, y: 340, scale: 0.8 },
          // 4 middle tier
          { x: 200, y: 636, scale: 0.8 },
          { x: 350, y: 636, scale: 0.8 },
          { x: 498, y: 636, scale: 0.8 },
          { x: 648, y: 636, scale: 0.8 },
          // 3 bottom tier
          { x: 260, y: 930, scale: 0.8 },
          { x: 424, y: 930, scale: 0.8 },
          { x: 588, y: 930, scale: 0.8 },
        ];
    }
  }

  if (suit === 'Swords') {
    switch (rank) {
      case 2:
        // Elegant crossed pair of Venetian rapiers
        return [
          { x: 424, y: 636, scale: 1.12, rotationDeg: 28 },
          { x: 424, y: 636, scale: 1.12, rotationDeg: -28 },
        ];
      case 3:
        // Central vertical rapier flanked by two crossed rapiers
        return [
          { x: 424, y: 636, scale: 1.12, rotationDeg: 0 },
          { x: 424, y: 636, scale: 1.08, rotationDeg: 34 },
          { x: 424, y: 636, scale: 1.08, rotationDeg: -34 },
        ];
      case 4:
        // Two pairs: 2 left, 2 right vertical
        return [
          { x: 265, y: 636, scale: 1.04, rotationDeg: 0 },
          { x: 345, y: 636, scale: 1.04, rotationDeg: 0 },
          { x: 503, y: 636, scale: 1.04, rotationDeg: 0 },
          { x: 583, y: 636, scale: 1.04, rotationDeg: 0 },
        ];
      case 5:
        // 4 outer framing rapiers + 1 center
        return [
          { x: 260, y: 636, scale: 1.0, rotationDeg: 0 },
          { x: 340, y: 636, scale: 1.0, rotationDeg: 0 },
          { x: 424, y: 636, scale: 1.08, rotationDeg: 0 },
          { x: 508, y: 636, scale: 1.0, rotationDeg: 0 },
          { x: 588, y: 636, scale: 1.0, rotationDeg: 0 },
        ];
      case 6:
        // 3 left, 3 right
        return [
          { x: 235, y: 636, scale: 0.98, rotationDeg: 0 },
          { x: 305, y: 636, scale: 0.98, rotationDeg: 0 },
          { x: 375, y: 636, scale: 0.98, rotationDeg: 0 },
          { x: 473, y: 636, scale: 0.98, rotationDeg: 0 },
          { x: 543, y: 636, scale: 0.98, rotationDeg: 0 },
          { x: 613, y: 636, scale: 0.98, rotationDeg: 0 },
        ];
      case 7:
        // 3 left, 1 center, 3 right
        return [
          { x: 220, y: 636, scale: 0.96, rotationDeg: 0 },
          { x: 285, y: 636, scale: 0.96, rotationDeg: 0 },
          { x: 350, y: 636, scale: 0.96, rotationDeg: 0 },
          { x: 424, y: 636, scale: 1.05, rotationDeg: 0 },
          { x: 498, y: 636, scale: 0.96, rotationDeg: 0 },
          { x: 563, y: 636, scale: 0.96, rotationDeg: 0 },
          { x: 628, y: 636, scale: 0.96, rotationDeg: 0 },
        ];
      case 8:
        // 4 left, 4 right
        return [
          { x: 205, y: 636, scale: 0.92, rotationDeg: 0 },
          { x: 265, y: 636, scale: 0.92, rotationDeg: 0 },
          { x: 325, y: 636, scale: 0.92, rotationDeg: 0 },
          { x: 385, y: 636, scale: 0.92, rotationDeg: 0 },
          { x: 463, y: 636, scale: 0.92, rotationDeg: 0 },
          { x: 523, y: 636, scale: 0.92, rotationDeg: 0 },
          { x: 583, y: 636, scale: 0.92, rotationDeg: 0 },
          { x: 643, y: 636, scale: 0.92, rotationDeg: 0 },
        ];
      case 9:
        // 4 left, 1 center, 4 right
        return [
          { x: 195, y: 636, scale: 0.9, rotationDeg: 0 },
          { x: 250, y: 636, scale: 0.9, rotationDeg: 0 },
          { x: 305, y: 636, scale: 0.9, rotationDeg: 0 },
          { x: 360, y: 636, scale: 0.9, rotationDeg: 0 },
          { x: 424, y: 636, scale: 1.02, rotationDeg: 0 },
          { x: 488, y: 636, scale: 0.9, rotationDeg: 0 },
          { x: 543, y: 636, scale: 0.9, rotationDeg: 0 },
          { x: 598, y: 636, scale: 0.9, rotationDeg: 0 },
          { x: 653, y: 636, scale: 0.9, rotationDeg: 0 },
        ];
      case 10:
        // 5 left, 5 right
        return [
          { x: 185, y: 636, scale: 0.88, rotationDeg: 0 },
          { x: 235, y: 636, scale: 0.88, rotationDeg: 0 },
          { x: 285, y: 636, scale: 0.88, rotationDeg: 0 },
          { x: 335, y: 636, scale: 0.88, rotationDeg: 0 },
          { x: 385, y: 636, scale: 0.88, rotationDeg: 0 },
          { x: 463, y: 636, scale: 0.88, rotationDeg: 0 },
          { x: 513, y: 636, scale: 0.88, rotationDeg: 0 },
          { x: 563, y: 636, scale: 0.88, rotationDeg: 0 },
          { x: 613, y: 636, scale: 0.88, rotationDeg: 0 },
          { x: 663, y: 636, scale: 0.88, rotationDeg: 0 },
        ];
    }
  }

  // Wands
  switch (rank) {
    case 2:
      // Crossed batons sprouting laurel shoots
      return [
        { x: 424, y: 636, scale: 1.12, rotationDeg: 26 },
        { x: 424, y: 636, scale: 1.12, rotationDeg: -26 },
      ];
    case 3:
      // Central vertical wand with 2 crossed batons
      return [
        { x: 424, y: 636, scale: 1.12, rotationDeg: 0 },
        { x: 424, y: 636, scale: 1.08, rotationDeg: 32 },
        { x: 424, y: 636, scale: 1.08, rotationDeg: -32 },
      ];
    case 4:
      // 4 upright pergola columns
      return [
        { x: 265, y: 636, scale: 1.04, rotationDeg: 0 },
        { x: 345, y: 636, scale: 1.04, rotationDeg: 0 },
        { x: 503, y: 636, scale: 1.04, rotationDeg: 0 },
        { x: 583, y: 636, scale: 1.04, rotationDeg: 0 },
      ];
    case 5:
      // 4 outer columns + 1 center wand
      return [
        { x: 260, y: 636, scale: 1.0, rotationDeg: 0 },
        { x: 340, y: 636, scale: 1.0, rotationDeg: 0 },
        { x: 424, y: 636, scale: 1.08, rotationDeg: 0 },
        { x: 508, y: 636, scale: 1.0, rotationDeg: 0 },
        { x: 588, y: 636, scale: 1.0, rotationDeg: 0 },
      ];
    case 6:
      // 3 left, 3 right
      return [
        { x: 235, y: 636, scale: 0.98, rotationDeg: 0 },
        { x: 305, y: 636, scale: 0.98, rotationDeg: 0 },
        { x: 375, y: 636, scale: 0.98, rotationDeg: 0 },
        { x: 473, y: 636, scale: 0.98, rotationDeg: 0 },
        { x: 543, y: 636, scale: 0.98, rotationDeg: 0 },
        { x: 613, y: 636, scale: 0.98, rotationDeg: 0 },
      ];
    case 7:
      // 3 left, 1 center, 3 right
      return [
        { x: 220, y: 636, scale: 0.96, rotationDeg: 0 },
        { x: 285, y: 636, scale: 0.96, rotationDeg: 0 },
        { x: 350, y: 636, scale: 0.96, rotationDeg: 0 },
        { x: 424, y: 636, scale: 1.05, rotationDeg: 0 },
        { x: 498, y: 636, scale: 0.96, rotationDeg: 0 },
        { x: 563, y: 636, scale: 0.96, rotationDeg: 0 },
        { x: 628, y: 636, scale: 0.96, rotationDeg: 0 },
      ];
    case 8:
      // 4 left, 4 right
      return [
        { x: 205, y: 636, scale: 0.92, rotationDeg: 0 },
        { x: 265, y: 636, scale: 0.92, rotationDeg: 0 },
        { x: 325, y: 636, scale: 0.92, rotationDeg: 0 },
        { x: 385, y: 636, scale: 0.92, rotationDeg: 0 },
        { x: 463, y: 636, scale: 0.92, rotationDeg: 0 },
        { x: 523, y: 636, scale: 0.92, rotationDeg: 0 },
        { x: 583, y: 636, scale: 0.92, rotationDeg: 0 },
        { x: 643, y: 636, scale: 0.92, rotationDeg: 0 },
      ];
    case 9:
      // 4 left, 1 center, 4 right
      return [
        { x: 195, y: 636, scale: 0.9, rotationDeg: 0 },
        { x: 250, y: 636, scale: 0.9, rotationDeg: 0 },
        { x: 305, y: 636, scale: 0.9, rotationDeg: 0 },
        { x: 360, y: 636, scale: 0.9, rotationDeg: 0 },
        { x: 424, y: 636, scale: 1.02, rotationDeg: 0 },
        { x: 488, y: 636, scale: 0.9, rotationDeg: 0 },
        { x: 543, y: 636, scale: 0.9, rotationDeg: 0 },
        { x: 598, y: 636, scale: 0.9, rotationDeg: 0 },
        { x: 653, y: 636, scale: 0.9, rotationDeg: 0 },
      ];
    case 10:
      // 5 left, 5 right
      return [
        { x: 185, y: 636, scale: 0.88, rotationDeg: 0 },
        { x: 235, y: 636, scale: 0.88, rotationDeg: 0 },
        { x: 285, y: 636, scale: 0.88, rotationDeg: 0 },
        { x: 335, y: 636, scale: 0.88, rotationDeg: 0 },
        { x: 385, y: 636, scale: 0.88, rotationDeg: 0 },
        { x: 463, y: 636, scale: 0.88, rotationDeg: 0 },
        { x: 513, y: 636, scale: 0.88, rotationDeg: 0 },
        { x: 563, y: 636, scale: 0.88, rotationDeg: 0 },
        { x: 613, y: 636, scale: 0.88, rotationDeg: 0 },
        { x: 663, y: 636, scale: 0.88, rotationDeg: 0 },
      ];
  }
}

export function buildBautaPipSpecs(): BautaPipSpec[] {
  const specs: BautaPipSpec[] = [];

  for (const suit of BAUTA_PIP_SUITS) {
    for (const rank of BAUTA_PIP_RANKS) {
      const numeral = String(rank);
      const title = `${RANK_WORDS[rank]} OF ${suit.toUpperCase()}`;
      const caption = `${rank} of ${suit}`;
      const id = `bauta-${suit.toLowerCase()}-${rank}`;
      const relics = getPipCoordinates(suit, rank);

      specs.push({
        id,
        batch: 'pips',
        rank,
        suit,
        numeral,
        title,
        caption,
        relics,
      });
    }
  }

  return specs;
}

export const BAUTA_PIP_PLATES: ReadonlyArray<BautaPipSpec> = buildBautaPipSpecs();
