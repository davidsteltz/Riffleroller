import type { PlayingCard } from './decks';

export type ShuffleStyle = 'riffle' | 'overhand' | 'cut' | 'wash';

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

export interface OverhandSession {
  /** Remaining cards held in the drawing hand (top = index 0) */
  remaining: PlayingCard[];
  /** Growing stripped pile in the receiving hand (top = index 0) */
  built: PlayingCard[];
  /** Size of the most recently stripped packet */
  lastChunkSize: number;
  /** Number of strips performed this pass */
  stripCount: number;
  /** Total cards in the pass */
  totalCards: number;
  allowReversals: boolean;
}

export function createOverhandSession(
  deck: PlayingCard[],
  allowReversals = false
): OverhandSession {
  return {
    remaining: [...deck],
    built: [],
    lastChunkSize: 0,
    stripCount: 0,
    totalCards: deck.length,
    allowReversals,
  };
}

/**
 * Peels one physical packet (3..8 cards by default) off the top of the remaining hand
 * and lays it onto the front of the receiving pile — the real mechanic of an overhand shuffle.
 */
export function stripOverhandPacket(
  session: OverhandSession,
  chunkSizeOverride?: number,
  rng: () => number = Math.random
): OverhandSession {
  if (session.remaining.length === 0) return session;
  const rawSize = chunkSizeOverride ?? 3 + Math.floor(rng() * 6);
  const chunkSize = Math.max(1, Math.min(session.remaining.length, Math.round(rawSize)));
  const chunk = session.remaining.slice(0, chunkSize).map((card) => {
    if (session.allowReversals && rng() < 0.18) {
      return { ...card, reversed: !card.reversed };
    }
    return card;
  });

  return {
    ...session,
    remaining: session.remaining.slice(chunkSize),
    built: [...chunk, ...session.built],
    lastChunkSize: chunk.length,
    stripCount: session.stripCount + 1,
  };
}

export function finishOverhandSession(session: OverhandSession): PlayingCard[] {
  return [...session.remaining, ...session.built];
}

export interface WashCardPose {
  /** Normalized horizontal position inside wash arena (14..86%) */
  xPct: number;
  /** Normalized vertical position inside wash arena (18..78%) */
  yPct: number;
  /** Rotation in degrees (-48..48) */
  rotation: number;
  /** Stack paint order */
  z: number;
}

export function computeWashScatterLayout(
  count: number,
  rng: () => number = Math.random
): WashCardPose[] {
  const poses: WashCardPose[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / Math.max(1, count)) * Math.PI * 2 + (rng() - 0.5) * 0.5;
    const radiusX = 14 + rng() * 28;
    const radiusY = 12 + rng() * 22;
    poses.push({
      xPct: Number(Math.max(14, Math.min(86, 50 + Math.cos(angle) * radiusX)).toFixed(1)),
      yPct: Number(Math.max(20, Math.min(78, 50 + Math.sin(angle) * radiusY)).toFixed(1)),
      rotation: Number(((rng() - 0.5) * 86).toFixed(1)),
      z: i + 1,
    });
  }
  return poses;
}

export function swapWashIndices(
  deck: PlayingCard[],
  indexA: number,
  indexB: number,
  allowReversals = false,
  rng: () => number = Math.random
): PlayingCard[] {
  if (
    deck.length < 2 ||
    indexA === indexB ||
    indexA < 0 ||
    indexB < 0 ||
    indexA >= deck.length ||
    indexB >= deck.length
  ) {
    return deck;
  }
  const next = [...deck];
  const cardA = allowReversals && rng() < 0.25 ? { ...next[indexA], reversed: !next[indexA].reversed } : next[indexA];
  const cardB = allowReversals && rng() < 0.25 ? { ...next[indexB], reversed: !next[indexB].reversed } : next[indexB];
  next[indexA] = cardB;
  next[indexB] = cardA;
  return next;
}

export interface ManualRiffleSession {
  leftRemaining: PlayingCard[];
  rightRemaining: PlayingCard[];
  interleaved: PlayingCard[];
  dropHistory: Array<'left' | 'right'>;
  totalCards: number;
  splitIndex: number;
  leftInitialCount: number;
  rightInitialCount: number;
  /** Monotonic 0..1 continuous release progress for the left thumb */
  leftProgress: number;
  /** Monotonic 0..1 continuous release progress for the right thumb */
  rightProgress: number;
}

/**
 * Starts a manual dual-thumb riffle session splitting the deck at splitRatio (0.25..0.75).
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
      leftInitialCount: deck.length,
      rightInitialCount: 0,
      leftProgress: 0,
      rightProgress: 1,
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
    leftInitialCount: leftRemaining.length,
    rightInitialCount: rightRemaining.length,
    leftProgress: 0,
    rightProgress: 0,
  };
}

/**
 * Advances a manual riffle session from independent continuous left & right thumb positions (0..1).
 * Uses a monotonic ratchet (cards already released on the felt never un-drop).
 * Moving both thumbs at identical progress produces a deterministic 1:1 Faro interleave;
 * any lead on one thumb drops proportionally more cards from that hand first.
 */
export function advanceDualThumbRiffle(
  session: ManualRiffleSession,
  targetLeftProgress: number,
  targetRightProgress: number
): { session: ManualRiffleSession; dropped: Array<'left' | 'right'> } {
  const nextLeftProgress = Math.max(session.leftProgress, Math.min(1, targetLeftProgress));
  const nextRightProgress = Math.max(session.rightProgress, Math.min(1, targetRightProgress));

  const targetLeftTotal =
    session.leftInitialCount === 0
      ? 0
      : nextLeftProgress >= 0.999
        ? session.leftInitialCount
        : Math.min(session.leftInitialCount, Math.floor(nextLeftProgress * session.leftInitialCount + 1e-9));

  const targetRightTotal =
    session.rightInitialCount === 0
      ? 0
      : nextRightProgress >= 0.999
        ? session.rightInitialCount
        : Math.min(session.rightInitialCount, Math.floor(nextRightProgress * session.rightInitialCount + 1e-9));

  const droppedLeftSoFar = session.leftInitialCount - session.leftRemaining.length;
  const droppedRightSoFar = session.rightInitialCount - session.rightRemaining.length;

  let newLeft = Math.max(0, targetLeftTotal - droppedLeftSoFar);
  let newRight = Math.max(0, targetRightTotal - droppedRightSoFar);

  if (newLeft === 0 && newRight === 0) {
    if (nextLeftProgress === session.leftProgress && nextRightProgress === session.rightProgress) {
      return { session, dropped: [] };
    }
    return {
      session: {
        ...session,
        leftProgress: nextLeftProgress,
        rightProgress: nextRightProgress,
      },
      dropped: [],
    };
  }

  const left = [...session.leftRemaining];
  const right = [...session.rightRemaining];
  const interleaved = [...session.interleaved];
  const dropHistory = [...session.dropHistory];
  const dropped: Array<'left' | 'right'> = [];

  let leftCursor = droppedLeftSoFar;
  let rightCursor = droppedRightSoFar;

  // Merge newly released cards in exact normalized release-threshold order
  while (newLeft > 0 || newRight > 0) {
    let pickLeft: boolean;
    if (newLeft === 0) {
      pickLeft = false;
    } else if (newRight === 0) {
      pickLeft = true;
    } else {
      // Normalized release threshold of the next card on each thumb
      const leftThreshold = (leftCursor + 1) / Math.max(1, session.leftInitialCount);
      const rightThreshold = (rightCursor + 1) / Math.max(1, session.rightInitialCount);
      if (Math.abs(leftThreshold - rightThreshold) < 1e-6) {
        // Exact tie -> alternate cleanly from last dropped side for a true 1:1 Faro weave
        const lastSide = dropHistory[dropHistory.length - 1];
        pickLeft = lastSide === 'right' || lastSide === undefined;
      } else {
        pickLeft = leftThreshold < rightThreshold;
      }
    }

    if (pickLeft && left.length > 0) {
      interleaved.push(left.shift()!);
      dropHistory.push('left');
      dropped.push('left');
      leftCursor++;
      newLeft--;
    } else if (right.length > 0) {
      interleaved.push(right.shift()!);
      dropHistory.push('right');
      dropped.push('right');
      rightCursor++;
      newRight--;
    } else {
      break;
    }
  }

  return {
    session: {
      ...session,
      leftRemaining: left,
      rightRemaining: right,
      interleaved,
      dropHistory,
      leftProgress: nextLeftProgress,
      rightProgress: nextRightProgress,
    },
    dropped,
  };
}

/**
 * Evaluates how evenly a riffle alternated between left and right hands (0..100%).
 * 100% with an even split indicates a true 1:1 Faro shuffle.
 */
export function evaluateRiffleEvenness(dropHistory: Array<'left' | 'right'>): {
  alternatingPercent: number;
  isPerfectFaro: boolean;
} {
  if (dropHistory.length <= 1) {
    return { alternatingPercent: 100, isPerfectFaro: false };
  }
  let alternations = 0;
  for (let i = 1; i < dropHistory.length; i++) {
    if (dropHistory[i] !== dropHistory[i - 1]) {
      alternations++;
    }
  }
  const alternatingPercent = Math.round((alternations / (dropHistory.length - 1)) * 100);
  return {
    alternatingPercent,
    isPerfectFaro: dropHistory.length >= 4 && alternations === dropHistory.length - 1,
  };
}

/**
 * Drops `count` leaves specifically from the chosen hand ('left' or 'right') into the interleaved pile.
 * Falls back to the opposite packet only if the requested side is already empty.
 */
export function stepManualRiffleSide(
  session: ManualRiffleSession,
  side: 'left' | 'right',
  count = 1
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

  const nextLeftProg =
    session.leftInitialCount === 0
      ? 1
      : Math.max(session.leftProgress, (session.leftInitialCount - left.length) / session.leftInitialCount);
  const nextRightProg =
    session.rightInitialCount === 0
      ? 1
      : Math.max(session.rightProgress, (session.rightInitialCount - right.length) / session.rightInitialCount);

  return {
    session: {
      ...session,
      leftRemaining: left,
      rightRemaining: right,
      interleaved,
      dropHistory,
      leftProgress: nextLeftProg,
      rightProgress: nextRightProg,
    },
    dropped,
  };
}

/**
 * Drops `count` naturally alternating GSR-weighted leaves from both packets (used for Down-arrow / S pacing).
 */
export function stepManualRiffleBalanced(
  session: ManualRiffleSession,
  count = 2,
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

  const nextLeftProg =
    session.leftInitialCount === 0
      ? 1
      : Math.max(session.leftProgress, (session.leftInitialCount - left.length) / session.leftInitialCount);
  const nextRightProg =
    session.rightInitialCount === 0
      ? 1
      : Math.max(session.rightProgress, (session.rightInitialCount - right.length) / session.rightInitialCount);

  return {
    session: {
      ...session,
      leftRemaining: left,
      rightRemaining: right,
      interleaved,
      dropHistory,
      leftProgress: nextLeftProg,
      rightProgress: nextRightProg,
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
 * Bridges a manual riffle immediately wherever the user stopped weaving:
 * the interleaved portion stays woven, while any un-woven cards still pinched
 * in the left and right thumbs stack as intact clumps rather than magically interleaving.
 */
export function bridgePartialManualRiffle(session: ManualRiffleSession): {
  resultDeck: PlayingCard[];
  dropHistory: Array<'left' | 'right'>;
  wovenCount: number;
  unWovenCount: number;
} {
  const wovenCount = session.interleaved.length;
  const unWovenCount = session.leftRemaining.length + session.rightRemaining.length;
  const resultDeck: PlayingCard[] = [
    ...session.interleaved,
    ...session.leftRemaining,
    ...session.rightRemaining,
  ];
  const dropHistory: Array<'left' | 'right'> = [
    ...session.dropHistory,
    ...session.leftRemaining.map(() => 'left' as const),
    ...session.rightRemaining.map(() => 'right' as const),
  ];
  return {
    resultDeck,
    dropHistory,
    wovenCount,
    unWovenCount,
  };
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
