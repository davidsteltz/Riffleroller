import type { PlayingCard } from './decks';

export type ShuffleStyle = 'riffle' | 'overhand' | 'cut';

export interface RifflePlan {
  leftPacket: PlayingCard[];
  rightPacket: PlayingCard[];
  /** Ordered sequence of which side drops each leaf during interleave */
  dropSequence: Array<'left' | 'right'>;
  /** Final interleaved order after 100% cascade completion */
  resultDeck: PlayingCard[];
  splitIndex: number;
}

export interface RiffleOptions {
  /** Split proportion between 0.3 and 0.7 (0.5 = exact half) */
  splitRatio?: number;
  /** Manual hand bias from -1 (left leads strongly) to +1 (right leads strongly) */
  handBias?: number;
  /** Optional reversal chance for Tarot decks (0..1) */
  allowReversals?: boolean;
  /** Optional PRNG returning [0, 1) for deterministic tests */
  rng?: () => number;
}

/**
 * Computes a realistic Gilbert-Shannon-Reeds inspired riffle interleave plan.
 * Every card in the input deck is conserved exactly once.
 */
export function buildRifflePlan(deck: PlayingCard[], options: RiffleOptions = {}): RifflePlan {
  const rng = options.rng ?? Math.random;
  if (deck.length <= 1) {
    return {
      leftPacket: [...deck],
      rightPacket: [],
      dropSequence: deck.map(() => 'left'),
      resultDeck: [...deck],
      splitIndex: deck.length,
    };
  }

  const rawRatio = options.splitRatio ?? 0.5 + (rng() - 0.5) * 0.14;
  const clampedRatio = Math.min(0.72, Math.max(0.28, rawRatio));
  const splitIndex = Math.max(1, Math.min(deck.length - 1, Math.round(deck.length * clampedRatio)));

  const leftPacket = deck.slice(0, splitIndex);
  const rightPacket = deck.slice(splitIndex).map((card) => {
    if (options.allowReversals && rng() < 0.28) {
      return { ...card, reversed: !card.reversed };
    }
    return card;
  });

  const bias = Math.max(-0.45, Math.min(0.45, (options.handBias ?? 0) * 0.35));
  const dropSequence: Array<'left' | 'right'> = [];
  const resultDeck: PlayingCard[] = [];

  let leftIdx = 0;
  let rightIdx = 0;
  let lastSide: 'left' | 'right' | null = null;
  let consecutiveSame = 0;

  while (leftIdx < leftPacket.length || rightIdx < rightPacket.length) {
    const leftRemaining = leftPacket.length - leftIdx;
    const rightRemaining = rightPacket.length - rightIdx;

    if (leftRemaining === 0) {
      dropSequence.push('right');
      resultDeck.push(rightPacket[rightIdx++]);
      continue;
    }
    if (rightRemaining === 0) {
      dropSequence.push('left');
      resultDeck.push(leftPacket[leftIdx++]);
      continue;
    }

    // GSR probability proportional to remaining packet size, modulated by user hand bias
    let probLeft = leftRemaining / (leftRemaining + rightRemaining) - bias;

    // Tactile realism: discourage unnaturally long runs (>3) from one side
    if (lastSide === 'left' && consecutiveSame >= 2) {
      probLeft *= 0.45;
    } else if (lastSide === 'right' && consecutiveSame >= 2) {
      probLeft = 1 - (1 - probLeft) * 0.45;
    }

    probLeft = Math.max(0.08, Math.min(0.92, probLeft));
    const pickLeft = rng() < probLeft;

    if (pickLeft) {
      dropSequence.push('left');
      resultDeck.push(leftPacket[leftIdx++]);
      consecutiveSame = lastSide === 'left' ? consecutiveSame + 1 : 1;
      lastSide = 'left';
    } else {
      dropSequence.push('right');
      resultDeck.push(rightPacket[rightIdx++]);
      consecutiveSame = lastSide === 'right' ? consecutiveSame + 1 : 1;
      lastSide = 'right';
    }
  }

  return {
    leftPacket,
    rightPacket,
    dropSequence,
    resultDeck,
    splitIndex,
  };
}

/**
 * Performs a single tactile overhand shuffle pass by stripping variable small packets
 * from the top and stacking them onto the new pile (preserving exact card count).
 */
export function applyOverhandPass(
  deck: PlayingCard[],
  intensity = 0.5,
  allowReversals = false,
  rng: () => number = Math.random
): PlayingCard[] {
  if (deck.length <= 2) return [...deck];

  const remaining = [...deck];
  let result: PlayingCard[] = [];
  const maxChunk = Math.max(3, Math.round(11 - Math.min(1, Math.max(0, intensity)) * 6));

  while (remaining.length > 0) {
    const chunkSize = Math.min(remaining.length, 1 + Math.floor(rng() * maxChunk));
    const chunk = remaining.splice(0, chunkSize).map((card) => {
      if (allowReversals && rng() < 0.16) {
        return { ...card, reversed: !card.reversed };
      }
      return card;
    });
    result = [...chunk, ...result];
  }

  return result;
}

/**
 * Cuts a deck cleanly at the exact card index (1 .. deck.length - 1).
 */
export function cutDeckAtIndex(deck: PlayingCard[], cutIndex: number): PlayingCard[] {
  if (deck.length <= 1) return [...deck];
  const clamped = Math.max(1, Math.min(deck.length - 1, Math.round(cutIndex)));
  return [...deck.slice(clamped), ...deck.slice(0, clamped)];
}

/**
 * Full Fisher-Yates wash shuffle for quick full-randomization or reset mix.
 */
export function washShuffle(
  deck: PlayingCard[],
  allowReversals = false,
  rng: () => number = Math.random
): PlayingCard[] {
  const copy = deck.map((c) => ({ ...c }));
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
    if (allowReversals && rng() < 0.5) {
      copy[i].reversed = !copy[i].reversed;
    }
  }
  return copy;
}

export interface ManualRiffleSession {
  leftRemaining: PlayingCard[];
  rightRemaining: PlayingCard[];
  interleaved: PlayingCard[];
  dropHistory: Array<'left' | 'right'>;
  totalCards: number;
  splitIndex: number;
}

/**
 * Starts a manual leaf-by-leaf riffle session splitting the deck at splitRatio (0.25..0.75).
 */
export function createManualRiffleSession(
  deck: PlayingCard[],
  splitRatio = 0.5,
  allowReversals = false,
  rng: () => number = Math.random
): ManualRiffleSession {
  if (deck.length <= 1) {
    return {
      leftRemaining: [...deck],
      rightRemaining: [],
      interleaved: [],
      dropHistory: [],
      totalCards: deck.length,
      splitIndex: deck.length,
    };
  }

  const clamped = Math.min(0.75, Math.max(0.25, splitRatio));
  const splitIndex = Math.max(1, Math.min(deck.length - 1, Math.round(deck.length * clamped)));

  const leftRemaining = deck.slice(0, splitIndex);
  const rightRemaining = deck.slice(splitIndex).map((card) => {
    if (allowReversals && rng() < 0.28) {
      return { ...card, reversed: !card.reversed };
    }
    return card;
  });

  return {
    leftRemaining,
    rightRemaining,
    interleaved: [],
    dropHistory: [],
    totalCards: deck.length,
    splitIndex,
  };
}

/**
 * Drops `count` leaves specifically from the chosen hand ('left' or 'right') into the interleaved pile.
 * Falls back to the opposite packet only if the requested side is already empty.
 */
export function stepManualRiffleSide(
  session: ManualRiffleSession,
  side: 'left' | 'right',
  count = 2
): { session: ManualRiffleSession; dropped: Array<'left' | 'right'> } {
  const left = [...session.leftRemaining];
  const right = [...session.rightRemaining];
  const interleaved = [...session.interleaved];
  const dropHistory = [...session.dropHistory];
  const dropped: Array<'left' | 'right'> = [];

  for (let i = 0; i < count; i++) {
    if (left.length === 0 && right.length === 0) break;
    const useLeft = side === 'left' ? left.length > 0 : right.length === 0;
    if (useLeft) {
      interleaved.push(left.shift()!);
      dropHistory.push('left');
      dropped.push('left');
    } else {
      interleaved.push(right.shift()!);
      dropHistory.push('right');
      dropped.push('right');
    }
  }

  return {
    session: {
      ...session,
      leftRemaining: left,
      rightRemaining: right,
      interleaved,
      dropHistory,
    },
    dropped,
  };
}

/**
 * Drops `count` naturally alternating GSR-weighted leaves from both packets (used for Down-arrow / S pacing).
 */
export function stepManualRiffleBalanced(
  session: ManualRiffleSession,
  count = 3,
  rng: () => number = Math.random
): { session: ManualRiffleSession; dropped: Array<'left' | 'right'> } {
  const left = [...session.leftRemaining];
  const right = [...session.rightRemaining];
  const interleaved = [...session.interleaved];
  const dropHistory = [...session.dropHistory];
  const dropped: Array<'left' | 'right'> = [];

  for (let i = 0; i < count; i++) {
    if (left.length === 0 && right.length === 0) break;
    let pickLeft: boolean;
    if (left.length === 0) {
      pickLeft = false;
    } else if (right.length === 0) {
      pickLeft = true;
    } else {
      const last = dropHistory[dropHistory.length - 1];
      const prev = dropHistory[dropHistory.length - 2];
      let probLeft = left.length / (left.length + right.length);
      if (last === 'left' && prev === 'left') probLeft *= 0.4;
      if (last === 'right' && prev === 'right') probLeft = 1 - (1 - probLeft) * 0.4;
      pickLeft = rng() < Math.max(0.1, Math.min(0.9, probLeft));
    }

    if (pickLeft) {
      interleaved.push(left.shift()!);
      dropHistory.push('left');
      dropped.push('left');
    } else {
      interleaved.push(right.shift()!);
      dropHistory.push('right');
      dropped.push('right');
    }
  }

  return {
    session: {
      ...session,
      leftRemaining: left,
      rightRemaining: right,
      interleaved,
      dropHistory,
    },
    dropped,
  };
}

/**
 * Completes any remaining leaves in a manual riffle session via balanced interleaving
 * and returns the full conserved deck.
 */
export function finishManualRiffle(
  session: ManualRiffleSession,
  rng: () => number = Math.random
): PlayingCard[] {
  const remainingCount = session.leftRemaining.length + session.rightRemaining.length;
  if (remainingCount === 0) {
    return [...session.interleaved];
  }
  const { session: done } = stepManualRiffleBalanced(session, remainingCount, rng);
  return done.interleaved;
}

/**
 * Computes a normalized entropy/disorder estimate (0..100%) comparing the current
 * deck order against its canonical factory order using adjacent-pair disruption.
 */
export function estimateDeckDisorder(current: PlayingCard[], canonical: PlayingCard[]): number {
  if (current.length <= 1 || canonical.length <= 1) return 0;
  const canonicalIndex = new Map<string, number>();
  canonical.forEach((c, idx) => canonicalIndex.set(c.id, idx));

  let disruptedPairs = 0;
  for (let i = 0; i < current.length - 1; i++) {
    const a = canonicalIndex.get(current[i].id) ?? i;
    const b = canonicalIndex.get(current[i + 1].id) ?? i + 1;
    if (b !== a + 1) {
      disruptedPairs++;
    }
  }
  return Math.round((disruptedPairs / (current.length - 1)) * 100);
}
