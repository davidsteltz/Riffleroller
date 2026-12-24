import {
  createDominoSet,
  getTilePipSum,
  isDoubleTile,
  type DominoSetId,
  type DominoTileSpec,
} from './dominoEngine';

export type ClassicDominoMode = 'draw' | 'block' | 'all-fives';
export type ClassicSeat = 'south' | 'north';
export type ClassicArmId = 'left' | 'right' | 'top' | 'bottom';
export type ClassicPhase = 'playing' | 'round_complete' | 'match_complete';

export interface ClassicPlacement {
  tile: DominoTileSpec;
  /** The exposed pip facing outward along the arm after placement. */
  openPip: number;
  /** The pip touching the previous tile toward the center anchor. */
  innerPip: number;
  playedBy: ClassicSeat;
}

export interface ClassicRoundSummary {
  winnerSeat: ClassicSeat | null;
  blocked: boolean;
  reason: string;
  handPips: Record<ClassicSeat, number>;
  bonusAwarded: Record<ClassicSeat, number>;
  endScores: Record<ClassicSeat, number>;
}

export interface ClassicDominoState {
  mode: ClassicDominoMode;
  setId: DominoSetId;
  targetScore: number;
  phase: ClassicPhase;
  roundNumber: number;
  turnSeat: ClassicSeat;
  starterSeat: ClassicSeat;
  hasDrawnThisTurn: boolean;
  drawnTileId: string | null;
  consecutivePasses: number;
  centerTile: DominoTileSpec | null;
  centerPlayedBy: ClassicSeat | null;
  arms: Record<ClassicArmId, ClassicPlacement[]>;
  hands: Record<ClassicSeat, DominoTileSpec[]>;
  boneyard: DominoTileSpec[];
  scores: Record<ClassicSeat, number>;
  lastPointsScored: { seat: ClassicSeat; points: number; label: string } | null;
  lastRoundSummary: ClassicRoundSummary | null;
  statusNote: string;
}

export interface ClassicLegalMove {
  tileId: string;
  arm: ClassicArmId;
  matchedPip: number;
  nextOpenPip: number;
  resultingFivesScore: number;
}

export type ClassicBotAction =
  | { kind: 'play'; tileId: string; arm: ClassicArmId }
  | { kind: 'draw' }
  | { kind: 'pass' };

export const CLASSIC_SEAT_META: Record<ClassicSeat, { label: string; name: string }> = {
  south: { label: 'You', name: 'You' },
  north: { label: 'Opponent', name: 'Alden (Bot)' },
};

export function getClassicTargetScore(mode: ClassicDominoMode): number {
  return mode === 'all-fives' ? 150 : 100;
}

export function getClassicHandSize(setId: DominoSetId): number {
  switch (setId) {
    case 'double-6':
      return 7;
    case 'double-9':
      return 10;
    case 'double-12':
      return 12;
  }
}

export function getClassicModeLabel(mode: ClassicDominoMode): string {
  switch (mode) {
    case 'draw':
      return 'Draw Dominoes';
    case 'block':
      return 'Block Dominoes';
    case 'all-fives':
      return 'All Fives';
  }
}

export function getOtherClassicSeat(seat: ClassicSeat): ClassicSeat {
  return seat === 'south' ? 'north' : 'south';
}

export function getClassicHandPipSum(hand: readonly DominoTileSpec[]): number {
  return hand.reduce((sum, t) => sum + getTilePipSum(t), 0);
}

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function tileMatchesPip(tile: DominoTileSpec, pip: number): boolean {
  return tile.a === pip || tile.b === pip;
}

function exposedAfterPlay(tile: DominoTileSpec, matchedPip: number): number {
  if (tile.a === matchedPip) return tile.b;
  return tile.a;
}

function findStarter(hands: Record<ClassicSeat, DominoTileSpec[]>): {
  seat: ClassicSeat;
  reason: string;
} {
  let bestSeat: ClassicSeat = 'south';
  let bestDouble = -1;

  for (const seat of ['south', 'north'] as const) {
    for (const t of hands[seat]) {
      if (isDoubleTile(t) && t.a > bestDouble) {
        bestDouble = t.a;
        bestSeat = seat;
      }
    }
  }
  if (bestDouble >= 0) {
    return {
      seat: bestSeat,
      reason: `${CLASSIC_SEAT_META[bestSeat].name} opens with the highest double (${bestDouble}·${bestDouble}).`,
    };
  }

  let bestSum = -1;
  for (const seat of ['south', 'north'] as const) {
    for (const t of hands[seat]) {
      const sum = getTilePipSum(t);
      if (sum > bestSum) {
        bestSum = sum;
        bestSeat = seat;
      }
    }
  }
  return {
    seat: bestSeat,
    reason: `No doubles dealt — ${CLASSIC_SEAT_META[bestSeat].name} opens with the heaviest bone.`,
  };
}

export function isSpinnerUnlocked(state: ClassicDominoState): boolean {
  return (
    state.mode === 'all-fives' &&
    state.centerTile !== null &&
    isDoubleTile(state.centerTile) &&
    state.arms.left.length > 0 &&
    state.arms.right.length > 0
  );
}

export function getArmOpenPip(state: ClassicDominoState, arm: ClassicArmId): number | null {
  if (!state.centerTile) return null;
  const list = state.arms[arm];
  if (list.length > 0) {
    return list[list.length - 1].openPip;
  }
  if (arm === 'left') return state.centerTile.a;
  if (arm === 'right') return state.centerTile.b;
  if (isSpinnerUnlocked(state)) return state.centerTile.a;
  return null;
}

/**
 * Returns the exact exposed pip sum across all open ends.
 * In classic All Fives / Muggins, exposed doubles count both halves (pip * 2).
 */
export function getClassicOpenEndSum(state: ClassicDominoState): number {
  const ct = state.centerTile;
  if (!ct) return 0;

  const leftLen = state.arms.left.length;
  const rightLen = state.arms.right.length;
  const topLen = state.arms.top.length;
  const bottomLen = state.arms.bottom.length;

  // Single center tile on the board
  if (leftLen === 0 && rightLen === 0 && topLen === 0 && bottomLen === 0) {
    return ct.a + ct.b;
  }

  let total = 0;

  // Left arm or center left side
  if (leftLen > 0) {
    const end = state.arms.left[leftLen - 1];
    total += isDoubleTile(end.tile) ? end.openPip * 2 : end.openPip;
  } else {
    total += isDoubleTile(ct) ? ct.a * 2 : ct.a;
  }

  // Right arm or center right side
  if (rightLen > 0) {
    const end = state.arms.right[rightLen - 1];
    total += isDoubleTile(end.tile) ? end.openPip * 2 : end.openPip;
  } else if (!(leftLen > 0 && isDoubleTile(ct) && rightLen === 0)) {
    total += isDoubleTile(ct) ? ct.b * 2 : ct.b;
  } else {
    // Center is a double and only left arm has been played: center double still counts both halves
    total += ct.b * 2;
  }

  // Spinner arms (only open in All Fives once left & right are filled)
  if (topLen > 0) {
    const end = state.arms.top[topLen - 1];
    total += isDoubleTile(end.tile) ? end.openPip * 2 : end.openPip;
  }
  if (bottomLen > 0) {
    const end = state.arms.bottom[bottomLen - 1];
    total += isDoubleTile(end.tile) ? end.openPip * 2 : end.openPip;
  }

  return total;
}

export function getClassicFivesPoints(openEndSum: number): number {
  return openEndSum > 0 && openEndSum % 5 === 0 ? openEndSum : 0;
}

function dealRound(
  mode: ClassicDominoMode,
  setId: DominoSetId,
  scores: Record<ClassicSeat, number>,
  roundNumber: number,
  forcedStarter: ClassicSeat | null,
  rng: () => number
): ClassicDominoState {
  const pool = shuffle(createDominoSet(setId), rng);
  const handSize = getClassicHandSize(setId);
  const southHand = pool.slice(0, handSize);
  const northHand = pool.slice(handSize, handSize * 2);
  const boneyard = pool.slice(handSize * 2);
  const hands: Record<ClassicSeat, DominoTileSpec[]> = {
    south: southHand,
    north: northHand,
  };

  const starterInfo =
    forcedStarter !== null
      ? {
          seat: forcedStarter,
          reason: `${CLASSIC_SEAT_META[forcedStarter].name} leads Round ${roundNumber}.`,
        }
      : findStarter(hands);

  return {
    mode,
    setId,
    targetScore: getClassicTargetScore(mode),
    phase: 'playing',
    roundNumber,
    turnSeat: starterInfo.seat,
    starterSeat: starterInfo.seat,
    hasDrawnThisTurn: false,
    drawnTileId: null,
    consecutivePasses: 0,
    centerTile: null,
    centerPlayedBy: null,
    arms: { left: [], right: [], top: [], bottom: [] },
    hands,
    boneyard,
    scores: { ...scores },
    lastPointsScored: null,
    lastRoundSummary: null,
    statusNote: starterInfo.reason,
  };
}

export function createClassicDominoMatch(
  mode: ClassicDominoMode,
  setId: DominoSetId,
  rng: () => number = Math.random
): ClassicDominoState {
  return dealRound(mode, setId, { south: 0, north: 0 }, 1, null, rng);
}

export function startNextClassicRound(
  state: ClassicDominoState,
  rng: () => number = Math.random
): ClassicDominoState {
  const nextStarter = state.lastRoundSummary?.winnerSeat ?? getOtherClassicSeat(state.starterSeat);
  return dealRound(
    state.mode,
    state.setId,
    state.scores,
    state.roundNumber + 1,
    nextStarter,
    rng
  );
}

function previewFivesPoints(
  state: ClassicDominoState,
  seat: ClassicSeat,
  tile: DominoTileSpec,
  arm: ClassicArmId
): number {
  if (state.mode !== 'all-fives') return 0;
  if (!state.centerTile) {
    return getClassicFivesPoints(tile.a + tile.b);
  }
  const openPip = getArmOpenPip(state, arm);
  if (openPip === null || !tileMatchesPip(tile, openPip)) return 0;
  const placement: ClassicPlacement = {
    tile,
    innerPip: openPip,
    openPip: exposedAfterPlay(tile, openPip),
    playedBy: seat,
  };
  const simulated: ClassicDominoState = {
    ...state,
    arms: {
      ...state.arms,
      [arm]: [...state.arms[arm], placement],
    },
  };
  return getClassicFivesPoints(getClassicOpenEndSum(simulated));
}

export function getLegalClassicMoves(
  state: ClassicDominoState,
  seat: ClassicSeat
): ClassicLegalMove[] {
  if (state.phase !== 'playing' || state.turnSeat !== seat) return [];
  const hand = state.hands[seat];

  if (!state.centerTile) {
    return hand.map((tile) => ({
      tileId: tile.id,
      arm: 'left' as const,
      matchedPip: tile.a,
      nextOpenPip: tile.b,
      resultingFivesScore: state.mode === 'all-fives' ? getClassicFivesPoints(tile.a + tile.b) : 0,
    }));
  }

  const arms: ClassicArmId[] = isSpinnerUnlocked(state)
    ? ['left', 'right', 'top', 'bottom']
    : ['left', 'right'];

  const moves: ClassicLegalMove[] = [];
  for (const tile of hand) {
    for (const arm of arms) {
      const openPip = getArmOpenPip(state, arm);
      if (openPip === null || !tileMatchesPip(tile, openPip)) continue;
      moves.push({
        tileId: tile.id,
        arm,
        matchedPip: openPip,
        nextOpenPip: exposedAfterPlay(tile, openPip),
        resultingFivesScore: previewFivesPoints(state, seat, tile, arm),
      });
    }
  }
  return moves;
}

function roundToNearestFive(n: number): number {
  return Math.round(n / 5) * 5;
}

function finishRound(
  state: ClassicDominoState,
  winnerSeat: ClassicSeat | null,
  blocked: boolean
): ClassicDominoState {
  const handPips: Record<ClassicSeat, number> = {
    south: getClassicHandPipSum(state.hands.south),
    north: getClassicHandPipSum(state.hands.north),
  };

  let resolvedWinner = winnerSeat;
  if (blocked && resolvedWinner === null) {
    if (handPips.south < handPips.north) resolvedWinner = 'south';
    else if (handPips.north < handPips.south) resolvedWinner = 'north';
  }

  const bonusAwarded: Record<ClassicSeat, number> = { south: 0, north: 0 };
  let reason: string;

  if (resolvedWinner === null) {
    reason = `Blocked tie at ${handPips.south} pips each — no bonus points awarded.`;
  } else {
    const loser = getOtherClassicSeat(resolvedWinner);
    const diff = blocked ? handPips[loser] - handPips[resolvedWinner] : handPips[loser];
    const pts = state.mode === 'all-fives' ? roundToNearestFive(diff) : diff;
    bonusAwarded[resolvedWinner] = Math.max(0, pts);
    reason = blocked
      ? `Board blocked! ${CLASSIC_SEAT_META[resolvedWinner].name} wins with ${handPips[resolvedWinner]} vs ${handPips[loser]} pips (+${bonusAwarded[resolvedWinner]} pts).`
      : `${CLASSIC_SEAT_META[resolvedWinner].name} went out! Collects +${bonusAwarded[resolvedWinner]} pts from remaining pips.`;
  }

  const endScores: Record<ClassicSeat, number> = {
    south: state.scores.south + bonusAwarded.south,
    north: state.scores.north + bonusAwarded.north,
  };

  const matchOver = endScores.south >= state.targetScore || endScores.north >= state.targetScore;
  const phase: ClassicPhase = matchOver ? 'match_complete' : 'round_complete';

  return {
    ...state,
    phase,
    scores: endScores,
    hasDrawnThisTurn: false,
    drawnTileId: null,
    consecutivePasses: 0,
    lastRoundSummary: {
      winnerSeat: resolvedWinner,
      blocked,
      reason,
      handPips,
      bonusAwarded,
      endScores,
    },
    statusNote: reason,
  };
}

export function applyClassicPlayTile(
  state: ClassicDominoState,
  seat: ClassicSeat,
  tileId: string,
  arm: ClassicArmId
): ClassicDominoState {
  if (state.phase !== 'playing') throw new Error('Round is not active.');
  if (state.turnSeat !== seat) throw new Error('Not your turn.');
  const hand = state.hands[seat];
  const tileIdx = hand.findIndex((t) => t.id === tileId);
  if (tileIdx === -1) throw new Error('Tile is not in hand.');
  const tile = hand[tileIdx];
  const remainingHand = hand.filter((_, idx) => idx !== tileIdx);

  let nextState: ClassicDominoState;

  if (!state.centerTile) {
    nextState = {
      ...state,
      centerTile: tile,
      centerPlayedBy: seat,
      hands: {
        ...state.hands,
        [seat]: remainingHand,
      },
      hasDrawnThisTurn: false,
      drawnTileId: null,
      consecutivePasses: 0,
    };
  } else {
    if ((arm === 'top' || arm === 'bottom') && !isSpinnerUnlocked(state)) {
      throw new Error('Spinner arms are not open yet.');
    }
    const openPip = getArmOpenPip(state, arm);
    if (openPip === null || !tileMatchesPip(tile, openPip)) {
      throw new Error(`Tile ${tile.a}·${tile.b} does not match open end ${openPip}.`);
    }
    const placement: ClassicPlacement = {
      tile,
      innerPip: openPip,
      openPip: exposedAfterPlay(tile, openPip),
      playedBy: seat,
    };
    nextState = {
      ...state,
      arms: {
        ...state.arms,
        [arm]: [...state.arms[arm], placement],
      },
      hands: {
        ...state.hands,
        [seat]: remainingHand,
      },
      hasDrawnThisTurn: false,
      drawnTileId: null,
      consecutivePasses: 0,
    };
  }

  let scoredPoints = 0;
  if (state.mode === 'all-fives') {
    const endSum = getClassicOpenEndSum(nextState);
    scoredPoints = getClassicFivesPoints(endSum);
    if (scoredPoints > 0) {
      nextState = {
        ...nextState,
        scores: {
          ...nextState.scores,
          [seat]: nextState.scores[seat] + scoredPoints,
        },
        lastPointsScored: {
          seat,
          points: scoredPoints,
          label: `${CLASSIC_SEAT_META[seat].name} scored +${scoredPoints} (ends total ${endSum})!`,
        },
      };
    } else {
      nextState = { ...nextState, lastPointsScored: null };
    }
  } else {
    nextState = { ...nextState, lastPointsScored: null };
  }

  // Empty hand ends the round immediately
  if (remainingHand.length === 0) {
    return finishRound(nextState, seat, false);
  }

  // In All Fives, hitting the target score mid-round wins the match immediately
  if (state.mode === 'all-fives' && nextState.scores[seat] >= state.targetScore) {
    return {
      ...nextState,
      phase: 'match_complete',
      lastRoundSummary: {
        winnerSeat: seat,
        blocked: false,
        reason: `${CLASSIC_SEAT_META[seat].name} reached ${nextState.scores[seat]} points to win!`,
        handPips: {
          south: getClassicHandPipSum(nextState.hands.south),
          north: getClassicHandPipSum(nextState.hands.north),
        },
        bonusAwarded: { south: 0, north: 0 },
        endScores: { ...nextState.scores },
      },
      statusNote: `${CLASSIC_SEAT_META[seat].name} reached ${nextState.scores[seat]} points to win!`,
    };
  }

  const nextSeat = getOtherClassicSeat(seat);
  const scoreNote =
    scoredPoints > 0 ? ` — Scored +${scoredPoints}!` : '';
  return {
    ...nextState,
    turnSeat: nextSeat,
    statusNote: `${CLASSIC_SEAT_META[seat].name} played ${tile.a}·${tile.b}${scoreNote} ${CLASSIC_SEAT_META[nextSeat].name} to play.`,
  };
}

export function applyClassicDrawTile(
  state: ClassicDominoState,
  seat: ClassicSeat
): ClassicDominoState {
  if (state.phase !== 'playing') throw new Error('Round is not active.');
  if (state.turnSeat !== seat) throw new Error('Not your turn.');
  if (state.mode === 'block') throw new Error('Drawing is disabled in Block mode.');
  if (state.boneyard.length === 0) throw new Error('Boneyard is empty.');

  const [drawn, ...rest] = state.boneyard;
  return {
    ...state,
    boneyard: rest,
    hands: {
      ...state.hands,
      [seat]: [...state.hands[seat], drawn],
    },
    hasDrawnThisTurn: true,
    drawnTileId: drawn.id,
    statusNote: `${CLASSIC_SEAT_META[seat].name} drew a tile from the boneyard (${rest.length} left).`,
  };
}

export function applyClassicPassTurn(
  state: ClassicDominoState,
  seat: ClassicSeat
): ClassicDominoState {
  if (state.phase !== 'playing') throw new Error('Round is not active.');
  if (state.turnSeat !== seat) throw new Error('Not your turn.');
  const canDraw = state.mode !== 'block' && state.boneyard.length > 0;
  if (canDraw) {
    throw new Error('Must draw from the boneyard until playable or empty.');
  }
  const legal = getLegalClassicMoves(state, seat);
  if (legal.length > 0) {
    throw new Error('Cannot pass while you have a legal move.');
  }

  const nextPasses = state.consecutivePasses + 1;
  if (nextPasses >= 2) {
    return finishRound(state, null, true);
  }
  const nextSeat = getOtherClassicSeat(seat);
  return {
    ...state,
    turnSeat: nextSeat,
    hasDrawnThisTurn: false,
    drawnTileId: null,
    consecutivePasses: nextPasses,
    statusNote: `${CLASSIC_SEAT_META[seat].name} had no match and passed. ${CLASSIC_SEAT_META[nextSeat].name} to play.`,
  };
}

export function decideClassicBotMove(
  state: ClassicDominoState,
  seat: ClassicSeat
): ClassicBotAction {
  const moves = getLegalClassicMoves(state, seat);
  if (moves.length > 0) {
    const handById = new Map(state.hands[seat].map((t) => [t.id, t]));
    const sorted = [...moves].sort((a, b) => {
      // Strongly prefer immediate All Fives points
      if (b.resultingFivesScore !== a.resultingFivesScore) {
        return b.resultingFivesScore - a.resultingFivesScore;
      }
      const ta = handById.get(a.tileId)!;
      const tb = handById.get(b.tileId)!;
      const dblDiff = Number(isDoubleTile(tb)) - Number(isDoubleTile(ta));
      if (dblDiff !== 0) return dblDiff;
      return getTilePipSum(tb) - getTilePipSum(ta);
    });
    const best = sorted[0];
    return { kind: 'play', tileId: best.tileId, arm: best.arm };
  }

  if (state.mode !== 'block' && state.boneyard.length > 0) {
    return { kind: 'draw' };
  }
  return { kind: 'pass' };
}
