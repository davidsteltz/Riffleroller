import type { LiveRoomVisibility } from './liveEuchreModel';
import type { AccountKind } from './parlorAuth';
import {
  commitYachtScore,
  computeYachtTotals,
  getYachtCategories,
  isFiveOfAKind,
  scoreYachtCategory,
  type YachtCategoryId,
  type YachtRuleset,
  type YachtState,
  type YachtTotals,
} from './yachtEngine';

export const MIN_LIVE_YACHT_PLAYERS = 2;
export const MAX_LIVE_YACHT_PLAYERS = 6;

export const YACHT_BOT_NAMES = [
  'Aurelia (Bot)',
  'Bramwell (Bot)',
  'Celeste (Bot)',
  'Dorian (Bot)',
  'Evelyn (Bot)',
] as const;

export interface LiveYachtDie {
  value: 1 | 2 | 3 | 4 | 5 | 6;
  held: boolean;
}

export interface LiveYachtPlayerMeta {
  id: string;
  uid: string | null;
  displayName: string;
  isBot: boolean;
  accountKind: AccountKind | 'bot';
}

export interface LiveYachtPublicState {
  ruleset: YachtRuleset;
  turnIndex: number;
  roundNumber: number;
  rollsUsed: 0 | 1 | 2 | 3;
  dice: LiveYachtDie[];
  scorecards: Record<string, Partial<Record<YachtCategoryId, number>>>;
  modernYachtBonuses: Record<string, number>;
  winnerIds: string[];
  lastScoredPlayerId: string | null;
  lastScoredCategory: YachtCategoryId | null;
  lastScoredPoints: number | null;
  statusNote: string;
}

export interface LiveYachtRoomDoc {
  roomCode: string;
  gameType: 'yacht';
  hostUid: string;
  status: 'lobby' | 'active' | 'finished';
  visibility: LiveRoomVisibility;
  memberUids: string[];
  players: LiveYachtPlayerMeta[];
  version: number;
  publicState: LiveYachtPublicState;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LiveYachtStanding {
  player: LiveYachtPlayerMeta;
  totals: YachtTotals;
  isTurn: boolean;
  isWinner: boolean;
}

export type LiveYachtBotDecision =
  | { kind: 'roll' }
  | { kind: 'hold_and_roll'; holds: boolean[] }
  | { kind: 'commit'; category: YachtCategoryId };

export function clampYachtStatusNote(note: string): string {
  const trimmed = note.trim();
  if (!trimmed) return 'Yacht table ready.';
  return trimmed.length <= 180 ? trimmed : `${trimmed.slice(0, 177)}...`;
}

export function computeYachtMemberUids(players: readonly LiveYachtPlayerMeta[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const player of players) {
    if (player.uid && !player.isBot && !seen.has(player.uid)) {
      seen.add(player.uid);
      out.push(player.uid);
      if (out.length >= MAX_LIVE_YACHT_PLAYERS) break;
    }
  }
  return out;
}

export function findYachtUserPlayer(
  players: readonly LiveYachtPlayerMeta[],
  uid: string | null | undefined
): LiveYachtPlayerMeta | null {
  if (!uid) return null;
  return players.find((p) => p.uid === uid && !p.isBot) ?? null;
}

export function makeNextYachtPlayerId(existing: readonly LiveYachtPlayerMeta[]): string {
  const used = new Set(existing.map((p) => p.id));
  for (let i = 0; i < MAX_LIVE_YACHT_PLAYERS + 12; i += 1) {
    const candidate = `p-${i}`;
    if (!used.has(candidate)) return candidate;
  }
  return `p-${Date.now().toString(36)}`;
}

export function pickNextYachtBotName(existing: readonly LiveYachtPlayerMeta[]): string {
  const used = new Set(existing.map((p) => p.displayName));
  for (const name of YACHT_BOT_NAMES) {
    if (!used.has(name)) return name;
  }
  return `Parlor Bot ${existing.length + 1}`;
}

export function createInitialLiveYachtDice(): LiveYachtDie[] {
  return [
    { value: 1, held: false },
    { value: 2, held: false },
    { value: 3, held: false },
    { value: 4, held: false },
    { value: 5, held: false },
  ];
}

/**
 * Unbiased cryptographic 1..6 die roll via Web Crypto rejection sampling.
 * Accepts an optional deterministic `rng` returning [0, 1) for unit tests.
 */
export function rollSecureD6(rng?: () => number): 1 | 2 | 3 | 4 | 5 | 6 {
  if (rng) {
    const v = Math.floor(rng() * 6) + 1;
    return Math.max(1, Math.min(6, v)) as 1 | 2 | 3 | 4 | 5 | 6;
  }
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    const maxUnbiased = 0xfffffffc; // 4294967292, exact multiple of 6
    while (true) {
      globalThis.crypto.getRandomValues(buf);
      if (buf[0] < maxUnbiased) {
        return ((buf[0] % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6;
      }
    }
  }
  return (Math.floor(Math.random() * 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6;
}

export function createInitialLiveYachtPublicState(
  ruleset: YachtRuleset,
  players: readonly LiveYachtPlayerMeta[],
  statusNote?: string
): LiveYachtPublicState {
  const scorecards: Record<string, Partial<Record<YachtCategoryId, number>>> = {};
  const modernYachtBonuses: Record<string, number> = {};
  for (const player of players) {
    scorecards[player.id] = {};
    modernYachtBonuses[player.id] = 0;
  }
  const leadName = players[0]?.displayName ?? 'Host';
  return {
    ruleset,
    turnIndex: 0,
    roundNumber: 1,
    rollsUsed: 0,
    dice: createInitialLiveYachtDice(),
    scorecards,
    modernYachtBonuses,
    winnerIds: [],
    lastScoredPlayerId: null,
    lastScoredCategory: null,
    lastScoredPoints: null,
    statusNote: clampYachtStatusNote(
      statusNote ?? `Waiting in lobby · ${leadName} hosts.`
    ),
  };
}

/**
 * Reconstructs a standard `YachtState` for a given player so `computeYachtTotals`
 * and `YachtLedger` reuse the exact single-player rules without divergence.
 */
export function getPlayerYachtState(
  publicState: LiveYachtPublicState,
  playerId: string,
  options?: { isActiveTurn?: boolean; matchFinished?: boolean }
): YachtState {
  const scores = publicState.scorecards[playerId] ?? {};
  const categories = getYachtCategories(publicState.ruleset);
  const scoredCount = categories.reduce(
    (acc, cat) => acc + (typeof scores[cat.id] === 'number' ? 1 : 0),
    0
  );
  const playerCompleted = scoredCount >= categories.length || Boolean(options?.matchFinished);
  return {
    ruleset: publicState.ruleset,
    scores,
    rollsUsed: options?.isActiveTurn ? publicState.rollsUsed : 0,
    turnNumber: playerCompleted ? categories.length : scoredCount + 1,
    yachtBonusCount: publicState.modernYachtBonuses[playerId] ?? 0,
    lastScoredCategory:
      publicState.lastScoredPlayerId === playerId ? publicState.lastScoredCategory : null,
    completed: playerCompleted,
  };
}

export function computeLiveYachtStandings(
  publicState: LiveYachtPublicState,
  players: readonly LiveYachtPlayerMeta[],
  matchFinished = false
): LiveYachtStanding[] {
  const winnerSet = new Set(publicState.winnerIds);
  return players.map((player, index) => {
    const isTurn = !matchFinished && index === publicState.turnIndex;
    const pState = getPlayerYachtState(publicState, player.id, {
      isActiveTurn: isTurn,
      matchFinished,
    });
    return {
      player,
      totals: computeYachtTotals(pState),
      isTurn,
      isWinner: winnerSet.has(player.id),
    };
  });
}

export function applyLiveYachtRoll(
  state: LiveYachtPublicState,
  players: readonly LiveYachtPlayerMeta[],
  rng?: () => number
): LiveYachtPublicState {
  if (state.rollsUsed >= 3) {
    throw new Error('All 3 rolls have been used this turn. Choose a category to score.');
  }

  const baseDice =
    state.rollsUsed === 0
      ? state.dice.map((d) => ({ ...d, held: false }))
      : state.dice;

  const hasUnheld = baseDice.some((d) => !d.held);
  if (!hasUnheld) {
    throw new Error('Release at least one held die before rolling again.');
  }

  const nextDice: LiveYachtDie[] = baseDice.map((d) =>
    d.held ? { ...d } : { value: rollSecureD6(rng), held: false }
  );
  const nextRollsUsed = Math.min(3, state.rollsUsed + 1) as 0 | 1 | 2 | 3;
  const activeName = players[state.turnIndex]?.displayName ?? 'Player';
  const faces = nextDice.map((d) => d.value).join(', ');

  return {
    ...state,
    rollsUsed: nextRollsUsed,
    dice: nextDice,
    statusNote: clampYachtStatusNote(
      `${activeName} cast Roll ${nextRollsUsed} of 3 (${faces}).`
    ),
  };
}

export function applyLiveYachtToggleHold(
  state: LiveYachtPublicState,
  dieIndex: number
): LiveYachtPublicState {
  if (state.rollsUsed === 0 || state.rollsUsed >= 3) {
    return state;
  }
  if (dieIndex < 0 || dieIndex >= state.dice.length) {
    return state;
  }
  const nextDice = state.dice.map((d, idx) =>
    idx === dieIndex ? { ...d, held: !d.held } : d
  );
  return {
    ...state,
    dice: nextDice,
  };
}

export function applyLiveYachtReleaseAllHolds(
  state: LiveYachtPublicState
): LiveYachtPublicState {
  if (state.rollsUsed === 0 || state.dice.every((d) => !d.held)) {
    return state;
  }
  return {
    ...state,
    dice: state.dice.map((d) => ({ ...d, held: false })),
  };
}

export function applyLiveYachtBotHoldsAndRoll(
  state: LiveYachtPublicState,
  players: readonly LiveYachtPlayerMeta[],
  holds: readonly boolean[],
  rng?: () => number
): LiveYachtPublicState {
  const prepared: LiveYachtPublicState = {
    ...state,
    dice: state.dice.map((d, idx) => ({
      ...d,
      held: state.rollsUsed > 0 && Boolean(holds[idx]),
    })),
  };
  return applyLiveYachtRoll(prepared, players, rng);
}

export function applyLiveYachtCommitCategory(
  state: LiveYachtPublicState,
  players: readonly LiveYachtPlayerMeta[],
  playerId: string,
  category: YachtCategoryId
): {
  nextPublicState: LiveYachtPublicState;
  matchFinished: boolean;
  points: number;
  earnedYachtBonus: boolean;
} {
  if (players.length === 0) {
    throw new Error('No seated players in room.');
  }
  const activePlayer = players[state.turnIndex];
  if (!activePlayer || activePlayer.id !== playerId) {
    throw new Error('It is not your turn to score.');
  }
  if (state.rollsUsed === 0) {
    throw new Error('Cast Roll 1 before recording a box.');
  }

  const currentYachtState = getPlayerYachtState(state, playerId, { isActiveTurn: true });
  if (currentYachtState.scores[category] !== undefined) {
    throw new Error('That category is already scored.');
  }

  const diceValues = state.dice.map((d) => d.value);
  const { nextState, points, earnedYachtBonus } = commitYachtScore(
    currentYachtState,
    category,
    diceValues
  );
  if (nextState === currentYachtState) {
    throw new Error('Unable to record that category.');
  }

  const nextScorecards: Record<string, Partial<Record<YachtCategoryId, number>>> = {
    ...state.scorecards,
    [playerId]: nextState.scores,
  };
  const nextBonuses: Record<string, number> = {
    ...state.modernYachtBonuses,
    [playerId]: nextState.yachtBonusCount,
  };

  const categories = getYachtCategories(state.ruleset);
  const catLabel = categories.find((c) => c.id === category)?.label ?? category;

  // Find next player with an open category
  let nextTurnIndex = -1;
  let minScored = categories.length;
  for (let offset = 1; offset <= players.length; offset += 1) {
    const idx = (state.turnIndex + offset) % players.length;
    const candidate = players[idx];
    const pScores = nextScorecards[candidate.id] ?? {};
    const count = categories.reduce(
      (acc, c) => acc + (typeof pScores[c.id] === 'number' ? 1 : 0),
      0
    );
    if (count < minScored) minScored = count;
    if (nextTurnIndex === -1 && count < categories.length) {
      nextTurnIndex = idx;
    }
  }

  const resetDice = state.dice.map((d) => ({ ...d, held: false }));
  const bonusSuffix = earnedYachtBonus ? ' (+100 Yacht Bonus!)' : '';

  if (nextTurnIndex === -1) {
    // Match finished: compute highest total(s)
    let bestScore = -1;
    let winnerIds: string[] = [];
    for (const player of players) {
      const pTotals = computeYachtTotals({
        ruleset: state.ruleset,
        scores: nextScorecards[player.id] ?? {},
        rollsUsed: 0,
        turnNumber: categories.length,
        yachtBonusCount: nextBonuses[player.id] ?? 0,
        lastScoredCategory: null,
        completed: true,
      });
      if (pTotals.grandTotal > bestScore) {
        bestScore = pTotals.grandTotal;
        winnerIds = [player.id];
      } else if (pTotals.grandTotal === bestScore) {
        winnerIds.push(player.id);
      }
    }

    const winnerNames = players
      .filter((p) => winnerIds.includes(p.id))
      .map((p) => p.displayName)
      .join(' & ');

    const finalNote =
      winnerIds.length > 1
        ? `Match complete — ${winnerNames} tied at ${bestScore} pts!`
        : `Match complete — ${winnerNames} won with ${bestScore} pts!`;

    return {
      nextPublicState: {
        ...state,
        turnIndex: state.turnIndex,
        roundNumber: categories.length,
        rollsUsed: 0,
        dice: resetDice,
        scorecards: nextScorecards,
        modernYachtBonuses: nextBonuses,
        winnerIds,
        lastScoredPlayerId: playerId,
        lastScoredCategory: category,
        lastScoredPoints: points,
        statusNote: clampYachtStatusNote(finalNote),
      },
      matchFinished: true,
      points,
      earnedYachtBonus,
    };
  }

  const nextPlayerName = players[nextTurnIndex]?.displayName ?? 'Next player';
  return {
    nextPublicState: {
      ...state,
      turnIndex: nextTurnIndex,
      roundNumber: Math.min(categories.length, minScored + 1),
      rollsUsed: 0,
      dice: resetDice,
      scorecards: nextScorecards,
      modernYachtBonuses: nextBonuses,
      winnerIds: [],
      lastScoredPlayerId: playerId,
      lastScoredCategory: category,
      lastScoredPoints: points,
      statusNote: clampYachtStatusNote(
        `${activePlayer.displayName} scored ${points} in ${catLabel}${bonusSuffix}. ${nextPlayerName}'s turn.`
      ),
    },
    matchFinished: false,
    points,
    earnedYachtBonus,
  };
}

/**
 * Cleanly handles a human leaving a Live Yacht room:
 * - In `lobby`: removes the player completely, updates scorecards/memberUids,
 *   reassigns host if needed, or closes empty room as `finished`.
 * - In `active`: converts the departing human into a Parlor Bot so the match
 *   continues smoothly without forfeiting other players' turns; if zero humans
 *   remain, transitions room cleanly to `finished`.
 */
export function applyLiveYachtPlayerDeparture(
  room: LiveYachtRoomDoc,
  departingUid: string
): {
  nextPlayers: LiveYachtPlayerMeta[];
  nextMemberUids: string[];
  nextHostUid: string;
  nextStatus: 'lobby' | 'active' | 'finished';
  nextPublicState: LiveYachtPublicState;
} {
  const leavingPlayer = room.players.find((p) => p.uid === departingUid && !p.isBot);
  if (!leavingPlayer) {
    return {
      nextPlayers: room.players,
      nextMemberUids: room.memberUids,
      nextHostUid: room.hostUid,
      nextStatus: room.status,
      nextPublicState: room.publicState,
    };
  }

  if (room.status === 'lobby') {
    const nextPlayers = room.players.filter((p) => p.id !== leavingPlayer.id);
    const nextMemberUids = computeYachtMemberUids(nextPlayers);
    const nextHostUid =
      nextMemberUids.length === 0
        ? room.hostUid
        : room.hostUid === departingUid
          ? nextMemberUids[0]
          : room.hostUid;
    const nextStatus: 'lobby' | 'active' | 'finished' =
      nextMemberUids.length === 0 ? 'finished' : 'lobby';

    const nextScorecards = { ...room.publicState.scorecards };
    const nextBonuses = { ...room.publicState.modernYachtBonuses };
    delete nextScorecards[leavingPlayer.id];
    delete nextBonuses[leavingPlayer.id];

    return {
      nextPlayers,
      nextMemberUids,
      nextHostUid,
      nextStatus,
      nextPublicState: {
        ...room.publicState,
        turnIndex: 0,
        scorecards: nextScorecards,
        modernYachtBonuses: nextBonuses,
        statusNote: clampYachtStatusNote(
          nextMemberUids.length === 0
            ? 'Table closed after all players left.'
            : `${leavingPlayer.displayName} left the lobby.`
        ),
      },
    };
  }

  // Active match: hand off departing seat to a Parlor Bot preserving score history
  const baseName = leavingPlayer.displayName.replace(/\s*\(Bot\)$/i, '').slice(0, 26);
  const botName = `${baseName} (Bot)`.slice(0, 32);
  const nextPlayers = room.players.map((p) =>
    p.id === leavingPlayer.id
      ? {
          ...p,
          uid: null,
          isBot: true,
          accountKind: 'bot' as const,
          displayName: botName,
        }
      : p
  );
  const nextMemberUids = computeYachtMemberUids(nextPlayers);
  const nextHostUid =
    nextMemberUids.length === 0
      ? room.hostUid
      : room.hostUid === departingUid
        ? nextMemberUids[0]
        : room.hostUid;
  const nextStatus: 'lobby' | 'active' | 'finished' =
    nextMemberUids.length === 0 ? 'finished' : room.status;

  return {
    nextPlayers,
    nextMemberUids,
    nextHostUid,
    nextStatus,
    nextPublicState: {
      ...room.publicState,
      statusNote: clampYachtStatusNote(
        nextMemberUids.length === 0
          ? 'Table closed — all human players left.'
          : `${leavingPlayer.displayName} left — Parlor Bot took over their seat.`
      ),
    },
  };
}

/**
 * Parlor Bot decision heuristic for Live Yacht (Classic & Modern).
 */
export function decideLiveYachtBotStep(
  state: LiveYachtPublicState,
  playerId: string
): LiveYachtBotDecision {
  if (state.rollsUsed === 0) {
    return { kind: 'roll' };
  }

  const scores = state.scorecards[playerId] ?? {};
  const categories = getYachtCategories(state.ruleset);
  const openCategories = categories.filter((c) => scores[c.id] === undefined);
  if (openCategories.length === 0) {
    return { kind: 'commit', category: categories[0].id };
  }

  const values = state.dice.map((d) => d.value);
  const scoredOptions = openCategories.map((cat) => ({
    cat,
    points: scoreYachtCategory(cat.id, values, state.ruleset, scores),
  }));

  // Immediate bank on Yacht, Large/Big/Little Straight, or strong Full House
  const fiveKind = isFiveOfAKind(values);
  if (fiveKind) {
    const yachtOpen = scoredOptions.find((o) => o.cat.id === 'yacht');
    if (yachtOpen && yachtOpen.points === 50) {
      return { kind: 'commit', category: 'yacht' };
    }
  }

  const instantCommit = scoredOptions
    .filter((o) => {
      if (o.cat.id === 'large_straight' && o.points === 40) return true;
      if ((o.cat.id === 'big_straight' || o.cat.id === 'little_straight') && o.points === 30) return true;
      if (o.cat.id === 'full_house' && o.points >= 25) return true;
      return false;
    })
    .sort((a, b) => b.points - a.points)[0];

  if (instantCommit) {
    return { kind: 'commit', category: instantCommit.cat.id };
  }

  if (state.rollsUsed < 3) {
    // Compute face frequencies to decide which dice to keep
    const counts = new Map<number, number>();
    for (const v of values) {
      counts.set(v, (counts.get(v) ?? 0) + 1);
    }

    // Check for 4-card straight chase if straight box is open
    const wantsStraight = openCategories.some(
      (c) =>
        c.id === 'large_straight' ||
        c.id === 'small_straight' ||
        c.id === 'big_straight' ||
        c.id === 'little_straight'
    );
    const uniqueFaces = Array.from(counts.keys()).sort((a, b) => a - b);
    const hasFourRun =
      (counts.has(1) && counts.has(2) && counts.has(3) && counts.has(4)) ||
      (counts.has(2) && counts.has(3) && counts.has(4) && counts.has(5)) ||
      (counts.has(3) && counts.has(4) && counts.has(5) && counts.has(6));

    let bestFace = 6;
    let bestCount = 0;
    for (const [face, cnt] of counts.entries()) {
      if (cnt > bestCount || (cnt === bestCount && face > bestFace)) {
        bestCount = cnt;
        bestFace = face;
      }
    }

    let holds: boolean[];
    if (wantsStraight && hasFourRun && bestCount <= 2) {
      const seen = new Set<number>();
      holds = values.map((v) => {
        if (seen.has(v)) return false;
        seen.add(v);
        return uniqueFaces.length >= 4;
      });
    } else if (bestCount >= 2) {
      holds = values.map((v) => v === bestFace);
    } else {
      // Keep 5s and 6s on a weak first roll
      holds = values.map((v) => v >= 5);
    }

    // Only roll if at least one die is unheld
    if (holds.some((h) => !h)) {
      return { kind: 'hold_and_roll', holds };
    }
  }

  // Final roll (or all dice held): pick best open box, avoiding scratching high-value boxes first
  const scratchOrder: YachtCategoryId[] = [
    'ones',
    'twos',
    'threes',
    'yacht',
    'large_straight',
    'big_straight',
    'little_straight',
    'small_straight',
    'four_of_a_kind',
    'full_house',
    'three_of_a_kind',
    'fours',
    'fives',
    'sixes',
    'choice',
    'chance',
  ];

  const nonZero = scoredOptions.filter((o) => o.points > 0);
  if (nonZero.length > 0) {
    nonZero.sort((a, b) => {
      // Prefer dedicated patterns over burning Choice/Chance on middling rolls
      const aAdj = a.cat.id === 'choice' || a.cat.id === 'chance' ? a.points - 4 : a.points;
      const bAdj = b.cat.id === 'choice' || b.cat.id === 'chance' ? b.points - 4 : b.points;
      return bAdj - aAdj;
    });
    return { kind: 'commit', category: nonZero[0].cat.id };
  }

  const scratchPick = [...scoredOptions].sort((a, b) => {
    const aRank = scratchOrder.indexOf(a.cat.id);
    const bRank = scratchOrder.indexOf(b.cat.id);
    return (aRank === -1 ? 99 : aRank) - (bRank === -1 ? 99 : bRank);
  })[0];

  return { kind: 'commit', category: scratchPick.cat.id };
}
