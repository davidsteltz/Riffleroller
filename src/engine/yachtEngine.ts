import { createDiceFromSides, type DieInstance } from './diceEngine';

export type YachtRuleset = 'classic' | 'modern';

export type YachtCategoryId =
  | 'ones'
  | 'twos'
  | 'threes'
  | 'fours'
  | 'fives'
  | 'sixes'
  | 'three_of_a_kind'
  | 'four_of_a_kind'
  | 'full_house'
  | 'little_straight'
  | 'big_straight'
  | 'small_straight'
  | 'large_straight'
  | 'choice'
  | 'chance'
  | 'yacht';

export interface YachtCategoryMeta {
  id: YachtCategoryId;
  label: string;
  hint: string;
  section: 'upper' | 'lower';
  upperFace?: 1 | 2 | 3 | 4 | 5 | 6;
}

export const UPPER_YACHT_CATEGORIES: readonly YachtCategoryMeta[] = [
  { id: 'ones', label: 'Ones', hint: 'Sum of all 1s', section: 'upper', upperFace: 1 },
  { id: 'twos', label: 'Twos', hint: 'Sum of all 2s', section: 'upper', upperFace: 2 },
  { id: 'threes', label: 'Threes', hint: 'Sum of all 3s', section: 'upper', upperFace: 3 },
  { id: 'fours', label: 'Fours', hint: 'Sum of all 4s', section: 'upper', upperFace: 4 },
  { id: 'fives', label: 'Fives', hint: 'Sum of all 5s', section: 'upper', upperFace: 5 },
  { id: 'sixes', label: 'Sixes', hint: 'Sum of all 6s', section: 'upper', upperFace: 6 },
];

export const CLASSIC_LOWER_CATEGORIES: readonly YachtCategoryMeta[] = [
  { id: 'full_house', label: 'Full House', hint: 'Three of a kind + a pair (sum of all 5)', section: 'lower' },
  { id: 'four_of_a_kind', label: 'Four of a Kind', hint: 'At least four matching (sum of the four)', section: 'lower' },
  { id: 'little_straight', label: 'Little Straight', hint: '1–2–3–4–5 (30 pts)', section: 'lower' },
  { id: 'big_straight', label: 'Big Straight', hint: '2–3–4–5–6 (30 pts)', section: 'lower' },
  { id: 'choice', label: 'Choice', hint: 'Sum of all 5 dice', section: 'lower' },
  { id: 'yacht', label: 'Yacht', hint: 'Five of a kind (50 pts)', section: 'lower' },
];

export const MODERN_LOWER_CATEGORIES: readonly YachtCategoryMeta[] = [
  { id: 'three_of_a_kind', label: 'Three of a Kind', hint: 'Three matching (sum of all 5)', section: 'lower' },
  { id: 'four_of_a_kind', label: 'Four of a Kind', hint: 'Four matching (sum of all 5)', section: 'lower' },
  { id: 'full_house', label: 'Full House', hint: 'Three of a kind + a pair (25 pts)', section: 'lower' },
  { id: 'small_straight', label: 'Small Straight', hint: 'Any four in sequence (30 pts)', section: 'lower' },
  { id: 'large_straight', label: 'Large Straight', hint: 'Five in sequence (40 pts)', section: 'lower' },
  { id: 'chance', label: 'Chance', hint: 'Sum of all 5 dice', section: 'lower' },
  { id: 'yacht', label: 'Yacht', hint: 'Five of a kind (50 pts)', section: 'lower' },
];

export function getYachtCategories(ruleset: YachtRuleset): readonly YachtCategoryMeta[] {
  return ruleset === 'modern'
    ? [...UPPER_YACHT_CATEGORIES, ...MODERN_LOWER_CATEGORIES]
    : [...UPPER_YACHT_CATEGORIES, ...CLASSIC_LOWER_CATEGORIES];
}

export interface YachtState {
  ruleset: YachtRuleset;
  scores: Partial<Record<YachtCategoryId, number>>;
  rollsUsed: number; // 0..3
  turnNumber: number;
  yachtBonusCount: number;
  lastScoredCategory: YachtCategoryId | null;
  completed: boolean;
}

export interface YachtTotals {
  upperSubtotal: number;
  upperBonus: number;
  lowerSubtotal: number;
  yachtBonusPoints: number;
  grandTotal: number;
  scoredCount: number;
  totalCategories: number;
}

export interface YachtHighScores {
  classic: number | null;
  modern: number | null;
}

const YACHT_SESSION_KEY = 'riffleroller-yacht-session-v1';
const YACHT_HIGHSCORES_KEY = 'riffleroller-yacht-highscores-v1';

export function createInitialYachtState(ruleset: YachtRuleset = 'classic'): YachtState {
  return {
    ruleset,
    scores: {},
    rollsUsed: 0,
    turnNumber: 1,
    yachtBonusCount: 0,
    lastScoredCategory: null,
    completed: false,
  };
}

/** Create a cleanly spaced 5d6 pool for Yacht play */
export function createYachtDicePool(): DieInstance[] {
  const pool = createDiceFromSides([6, 6, 6, 6, 6]);
  const xSlots = [18, 34, 50, 66, 82];
  const yOffsets = [47, 54, 46, 54, 48];
  const rots = [-7, 5, -3, 8, -5];
  return pool.map((d, idx) => ({
    ...d,
    held: false,
    x: xSlots[idx] ?? 50,
    y: yOffsets[idx] ?? 50,
    rotation: rots[idx] ?? 0,
  }));
}

export function isFiveOfAKind(values: readonly number[]): boolean {
  if (values.length !== 5) return false;
  return values.every((v) => v === values[0]);
}

function getFaceCounts(values: readonly number[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const v of values) {
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return counts;
}

/**
 * Pure scoring function for both Classic Yacht (12 boxes) and Modern Ledger (13 boxes).
 */
export function scoreYachtCategory(
  category: YachtCategoryId,
  values: readonly number[],
  ruleset: YachtRuleset,
  existingScores?: Partial<Record<YachtCategoryId, number>>
): number {
  if (values.length !== 5) return 0;
  const sumAll = values.reduce((acc, v) => acc + v, 0);
  const counts = getFaceCounts(values);
  const countList = Array.from(counts.values()).sort((a, b) => b - a);
  const uniqueSorted = Array.from(counts.keys()).sort((a, b) => a - b);
  const uniqueKey = uniqueSorted.join(',');
  const fiveKind = isFiveOfAKind(values);
  const jokerActive =
    ruleset === 'modern' && fiveKind && existingScores?.yacht === 50;

  switch (category) {
    case 'ones':
      return (counts.get(1) ?? 0) * 1;
    case 'twos':
      return (counts.get(2) ?? 0) * 2;
    case 'threes':
      return (counts.get(3) ?? 0) * 3;
    case 'fours':
      return (counts.get(4) ?? 0) * 4;
    case 'fives':
      return (counts.get(5) ?? 0) * 5;
    case 'sixes':
      return (counts.get(6) ?? 0) * 6;

    case 'three_of_a_kind':
      return countList[0] >= 3 ? sumAll : 0;

    case 'four_of_a_kind': {
      for (const [face, cnt] of counts.entries()) {
        if (cnt >= 4) {
          // Classic Yacht scores sum of the four matching dice; Modern Ledger scores sum of all five
          return ruleset === 'classic' ? face * 4 : sumAll;
        }
      }
      return 0;
    }

    case 'full_house': {
      const isStrictFullHouse = countList.length === 2 && countList[0] === 3 && countList[1] === 2;
      if (ruleset === 'classic') {
        return isStrictFullHouse ? sumAll : 0;
      }
      return isStrictFullHouse || jokerActive ? 25 : 0;
    }

    case 'little_straight':
      return uniqueKey === '1,2,3,4,5' ? 30 : 0;

    case 'big_straight':
      return uniqueKey === '2,3,4,5,6' ? 30 : 0;

    case 'small_straight': {
      if (jokerActive) return 30;
      const hasRun =
        (counts.has(1) && counts.has(2) && counts.has(3) && counts.has(4)) ||
        (counts.has(2) && counts.has(3) && counts.has(4) && counts.has(5)) ||
        (counts.has(3) && counts.has(4) && counts.has(5) && counts.has(6));
      return hasRun ? 30 : 0;
    }

    case 'large_straight': {
      if (jokerActive) return 40;
      return uniqueKey === '1,2,3,4,5' || uniqueKey === '2,3,4,5,6' ? 40 : 0;
    }

    case 'choice':
    case 'chance':
      return sumAll;

    case 'yacht':
      return fiveKind ? 50 : 0;

    default:
      return 0;
  }
}

export function computeYachtTotals(state: YachtState): YachtTotals {
  const categories = getYachtCategories(state.ruleset);
  let upperSubtotal = 0;
  let lowerSubtotal = 0;
  let scoredCount = 0;

  for (const cat of categories) {
    const val = state.scores[cat.id];
    if (typeof val === 'number') {
      scoredCount += 1;
      if (cat.section === 'upper') {
        upperSubtotal += val;
      } else {
        lowerSubtotal += val;
      }
    }
  }

  const upperBonus = state.ruleset === 'modern' && upperSubtotal >= 63 ? 35 : 0;
  const yachtBonusPoints = state.ruleset === 'modern' ? state.yachtBonusCount * 100 : 0;
  const grandTotal = upperSubtotal + upperBonus + lowerSubtotal + yachtBonusPoints;

  return {
    upperSubtotal,
    upperBonus,
    lowerSubtotal,
    yachtBonusPoints,
    grandTotal,
    scoredCount,
    totalCategories: categories.length,
  };
}

export function commitYachtScore(
  state: YachtState,
  category: YachtCategoryId,
  diceValues: readonly number[]
): { nextState: YachtState; points: number; earnedYachtBonus: boolean } {
  if (state.completed || state.rollsUsed === 0 || state.scores[category] !== undefined) {
    return { nextState: state, points: 0, earnedYachtBonus: false };
  }

  const points = scoreYachtCategory(category, diceValues, state.ruleset, state.scores);
  const earnedYachtBonus =
    state.ruleset === 'modern' &&
    state.scores.yacht === 50 &&
    isFiveOfAKind(diceValues);

  const nextScores: Partial<Record<YachtCategoryId, number>> = {
    ...state.scores,
    [category]: points,
  };
  const categories = getYachtCategories(state.ruleset);
  const scoredCount = categories.reduce(
    (acc, cat) => acc + (typeof nextScores[cat.id] === 'number' ? 1 : 0),
    0
  );
  const completed = scoredCount >= categories.length;

  return {
    nextState: {
      ...state,
      scores: nextScores,
      rollsUsed: 0,
      turnNumber: completed ? categories.length : scoredCount + 1,
      yachtBonusCount: state.yachtBonusCount + (earnedYachtBonus ? 1 : 0),
      lastScoredCategory: category,
      completed,
    },
    points,
    earnedYachtBonus,
  };
}

export function loadYachtHighScores(): YachtHighScores {
  try {
    const raw = window.localStorage.getItem(YACHT_HIGHSCORES_KEY);
    if (!raw) return { classic: null, modern: null };
    const parsed = JSON.parse(raw) as Partial<YachtHighScores>;
    return {
      classic: typeof parsed.classic === 'number' && Number.isFinite(parsed.classic) ? parsed.classic : null,
      modern: typeof parsed.modern === 'number' && Number.isFinite(parsed.modern) ? parsed.modern : null,
    };
  } catch {
    return { classic: null, modern: null };
  }
}

export function saveYachtHighScores(highs: YachtHighScores): void {
  try {
    window.localStorage.setItem(YACHT_HIGHSCORES_KEY, JSON.stringify(highs));
  } catch {
    // ignore storage errors
  }
}

export function loadYachtSession(): { state: YachtState; dice: DieInstance[] } | null {
  try {
    const raw = window.localStorage.getItem(YACHT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: YachtState; dice?: DieInstance[] };
    if (!parsed.state || !Array.isArray(parsed.dice) || parsed.dice.length !== 5) {
      return null;
    }
    const ruleset: YachtRuleset = parsed.state.ruleset === 'modern' ? 'modern' : 'classic';
    const validDice = parsed.dice.every(
      (d) => d && d.sides === 6 && typeof d.value === 'number' && d.value >= 1 && d.value <= 6
    );
    if (!validDice) return null;
    return {
      state: {
        ruleset,
        scores: parsed.state.scores ?? {},
        rollsUsed: Math.max(0, Math.min(3, Number(parsed.state.rollsUsed) || 0)),
        turnNumber: Math.max(1, Number(parsed.state.turnNumber) || 1),
        yachtBonusCount: Math.max(0, Number(parsed.state.yachtBonusCount) || 0),
        lastScoredCategory: parsed.state.lastScoredCategory ?? null,
        completed: Boolean(parsed.state.completed),
      },
      dice: parsed.dice,
    };
  } catch {
    return null;
  }
}

export function saveYachtSession(state: YachtState, dice: DieInstance[]): void {
  try {
    window.localStorage.setItem(YACHT_SESSION_KEY, JSON.stringify({ state, dice }));
  } catch {
    // ignore storage errors
  }
}
