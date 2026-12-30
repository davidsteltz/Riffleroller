import { createDeck, createJokerCard, type PlayingCard } from './decks';

export type GolfTotalHoles = 3 | 9 | 18;
export type GolfBotCount = 1 | 2 | 3;
export type GolfOnDiscardRule = 'no-flip' | 'must-flip' | 'optional-flip';

export interface GolfOnDiscardMeta {
  id: GolfOnDiscardRule;
  label: string;
  shortLabel: string;
  description: string;
}

export const GOLF_ON_DISCARD_OPTIONS: readonly GolfOnDiscardMeta[] = [
  {
    id: 'no-flip',
    label: 'No Flip',
    shortLabel: 'No Flip',
    description: 'Discarding ends your turn immediately with no forced flip.',
  },
  {
    id: 'must-flip',
    label: 'Must Flip',
    shortLabel: 'Must Flip',
    description: 'Discarding requires turning one face-down card face up.',
  },
  {
    id: 'optional-flip',
    label: 'Optional Flip',
    shortLabel: 'Opt. Flip',
    description: 'After discarding, flip one face-down card or pass.',
  },
];

export function isValidGolfOnDiscardRule(value: unknown): value is GolfOnDiscardRule {
  return value === 'no-flip' || value === 'must-flip' || value === 'optional-flip';
}

export function getGolfOnDiscardMeta(rule?: GolfOnDiscardRule | null): GolfOnDiscardMeta {
  return (
    GOLF_ON_DISCARD_OPTIONS.find((opt) => opt.id === rule) ?? GOLF_ON_DISCARD_OPTIONS[0]
  );
}

export interface GolfOptions {
  totalHoles: GolfTotalHoles;
  twosMinusTwo: boolean;
  includeJokers: boolean;
  wildJokers?: boolean;
  keepTripleTwos?: boolean;
  botCount: GolfBotCount;
  onDiscard: GolfOnDiscardRule;
}

export const DEFAULT_GOLF_OPTIONS: GolfOptions = {
  totalHoles: 9,
  twosMinusTwo: true,
  includeJokers: false,
  wildJokers: false,
  keepTripleTwos: false,
  botCount: 3,
  onDiscard: 'no-flip',
};

export interface GolfGridSlot {
  card: PlayingCard;
  faceUp: boolean;
}

export interface GolfPlayerState {
  id: string;
  name: string;
  isBot: boolean;
  uid: string | null;
  /** 9 cards arranged row-major: rows [0,1,2], [3,4,5], [6,7,8]; columns [c, c+3, c+6] */
  grid: GolfGridSlot[];
  holeScores: number[];
  totalScore: number;
  lastHoleScore: number | null;
  lastHoleCancelledColumns: number;
}

export type GolfPhase =
  | 'opening_flip'
  | 'turn_choose'
  | 'turn_resolve_stock'
  | 'turn_resolve_discard'
  | 'turn_flip_after_discard'
  | 'hole_complete'
  | 'match_complete';

export interface GolfLastEvent {
  type:
    | 'deal'
    | 'opening_flip'
    | 'draw_stock'
    | 'take_discard'
    | 'swap'
    | 'discard_drawn'
    | 'pass_flip'
    | 'flip'
    | 'column_cancel'
    | 'final_round'
    | 'hole_complete'
    | 'match_complete';
  playerId: string | null;
  slotIndex?: number;
  cancelledCols?: number[];
  seq: number;
}

export interface GolfState {
  options: GolfOptions;
  phase: GolfPhase;
  holeNumber: number;
  deckCount: number;
  startingPlayerIndex: number;
  turnIndex: number;
  players: GolfPlayerState[];
  stock: PlayingCard[];
  discard: PlayingCard[];
  drawnCard: PlayingCard | null;
  drawnSource: 'stock' | 'discard' | null;
  finalRoundTriggeredBy: string | null;
  finalTurnsRemaining: number;
  winnerIds: string[];
  statusNote: string;
  lastEvent: GolfLastEvent;
}

export const GOLF_BOT_NAMES = ['Clara', 'Arthur', 'Beatrice', 'Julian', 'Evelyn', 'Gideon'] as const;

export const GOLF_COLUMNS: readonly [
  readonly [number, number, number],
  readonly [number, number, number],
  readonly [number, number, number],
] = [
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
];

/**
 * Scales the standard 52-card shoe automatically based on player count:
 * - 2 to 4 players: 1 deck (52 cards, or 54 with Jokers)
 * - 5 to 8 players: 2 decks (104 cards)
 * - 9 to 12 players: 3 decks (156 cards)
 * - No hard upper player cap; always guarantees >= 16 stock/discard cards after dealing 9 each.
 */
export function computeGolfDeckCount(playerCount: number): number {
  const safeCount = Math.max(2, Math.floor(playerCount));
  return Math.max(1, Math.ceil(safeCount / 4));
}

function secureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    let val = 0;
    do {
      crypto.getRandomValues(buf);
      val = buf[0];
    } while (val >= limit);
    return val % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

export function shuffleCards<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function buildGolfShoe(deckCount: number, includeJokers: boolean): PlayingCard[] {
  const count = Math.max(1, Math.floor(deckCount));
  const shoe: PlayingCard[] = [];
  for (let d = 0; d < count; d += 1) {
    const baseDeck = createDeck('standard');
    for (const card of baseDeck) {
      shoe.push({
        ...card,
        id: count > 1 ? `d${d + 1}-${card.id}` : card.id,
      });
    }
    if (includeJokers) {
      for (let j = 0; j < 2; j += 1) {
        const joker = createJokerCard('standard', j + 1);
        shoe.push({
          ...joker,
          id: count > 1 ? `d${d + 1}-${joker.id}` : joker.id,
        });
      }
    }
  }
  return shuffleCards(shoe);
}

export function getGolfRankKey(card: PlayingCard): string {
  if (card.isJoker || card.shortRank === 'JKR') return 'JKR';
  return card.shortRank;
}

export function getGolfCardPoints(
  card: PlayingCard,
  options: Pick<GolfOptions, 'twosMinusTwo'>
): number {
  if (card.isJoker || card.shortRank === 'JKR') return -2;
  switch (card.shortRank) {
    case 'K':
      return 0;
    case 'A':
      return 1;
    case '2':
      return options.twosMinusTwo ? -2 : 2;
    case 'J':
    case 'Q':
      return 10;
    default: {
      const n = Number(card.shortRank);
      if (Number.isFinite(n) && n >= 3 && n <= 10) return n;
      return Math.min(10, Math.max(0, card.numericValue));
    }
  }
}

export function evaluateGolfColumnMatch(
  cards: readonly [PlayingCard, PlayingCard, PlayingCard],
  options: Pick<GolfOptions, 'wildJokers'> = {}
): { matched: boolean; matchedRank: string | null } {
  const ranks = [
    getGolfRankKey(cards[0]),
    getGolfRankKey(cards[1]),
    getGolfRankKey(cards[2]),
  ];
  if (options.wildJokers) {
    const nonJoker = ranks.filter((r) => r !== 'JKR');
    if (nonJoker.length === 0) {
      return { matched: true, matchedRank: 'JKR' };
    }
    if (nonJoker.every((r) => r === nonJoker[0])) {
      return { matched: true, matchedRank: nonJoker[0] };
    }
    return { matched: false, matchedRank: null };
  }
  if (ranks[0] === ranks[1] && ranks[1] === ranks[2]) {
    return { matched: true, matchedRank: ranks[0] };
  }
  return { matched: false, matchedRank: null };
}

function canGolfCardsPair(
  a: PlayingCard,
  b: PlayingCard,
  wildJokers?: boolean
): boolean {
  const ra = getGolfRankKey(a);
  const rb = getGolfRankKey(b);
  if (wildJokers && (ra === 'JKR' || rb === 'JKR')) return true;
  return ra === rb;
}

export interface GolfGridEvaluation {
  visibleScore: number;
  columnScores: [number, number, number];
  cancelledColumns: [boolean, boolean, boolean];
  cancelledCount: number;
  faceUpCount: number;
  allFaceUp: boolean;
}

export function evaluateGolfGrid(
  grid: readonly GolfGridSlot[],
  options: Pick<GolfOptions, 'twosMinusTwo' | 'wildJokers' | 'keepTripleTwos'>
): GolfGridEvaluation {
  const columnScores: [number, number, number] = [0, 0, 0];
  const cancelledColumns: [boolean, boolean, boolean] = [false, false, false];
  let faceUpCount = 0;

  for (let c = 0; c < 3; c += 1) {
    const [i0, i1, i2] = GOLF_COLUMNS[c];
    const s0 = grid[i0];
    const s1 = grid[i1];
    const s2 = grid[i2];
    const slots = [s0, s1, s2];
    for (const s of slots) {
      if (s?.faceUp) faceUpCount += 1;
    }

    if (s0?.faceUp && s1?.faceUp && s2?.faceUp) {
      const colMatch = evaluateGolfColumnMatch([s0.card, s1.card, s2.card], options);
      if (colMatch.matched) {
        const keepTripleTwosStack =
          colMatch.matchedRank === '2' &&
          Boolean(options.twosMinusTwo) &&
          Boolean(options.keepTripleTwos);
        if (!keepTripleTwosStack) {
          cancelledColumns[c] = true;
          columnScores[c] = 0;
          continue;
        }
      }
    }

    let colSum = 0;
    for (const s of slots) {
      if (s?.faceUp) {
        colSum += getGolfCardPoints(s.card, options);
      }
    }
    columnScores[c] = colSum;
  }

  const cancelledCount = cancelledColumns.filter(Boolean).length;
  return {
    visibleScore: columnScores[0] + columnScores[1] + columnScores[2],
    columnScores,
    cancelledColumns,
    cancelledCount,
    faceUpCount,
    allFaceUp: faceUpCount === 9,
  };
}

export function getGolfSlotColumn(slotIndex: number): 0 | 1 | 2 {
  return (slotIndex % 3) as 0 | 1 | 2;
}

export interface GolfPlayerRosterEntry {
  id: string;
  name: string;
  isBot: boolean;
  uid?: string | null;
}

export function buildSoloGolfRoster(
  botCount: GolfBotCount,
  humanName = 'You',
  humanUid: string | null = null
): GolfPlayerRosterEntry[] {
  const roster: GolfPlayerRosterEntry[] = [
    { id: 'p-0', name: humanName, isBot: false, uid: humanUid },
  ];
  for (let i = 0; i < botCount; i += 1) {
    roster.push({
      id: `p-${i + 1}`,
      name: GOLF_BOT_NAMES[i] ?? `Parlor Bot ${i + 1}`,
      isBot: true,
      uid: null,
    });
  }
  return roster;
}

function dealHoleForPlayers(
  players: readonly GolfPlayerState[],
  options: GolfOptions,
  holeNumber: number,
  startingPlayerIndex: number,
  prevSeq: number
): GolfState {
  const deckCount = computeGolfDeckCount(players.length);
  const shoe = buildGolfShoe(deckCount, options.includeJokers);
  let cursor = 0;

  const dealtPlayers: GolfPlayerState[] = players.map((p) => {
    const grid: GolfGridSlot[] = [];
    for (let i = 0; i < 9; i += 1) {
      grid.push({ card: shoe[cursor], faceUp: false });
      cursor += 1;
    }
    return {
      ...p,
      grid,
      lastHoleScore: null,
      lastHoleCancelledColumns: 0,
    };
  });

  const firstDiscard = shoe[cursor];
  cursor += 1;
  const stock = shoe.slice(cursor);
  const safeStart = startingPlayerIndex % dealtPlayers.length;

  return {
    options: { ...options },
    phase: 'opening_flip',
    holeNumber,
    deckCount,
    startingPlayerIndex: safeStart,
    turnIndex: safeStart,
    players: dealtPlayers,
    stock,
    discard: firstDiscard ? [firstDiscard] : [],
    drawnCard: null,
    drawnSource: null,
    finalRoundTriggeredBy: null,
    finalTurnsRemaining: 0,
    winnerIds: [],
    statusNote: `Hole ${holeNumber} of ${options.totalHoles} — Flip any 2 cards face up to tee off.`,
    lastEvent: {
      type: 'deal',
      playerId: null,
      seq: prevSeq + 1,
    },
  };
}

export function createGolfMatch(
  options: GolfOptions = DEFAULT_GOLF_OPTIONS,
  roster?: GolfPlayerRosterEntry[]
): GolfState {
  const entries = roster && roster.length >= 2 ? roster : buildSoloGolfRoster(options.botCount);
  const players: GolfPlayerState[] = entries.map((e) => ({
    id: e.id,
    name: e.name,
    isBot: e.isBot,
    uid: e.uid ?? null,
    grid: [],
    holeScores: [],
    totalScore: 0,
    lastHoleScore: null,
    lastHoleCancelledColumns: 0,
  }));
  return dealHoleForPlayers(players, options, 1, 0, 0);
}

export function startNextGolfHole(state: GolfState): GolfState {
  if (state.phase !== 'hole_complete') return state;
  const nextHole = state.holeNumber + 1;
  if (nextHole > state.options.totalHoles) return state;
  const nextStarter = (state.startingPlayerIndex + 1) % state.players.length;
  return dealHoleForPlayers(
    state.players,
    state.options,
    nextHole,
    nextStarter,
    state.lastEvent.seq
  );
}

function replenishStockIfNeeded(
  stock: readonly PlayingCard[],
  discard: readonly PlayingCard[]
): { stock: PlayingCard[]; discard: PlayingCard[] } {
  if (stock.length > 0 || discard.length <= 1) {
    return { stock: [...stock], discard: [...discard] };
  }
  const topDiscard = discard[discard.length - 1];
  const recycled = shuffleCards(discard.slice(0, -1));
  return {
    stock: recycled,
    discard: [topDiscard],
  };
}

export function flipOpeningGolfCard(
  state: GolfState,
  playerId: string,
  slotIndex: number
): GolfState {
  if (state.phase !== 'opening_flip') return state;
  if (slotIndex < 0 || slotIndex > 8) return state;

  const pIdx = state.players.findIndex((p) => p.id === playerId);
  if (pIdx < 0) return state;
  const player = state.players[pIdx];
  const faceUpCount = player.grid.filter((s) => s.faceUp).length;
  if (faceUpCount >= 2 || player.grid[slotIndex]?.faceUp) return state;

  const nextGrid = player.grid.map((slot, idx) =>
    idx === slotIndex ? { ...slot, faceUp: true } : slot
  );
  const nextPlayers = state.players.map((p, idx) =>
    idx === pIdx ? { ...p, grid: nextGrid } : p
  );

  const allReady = nextPlayers.every((p) => p.grid.filter((s) => s.faceUp).length >= 2);
  const starter = nextPlayers[state.startingPlayerIndex];

  if (allReady) {
    return {
      ...state,
      players: nextPlayers,
      phase: 'turn_choose',
      turnIndex: state.startingPlayerIndex,
      statusNote: `${starter.name}'s turn — Draw from Stock or take the top Discard.`,
      lastEvent: {
        type: 'opening_flip',
        playerId,
        slotIndex,
        seq: state.lastEvent.seq + 1,
      },
    };
  }

  const remainingForPlayer = Math.max(0, 2 - (faceUpCount + 1));
  const waitingCount = nextPlayers.filter((p) => p.grid.filter((s) => s.faceUp).length < 2).length;
  const note =
    remainingForPlayer > 0
      ? `${player.name}: flip ${remainingForPlayer} more opening card.`
      : waitingCount > 0
        ? `Waiting for ${waitingCount} more ${waitingCount === 1 ? 'player' : 'players'} to flip 2 opening cards.`
        : state.statusNote;

  return {
    ...state,
    players: nextPlayers,
    statusNote: note,
    lastEvent: {
      type: 'opening_flip',
      playerId,
      slotIndex,
      seq: state.lastEvent.seq + 1,
    },
  };
}

/**
 * Picks 2 opening cards for a bot player (prefers diagonal/spread slots so columns stay flexible).
 */
export function chooseBotOpeningFlips(grid: readonly GolfGridSlot[]): [number, number] {
  const candidates = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !grid[i]?.faceUp);
  const shuffled = shuffleCards(candidates);
  return [shuffled[0] ?? 0, shuffled[1] ?? 4];
}

export function drawGolfFromStock(state: GolfState, playerId: string): GolfState {
  if (state.phase !== 'turn_choose') return state;
  const active = state.players[state.turnIndex];
  if (!active || active.id !== playerId) return state;

  const { stock, discard } = replenishStockIfNeeded(state.stock, state.discard);
  if (stock.length === 0) return state;

  const drawnCard = stock[0];
  const remainingStock = stock.slice(1);
  const replenished = replenishStockIfNeeded(remainingStock, discard);

  const onDiscard = state.options.onDiscard ?? 'no-flip';
  const stockPrompt =
    onDiscard === 'must-flip'
      ? 'Swap with a grid card, or discard & flip.'
      : onDiscard === 'optional-flip'
        ? 'Swap with a grid card, or discard (optional flip).'
        : 'Swap with a grid card, or discard.';

  return {
    ...state,
    phase: 'turn_resolve_stock',
    stock: replenished.stock,
    discard: replenished.discard,
    drawnCard,
    drawnSource: 'stock',
    statusNote: `${active.name} drew ${drawnCard.shortRank}${drawnCard.suitSymbol} — ${stockPrompt}`,
    lastEvent: {
      type: 'draw_stock',
      playerId,
      seq: state.lastEvent.seq + 1,
    },
  };
}

export function takeGolfFromDiscard(state: GolfState, playerId: string): GolfState {
  if (state.phase !== 'turn_choose') return state;
  const active = state.players[state.turnIndex];
  if (!active || active.id !== playerId) return state;
  if (state.discard.length === 0) return state;

  const drawnCard = state.discard[state.discard.length - 1];
  const remainingDiscard = state.discard.slice(0, -1);

  return {
    ...state,
    phase: 'turn_resolve_discard',
    discard: remainingDiscard,
    drawnCard,
    drawnSource: 'discard',
    statusNote: `${active.name} took ${drawnCard.shortRank}${drawnCard.suitSymbol} from Discard — Choose a grid card to swap.`,
    lastEvent: {
      type: 'take_discard',
      playerId,
      seq: state.lastEvent.seq + 1,
    },
  };
}

/**
 * Allows putting a picked-up Discard card back onto the Discard pile before committing a swap
 * (no hidden information was revealed).
 */
export function cancelGolfDiscardTake(state: GolfState, playerId: string): GolfState {
  if (state.phase !== 'turn_resolve_discard' || !state.drawnCard) return state;
  const active = state.players[state.turnIndex];
  if (!active || active.id !== playerId) return state;

  return {
    ...state,
    phase: 'turn_choose',
    discard: [...state.discard, state.drawnCard],
    drawnCard: null,
    drawnSource: null,
    statusNote: `${active.name}'s turn — Draw from Stock or take the top Discard.`,
    lastEvent: {
      type: 'discard_drawn',
      playerId,
      seq: state.lastEvent.seq + 1,
    },
  };
}

function finalizeTurnAndAdvance(
  state: GolfState,
  nextPlayers: GolfPlayerState[],
  nextStock: PlayingCard[],
  nextDiscard: PlayingCard[],
  actorId: string,
  slotIndex: number,
  actionType: 'swap' | 'flip' | 'discard_drawn' | 'pass_flip',
  newlyCancelledCols: number[]
): GolfState {
  const actor = nextPlayers[state.turnIndex];
  const evalActor = evaluateGolfGrid(actor.grid, state.options);
  const replenished = replenishStockIfNeeded(nextStock, nextDiscard);

  let finalRoundTriggeredBy = state.finalRoundTriggeredBy;
  let finalTurnsRemaining = state.finalTurnsRemaining;
  let justTriggeredFinal = false;

  if (finalRoundTriggeredBy === null) {
    if (evalActor.allFaceUp) {
      finalRoundTriggeredBy = actor.id;
      finalTurnsRemaining = Math.max(0, nextPlayers.length - 1);
      justTriggeredFinal = true;
    }
  } else {
    finalTurnsRemaining = Math.max(0, finalTurnsRemaining - 1);
  }

  // If final round is now complete, flip every remaining face-down card and score the hole!
  if (finalRoundTriggeredBy !== null && finalTurnsRemaining <= 0) {
    const scoredPlayers = nextPlayers.map((p) => {
      const revealedGrid = p.grid.map((slot) => ({ ...slot, faceUp: true }));
      const evaluation = evaluateGolfGrid(revealedGrid, state.options);
      const holeScore = evaluation.visibleScore;
      return {
        ...p,
        grid: revealedGrid,
        holeScores: [...p.holeScores, holeScore],
        totalScore: p.totalScore + holeScore,
        lastHoleScore: holeScore,
        lastHoleCancelledColumns: evaluation.cancelledCount,
      };
    });

    const isMatchDone = state.holeNumber >= state.options.totalHoles;
    const bestHole = Math.min(...scoredPlayers.map((p) => p.lastHoleScore ?? 0));
    const holeLeaders = scoredPlayers.filter((p) => p.lastHoleScore === bestHole).map((p) => p.name);

    let winnerIds: string[] = [];
    let statusNote: string;
    if (isMatchDone) {
      const bestTotal = Math.min(...scoredPlayers.map((p) => p.totalScore));
      const winners = scoredPlayers.filter((p) => p.totalScore === bestTotal);
      winnerIds = winners.map((w) => w.id);
      const names = winners.map((w) => w.name).join(' & ');
      statusNote =
        winners.length === 1
          ? `${names} wins the ${state.options.totalHoles}-hole match with ${bestTotal} pts!`
          : `Match tied between ${names} at ${bestTotal} pts!`;
    } else {
      const names = holeLeaders.join(' & ');
      statusNote = `Hole ${state.holeNumber} complete — ${names} led the hole with ${bestHole} pts.`;
    }

    return {
      ...state,
      phase: isMatchDone ? 'match_complete' : 'hole_complete',
      players: scoredPlayers,
      stock: replenished.stock,
      discard: replenished.discard,
      drawnCard: null,
      drawnSource: null,
      finalRoundTriggeredBy,
      finalTurnsRemaining: 0,
      winnerIds,
      statusNote,
      lastEvent: {
        type: isMatchDone ? 'match_complete' : 'hole_complete',
        playerId: actorId,
        slotIndex,
        cancelledCols: newlyCancelledCols.length > 0 ? newlyCancelledCols : undefined,
        seq: state.lastEvent.seq + 1,
      },
    };
  }

  const nextTurnIndex = (state.turnIndex + 1) % nextPlayers.length;
  const nextPlayer = nextPlayers[nextTurnIndex];

  let statusNote: string;
  if (justTriggeredFinal) {
    statusNote = `${actor.name} revealed all 9 cards! Final turn for ${nextPlayer.name}.`;
  } else if (finalRoundTriggeredBy !== null) {
    statusNote = `Final turn — ${nextPlayer.name} (${finalTurnsRemaining} ${finalTurnsRemaining === 1 ? 'turn' : 'turns'} left).`;
  } else if (newlyCancelledCols.length > 0) {
    statusNote = `Column cancelled for 0 pts! ${nextPlayer.name}'s turn.`;
  } else {
    statusNote = `${nextPlayer.name}'s turn — Draw from Stock or take the top Discard.`;
  }

  return {
    ...state,
    phase: 'turn_choose',
    turnIndex: nextTurnIndex,
    players: nextPlayers,
    stock: replenished.stock,
    discard: replenished.discard,
    drawnCard: null,
    drawnSource: null,
    finalRoundTriggeredBy,
    finalTurnsRemaining,
    statusNote,
    lastEvent: {
      type:
        newlyCancelledCols.length > 0
          ? 'column_cancel'
          : justTriggeredFinal
            ? 'final_round'
            : actionType,
      playerId: actorId,
      slotIndex,
      cancelledCols: newlyCancelledCols.length > 0 ? newlyCancelledCols : undefined,
      seq: state.lastEvent.seq + 1,
    },
  };
}

export function swapDrawnGolfCard(
  state: GolfState,
  playerId: string,
  slotIndex: number
): GolfState {
  if (
    (state.phase !== 'turn_resolve_stock' && state.phase !== 'turn_resolve_discard') ||
    !state.drawnCard
  ) {
    return state;
  }
  if (slotIndex < 0 || slotIndex > 8) return state;

  const active = state.players[state.turnIndex];
  if (!active || active.id !== playerId) return state;

  const prevEval = evaluateGolfGrid(active.grid, state.options);
  const replacedCard = active.grid[slotIndex].card;
  const nextGrid = active.grid.map((slot, idx) =>
    idx === slotIndex ? { card: state.drawnCard!, faceUp: true } : slot
  );
  const nextEval = evaluateGolfGrid(nextGrid, state.options);
  const newlyCancelledCols: number[] = [];
  for (let c = 0; c < 3; c += 1) {
    if (!prevEval.cancelledColumns[c] && nextEval.cancelledColumns[c]) {
      newlyCancelledCols.push(c);
    }
  }

  const nextPlayers = state.players.map((p, idx) =>
    idx === state.turnIndex ? { ...p, grid: nextGrid } : p
  );
  const nextDiscard = [...state.discard, replacedCard];

  return finalizeTurnAndAdvance(
    state,
    nextPlayers,
    state.stock,
    nextDiscard,
    playerId,
    slotIndex,
    'swap',
    newlyCancelledCols
  );
}

export function discardDrawnGolfCard(state: GolfState, playerId: string): GolfState {
  if (state.phase !== 'turn_resolve_stock' || !state.drawnCard) return state;
  const active = state.players[state.turnIndex];
  if (!active || active.id !== playerId) return state;

  const nextDiscard = [...state.discard, state.drawnCard];
  const hasFaceDown = active.grid.some((s) => !s.faceUp);
  const onDiscardRule = state.options.onDiscard ?? 'no-flip';

  if (onDiscardRule === 'no-flip' || !hasFaceDown) {
    return finalizeTurnAndAdvance(
      state,
      state.players,
      state.stock,
      nextDiscard,
      playerId,
      0,
      'discard_drawn',
      []
    );
  }

  const promptSuffix =
    onDiscardRule === 'optional-flip'
      ? 'Flip one face-down card or pass.'
      : 'Flip one face-down card.';

  return {
    ...state,
    phase: 'turn_flip_after_discard',
    discard: nextDiscard,
    drawnCard: null,
    drawnSource: null,
    statusNote: `${active.name} discarded ${state.drawnCard.shortRank}${state.drawnCard.suitSymbol} — ${promptSuffix}`,
    lastEvent: {
      type: 'discard_drawn',
      playerId,
      seq: state.lastEvent.seq + 1,
    },
  };
}

export function passGolfFlipAfterDiscard(state: GolfState, playerId: string): GolfState {
  if (state.phase !== 'turn_flip_after_discard') return state;
  if ((state.options.onDiscard ?? 'no-flip') !== 'optional-flip') return state;
  const active = state.players[state.turnIndex];
  if (!active || active.id !== playerId) return state;

  return finalizeTurnAndAdvance(
    state,
    state.players,
    state.stock,
    state.discard,
    playerId,
    0,
    'pass_flip',
    []
  );
}

export function flipGolfSlotAfterDiscard(
  state: GolfState,
  playerId: string,
  slotIndex: number
): GolfState {
  if (state.phase !== 'turn_flip_after_discard') return state;
  if (slotIndex < 0 || slotIndex > 8) return state;
  const active = state.players[state.turnIndex];
  if (!active || active.id !== playerId) return state;
  if (active.grid[slotIndex]?.faceUp) return state;

  const prevEval = evaluateGolfGrid(active.grid, state.options);
  const nextGrid = active.grid.map((slot, idx) =>
    idx === slotIndex ? { ...slot, faceUp: true } : slot
  );
  const nextEval = evaluateGolfGrid(nextGrid, state.options);
  const newlyCancelledCols: number[] = [];
  for (let c = 0; c < 3; c += 1) {
    if (!prevEval.cancelledColumns[c] && nextEval.cancelledColumns[c]) {
      newlyCancelledCols.push(c);
    }
  }

  const nextPlayers = state.players.map((p, idx) =>
    idx === state.turnIndex ? { ...p, grid: nextGrid } : p
  );

  return finalizeTurnAndAdvance(
    state,
    nextPlayers,
    state.stock,
    state.discard,
    playerId,
    slotIndex,
    'flip',
    newlyCancelledCols
  );
}

/**
 * Evaluates the best slot to place a candidate card into a player's 3x3 grid.
 * Returns { slotIndex, expectedGain } where higher expectedGain is better (points saved).
 */
export function findBestSwapSlot(
  grid: readonly GolfGridSlot[],
  candidate: PlayingCard,
  options: GolfOptions,
  isFinalRound: boolean
): { slotIndex: number; gain: number; completesColumn: boolean } {
  const UNKNOWN_EV = options.twosMinusTwo ? 5.15 : 5.5;
  const currentEval = evaluateGolfGrid(grid, options);
  const candPts = getGolfCardPoints(candidate, options);

  let bestSlot = -1;
  let bestGain = -Infinity;
  let bestCompletes = false;

  for (let i = 0; i < 9; i += 1) {
    const col = getGolfSlotColumn(i);
    if (currentEval.cancelledColumns[col]) {
      // Never break an already-cancelled 0-point column.
      continue;
    }

    const colIndices = GOLF_COLUMNS[col];
    const otherSlots = colIndices.filter((idx) => idx !== i).map((idx) => grid[idx]);
    const otherFaceUp = otherSlots.filter((s) => s.faceUp);
    const matchEval =
      otherFaceUp.length === 2
        ? evaluateGolfColumnMatch([otherFaceUp[0].card, otherFaceUp[1].card, candidate], options)
        : { matched: false, matchedRank: null };
    const matchesBoth = matchEval.matched;
    const keepsTripleTwosStack =
      matchesBoth &&
      matchEval.matchedRank === '2' &&
      Boolean(options.twosMinusTwo) &&
      Boolean(options.keepTripleTwos);

    const slotBaseline = grid[i].faceUp
      ? getGolfCardPoints(grid[i].card, options)
      : UNKNOWN_EV;

    let gain = 0;
    if (keepsTripleTwosStack) {
      // Completing a stack of three 2s keeps -6 instead of cancelling to 0!
      gain = slotBaseline - candPts + 2.0;
    } else if (matchesBoth) {
      // Cancelling the entire column saves both existing cards' points plus avoiding the slot's value!
      const otherSum =
        getGolfCardPoints(otherFaceUp[0].card, options) +
        getGolfCardPoints(otherFaceUp[1].card, options);
      gain = otherSum + slotBaseline + (otherSum > 0 ? 2.5 : 0);
    } else {
      const hadPair =
        grid[i].faceUp &&
        otherFaceUp.some((s) => canGolfCardsPair(s.card, grid[i].card, options.wildJokers));
      const keepsPairWithCand = otherFaceUp.some((s) =>
        canGolfCardsPair(s.card, candidate, options.wildJokers)
      );
      const breaksPair = hadPair && !keepsPairWithCand;
      // Small bonus for creating a matching pair in a column that still has room for a 3rd
      const createsPair =
        otherFaceUp.length === 1 &&
        canGolfCardsPair(otherFaceUp[0].card, candidate, options.wildJokers) &&
        otherSlots.some((s) => !s.faceUp) &&
        !hadPair;

      gain = slotBaseline - candPts;
      if (breaksPair) gain -= 3.2;
      if (createsPair) gain += 1.6;
    }

    // Avoid accidentally ending the hole early when we still have a high score (unless final round)
    const faceDownCount = grid.filter((s) => !s.faceUp).length;
    if (!isFinalRound && !grid[i].faceUp && faceDownCount === 1 && currentEval.visibleScore > 14 && !matchesBoth) {
      gain -= 2.2;
    }

    if (gain > bestGain) {
      bestGain = gain;
      bestSlot = i;
      bestCompletes = matchesBoth;
    }
  }

  return { slotIndex: bestSlot, gain: bestGain, completesColumn: bestCompletes };
}

export type GolfBotDecision =
  | { type: 'take_discard' }
  | { type: 'draw_stock' }
  | { type: 'swap'; slotIndex: number }
  | { type: 'discard_drawn' }
  | { type: 'pass_flip' }
  | { type: 'flip'; slotIndex: number };

export function decideGolfBotAction(state: GolfState, playerId: string): GolfBotDecision | null {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return null;

  const isFinalRound = state.finalRoundTriggeredBy !== null;

  if (state.phase === 'turn_choose') {
    const topDiscard = state.discard[state.discard.length - 1];
    if (topDiscard) {
      const evalDiscard = findBestSwapSlot(player.grid, topDiscard, state.options, isFinalRound);
      const pts = getGolfCardPoints(topDiscard, state.options);
      // Take from discard if it cancels a column, is <= 2 pts, or gives a strong improvement (>= 3.5 pts)
      if (
        evalDiscard.slotIndex >= 0 &&
        (evalDiscard.completesColumn || pts <= 2 || evalDiscard.gain >= 3.6)
      ) {
        return { type: 'take_discard' };
      }
    }
    return { type: 'draw_stock' };
  }

  if (state.phase === 'turn_resolve_discard' && state.drawnCard) {
    const best = findBestSwapSlot(player.grid, state.drawnCard, state.options, isFinalRound);
    return { type: 'swap', slotIndex: best.slotIndex >= 0 ? best.slotIndex : 0 };
  }

  if (state.phase === 'turn_resolve_stock' && state.drawnCard) {
    const best = findBestSwapSlot(player.grid, state.drawnCard, state.options, isFinalRound);
    const hasFaceDown = player.grid.some((s) => !s.faceUp);
    // If no face-down cards remain, only swap if strictly better; otherwise swap when gain > 0.6 or completes column
    if (best.slotIndex >= 0 && (best.completesColumn || best.gain >= 0.7 || !hasFaceDown)) {
      return { type: 'swap', slotIndex: best.slotIndex };
    }
    return { type: 'discard_drawn' };
  }

  if (state.phase === 'turn_flip_after_discard') {
    const onDiscardRule = state.options.onDiscard ?? 'no-flip';
    const faceDownIndices = player.grid
      .map((s, idx) => (s.faceUp ? -1 : idx))
      .filter((idx) => idx >= 0);
    if (faceDownIndices.length === 0 || onDiscardRule === 'no-flip') {
      return { type: 'pass_flip' };
    }
    // Always flip a slot in a column that already has a matching face-up pair worth > 0 pts
    for (const idx of faceDownIndices) {
      const col = getGolfSlotColumn(idx);
      const others = GOLF_COLUMNS[col]
        .filter((i) => i !== idx)
        .map((i) => player.grid[i])
        .filter((s) => s.faceUp);
      if (others.length === 2 && canGolfCardsPair(others[0].card, others[1].card, state.options.wildJokers)) {
        const pairValue =
          getGolfCardPoints(others[0].card, state.options) +
          getGolfCardPoints(others[1].card, state.options);
        if (onDiscardRule !== 'optional-flip' || pairValue > 0) {
          return { type: 'flip', slotIndex: idx };
        }
      }
    }
    if (onDiscardRule === 'optional-flip') {
      const evalNow = evaluateGolfGrid(player.grid, state.options);
      // Avoid flipping blind when sitting on a solid score or risking an early hole close with high visible points
      if (!isFinalRound && faceDownIndices.length === 1 && evalNow.visibleScore > 12) {
        return { type: 'pass_flip' };
      }
      if (!isFinalRound && evalNow.visibleScore <= 6 && faceDownIndices.length <= 4) {
        return { type: 'pass_flip' };
      }
      if (isFinalRound && evalNow.visibleScore <= 8 && faceDownIndices.length <= 2) {
        return { type: 'pass_flip' };
      }
      // Also avoid flipping blind when few unknowns remain and average card (~5) would hurt
      if (faceDownIndices.length <= 2 && evalNow.visibleScore <= 10) {
        return { type: 'pass_flip' };
      }
    }
    return { type: 'flip', slotIndex: faceDownIndices[secureRandomInt(faceDownIndices.length)] };
  }

  return null;
}

export function getGolfCardPointLabel(
  card: PlayingCard,
  options: Pick<GolfOptions, 'twosMinusTwo'>
): string {
  const pts = getGolfCardPoints(card, options);
  return pts === 0 ? '0' : pts < 0 ? `${pts}` : `${pts}`;
}
