import {
  createDominoSet,
  getDominoSetDefinition,
  getTilePipSum,
  isDoubleTile,
  type DominoSetId,
  type DominoTileSpec,
} from './dominoEngine';

export type MtSeat = 'south' | 'west' | 'north' | 'east';
export type MtTrainId = MtSeat | 'mexican';
export type MtPhase =
  | 'playing'
  | 'awaiting_draw'
  | 'awaiting_scoring'
  | 'round_complete'
  | 'match_complete';

export const MT_SEAT_ORDER: readonly MtSeat[] = ['south', 'west', 'north', 'east'];

export const MT_SEAT_META: Record<MtSeat, { label: string; shortLabel: string; botName: string }> = {
  south: { label: 'South', shortLabel: 'S', botName: 'Clara (Bot)' },
  west: { label: 'West', shortLabel: 'W', botName: 'Alden (Bot)' },
  north: { label: 'North', shortLabel: 'N', botName: 'Maeve (Bot)' },
  east: { label: 'East', shortLabel: 'E', botName: 'Gideon (Bot)' },
};

export interface MtOptions {
  setId: DominoSetId;
  openMexicanImmediately: boolean;
  doubleBlankFifty: boolean;
  /** House rule: allow playing any length matching chain of tiles onto one train in a single turn. */
  allowChainRuns?: boolean;
}

export const DEFAULT_MT_OPTIONS: MtOptions = {
  setId: 'double-12',
  openMexicanImmediately: true,
  doubleBlankFifty: false,
  allowChainRuns: false,
};

export interface MtTilePlacement {
  tile: DominoTileSpec;
  /** The exposed pip facing outward at the end of the train after this placement. */
  openPip: number;
  playedBy: MtSeat;
}

export interface MtPendingDouble {
  trainId: MtTrainId;
  pip: number;
  playedBy: MtSeat;
}

export interface MtRoundSummary {
  enginePip: number;
  winnerSeat: MtSeat | null;
  blocked: boolean;
  deltas: Record<MtSeat, number>;
  endScores: Record<MtSeat, number>;
}

export interface MtState {
  options: MtOptions;
  phase: MtPhase;
  roundNumber: number;
  enginePip: number;
  engineTile: DominoTileSpec;
  starterSeat: MtSeat;
  turnSeat: MtSeat;
  /** True when the player already drew once during the current turn. */
  hasDrawnThisTurn: boolean;
  /** Tile drawn this turn (optional UX highlight for immediate play). */
  drawnTileId: string | null;
  /** True when the player is obliged to satisfy a double they just played. */
  mustSatisfyOwnDouble: boolean;
  /** Active unsatisfied double blocking plays on any other train. */
  pendingDouble: MtPendingDouble | null;
  /** Consecutive passes with an empty boneyard (4 ends round as blocked). */
  consecutivePasses: number;
  /** Public train lanes keyed by seat + communal 'mexican'. */
  trains: Record<MtTrainId, MtTilePlacement[]>;
  /** True when a seat's personal train carries an open marker penny. */
  markers: Record<MtSeat, boolean>;
  /** True once at least one tile has been placed on the Mexican Train (or open immediately). */
  mexicanTrainStarted: boolean;
  /** Concealed per-seat hands (populated for local solo games or acting seat in live games). */
  hands: Record<MtSeat, DominoTileSpec[]>;
  /** Public hand counts mirrored for opponents in live multiplayer. */
  handCounts: Record<MtSeat, number>;
  /** Concealed draw pool (local solo only; live multiplayer stores boneyard host-side). */
  boneyard: DominoTileSpec[];
  /** Public count of remaining boneyard tiles. */
  boneyardCount: number;
  /** Cumulative match penalty scores (lowest wins). */
  scores: Record<MtSeat, number>;
  lastRoundSummary: MtRoundSummary | null;
  statusNote: string;
}

export interface MtLegalMove {
  tileId: string;
  trainId: MtTrainId;
  matchedPip: number;
  nextOpenPip: number;
  isDouble: boolean;
}

export type MtBotAction =
  | { kind: 'play'; tileId: string; trainId: MtTrainId }
  | { kind: 'play_run'; tileIds: string[]; trainId: MtTrainId }
  | { kind: 'draw' }
  | { kind: 'pass' };

export interface MtRunEndpoint {
  trainId: MtTrainId;
  startPip: number;
  trailingPip: number;
  steps: Array<{ tile: DominoTileSpec; matchedPip: number; nextOpenPip: number }>;
}

export function getMtHandSizeForSet(setId: DominoSetId): number {
  switch (setId) {
    case 'double-12':
      return 15;
    case 'double-9':
      return 10;
    case 'double-6':
      return 5;
  }
}

export function getNextMtSeat(seat: MtSeat): MtSeat {
  const idx = MT_SEAT_ORDER.indexOf(seat);
  return MT_SEAT_ORDER[(idx + 1) % MT_SEAT_ORDER.length];
}

export function getMtTileScoreValue(tile: DominoTileSpec, doubleBlankFifty: boolean): number {
  if (doubleBlankFifty && tile.a === 0 && tile.b === 0) return 50;
  return getTilePipSum(tile);
}

export function getMtHandPipTotal(hand: readonly DominoTileSpec[], doubleBlankFifty: boolean): number {
  let total = 0;
  for (const tile of hand) {
    total += getMtTileScoreValue(tile, doubleBlankFifty);
  }
  return total;
}

export function getTrainOpenPip(train: readonly MtTilePlacement[], enginePip: number): number {
  if (train.length === 0) return enginePip;
  return train[train.length - 1].openPip;
}

/**
 * Returns { leftPip, rightPip } so consecutive dominoes visually align matching pips end-to-end.
 */
export function getMtPlacementDisplayPips(
  placement: MtTilePlacement,
  prevOpenPip: number
): { leftPip: number; rightPip: number } {
  if (isDoubleTile(placement.tile)) {
    return { leftPip: placement.tile.a, rightPip: placement.tile.b };
  }
  return {
    leftPip: prevOpenPip,
    rightPip: placement.openPip,
  };
}

export function canTileMatchPip(tile: DominoTileSpec, pip: number): boolean {
  return tile.a === pip || tile.b === pip;
}

export function computeNextOpenPip(tile: DominoTileSpec, matchedPip: number): number {
  if (tile.a === matchedPip) return tile.b;
  if (tile.b === matchedPip) return tile.a;
  throw new Error(`Tile ${tile.a}-${tile.b} does not match pip ${matchedPip}`);
}

export function createZeroScores(): Record<MtSeat, number> {
  return { south: 0, west: 0, north: 0, east: 0 };
}

export function createEmptyTrains(): Record<MtTrainId, MtTilePlacement[]> {
  return {
    south: [],
    west: [],
    north: [],
    east: [],
    mexican: [],
  };
}

export function createEmptyMarkers(): Record<MtSeat, boolean> {
  return { south: false, west: false, north: false, east: false };
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createMexicanTrainRoundState(
  options: MtOptions,
  enginePip: number,
  starterSeat: MtSeat,
  roundNumber: number,
  existingScores: Record<MtSeat, number>,
  rng: () => number = Math.random
): MtState {
  const setDef = getDominoSetDefinition(options.setId);
  const clampedEngine = Math.max(0, Math.min(setDef.maxPip, Math.round(enginePip)));
  const fullSet = createDominoSet(options.setId);
  const engineIdx = fullSet.findIndex((t) => t.a === clampedEngine && t.b === clampedEngine);
  if (engineIdx < 0) {
    throw new Error(`Engine double ${clampedEngine}-${clampedEngine} not found in ${options.setId}`);
  }
  const [engineTile] = fullSet.splice(engineIdx, 1);
  const shuffled = shuffleWithRng(fullSet, rng);

  const handSize = getMtHandSizeForSet(options.setId);
  const hands: Record<MtSeat, DominoTileSpec[]> = {
    south: [],
    west: [],
    north: [],
    east: [],
  };
  const handCounts: Record<MtSeat, number> = {
    south: 0,
    west: 0,
    north: 0,
    east: 0,
  };

  let cursor = 0;
  for (const seat of MT_SEAT_ORDER) {
    const dealt = shuffled.slice(cursor, cursor + handSize).sort((x, y) => {
      const diff = getTilePipSum(y) - getTilePipSum(x);
      return diff !== 0 ? diff : y.a - x.a;
    });
    hands[seat] = dealt;
    handCounts[seat] = dealt.length;
    cursor += handSize;
  }

  const boneyard = shuffled.slice(cursor);

  return {
    options: { ...options },
    phase: 'playing',
    roundNumber,
    enginePip: clampedEngine,
    engineTile,
    starterSeat,
    turnSeat: starterSeat,
    hasDrawnThisTurn: false,
    drawnTileId: null,
    mustSatisfyOwnDouble: false,
    pendingDouble: null,
    consecutivePasses: 0,
    trains: createEmptyTrains(),
    markers: createEmptyMarkers(),
    mexicanTrainStarted: options.openMexicanImmediately,
    hands,
    handCounts,
    boneyard,
    boneyardCount: boneyard.length,
    scores: { ...existingScores },
    lastRoundSummary: null,
    statusNote: `Round ${roundNumber} · Engine ${clampedEngine}·${clampedEngine}. ${MT_SEAT_META[starterSeat].label} leads.`,
  };
}

export function createMexicanTrainMatch(
  options: Partial<MtOptions> = {},
  rng: () => number = Math.random
): MtState {
  const merged: MtOptions = {
    ...DEFAULT_MT_OPTIONS,
    ...options,
  };
  const setDef = getDominoSetDefinition(merged.setId);
  return createMexicanTrainRoundState(
    merged,
    setDef.maxPip,
    'south',
    1,
    createZeroScores(),
    rng
  );
}

export function startNextMexicanTrainRound(
  prevState: MtState,
  rng: () => number = Math.random
): MtState {
  if (prevState.enginePip <= 0) {
    return createMexicanTrainMatch(prevState.options, rng);
  }
  const nextEngine = prevState.enginePip - 1;
  const nextStarter = getNextMtSeat(prevState.starterSeat);
  return createMexicanTrainRoundState(
    prevState.options,
    nextEngine,
    nextStarter,
    prevState.roundNumber + 1,
    prevState.scores,
    rng
  );
}

export function getEligibleMtTrains(state: MtState, seat: MtSeat): MtTrainId[] {
  if (state.phase !== 'playing' || state.turnSeat !== seat) return [];
  if (state.pendingDouble) {
    return [state.pendingDouble.trainId];
  }
  const eligible: MtTrainId[] = [seat, 'mexican'];
  for (const other of MT_SEAT_ORDER) {
    if (other !== seat && state.markers[other]) {
      eligible.push(other);
    }
  }
  return eligible;
}

export function getLegalMtMoves(
  state: MtState,
  seat: MtSeat,
  handOverride?: readonly DominoTileSpec[]
): MtLegalMove[] {
  if (state.phase !== 'playing' || state.turnSeat !== seat) return [];
  const hand = handOverride ?? state.hands[seat] ?? [];
  const trains = getEligibleMtTrains(state, seat);
  const moves: MtLegalMove[] = [];

  for (const tile of hand) {
    for (const trainId of trains) {
      const openPip = getTrainOpenPip(state.trains[trainId], state.enginePip);
      if (canTileMatchPip(tile, openPip)) {
        moves.push({
          tileId: tile.id,
          trainId,
          matchedPip: openPip,
          nextOpenPip: computeNextOpenPip(tile, openPip),
          isDouble: isDoubleTile(tile),
        });
      }
    }
  }
  return moves;
}

export function getMtTrainLabel(trainId: MtTrainId, perspectiveSeat?: MtSeat | null): string {
  if (trainId === 'mexican') return 'Mexican Train';
  if (perspectiveSeat && trainId === perspectiveSeat) return 'Your Train';
  return `${MT_SEAT_META[trainId].label} Train`;
}

export function finalizeMtRound(
  state: MtState,
  winnerSeat: MtSeat | null,
  blocked: boolean,
  explicitHands?: Partial<Record<MtSeat, readonly DominoTileSpec[]>>
): MtState {
  const deltas: Record<MtSeat, number> = createZeroScores();
  const endScores: Record<MtSeat, number> = { ...state.scores };
  const doubleBlankFifty = state.options.doubleBlankFifty;

  for (const seat of MT_SEAT_ORDER) {
    if (winnerSeat === seat) {
      deltas[seat] = 0;
    } else {
      const hand = explicitHands?.[seat] ?? state.hands[seat] ?? [];
      deltas[seat] = getMtHandPipTotal(hand, doubleBlankFifty);
    }
    endScores[seat] = (state.scores[seat] ?? 0) + deltas[seat];
  }

  let resolvedWinner = winnerSeat;
  if (blocked && !resolvedWinner) {
    let bestPip = Infinity;
    for (const seat of MT_SEAT_ORDER) {
      if (deltas[seat] < bestPip) {
        bestPip = deltas[seat];
        resolvedWinner = seat;
      }
    }
  }

  const nextPhase: MtPhase = state.enginePip <= 0 ? 'match_complete' : 'round_complete';
  const summary: MtRoundSummary = {
    enginePip: state.enginePip,
    winnerSeat: resolvedWinner,
    blocked,
    deltas,
    endScores,
  };

  let statusNote: string;
  if (blocked) {
    statusNote = `Round blocked! Lowest remaining hand: ${resolvedWinner ? MT_SEAT_META[resolvedWinner].label : 'Tie'}.`;
  } else if (resolvedWinner) {
    statusNote = `${MT_SEAT_META[resolvedWinner].label} went out on the ${state.enginePip}·${state.enginePip} round!`;
  } else {
    statusNote = `Round ${state.roundNumber} complete.`;
  }

  if (nextPhase === 'match_complete') {
    const leaders = getMtMatchLeaders(endScores);
    statusNote =
      leaders.length === 1
        ? `Match complete! ${MT_SEAT_META[leaders[0]].label} wins with ${endScores[leaders[0]]} pts.`
        : `Match complete! Tie at ${endScores[leaders[0]]} pts.`;
  }

  return {
    ...state,
    phase: nextPhase,
    hasDrawnThisTurn: false,
    drawnTileId: null,
    mustSatisfyOwnDouble: false,
    pendingDouble: null,
    consecutivePasses: 0,
    scores: endScores,
    lastRoundSummary: summary,
    statusNote,
  };
}

export function getMtMatchLeaders(scores: Record<MtSeat, number>): MtSeat[] {
  let lowest = Infinity;
  for (const seat of MT_SEAT_ORDER) {
    if (scores[seat] < lowest) lowest = scores[seat];
  }
  return MT_SEAT_ORDER.filter((seat) => scores[seat] === lowest);
}

/**
 * Plays a tile from `seat`'s hand onto `trainId`.
 * Returns a fresh state without mutating input.
 * In live mode where opponent hands aren't held locally, callers finalize scoring with authoritative hands.
 */
export function applyMtPlayTile(
  state: MtState,
  seat: MtSeat,
  tileId: string,
  trainId: MtTrainId,
  options?: { deferRoundEnd?: boolean }
): MtState {
  if (state.phase !== 'playing' || state.turnSeat !== seat) {
    throw new Error(`It is not ${seat}'s turn to play.`);
  }
  const eligible = getEligibleMtTrains(state, seat);
  if (!eligible.includes(trainId)) {
    throw new Error(`Train ${trainId} is not currently eligible for ${seat}.`);
  }

  const hand = state.hands[seat] ?? [];
  const tileIdx = hand.findIndex((t) => t.id === tileId);
  if (tileIdx < 0) {
    throw new Error(`Tile ${tileId} is not in ${seat}'s hand.`);
  }

  const tile = hand[tileIdx];
  const openPip = getTrainOpenPip(state.trains[trainId], state.enginePip);
  if (!canTileMatchPip(tile, openPip)) {
    throw new Error(`Tile ${tile.a}-${tile.b} does not match ${openPip} on ${trainId}.`);
  }

  const nextOpenPip = computeNextOpenPip(tile, openPip);
  const nextHand = [...hand.slice(0, tileIdx), ...hand.slice(tileIdx + 1)];
  const nextHands: Record<MtSeat, DominoTileSpec[]> = {
    ...state.hands,
    [seat]: nextHand,
  };
  const nextHandCounts: Record<MtSeat, number> = {
    ...state.handCounts,
    [seat]: nextHand.length,
  };

  const placement: MtTilePlacement = {
    tile,
    openPip: nextOpenPip,
    playedBy: seat,
  };
  const nextTrains: Record<MtTrainId, MtTilePlacement[]> = {
    ...state.trains,
    [trainId]: [...state.trains[trainId], placement],
  };

  const nextMarkers: Record<MtSeat, boolean> = { ...state.markers };
  let clearedMarker = false;
  if (trainId === seat && nextMarkers[seat]) {
    nextMarkers[seat] = false;
    clearedMarker = true;
  }

  const nextMexicanStarted = state.mexicanTrainStarted || trainId === 'mexican';
  const playedDouble = isDoubleTile(tile);
  const satisfiedDouble = Boolean(state.pendingDouble && state.pendingDouble.trainId === trainId);
  const nextPendingDouble: MtPendingDouble | null = playedDouble
    ? { trainId, pip: tile.a, playedBy: seat }
    : satisfiedDouble
      ? null
      : state.pendingDouble;

  const baseState: MtState = {
    ...state,
    hands: nextHands,
    handCounts: nextHandCounts,
    trains: nextTrains,
    markers: nextMarkers,
    mexicanTrainStarted: nextMexicanStarted,
    pendingDouble: nextPendingDouble,
    consecutivePasses: 0,
    hasDrawnThisTurn: false,
    drawnTileId: null,
  };

  // Player emptied their hand -> round ends immediately
  if (nextHand.length === 0) {
    if (options?.deferRoundEnd) {
      return {
        ...baseState,
        mustSatisfyOwnDouble: false,
        pendingDouble: null,
        statusNote: `${MT_SEAT_META[seat].label} played their last tile!`,
      };
    }
    return finalizeMtRound(baseState, seat, false);
  }

  const trainLabel = getMtTrainLabel(trainId);

  // Double played: same player keeps turn to satisfy it (unless they draw & pass)
  if (playedDouble) {
    return {
      ...baseState,
      turnSeat: seat,
      mustSatisfyOwnDouble: true,
      statusNote: `${MT_SEAT_META[seat].label} laid double ${tile.a}·${tile.b} on ${trainLabel} — must cover it or draw.`,
    };
  }

  const nextSeat = getNextMtSeat(seat);
  const extraParts: string[] = [];
  if (satisfiedDouble) extraParts.push('covered the double');
  if (clearedMarker) extraParts.push('closed their train');
  const suffix = extraParts.length > 0 ? ` (${extraParts.join(', ')})` : '';

  return {
    ...baseState,
    turnSeat: nextSeat,
    mustSatisfyOwnDouble: false,
    statusNote: `${MT_SEAT_META[seat].label} played ${tile.a}·${tile.b} on ${trainLabel}${suffix}. ${MT_SEAT_META[nextSeat].label}'s turn.`,
  };
}

/**
 * Returns true if two domino tiles share at least one matching pip value (useful for visual rack grouping).
 */
export function doTilesSharePip(a: DominoTileSpec, b: DominoTileSpec): number | null {
  if (a.b === b.a || a.b === b.b) return a.b;
  if (a.a === b.a || a.a === b.b) return a.a;
  return null;
}

/**
 * Evaluates a staged sequence of tile IDs against every eligible train for `seat`,
 * returning each train where the entire sequence legally links end-to-end.
 */
export function getMtRunTrainEndpoints(
  state: MtState,
  seat: MtSeat,
  tileIds: readonly string[],
  handOverride?: readonly DominoTileSpec[]
): MtRunEndpoint[] {
  if (state.phase !== 'playing' || state.turnSeat !== seat || tileIds.length === 0) {
    return [];
  }
  const hand = handOverride ?? state.hands[seat] ?? [];
  const tileById = new Map<string, DominoTileSpec>();
  for (const t of hand) tileById.set(t.id, t);

  const tiles: DominoTileSpec[] = [];
  const seen = new Set<string>();
  for (const id of tileIds) {
    if (seen.has(id)) return [];
    const tile = tileById.get(id);
    if (!tile) return [];
    seen.add(id);
    tiles.push(tile);
  }

  const eligibleTrains = getEligibleMtTrains(state, seat);
  const endpoints: MtRunEndpoint[] = [];

  for (const trainId of eligibleTrains) {
    const startPip = getTrainOpenPip(state.trains[trainId], state.enginePip);
    let currentPip = startPip;
    let valid = true;
    const steps: MtRunEndpoint['steps'] = [];

    for (const tile of tiles) {
      if (!canTileMatchPip(tile, currentPip)) {
        valid = false;
        break;
      }
      const nextOpenPip = computeNextOpenPip(tile, currentPip);
      steps.push({ tile, matchedPip: currentPip, nextOpenPip });
      currentPip = nextOpenPip;
    }

    if (valid) {
      endpoints.push({
        trainId,
        startPip,
        trailingPip: currentPip,
        steps,
      });
    }
  }

  return endpoints;
}

/**
 * Given a player's visually arranged rack order and currently staged run, checks if consecutive
 * tiles immediately following the last staged tile in the rack legally extend the run.
 */
export function getArrangedRackRunExtension(
  state: MtState,
  seat: MtSeat,
  orderedHand: readonly DominoTileSpec[],
  currentRunIds: readonly string[]
): string[] {
  if (currentRunIds.length === 0) return [];
  const lastId = currentRunIds[currentRunIds.length - 1];
  const lastIdx = orderedHand.findIndex((t) => t.id === lastId);
  if (lastIdx < 0 || lastIdx >= orderedHand.length - 1) return [];

  const candidateRun = [...currentRunIds];
  const used = new Set(currentRunIds);
  const added: string[] = [];

  for (let i = lastIdx + 1; i < orderedHand.length; i += 1) {
    const nextTile = orderedHand[i];
    if (used.has(nextTile.id)) break;
    const probe = [...candidateRun, nextTile.id];
    const endpoints = getMtRunTrainEndpoints(state, seat, probe, orderedHand);
    if (endpoints.length === 0) break;
    candidateRun.push(nextTile.id);
    used.add(nextTile.id);
    added.push(nextTile.id);
  }

  return added;
}

/**
 * Greedy chain organizer that arranges a hand into contiguous end-to-end matching runs,
 * prioritizing runs that start from `preferredStartPips` (e.g., current open train ends)
 * and heavy-pip tiles first.
 */
export function sortDominoesIntoChains(
  hand: readonly DominoTileSpec[],
  preferredStartPips: readonly number[] = []
): DominoTileSpec[] {
  if (hand.length <= 1) return [...hand];

  const remaining = [...hand].sort((x, y) => {
    const diff = getTilePipSum(y) - getTilePipSum(x);
    return diff !== 0 ? diff : Math.max(y.a, y.b) - Math.max(x.a, x.b);
  });
  const ordered: DominoTileSpec[] = [];

  const pickBestChainFromStart = (startPip: number | null): DominoTileSpec[] => {
    if (remaining.length === 0) return [];
    let bestPath: DominoTileSpec[] = [];
    let bestScore = -1;
    let nodes = 0;
    const MAX_NODES = 1200;

    const dfs = (path: DominoTileSpec[], usedMask: Set<string>, tailPip: number) => {
      nodes += 1;
      const score = path.length * 100 + path.reduce((s, t) => s + getTilePipSum(t), 0);
      if (score > bestScore) {
        bestScore = score;
        bestPath = [...path];
      }
      if (nodes >= MAX_NODES || path.length >= 12) return;

      for (const tile of remaining) {
        if (usedMask.has(tile.id)) continue;
        if (!canTileMatchPip(tile, tailPip)) continue;
        usedMask.add(tile.id);
        path.push(tile);
        dfs(path, usedMask, computeNextOpenPip(tile, tailPip));
        path.pop();
        usedMask.delete(tile.id);
        if (nodes >= MAX_NODES) return;
      }
    };

    const seeds =
      startPip !== null
        ? remaining.filter((t) => canTileMatchPip(t, startPip))
        : remaining.slice(0, Math.min(remaining.length, 6));

    for (const seed of seeds) {
      const used = new Set<string>([seed.id]);
      if (startPip !== null) {
        dfs([seed], used, computeNextOpenPip(seed, startPip));
      } else {
        dfs([seed], used, seed.b);
        if (seed.a !== seed.b) {
          dfs([seed], used, seed.a);
        }
      }
      if (nodes >= MAX_NODES) break;
    }

    return bestPath;
  };

  // First pull chains matching preferred open train pips (e.g. player's train & Mexican train)
  const seenPips = new Set<number>();
  for (const pip of preferredStartPips) {
    if (seenPips.has(pip) || remaining.length === 0) continue;
    seenPips.add(pip);
    const chain = pickBestChainFromStart(pip);
    if (chain.length > 0) {
      ordered.push(...chain);
      const ids = new Set(chain.map((t) => t.id));
      for (let i = remaining.length - 1; i >= 0; i -= 1) {
        if (ids.has(remaining[i].id)) remaining.splice(i, 1);
      }
    }
  }

  // Group remaining tiles into longest internal chains
  while (remaining.length > 0) {
    const chain = pickBestChainFromStart(null);
    if (chain.length === 0) {
      ordered.push(remaining.shift()!);
    } else {
      ordered.push(...chain);
      const ids = new Set(chain.map((t) => t.id));
      for (let i = remaining.length - 1; i >= 0; i -= 1) {
        if (ids.has(remaining[i].id)) remaining.splice(i, 1);
      }
    }
  }

  return ordered;
}

/**
 * Plays a matching sequence of 1+ dominoes from `seat`'s hand onto `trainId` in one turn.
 * Doubles inside the run are satisfied by the following tile; a double ending the run
 * leaves `mustSatisfyOwnDouble = true` (unless the player emptied their hand).
 */
export function applyMtPlayRun(
  state: MtState,
  seat: MtSeat,
  tileIds: readonly string[],
  trainId: MtTrainId,
  options?: { deferRoundEnd?: boolean }
): MtState {
  if (tileIds.length === 0) {
    throw new Error('Select at least one tile to play.');
  }
  if (tileIds.length === 1) {
    return applyMtPlayTile(state, seat, tileIds[0], trainId, options);
  }
  if (!state.options.allowChainRuns) {
    throw new Error('Chain Runs house rule is not enabled for this match.');
  }
  if (state.phase !== 'playing' || state.turnSeat !== seat) {
    throw new Error(`It is not ${seat}'s turn to play.`);
  }
  const eligible = getEligibleMtTrains(state, seat);
  if (!eligible.includes(trainId)) {
    throw new Error(`Train ${trainId} is not currently eligible for ${seat}.`);
  }

  const hand = state.hands[seat] ?? [];
  const tileById = new Map<string, DominoTileSpec>();
  for (const t of hand) tileById.set(t.id, t);

  const seen = new Set<string>();
  const runTiles: DominoTileSpec[] = [];
  for (const id of tileIds) {
    if (seen.has(id)) {
      throw new Error('A tile cannot appear twice in the same run.');
    }
    const tile = tileById.get(id);
    if (!tile) {
      throw new Error(`Tile ${id} is not in ${seat}'s hand.`);
    }
    seen.add(id);
    runTiles.push(tile);
  }

  let openPip = getTrainOpenPip(state.trains[trainId], state.enginePip);
  const newPlacements: MtTilePlacement[] = [];
  for (const tile of runTiles) {
    if (!canTileMatchPip(tile, openPip)) {
      throw new Error(`Tile ${tile.a}-${tile.b} does not match ${openPip} in the run.`);
    }
    const nextOpenPip = computeNextOpenPip(tile, openPip);
    newPlacements.push({
      tile,
      openPip: nextOpenPip,
      playedBy: seat,
    });
    openPip = nextOpenPip;
  }

  const nextHand = hand.filter((t) => !seen.has(t.id));
  const nextHands: Record<MtSeat, DominoTileSpec[]> = {
    ...state.hands,
    [seat]: nextHand,
  };
  const nextHandCounts: Record<MtSeat, number> = {
    ...state.handCounts,
    [seat]: nextHand.length,
  };
  const nextTrains: Record<MtTrainId, MtTilePlacement[]> = {
    ...state.trains,
    [trainId]: [...state.trains[trainId], ...newPlacements],
  };

  const nextMarkers: Record<MtSeat, boolean> = { ...state.markers };
  let clearedMarker = false;
  if (trainId === seat && nextMarkers[seat]) {
    nextMarkers[seat] = false;
    clearedMarker = true;
  }

  const nextMexicanStarted = state.mexicanTrainStarted || trainId === 'mexican';
  const lastTile = runTiles[runTiles.length - 1];
  const endedOnDouble = isDoubleTile(lastTile);
  const satisfiedDouble = Boolean(state.pendingDouble && state.pendingDouble.trainId === trainId);
  const nextPendingDouble: MtPendingDouble | null = endedOnDouble
    ? { trainId, pip: lastTile.a, playedBy: seat }
    : satisfiedDouble
      ? null
      : state.pendingDouble;

  const baseState: MtState = {
    ...state,
    hands: nextHands,
    handCounts: nextHandCounts,
    trains: nextTrains,
    markers: nextMarkers,
    mexicanTrainStarted: nextMexicanStarted,
    pendingDouble: nextPendingDouble,
    consecutivePasses: 0,
    hasDrawnThisTurn: false,
    drawnTileId: null,
  };

  const trainLabel = getMtTrainLabel(trainId);

  if (nextHand.length === 0) {
    if (options?.deferRoundEnd) {
      return {
        ...baseState,
        mustSatisfyOwnDouble: false,
        pendingDouble: null,
        statusNote: `${MT_SEAT_META[seat].label} ran ${runTiles.length} tiles and went out!`,
      };
    }
    return finalizeMtRound(baseState, seat, false);
  }

  if (endedOnDouble) {
    return {
      ...baseState,
      turnSeat: seat,
      mustSatisfyOwnDouble: true,
      statusNote: `${MT_SEAT_META[seat].label} ran ${runTiles.length} tiles on ${trainLabel}, ending on ${lastTile.a}·${lastTile.b} — must cover or draw.`,
    };
  }

  const nextSeat = getNextMtSeat(seat);
  const extraParts: string[] = [];
  if (satisfiedDouble) extraParts.push('covered the double');
  if (clearedMarker) extraParts.push('closed their train');
  const suffix = extraParts.length > 0 ? ` (${extraParts.join(', ')})` : '';

  return {
    ...baseState,
    turnSeat: nextSeat,
    mustSatisfyOwnDouble: false,
    statusNote: `${MT_SEAT_META[seat].label} ran ${runTiles.length} tiles on ${trainLabel}${suffix}. ${MT_SEAT_META[nextSeat].label}'s turn.`,
  };
}

/**
 * Draws a tile for the active seat. If `explicitTile` is supplied (live mode host fulfillment),
 * that exact tile is added; otherwise pops from `state.boneyard`.
 */
export function applyMtDrawTile(
  state: MtState,
  seat: MtSeat,
  explicitTile?: DominoTileSpec
): MtState {
  if ((state.phase !== 'playing' && state.phase !== 'awaiting_draw') || state.turnSeat !== seat) {
    throw new Error(`It is not ${seat}'s turn to draw.`);
  }
  if (state.hasDrawnThisTurn) {
    throw new Error(`${seat} has already drawn this turn.`);
  }

  let drawn: DominoTileSpec | undefined = explicitTile;
  let nextBoneyard = state.boneyard;
  if (!drawn) {
    if (state.boneyard.length === 0) {
      throw new Error('The boneyard is empty.');
    }
    drawn = state.boneyard[0];
    nextBoneyard = state.boneyard.slice(1);
  }

  const nextHand = [...(state.hands[seat] ?? []), drawn];
  const nextBoneyardCount = explicitTile
    ? Math.max(0, state.boneyardCount - 1)
    : nextBoneyard.length;

  const tempState: MtState = {
    ...state,
    phase: 'playing',
    hands: { ...state.hands, [seat]: nextHand },
    handCounts: { ...state.handCounts, [seat]: nextHand.length },
    boneyard: nextBoneyard,
    boneyardCount: nextBoneyardCount,
    hasDrawnThisTurn: true,
    drawnTileId: drawn.id,
  };

  const legalAfterDraw = getLegalMtMoves(tempState, seat, nextHand);
  const canPlayDrawn = legalAfterDraw.some((m) => m.tileId === drawn!.id);

  return {
    ...tempState,
    statusNote: canPlayDrawn
      ? `${MT_SEAT_META[seat].label} drew a playable tile.`
      : `${MT_SEAT_META[seat].label} drew from the boneyard — no match, ready to pass.`,
  };
}

/**
 * Passes the turn, opening the seat's personal train marker.
 * Requires the seat to have already drawn this turn, OR the boneyard to be empty.
 */
export function applyMtPassTurn(
  state: MtState,
  seat: MtSeat,
  options?: { deferRoundEnd?: boolean }
): MtState {
  if (state.phase !== 'playing' || state.turnSeat !== seat) {
    throw new Error(`It is not ${seat}'s turn to pass.`);
  }
  if (!state.hasDrawnThisTurn && state.boneyardCount > 0) {
    throw new Error('You must draw from the boneyard before passing.');
  }

  const nextMarkers: Record<MtSeat, boolean> = {
    ...state.markers,
    [seat]: true,
  };
  const nextConsecutivePasses =
    state.boneyardCount === 0 ? state.consecutivePasses + 1 : 0;

  const baseState: MtState = {
    ...state,
    markers: nextMarkers,
    hasDrawnThisTurn: false,
    drawnTileId: null,
    mustSatisfyOwnDouble: false,
    consecutivePasses: nextConsecutivePasses,
  };

  if (nextConsecutivePasses >= 4) {
    if (options?.deferRoundEnd) {
      return {
        ...baseState,
        statusNote: 'Round blocked — tallying remaining pips!',
      };
    }
    return finalizeMtRound(baseState, null, true);
  }

  const nextSeat = getNextMtSeat(seat);
  const doubleSuffix = state.pendingDouble
    ? ` Double ${state.pendingDouble.pip}·${state.pendingDouble.pip} remains open!`
    : '';
  return {
    ...baseState,
    turnSeat: nextSeat,
    statusNote: `${MT_SEAT_META[seat].label} passed — train marked open.${doubleSuffix} ${MT_SEAT_META[nextSeat].label}'s turn.`,
  };
}

/**
 * Smart parlor bot decision maker for solo games and empty seats in live rooms.
 * Supports multi-tile Chain Runs when `state.options.allowChainRuns` is enabled.
 */
export function decideMtBotMove(state: MtState, seat: MtSeat): MtBotAction {
  const hand = state.hands[seat] ?? [];
  const moves = getLegalMtMoves(state, seat, hand);

  if (moves.length === 0) {
    if (!state.hasDrawnThisTurn && state.boneyardCount > 0) {
      return { kind: 'draw' };
    }
    return { kind: 'pass' };
  }

  // Chain Runs mode: search bounded DFS for the highest-value matching run
  if (state.options.allowChainRuns) {
    const eligibleTrains = getEligibleMtTrains(state, seat);
    let bestTrainId: MtTrainId | null = null;
    let bestTileIds: string[] = [];
    let bestRunScore = -Infinity;
    let visits = 0;
    const MAX_VISITS = 2200;

    // Sort hand heavy-first so bounded search discovers high-value runs immediately
    const sortedHand = [...hand].sort(
      (x, y) =>
        getMtTileScoreValue(y, state.options.doubleBlankFifty) -
        getMtTileScoreValue(x, state.options.doubleBlankFifty)
    );

    const evaluateRun = (
      trainId: MtTrainId,
      path: DominoTileSpec[],
      usedIds: Set<string>,
      trailingPip: number
    ) => {
      let score = 0;
      for (const t of path) {
        score += getMtTileScoreValue(t, state.options.doubleBlankFifty) + 9;
      }

      if (path.length === hand.length) {
        score += 500;
      }
      if (trainId === seat && state.markers[seat]) {
        score += 45;
      }
      if (trainId === seat) {
        score += 8;
      } else if (trainId === 'mexican') {
        score += 6;
      } else {
        score += 2;
      }

      const lastTile = path[path.length - 1];
      if (isDoubleTile(lastTile) && path.length < hand.length) {
        const hasBackup = sortedHand.some(
          (other) => !usedIds.has(other.id) && canTileMatchPip(other, trailingPip)
        );
        score += hasBackup ? 10 : -22;
      }

      if (score > bestRunScore) {
        bestRunScore = score;
        bestTrainId = trainId;
        bestTileIds = path.map((t) => t.id);
      }
    };

    for (const trainId of eligibleTrains) {
      const startPip = getTrainOpenPip(state.trains[trainId], state.enginePip);
      const used = new Set<string>();
      const path: DominoTileSpec[] = [];

      const dfs = (currentPip: number) => {
        if (visits >= MAX_VISITS) return;
        visits += 1;

        let extended = false;
        for (const tile of sortedHand) {
          if (used.has(tile.id) || !canTileMatchPip(tile, currentPip)) continue;
          extended = true;
          const nextPip = computeNextOpenPip(tile, currentPip);
          used.add(tile.id);
          path.push(tile);
          evaluateRun(trainId, path, used, nextPip);
          dfs(nextPip);
          path.pop();
          used.delete(tile.id);
          if (visits >= MAX_VISITS) return;
        }

        if (!extended && path.length > 0) {
          evaluateRun(trainId, path, used, currentPip);
        }
      };

      dfs(startPip);
    }

    if (bestTrainId && bestTileIds.length > 1) {
      return {
        kind: 'play_run',
        tileIds: bestTileIds,
        trainId: bestTrainId,
      };
    }
    if (bestTrainId && bestTileIds.length === 1) {
      return {
        kind: 'play',
        tileId: bestTileIds[0],
        trainId: bestTrainId,
      };
    }
  }

  const tileById = new Map<string, DominoTileSpec>();
  for (const tile of hand) {
    tileById.set(tile.id, tile);
  }

  let bestMove: MtLegalMove = moves[0];
  let bestScore = -Infinity;

  for (const move of moves) {
    const tile = tileById.get(move.tileId);
    if (!tile) continue;

    let score = getMtTileScoreValue(tile, state.options.doubleBlankFifty);

    // Strongly prioritize closing our own open marker
    if (move.trainId === seat && state.markers[seat]) {
      score += 45;
    }

    // Prefer own train and Mexican train before helping opponents
    if (move.trainId === seat) {
      score += 8;
    } else if (move.trainId === 'mexican') {
      score += 6;
    } else {
      // Opponent's open train — still great for shedding heavy tiles, slightly lower priority
      score += 2;
    }

    // Smart double handling: reward doubles if we carry a follow-up tile matching its pip
    if (move.isDouble) {
      const hasBackup = hand.some((other) => other.id !== tile.id && canTileMatchPip(other, tile.a));
      score += hasBackup ? 18 : -16;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return {
    kind: 'play',
    tileId: bestMove.tileId,
    trainId: bestMove.trainId,
  };
}
