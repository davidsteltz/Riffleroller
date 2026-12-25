/**
 * Pure deterministic configuration for the two-layer artisanal finishing pass
 * across all 78 cards of Deco · Tarot 78 (The Brass Meridian):
 *
 *   Layer 1 — Interior woodblock/copperplate directional hatching
 *             aligned to each card's geometric facets and diagonal/radial axes.
 *   Layer 2 — Unified white-gold / pale champagne-brass foil filigree
 *             matching the maker's-mark quality of the Solar Lithograph card back.
 *
 * Zero React or DOM dependencies so geometry and coverage across all 78 cards
 * can be verified cleanly with unit tests.
 */

export type ThothPlateCategory = 'major' | 'court' | 'ace' | 'pip';

export interface ThothFoilConfig {
  category: ThothPlateCategory;
  /** ViewBox focal coordinates in standard 180×258 art-plate space */
  centerX: number;
  centerY: number;
  /** Primary & counter diagonal hatching angles (degrees) matched to facet planes */
  hatchAngleA: number;
  hatchAngleB: number;
  /** Number of delicate radial filigree rays radiating from the focal hub */
  rayCount: number;
  /** Face/focal-symbol breathing zone ellipse (in 180×258 coordinates) kept clean of ink & wires */
  safeZone: {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
  };
  /** Uniform hairline foil stroke width across all 78 cards (non-scaling-stroke px) */
  foilStrokeWidth: number;
  /** Subtle interior hatch ink opacity cap (keeps jewel pigments luminous) */
  hatchOpacity: number;
  /** Inner astrolabe ring radius in 180×258 coordinates */
  astrolabeRadius: number;
  /** Whether to render the secondary dashed meridian ring */
  hasDoubleRing: boolean;
  /** Subtle corner bevel size echoing the Solar Lithograph back */
  cornerNotch: number;
}

/** Shared edition constants so all 78 cards read as one stamped print run */
export const DECO_FOIL_EDITION = {
  /** Primary pale champagne-brass foil tone */
  whiteGoldLight: '#FFF8E4',
  whiteGoldMid: '#ECD6A2',
  whiteGoldDeep: '#CAA556',
  /** Uniform hairline stroke width rendered with vector-effect: non-scaling-stroke */
  hairlineWidth: 0.65,
  /** Secondary micro-tick / registration rule width */
  microRuleWidth: 0.48,
  /** Maximum opacity for interior woodblock hatching so colors never muddy */
  maxHatchOpacity: 0.16,
  /** Shared warm ink tone for copperplate lines */
  engravingInk: '#17120D',
} as const;

const MAJOR_COMPOSITION_MAP: Record<
  number,
  { cx: number; cy: number; safeCy: number; safeRx: number; safeRy: number; angleA: number; angleB: number; rays: number; radius: number }
> = {
  0: { cx: 90, cy: 112, safeCy: 122, safeRx: 54, safeRy: 74, angleA: 34, angleB: -38, rays: 12, radius: 66 }, // The Fool
  1: { cx: 90, cy: 118, safeCy: 122, safeRx: 54, safeRy: 76, angleA: 40, angleB: -34, rays: 12, radius: 66 }, // The Magus
  2: { cx: 90, cy: 108, safeCy: 124, safeRx: 54, safeRy: 78, angleA: 28, angleB: -28, rays: 12, radius: 64 }, // The Priestess
  3: { cx: 90, cy: 116, safeCy: 124, safeRx: 56, safeRy: 78, angleA: 36, angleB: -36, rays: 16, radius: 68 }, // The Empress
  4: { cx: 90, cy: 110, safeCy: 124, safeRx: 56, safeRy: 78, angleA: 45, angleB: -45, rays: 12, radius: 66 }, // The Emperor
  5: { cx: 90, cy: 108, safeCy: 126, safeRx: 56, safeRy: 78, angleA: 30, angleB: -30, rays: 12, radius: 64 }, // The Hierophant
  6: { cx: 90, cy: 112, safeCy: 124, safeRx: 60, safeRy: 76, angleA: 38, angleB: -38, rays: 12, radius: 68 }, // The Lovers
  7: { cx: 90, cy: 110, safeCy: 126, safeRx: 58, safeRy: 78, angleA: 42, angleB: -42, rays: 12, radius: 66 }, // The Chariot
  8: { cx: 90, cy: 116, safeCy: 124, safeRx: 54, safeRy: 74, angleA: 45, angleB: -45, rays: 16, radius: 68 }, // Adjustment
  9: { cx: 90, cy: 114, safeCy: 126, safeRx: 56, safeRy: 78, angleA: 32, angleB: -40, rays: 12, radius: 64 }, // The Hermit
  10: { cx: 90, cy: 122, safeCy: 124, safeRx: 58, safeRy: 66, angleA: 30, angleB: -30, rays: 16, radius: 68 }, // Fortune
  11: { cx: 90, cy: 120, safeCy: 126, safeRx: 58, safeRy: 72, angleA: 36, angleB: -32, rays: 16, radius: 68 }, // Lust
  12: { cx: 90, cy: 122, safeCy: 128, safeRx: 54, safeRy: 78, angleA: 26, angleB: -26, rays: 12, radius: 64 }, // The Hanged Man
  13: { cx: 90, cy: 120, safeCy: 128, safeRx: 56, safeRy: 76, angleA: 42, angleB: -36, rays: 12, radius: 66 }, // Death
  14: { cx: 90, cy: 116, safeCy: 126, safeRx: 56, safeRy: 76, angleA: 38, angleB: -38, rays: 16, radius: 68 }, // Art
  15: { cx: 90, cy: 116, safeCy: 126, safeRx: 58, safeRy: 78, angleA: 44, angleB: -44, rays: 12, radius: 66 }, // The Devil
  16: { cx: 90, cy: 112, safeCy: 126, safeRx: 54, safeRy: 78, angleA: 48, angleB: -34, rays: 12, radius: 66 }, // The Tower
  17: { cx: 90, cy: 112, safeCy: 124, safeRx: 56, safeRy: 74, angleA: 34, angleB: -34, rays: 16, radius: 68 }, // The Star
  18: { cx: 90, cy: 108, safeCy: 124, safeRx: 54, safeRy: 74, angleA: 28, angleB: -32, rays: 12, radius: 66 }, // The Moon
  19: { cx: 90, cy: 104, safeCy: 116, safeRx: 56, safeRy: 68, angleA: 30, angleB: -30, rays: 16, radius: 68 }, // The Sun
  20: { cx: 90, cy: 104, safeCy: 118, safeRx: 56, safeRy: 72, angleA: 36, angleB: -36, rays: 16, radius: 68 }, // The Aeon
  21: { cx: 90, cy: 124, safeCy: 124, safeRx: 58, safeRy: 72, angleA: 40, angleB: -40, rays: 16, radius: 68 }, // The Universe
};

const COURT_COMPOSITION_MAP: Record<string, { cx: number; cy: number; headX: number; headY: number }> = {
  'Wands-11': { cx: 124, cy: 96, headX: 84, headY: 86 },
  'Wands-12': { cx: 90, cy: 72, headX: 90, headY: 72 },
  'Wands-13': { cx: 90, cy: 94, headX: 90, headY: 82 },
  'Wands-14': { cx: 126, cy: 88, headX: 94, headY: 74 },
  'Cups-11': { cx: 90, cy: 96, headX: 80, headY: 82 },
  'Cups-12': { cx: 90, cy: 66, headX: 90, headY: 76 },
  'Cups-13': { cx: 90, cy: 94, headX: 90, headY: 80 },
  'Cups-14': { cx: 68, cy: 88, headX: 88, headY: 72 },
  'Swords-11': { cx: 90, cy: 92, headX: 90, headY: 80 },
  'Swords-12': { cx: 90, cy: 86, headX: 90, headY: 74 },
  'Swords-13': { cx: 90, cy: 94, headX: 90, headY: 80 },
  'Swords-14': { cx: 116, cy: 92, headX: 92, headY: 74 },
  'Disks-11': { cx: 90, cy: 118, headX: 78, headY: 86 },
  'Disks-12': { cx: 90, cy: 94, headX: 90, headY: 76 },
  'Disks-13': { cx: 90, cy: 94, headX: 90, headY: 82 },
  'Disks-14': { cx: 76, cy: 94, headX: 88, headY: 78 },
};

const ACE_COMPOSITION_MAP: Record<string, { cy: number; safeRx: number; safeRy: number; rays: number; radius: number }> = {
  Wands: { cy: 112, safeRx: 44, safeRy: 62, rays: 16, radius: 64 },
  Cups: { cy: 108, safeRx: 46, safeRy: 58, rays: 16, radius: 64 },
  Swords: { cy: 116, safeRx: 38, safeRy: 70, rays: 16, radius: 64 },
  Disks: { cy: 126, safeRx: 52, safeRy: 52, rays: 16, radius: 66 },
};

const SUIT_HATCH_ANGLES: Record<string, [number, number]> = {
  Wands: [36, -34],
  Cups: [28, -42],
  Swords: [45, -45],
  Disks: [32, -32],
};

/**
 * Resolve deterministic woodblock hatching & white-gold foil filigree geometry
 * for any card in Deco · Tarot 78.
 */
export function getThothFoilConfig(
  suit: string,
  rankValue: number,
  isMajorArcana = false
): ThothFoilConfig {
  if (isMajorArcana) {
    const m = MAJOR_COMPOSITION_MAP[rankValue] ?? MAJOR_COMPOSITION_MAP[0];
    return {
      category: 'major',
      centerX: m.cx,
      centerY: m.cy,
      hatchAngleA: m.angleA,
      hatchAngleB: m.angleB,
      rayCount: m.rays,
      safeZone: {
        cx: 90,
        cy: m.safeCy,
        rx: m.safeRx,
        ry: m.safeRy,
      },
      foilStrokeWidth: DECO_FOIL_EDITION.hairlineWidth,
      hatchOpacity: 0.11,
      astrolabeRadius: m.radius,
      hasDoubleRing: true,
      cornerNotch: 10,
    };
  }

  const [angleA, angleB] = SUIT_HATCH_ANGLES[suit] ?? [36, -36];

  if (rankValue >= 11) {
    const c = COURT_COMPOSITION_MAP[`${suit}-${rankValue}`] ?? {
      cx: 90,
      cy: 92,
      headX: 90,
      headY: 80,
    };
    return {
      category: 'court',
      centerX: c.cx,
      centerY: c.cy,
      hatchAngleA: angleA,
      hatchAngleB: angleB,
      rayCount: 12,
      safeZone: {
        cx: c.headX,
        cy: c.headY + 12,
        rx: 34,
        ry: 42,
      },
      foilStrokeWidth: DECO_FOIL_EDITION.hairlineWidth,
      hatchOpacity: 0.14,
      astrolabeRadius: 62,
      hasDoubleRing: true,
      cornerNotch: 9,
    };
  }

  if (rankValue === 1) {
    const a = ACE_COMPOSITION_MAP[suit] ?? ACE_COMPOSITION_MAP.Wands;
    return {
      category: 'ace',
      centerX: 90,
      centerY: a.cy,
      hatchAngleA: angleA,
      hatchAngleB: angleB,
      rayCount: a.rays,
      safeZone: {
        cx: 90,
        cy: a.cy + 4,
        rx: a.safeRx,
        ry: a.safeRy,
      },
      foilStrokeWidth: DECO_FOIL_EDITION.hairlineWidth,
      hatchOpacity: 0.15,
      astrolabeRadius: a.radius,
      hasDoubleRing: true,
      cornerNotch: 9,
    };
  }

  // Minor Arcana titled pips (2–10)
  return {
    category: 'pip',
    centerX: 90,
    centerY: 129,
    hatchAngleA: angleA,
    hatchAngleB: angleB,
    rayCount: 8,
    safeZone: {
      cx: 90,
      cy: 129,
      rx: 38,
      ry: 58,
    },
    foilStrokeWidth: DECO_FOIL_EDITION.hairlineWidth,
    hatchOpacity: 0.12,
    astrolabeRadius: 57,
    hasDoubleRing: true,
    cornerNotch: 8,
  };
}

/**
 * Generates radial sun-ray line segments extending cleanly from outside a
 * breathing hub toward the inner octagonal frame perimeter.
 */
export function buildRadialRaySegments(
  centerX: number,
  centerY: number,
  rayCount: number,
  innerRadius: number,
  outerRadius: number
): Array<{ x1: number; y1: number; x2: number; y2: number; isCardinal: boolean }> {
  const safeCount = Math.max(4, Math.min(24, Math.round(rayCount)));
  const out: Array<{ x1: number; y1: number; x2: number; y2: number; isCardinal: boolean }> = [];
  for (let i = 0; i < safeCount; i++) {
    const deg = (i * 360) / safeCount;
    const rad = (deg * Math.PI) / 180;
    const isCardinal = deg % 90 === 0;
    out.push({
      x1: Number((centerX + Math.cos(rad) * innerRadius).toFixed(2)),
      y1: Number((centerY + Math.sin(rad) * innerRadius).toFixed(2)),
      x2: Number((centerX + Math.cos(rad) * outerRadius).toFixed(2)),
      y2: Number((centerY + Math.sin(rad) * outerRadius).toFixed(2)),
      isCardinal,
    });
  }
  return out;
}

/**
 * Builds the signature octagonal meridian wire echoing the Solar Lithograph back,
 * sized cleanly inside the 180×258 inner art frame.
 */
export function buildOctagonPoints(
  width = 180,
  height = 258,
  inset = 8,
  chamfer = 34
): string {
  const l = inset;
  const r = width - inset;
  const t = inset;
  const b = height - inset;
  const c = chamfer;
  return [
    `${l + c},${t}`,
    `${r - c},${t}`,
    `${r},${t + c}`,
    `${r},${b - c}`,
    `${r - c},${b}`,
    `${l + c},${b}`,
    `${l},${b - c}`,
    `${l},${t + c}`,
  ].join(' ');
}

/**
 * Builds stepped corner brackets (4 corners) echoing the Solar Lithograph card back.
 */
export function buildNotchedCornerPaths(
  width = 180,
  height = 258,
  inset = 4,
  arm = 16,
  step = 4.5
): string[] {
  const l = inset;
  const r = width - inset;
  const t = inset;
  const b = height - inset;
  return [
    `M ${l} ${t + arm} V ${t + step} H ${l + step} V ${t} H ${l + arm}`,
    `M ${r - arm} ${t} H ${r - step} V ${t + step} H ${r} V ${t + arm}`,
    `M ${r} ${b - arm} V ${b - step} H ${r - step} V ${b} H ${r - arm}`,
    `M ${l + arm} ${b} H ${l + step} V ${b - step} H ${l} V ${b - arm}`,
  ];
}
