export type StandardDieSides = 4 | 6 | 8 | 10 | 12 | 20 | 100;
export type DieSides = number;

export const MIN_CUSTOM_SIDES = 2;
export const MAX_CUSTOM_SIDES = 1000;

export function sanitizeDieSides(raw: number): number | null {
  if (!Number.isFinite(raw)) return null;
  const rounded = Math.trunc(raw);
  if (rounded !== raw) return null;
  if (rounded < MIN_CUSTOM_SIDES || rounded > MAX_CUSTOM_SIDES) return null;
  return rounded;
}

export interface DieInstance {
  id: string;
  sides: DieSides;
  value: number;
  held: boolean;
  /** Visual arena coordinates in normalized percentage (12..88) */
  x: number;
  y: number;
  /** Rotation in degrees for natural tabletop scatter */
  rotation: number;
  /** Distinct resin finish palette per die type */
  finish: DieFinish;
}

export type DieFinish = 'ivory' | 'emerald' | 'obsidian' | 'amber' | 'crimson' | 'slate' | 'cobalt' | 'plum';

export interface DicePreset {
  id: string;
  label: string;
  description: string;
  dice: DieSides[];
}

export const DIE_TYPES: Array<{ sides: DieSides; label: string; finish: DieFinish }> = [
  { sides: 4, label: 'd4', finish: 'amber' },
  { sides: 6, label: 'd6', finish: 'ivory' },
  { sides: 8, label: 'd8', finish: 'emerald' },
  { sides: 10, label: 'd10', finish: 'cobalt' },
  { sides: 12, label: 'd12', finish: 'crimson' },
  { sides: 20, label: 'd20', finish: 'obsidian' },
  { sides: 100, label: 'd100', finish: 'slate' },
];

export const DICE_PRESETS: DicePreset[] = [
  { id: 'classic-2d6', label: '2d6 Classic', description: 'Pair of parlor six-siders', dice: [6, 6] },
  { id: 'rpg-set', label: 'RPG Full Set', description: 'd4, d6, d8, d10, d12, d20', dice: [4, 6, 8, 10, 12, 20] },
  { id: 'farkle-6d6', label: '6d6 Pool', description: 'Six-die pool for Farkle & Yahtzee', dice: [6, 6, 6, 6, 6, 6] },
  { id: 'advantage', label: '2d20 Advantage', description: 'Dual twenty-sided check', dice: [20, 20] },
  { id: 'percentile', label: 'd100 + d20', description: 'Percentile & fate check', dice: [100, 20] },
];

let dieCounter = 1;

export function getFinishForSides(sides: DieSides): DieFinish {
  return DIE_TYPES.find((d) => d.sides === sides)?.finish ?? 'plum';
}

export function createDie(sides: DieSides, index = 0, total = 1, rng: () => number = Math.random): DieInstance {
  const safeSides = sanitizeDieSides(sides) ?? 6;
  const pos = computeTidySlot(index, Math.max(1, total));
  return {
    id: `die-${safeSides}-${dieCounter++}`,
    sides: safeSides,
    value: rollDieFace(safeSides, rng),
    held: false,
    x: pos.x,
    y: pos.y,
    rotation: Math.round((rng() - 0.5) * 18),
    finish: getFinishForSides(safeSides),
  };
}

export function createDiceFromSides(sidesList: DieSides[], rng: () => number = Math.random): DieInstance[] {
  return sidesList.map((sides, index) => createDie(sides, index, sidesList.length, rng));
}

export function rollDieFace(sides: DieSides, rng: () => number = Math.random): number {
  return Math.floor(rng() * sides) + 1;
}

/**
 * Computes tidy non-overlapping base coordinates inside the felt tray (16..84%).
 */
export function computeTidySlot(index: number, total: number): { x: number; y: number } {
  const cols = total <= 3 ? total : total <= 6 ? 3 : 4;
  const rows = Math.ceil(total / cols);
  const col = index % cols;
  const row = Math.floor(index / cols);

  const xSpacing = cols === 1 ? 0 : Math.min(22, 68 / (cols - 1));
  const ySpacing = rows === 1 ? 0 : Math.min(28, 56 / (rows - 1));

  const rowCount = row === rows - 1 ? total - row * cols : cols;
  const rowStartX = 50 - ((rowCount - 1) * xSpacing) / 2;
  const startY = 50 - ((rows - 1) * ySpacing) / 2;

  return {
    x: Number((rowStartX + col * xSpacing).toFixed(1)),
    y: Number((startY + row * ySpacing).toFixed(1)),
  };
}

/**
 * Rolls all unheld dice using the user's accumulated shake energy (0..1) to influence
 * tabletop scatter spread and rotation, while keeping every held die untouched.
 */
export function castDicePool(
  pool: DieInstance[],
  shakeEnergy = 0.7,
  rng: () => number = Math.random
): DieInstance[] {
  const energy = Math.min(1, Math.max(0.15, shakeEnergy));
  const placed: Array<{ x: number; y: number }> = pool
    .filter((d) => d.held)
    .map((d) => ({ x: d.x, y: d.y }));

  return pool.map((die, idx) => {
    if (die.held) {
      return { ...die };
    }

    const base = computeTidySlot(idx, pool.length);
    let candidateX = base.x;
    let candidateY = base.y;

    // Try scattered placements with collision avoidance so dice don't stack on top of each other
    const spread = 6 + energy * 14;
    for (let attempt = 0; attempt < 18; attempt++) {
      const rx = Math.max(13, Math.min(87, base.x + (rng() - 0.5) * spread * 2));
      const ry = Math.max(18, Math.min(82, base.y + (rng() - 0.5) * spread * 1.6));
      const tooClose = placed.some((p) => Math.hypot(p.x - rx, p.y - ry) < 13);
      if (!tooClose) {
        candidateX = rx;
        candidateY = ry;
        break;
      }
    }

    placed.push({ x: candidateX, y: candidateY });

    const spinTurns = Math.round(1 + energy * 3) * 360;
    const finalAngle = Math.round((rng() - 0.5) * (16 + energy * 28));

    return {
      ...die,
      value: rollDieFace(die.sides, rng),
      x: Number(candidateX.toFixed(1)),
      y: Number(candidateY.toFixed(1)),
      rotation: die.rotation + spinTurns + finalAngle,
    };
  });
}

export interface DiceSummary {
  total: number;
  count: number;
  heldCount: number;
  highest: number;
  lowest: number;
  notation: string;
}

export function summarizeDicePool(pool: DieInstance[]): DiceSummary {
  if (pool.length === 0) {
    return { total: 0, count: 0, heldCount: 0, highest: 0, lowest: 0, notation: 'Empty tray' };
  }

  let total = 0;
  let heldCount = 0;
  let highest = -Infinity;
  let lowest = Infinity;
  const grouped = new Map<DieSides, number>();

  for (const die of pool) {
    total += die.value;
    if (die.held) heldCount++;
    if (die.value > highest) highest = die.value;
    if (die.value < lowest) lowest = die.value;
    grouped.set(die.sides, (grouped.get(die.sides) ?? 0) + 1);
  }

  const notation = Array.from(grouped.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([sides, qty]) => `${qty}d${sides}`)
    .join(' + ');

  return {
    total,
    count: pool.length,
    heldCount,
    highest,
    lowest,
    notation,
  };
}
