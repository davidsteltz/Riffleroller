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

export const BAUTA_PIP_CENTER_X = 424;
export const BAUTA_PIP_CENTER_Y = 636;

export interface PipRelicCoordinate {
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  flipX?: boolean;
  flipY?: boolean;
  /** Quadratic curve bow in local SVG units for slender curved Italian sword blades (0 = straight). */
  curveAmount?: number;
  /** Scale multiplier for quillon spread or baton foliage so ranks 6–10 stay airy and legible at ~80px. */
  ornamentScale?: number;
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

/** Helper to produce exact bilateral mirror pairs around CENTER_X = 424. */
function mirrorPair(
  offsetX: number,
  y: number,
  opts: Omit<PipRelicCoordinate, 'x' | 'y' | 'flipX'> & {
    flipRight?: boolean;
    mirrorRotation?: boolean;
  } = {}
): [PipRelicCoordinate, PipRelicCoordinate] {
  const { flipRight = false, mirrorRotation = false, rotationDeg = 0, ...rest } = opts;
  return [
    { x: BAUTA_PIP_CENTER_X - offsetX, y, rotationDeg, flipX: false, ...rest },
    {
      x: BAUTA_PIP_CENTER_X + offsetX,
      y,
      rotationDeg: mirrorRotation ? -rotationDeg : rotationDeg,
      flipX: flipRight,
      ...rest,
    },
  ];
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
  const cx = BAUTA_PIP_CENTER_X;
  const cy = BAUTA_PIP_CENTER_Y;

  if (suit === 'Pentacles') {
    switch (rank) {
      case 2:
        return [
          { x: cx, y: 386, scale: 1.18 },
          { x: cx, y: 886, scale: 1.18 },
        ];
      case 3:
        return [
          { x: cx, y: 416, scale: 1.12 },
          ...mirrorPair(144, 856, { scale: 1.12 }),
        ];
      case 4:
        return [
          ...mirrorPair(148, 406, { scale: 1.06 }),
          ...mirrorPair(148, 866, { scale: 1.06 }),
        ];
      case 5:
        return [
          ...mirrorPair(158, 386, { scale: 1.0 }),
          { x: cx, y: cy, scale: 1.06 },
          ...mirrorPair(158, 886, { scale: 1.0 }),
        ];
      case 6:
        return [
          ...mirrorPair(150, 350, { scale: 0.96 }),
          ...mirrorPair(150, cy, { scale: 0.96 }),
          ...mirrorPair(150, 922, { scale: 0.96 }),
        ];
      case 7:
        return [
          ...mirrorPair(168, 350, { scale: 0.9 }),
          ...mirrorPair(168, cy, { scale: 0.9 }),
          { x: cx, y: cy, scale: 0.96 },
          ...mirrorPair(168, 922, { scale: 0.9 }),
        ];
      case 8:
        return [
          ...mirrorPair(148, 294, { scale: 0.88 }),
          ...mirrorPair(148, 522, { scale: 0.88 }),
          ...mirrorPair(148, 750, { scale: 0.88 }),
          ...mirrorPair(148, 978, { scale: 0.88 }),
        ];
      case 9:
        return [
          ...mirrorPair(190, 336, { scale: 0.86 }),
          { x: cx, y: 336, scale: 0.86 },
          ...mirrorPair(190, cy, { scale: 0.86 }),
          { x: cx, y: cy, scale: 0.94 },
          ...mirrorPair(190, 936, { scale: 0.86 }),
          { x: cx, y: 936, scale: 0.86 },
        ];
      case 10:
        return [
          ...mirrorPair(148, 264, { scale: 0.82 }),
          ...mirrorPair(148, 450, { scale: 0.82 }),
          ...mirrorPair(148, cy, { scale: 0.82 }),
          ...mirrorPair(148, 822, { scale: 0.82 }),
          ...mirrorPair(148, 1008, { scale: 0.82 }),
        ];
    }
  }

  if (suit === 'Cups') {
    switch (rank) {
      case 2:
        return [
          { x: cx, y: 386, scale: 1.18 },
          { x: cx, y: 886, scale: 1.18 },
        ];
      case 3:
        return [
          { x: cx, y: 416, scale: 1.12 },
          ...mirrorPair(144, 856, { scale: 1.12 }),
        ];
      case 4:
        return [
          ...mirrorPair(148, 412, { scale: 1.06 }),
          ...mirrorPair(148, 860, { scale: 1.06 }),
        ];
      case 5:
        return [
          ...mirrorPair(158, 392, { scale: 0.98 }),
          { x: cx, y: cy, scale: 1.04 },
          ...mirrorPair(158, 880, { scale: 0.98 }),
        ];
      case 6:
        return [
          ...mirrorPair(150, 354, { scale: 0.95 }),
          ...mirrorPair(150, cy, { scale: 0.95 }),
          ...mirrorPair(150, 918, { scale: 0.95 }),
        ];
      case 7:
        return [
          ...mirrorPair(172, 354, { scale: 0.88 }),
          ...mirrorPair(172, cy, { scale: 0.88 }),
          { x: cx, y: cy, scale: 0.94 },
          ...mirrorPair(172, 918, { scale: 0.88 }),
        ];
      case 8:
        return [
          ...mirrorPair(148, 294, { scale: 0.86 }),
          ...mirrorPair(148, 522, { scale: 0.86 }),
          ...mirrorPair(148, 750, { scale: 0.86 }),
          ...mirrorPair(148, 978, { scale: 0.86 }),
        ];
      case 9:
        return [
          ...mirrorPair(190, 342, { scale: 0.84 }),
          { x: cx, y: 342, scale: 0.84 },
          ...mirrorPair(190, cy, { scale: 0.84 }),
          { x: cx, y: cy, scale: 0.9 },
          ...mirrorPair(190, 930, { scale: 0.84 }),
          { x: cx, y: 930, scale: 0.84 },
        ];
      case 10:
        return [
          // 3 top tier
          ...mirrorPair(172, 336, { scale: 0.79 }),
          { x: cx, y: 336, scale: 0.79 },
          // 4 middle tier
          ...mirrorPair(238, cy, { scale: 0.77 }),
          ...mirrorPair(80, cy, { scale: 0.77 }),
          // 3 bottom tier
          ...mirrorPair(172, 936, { scale: 0.79 }),
          { x: cx, y: 936, scale: 0.79 },
        ];
    }
  }

  if (suit === 'Swords') {
    // 15th-century Italian tarocchi: slender curved blades bowing symmetrically around the center axis.
    switch (rank) {
      case 2:
        return mirrorPair(66, cy, {
          scale: 0.96,
          curveAmount: -178,
          ornamentScale: 1.0,
          flipRight: true,
        });
      case 3:
        return [
          ...mirrorPair(78, cy, {
            scale: 0.94,
            curveAmount: -206,
            ornamentScale: 0.9,
            flipRight: true,
          }),
          { x: cx, y: cy, scale: 0.99, curveAmount: 0, ornamentScale: 0.92 },
        ];
      case 4:
        return [
          ...mirrorPair(200, cy, {
            scale: 0.94,
            curveAmount: -44,
            ornamentScale: 0.86,
            flipRight: true,
          }),
          ...mirrorPair(100, cy, {
            scale: 0.97,
            curveAmount: -26,
            ornamentScale: 0.86,
            flipRight: true,
          }),
        ];
      case 5:
        return [
          ...mirrorPair(220, cy, {
            scale: 0.91,
            curveAmount: -46,
            ornamentScale: 0.8,
            flipRight: true,
          }),
          ...mirrorPair(120, cy, {
            scale: 0.94,
            curveAmount: -26,
            ornamentScale: 0.8,
            flipRight: true,
          }),
          { x: cx, y: cy, scale: 0.99, curveAmount: 0, ornamentScale: 0.84 },
        ];
      case 6:
        return [
          ...mirrorPair(246, cy, {
            scale: 0.88,
            curveAmount: -40,
            ornamentScale: 0.72,
            flipRight: true,
          }),
          ...mirrorPair(160, cy, {
            scale: 0.91,
            curveAmount: -26,
            ornamentScale: 0.72,
            flipRight: true,
          }),
          ...mirrorPair(74, cy, {
            scale: 0.94,
            curveAmount: -14,
            ornamentScale: 0.72,
            flipRight: true,
          }),
        ];
      case 7:
        return [
          ...mirrorPair(260, cy, {
            scale: 0.86,
            curveAmount: -38,
            ornamentScale: 0.66,
            flipRight: true,
          }),
          ...mirrorPair(178, cy, {
            scale: 0.89,
            curveAmount: -26,
            ornamentScale: 0.66,
            flipRight: true,
          }),
          ...mirrorPair(96, cy, {
            scale: 0.92,
            curveAmount: -14,
            ornamentScale: 0.66,
            flipRight: true,
          }),
          { x: cx, y: cy, scale: 0.97, curveAmount: 0, ornamentScale: 0.7 },
        ];
      case 8:
        return [
          ...mirrorPair(268, cy, {
            scale: 0.83,
            curveAmount: -34,
            ornamentScale: 0.58,
            flipRight: true,
          }),
          ...mirrorPair(198, cy, {
            scale: 0.86,
            curveAmount: -24,
            ornamentScale: 0.58,
            flipRight: true,
          }),
          ...mirrorPair(128, cy, {
            scale: 0.88,
            curveAmount: -16,
            ornamentScale: 0.58,
            flipRight: true,
          }),
          ...mirrorPair(58, cy, {
            scale: 0.9,
            curveAmount: -8,
            ornamentScale: 0.58,
            flipRight: true,
          }),
        ];
      case 9:
        return [
          ...mirrorPair(272, cy, {
            scale: 0.81,
            curveAmount: -32,
            ornamentScale: 0.54,
            flipRight: true,
          }),
          ...mirrorPair(208, cy, {
            scale: 0.84,
            curveAmount: -24,
            ornamentScale: 0.54,
            flipRight: true,
          }),
          ...mirrorPair(144, cy, {
            scale: 0.87,
            curveAmount: -16,
            ornamentScale: 0.54,
            flipRight: true,
          }),
          ...mirrorPair(80, cy, {
            scale: 0.89,
            curveAmount: -9,
            ornamentScale: 0.54,
            flipRight: true,
          }),
          { x: cx, y: cy, scale: 0.95, curveAmount: 0, ornamentScale: 0.58 },
        ];
      case 10:
        return [
          ...mirrorPair(278, cy, {
            scale: 0.79,
            curveAmount: -30,
            ornamentScale: 0.48,
            flipRight: true,
          }),
          ...mirrorPair(220, cy, {
            scale: 0.81,
            curveAmount: -22,
            ornamentScale: 0.48,
            flipRight: true,
          }),
          ...mirrorPair(162, cy, {
            scale: 0.84,
            curveAmount: -16,
            ornamentScale: 0.48,
            flipRight: true,
          }),
          ...mirrorPair(104, cy, {
            scale: 0.86,
            curveAmount: -10,
            ornamentScale: 0.48,
            flipRight: true,
          }),
          ...mirrorPair(46, cy, {
            scale: 0.88,
            curveAmount: -5,
            ornamentScale: 0.48,
            flipRight: true,
          }),
        ];
    }
  }

  // Wands (Turned Italian Batons)
  switch (rank) {
    case 2:
      return [
        { x: cx, y: cy, scale: 0.98, rotationDeg: 28, flipX: false, ornamentScale: 1.16 },
        { x: cx, y: cy, scale: 0.98, rotationDeg: -28, flipX: true, ornamentScale: 1.16 },
      ];
    case 3:
      return [
        { x: cx, y: cy, scale: 0.94, rotationDeg: 32, flipX: false, ornamentScale: 1.0 },
        { x: cx, y: cy, scale: 0.94, rotationDeg: -32, flipX: true, ornamentScale: 1.0 },
        { x: cx, y: cy, scale: 1.0, rotationDeg: 0, flipX: false, ornamentScale: 1.02 },
      ];
    case 4:
      return [
        ...mirrorPair(200, cy, { scale: 0.94, ornamentScale: 0.92, flipRight: true }),
        ...mirrorPair(100, cy, { scale: 0.97, ornamentScale: 0.92, flipRight: true }),
      ];
    case 5:
      return [
        ...mirrorPair(220, cy, { scale: 0.91, ornamentScale: 0.84, flipRight: true }),
        ...mirrorPair(120, cy, { scale: 0.94, ornamentScale: 0.84, flipRight: true }),
        { x: cx, y: cy, scale: 0.99, ornamentScale: 0.9 },
      ];
    case 6:
      return [
        ...mirrorPair(246, cy, { scale: 0.88, ornamentScale: 0.68, flipRight: true }),
        ...mirrorPair(160, cy, { scale: 0.91, ornamentScale: 0.68, flipRight: true }),
        ...mirrorPair(74, cy, { scale: 0.94, ornamentScale: 0.68, flipRight: true }),
      ];
    case 7:
      return [
        ...mirrorPair(260, cy, { scale: 0.86, ornamentScale: 0.62, flipRight: true }),
        ...mirrorPair(178, cy, { scale: 0.89, ornamentScale: 0.62, flipRight: true }),
        ...mirrorPair(96, cy, { scale: 0.92, ornamentScale: 0.62, flipRight: true }),
        { x: cx, y: cy, scale: 0.96, ornamentScale: 0.66 },
      ];
    case 8:
      return [
        ...mirrorPair(268, cy, { scale: 0.83, ornamentScale: 0.52, flipRight: true }),
        ...mirrorPair(198, cy, { scale: 0.86, ornamentScale: 0.52, flipRight: true }),
        ...mirrorPair(128, cy, { scale: 0.88, ornamentScale: 0.52, flipRight: true }),
        ...mirrorPair(58, cy, { scale: 0.9, ornamentScale: 0.52, flipRight: true }),
      ];
    case 9:
      return [
        ...mirrorPair(272, cy, { scale: 0.81, ornamentScale: 0.46, flipRight: true }),
        ...mirrorPair(208, cy, { scale: 0.84, ornamentScale: 0.46, flipRight: true }),
        ...mirrorPair(144, cy, { scale: 0.87, ornamentScale: 0.46, flipRight: true }),
        ...mirrorPair(80, cy, { scale: 0.89, ornamentScale: 0.46, flipRight: true }),
        { x: cx, y: cy, scale: 0.94, ornamentScale: 0.5 },
      ];
    case 10:
      return [
        ...mirrorPair(278, cy, { scale: 0.79, ornamentScale: 0.42, flipRight: true }),
        ...mirrorPair(220, cy, { scale: 0.81, ornamentScale: 0.42, flipRight: true }),
        ...mirrorPair(162, cy, { scale: 0.84, ornamentScale: 0.42, flipRight: true }),
        ...mirrorPair(104, cy, { scale: 0.86, ornamentScale: 0.42, flipRight: true }),
        ...mirrorPair(46, cy, { scale: 0.88, ornamentScale: 0.42, flipRight: true }),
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
