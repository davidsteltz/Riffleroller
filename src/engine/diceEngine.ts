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
  { id: 'farkle-6d6', label: '6d6 Pool', description: 'Six-die pool for classic parlor dice games', dice: [6, 6, 6, 6, 6, 6] },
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
 * Aspect-aware overlap check for the wide (~3.2:1) felt dice arena.
 * Ensures ~10% horizontal (~105px) and ~27% vertical (~90px) clearance.
 */
function normalizedDieDistance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot((a.x - b.x) / 10, (a.y - b.y) / 27);
}

/**
 * Computes tidy non-overlapping base coordinates inside the felt tray (12..88% x, 20..80% y).
 */
export function computeTidySlot(index: number, total: number): { x: number; y: number } {
  const cols = total <= 4 ? total : total <= 8 ? Math.ceil(total / 2) : 4;
  const rows = Math.ceil(total / cols);
  const col = index % cols;
  const row = Math.floor(index / cols);

  const xSpacing = cols === 1 ? 0 : Math.min(21, 74 / (cols - 1));
  const ySpacing = rows === 1 ? 0 : rows === 2 ? 40 : 29;

  const rowCount = row === rows - 1 ? total - row * cols : cols;
  const rowStartX = 50 - ((rowCount - 1) * xSpacing) / 2;
  const startY = 50 - ((rows - 1) * ySpacing) / 2;

  return {
    x: Number((rowStartX + col * xSpacing).toFixed(1)),
    y: Number((startY + row * ySpacing).toFixed(1)),
  };
}

/**
 * Appends a new die to an existing pool without stacking it on top of any existing die.
 */
export function appendDieToPool(
  pool: DieInstance[],
  sides: DieSides,
  rng: () => number = Math.random
): DieInstance[] {
  const nextTotal = pool.length + 1;
  const die = createDie(sides, pool.length, nextTotal, rng);

  if (pool.length === 0) {
    return [die];
  }

  const preferred = { x: die.x, y: die.y };
  const collides = (pos: { x: number; y: number }) =>
    pool.some((existing) => normalizedDieDistance(existing, pos) < 1);

  if (!collides(preferred)) {
    return [...pool, die];
  }

  // Try all tidy slots for nextTotal first, then a fine felt grid, picking the clearest spot
  const candidates: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < nextTotal; i++) {
    candidates.push(computeTidySlot(i, nextTotal));
  }
  for (const y of [24, 50, 76, 36, 64]) {
    for (let x = 14; x <= 86; x += 8) {
      candidates.push({ x, y });
    }
  }

  let bestPos = preferred;
  let bestMinDist = -1;
  for (const cand of candidates) {
    let minDist = Infinity;
    for (const existing of pool) {
      const d = normalizedDieDistance(existing, cand);
      if (d < minDist) minDist = d;
    }
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      bestPos = cand;
    }
  }

  return [
    ...pool,
    {
      ...die,
      x: Number(bestPos.x.toFixed(1)),
      y: Number(bestPos.y.toFixed(1)),
    },
  ];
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
    let bestFallbackDist = -1;

    // Try scattered placements with aspect-aware collision avoidance so dice don't stack
    const spreadX = 5 + energy * 11;
    const spreadY = 4 + energy * 10;
    for (let attempt = 0; attempt < 24; attempt++) {
      const rx = attempt === 0 ? base.x : Math.max(12, Math.min(88, base.x + (rng() - 0.5) * spreadX * 2));
      const ry = attempt === 0 ? base.y : Math.max(20, Math.min(80, base.y + (rng() - 0.5) * spreadY * 2));
      let minDist = Infinity;
      for (const p of placed) {
        const d = normalizedDieDistance(p, { x: rx, y: ry });
        if (d < minDist) minDist = d;
      }
      if (minDist >= 1) {
        candidateX = rx;
        candidateY = ry;
        break;
      }
      if (minDist > bestFallbackDist) {
        bestFallbackDist = minDist;
        candidateX = rx;
        candidateY = ry;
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

export type DiceRollRule = 'sum' | 'advantage' | 'disadvantage' | 'drop-lowest';

export function rerollSingleDie(
  pool: DieInstance[],
  dieId: string,
  rng: () => number = Math.random
): DieInstance[] {
  return pool.map((die) => {
    if (die.id !== dieId) return die;
    const finalAngle = Math.round((rng() - 0.5) * 32);
    return {
      ...die,
      held: false,
      value: rollDieFace(die.sides, rng),
      rotation: die.rotation + 360 + finalAngle,
    };
  });
}

export interface DiceSummary {
  total: number;
  keptTotal: number;
  finalTotal: number;
  modifier: number;
  rule: DiceRollRule;
  droppedIds: string[];
  count: number;
  heldCount: number;
  highest: number;
  lowest: number;
  notation: string;
}

export interface SummarizeDiceOptions {
  rule?: DiceRollRule;
  modifier?: number;
}

export function clampDiceModifier(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.max(-99, Math.min(99, Math.trunc(raw)));
}

export function summarizeDicePool(pool: DieInstance[], options: SummarizeDiceOptions = {}): DiceSummary {
  const rule: DiceRollRule = options.rule ?? 'sum';
  const modifier = clampDiceModifier(options.modifier ?? 0);

  if (pool.length === 0) {
    return {
      total: 0,
      keptTotal: 0,
      finalTotal: modifier,
      modifier,
      rule,
      droppedIds: [],
      count: 0,
      heldCount: 0,
      highest: 0,
      lowest: 0,
      notation: 'Empty tray',
    };
  }

  let total = 0;
  let heldCount = 0;
  let highest = -Infinity;
  let lowest = Infinity;
  let highestIdx = 0;
  let lowestIdx = 0;
  const grouped = new Map<DieSides, number>();

  for (let i = 0; i < pool.length; i++) {
    const die = pool[i];
    total += die.value;
    if (die.held) heldCount++;
    if (die.value > highest) {
      highest = die.value;
      highestIdx = i;
    }
    if (die.value < lowest) {
      lowest = die.value;
      lowestIdx = i;
    }
    grouped.set(die.sides, (grouped.get(die.sides) ?? 0) + 1);
  }

  const droppedIds: string[] = [];
  if (pool.length > 1) {
    if (rule === 'advantage') {
      for (let i = 0; i < pool.length; i++) {
        if (i !== highestIdx) droppedIds.push(pool[i].id);
      }
    } else if (rule === 'disadvantage') {
      for (let i = 0; i < pool.length; i++) {
        if (i !== lowestIdx) droppedIds.push(pool[i].id);
      }
    } else if (rule === 'drop-lowest') {
      droppedIds.push(pool[lowestIdx].id);
    }
  }

  const droppedSet = new Set(droppedIds);
  let keptTotal = 0;
  for (const die of pool) {
    if (!droppedSet.has(die.id)) keptTotal += die.value;
  }

  const finalTotal = keptTotal + modifier;

  const notation = Array.from(grouped.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([sides, qty]) => `${qty}d${sides}`)
    .join(' + ');

  return {
    total,
    keptTotal,
    finalTotal,
    modifier,
    rule,
    droppedIds,
    count: pool.length,
    heldCount,
    highest,
    lowest,
    notation,
  };
}
