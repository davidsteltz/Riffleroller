import type { DieFinish } from './diceEngine';
import type { TableAcousticSurface } from './soundEngine';

export type DieBounceVariant = 'ivory' | 'brass' | 'obsidian' | 'classic';

export interface CardLandingJitter {
  xPx: number;
  yPx: number;
  rotateDeg: number;
}

export interface CardDealTiming {
  durationMs: number;
  staggerMs: number;
  delayMs: number;
}

export interface ImpactDustMote {
  id: string;
  originX: number;
  originY: number;
  dxPx: number;
  dyPx: number;
  sizePx: number;
  opacity: number;
  ring: boolean;
}

export interface SurfaceAudioTuning {
  /** Cutoff multiplier applied to card slides/deals/flips */
  cardCutoffMult: number;
  /** High-shelf air gain scale */
  airMult: number;
  /** Softness boost on brushed felts */
  feltWarmthMult: number;
}

export const MAX_IMPACT_DUST_MOTES = 12;

function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededUnit(seed: string, salt: number): number {
  const h = hashString(`${seed}#${salt}`);
  return (h % 10000) / 10000;
}

/**
 * Computes subtle human micro-offset jitter (±1–2px translate, ±0.5–1.5deg rotation)
 * for cards landing in spreads, discards, or messy piles.
 * Returns zeroed offsets when strict alignment or reduced motion is active.
 */
export function computeCardLandingJitter(
  seed: string,
  options: { aligned?: boolean; reducedMotion?: boolean; strength?: number } = {}
): CardLandingJitter {
  const { aligned = false, reducedMotion = false, strength = 1 } = options;
  if (aligned || reducedMotion) {
    return { xPx: 0, yPx: 0, rotateDeg: 0 };
  }

  const u1 = seededUnit(seed, 11);
  const u2 = seededUnit(seed, 29);
  const u3 = seededUnit(seed, 47);

  const clampedStrength = Math.max(0.25, Math.min(1.25, strength));
  // Range ~±(1..2)px without collapsing too close to 0
  const signX = u1 >= 0.5 ? 1 : -1;
  const signY = u2 >= 0.5 ? 1 : -1;
  const signR = u3 >= 0.5 ? 1 : -1;

  const magX = (1.0 + (u1 * 2 - Math.floor(u1 * 2)) * 0.95) * clampedStrength;
  const magY = (0.95 + (u2 * 2 - Math.floor(u2 * 2)) * 0.9) * clampedStrength;
  const magR = (0.52 + (u3 * 2 - Math.floor(u3 * 2)) * 0.92) * clampedStrength;

  return {
    xPx: Number((signX * Math.min(2, magX)).toFixed(2)),
    yPx: Number((signY * Math.min(2, magY)).toFixed(2)),
    rotateDeg: Number((signR * Math.min(1.5, magR)).toFixed(2)),
  };
}

/**
 * Returns brisk card-deal arc timing (~180–250ms flight, ~45–65ms stagger)
 * dynamically compressed if a batch exceeds ~9 items so deals always settle under 1 second.
 */
export function getCardDealTiming(
  index: number,
  totalCount: number,
  reducedMotion = false
): CardDealTiming {
  if (reducedMotion) {
    return { durationMs: 0, staggerMs: 0, delayMs: 0 };
  }
  const safeTotal = Math.max(1, totalCount);
  const safeIndex = Math.max(0, index);
  const durationMs = 210;
  // Target max total batch end around 880ms so full spreads & 9-Card Golf stay <1s
  const maxStaggerBudgetMs = Math.max(0, 680);
  const idealStagger = 54;
  const staggerMs =
    safeTotal <= 1
      ? 0
      : Math.max(24, Math.min(62, Math.floor(Math.min(idealStagger, maxStaggerBudgetMs / (safeTotal - 1)))));

  return {
    durationMs,
    staggerMs,
    delayMs: Math.min(maxStaggerBudgetMs, safeIndex * staggerMs),
  };
}

/**
 * Maps die material preset / finish to physical bounce curve variant.
 */
export function getDieBounceVariant(
  finish: DieFinish,
  materialPreset: 'mixed' | 'ivory' | 'brass' | 'obsidian' = 'mixed'
): DieBounceVariant {
  if (materialPreset === 'ivory') return 'ivory';
  if (materialPreset === 'brass') return 'brass';
  if (materialPreset === 'obsidian') return 'obsidian';
  if (finish === 'ivory') return 'ivory';
  if (finish === 'obsidian') return 'obsidian';
  return 'classic';
}

/**
 * Returns CSS bounce class for DieVisual.
 */
export function getDieBounceClassName(variant: DieBounceVariant): string {
  switch (variant) {
    case 'ivory':
      return 'die-bounce-ivory';
    case 'brass':
      return 'die-bounce-brass';
    case 'obsidian':
      return 'die-bounce-obsidian';
    default:
      return 'die-bounce-hop';
  }
}

/**
 * Surface acoustic brightness & warmth modifiers used across tactile audio cues.
 */
export function getSurfaceAudioTuning(surface: TableAcousticSurface): SurfaceAudioTuning {
  switch (surface) {
    case 'leather':
      return {
        cardCutoffMult: 1.24,
        airMult: 1.15,
        feltWarmthMult: 0.9,
      };
    case 'velvet':
      return {
        cardCutoffMult: 0.78,
        airMult: 0.74,
        feltWarmthMult: 1.18,
      };
    case 'wood':
      return {
        cardCutoffMult: 1.32,
        airMult: 1.2,
        feltWarmthMult: 0.84,
      };
    case 'stone':
      return {
        cardCutoffMult: 1.42,
        airMult: 1.26,
        feltWarmthMult: 0.76,
      };
    default:
      return {
        cardCutoffMult: 0.94,
        airMult: 0.92,
        feltWarmthMult: 1.06,
      };
  }
}

/**
 * Emits 2–4 ultra-faint edge dust motes strictly on high-velocity tabletop impacts
 * (slapped cards, hard die casts, snapped/toppled domino hits), enforcing a strict cap.
 */
export function createImpactDustMotes(
  originX: number,
  originY: number,
  velocity: number,
  existing: readonly ImpactDustMote[],
  options: {
    reducedMotion?: boolean;
    seed?: string;
    includeRing?: boolean;
    radiusPx?: number;
  } = {}
): ImpactDustMote[] {
  const {
    reducedMotion = false,
    seed = `${Math.round(originX)}-${Math.round(originY)}`,
    includeRing = true,
    radiusPx = 18,
  } = options;

  if (reducedMotion || velocity < 0.55) {
    return [...existing];
  }

  const clampedVel = Math.max(0.55, Math.min(1.2, velocity));
  const desiredCount = clampedVel >= 0.85 ? 4 : clampedVel >= 0.7 ? 3 : 2;
  const fresh: ImpactDustMote[] = [];

  for (let i = 0; i < desiredCount; i++) {
    const angleUnit = seededUnit(seed, i * 13 + 3);
    const distUnit = seededUnit(seed, i * 17 + 7);
    const angle = angleUnit * Math.PI * 2 + (i * Math.PI) / desiredCount;
    const dist = radiusPx * (0.7 + distUnit * 0.65) * clampedVel;
    fresh.push({
      id: `${seed}-${i}-${Math.round(clampedVel * 100)}`,
      originX,
      originY,
      dxPx: Number((Math.cos(angle) * dist).toFixed(1)),
      dyPx: Number((Math.sin(angle) * dist).toFixed(1)),
      sizePx: Number((1.6 + distUnit * 1.4).toFixed(1)),
      opacity: Number((0.18 + (clampedVel - 0.55) * 0.22).toFixed(2)),
      ring: includeRing && i === 0,
    });
  }

  const combined = [...existing, ...fresh];
  if (combined.length <= MAX_IMPACT_DUST_MOTES) {
    return combined;
  }
  return combined.slice(combined.length - MAX_IMPACT_DUST_MOTES);
}
