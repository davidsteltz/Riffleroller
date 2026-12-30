import { createDeck, type PlayingCard } from './decks';

export type TrucoSeat = 'south' | 'west' | 'north' | 'east';
export type TrucoTeam = 'us' | 'them';
export type TrucoFormat = '1v1' | '2v2';
export type TrucoCallType = 'envido' | 'real_envido' | 'falta_envido';
export type TrucoPhase =
  | 'playing'
  | 'awaiting_envido'
  | 'awaiting_truco'
  | 'trick_complete'
  | 'hand_complete'
  | 'match_complete';

export interface TrucoOptions {
  format: TrucoFormat;
  targetScore: 15 | 30;
  florEnabled: boolean;
  deckType?: 'spanish' | 'tarija' | 'mizan';
}

export interface TrucoTrickPlay {
  seat: TrucoSeat;
  card: PlayingCard;
}

export interface TrucoCompletedTrick {
  index: number;
  leader: TrucoSeat;
  plays: TrucoTrickPlay[];
  winnerSeat: TrucoSeat | null;
  winningTeam: TrucoTeam | 'tie';
}

export interface TrucoEnvidoState {
  chain: TrucoCallType[];
  calledBySeat: TrucoSeat;
  calledByTeam: TrucoTeam;
  responseTeam: TrucoTeam;
  /** Points if opponent declines (No Quiero) */
  declinePoints: number;
  /** Points if accepted (Quiero); null when Falta Envido is calculated dynamically */
  acceptPoints: number | null;
  isFalta: boolean;
  resolved: boolean;
  accepted?: boolean;
  winnerTeam?: TrucoTeam;
  winnerSeat?: TrucoSeat;
  pointsAwarded?: number;
  announcedScores?: Partial<Record<TrucoSeat, number>>;
}

export interface TrucoFlorState {
  declaredBy: Array<{ seat: TrucoSeat; team: TrucoTeam; value: number }>;
  resolved: boolean;
  winnerTeam?: TrucoTeam;
  pointsAwarded?: number;
}

export interface TrucoHandSummary {
  handNumber: number;
  envidoNote: string | null;
  envidoPoints: number;
  envidoWinner: TrucoTeam | null;
  florNote: string | null;
  florPoints: number;
  florWinner: TrucoTeam | null;
  trucoLevel: 0 | 1 | 2 | 3;
  trucoWinner: TrucoTeam | null;
  trucoPoints: number;
  trucoFolded: boolean;
  tricks: Array<{
    index: number;
    winningTeam: TrucoTeam | 'tie';
    winnerSeat: TrucoSeat | null;
    plays: TrucoTrickPlay[];
  }>;
  pointsAwarded: Record<TrucoTeam, number>;
  scoresAfter: Record<TrucoTeam, number>;
  reason: string;
}

export interface TrucoState {
  matchId: string;
  handNumber: number;
  options: TrucoOptions;
  phase: TrucoPhase;
  dealer: TrucoSeat;
  mano: TrucoSeat;
  turnSeat: TrucoSeat;
  responseTeam: TrucoTeam | null;
  hands: Record<TrucoSeat, PlayingCard[]>;
  /** Full original dealt hand for Envido/Flor calculations after cards are played */
  dealtHands: Record<TrucoSeat, PlayingCard[]>;
  currentTrick: TrucoTrickPlay[];
  completedTricks: TrucoCompletedTrick[];
  lastTrickWinner: TrucoSeat | null;
  /** 0 = normal (1pt), 1 = Truco (2pt), 2 = Retruco (3pt), 3 = Vale Cuatro (4pt) */
  trucoLevel: 0 | 1 | 2 | 3;
  trucoOwnerTeam: TrucoTeam | null;
  pendingTrucoLevel: 1 | 2 | 3 | null;
  pendingTrucoCallerSeat: TrucoSeat | null;
  pendingTrucoCallerTeam: TrucoTeam | null;
  envido: TrucoEnvidoState | null;
  envidoDone: boolean;
  flor: TrucoFlorState | null;
  florDone: boolean;
  scores: Record<TrucoTeam, number>;
  lastHandSummary: TrucoHandSummary | null;
  matchWinner: TrucoTeam | null;
  statusNote: string;
}

export const TRUCO_SEAT_ORDER_2V2: readonly TrucoSeat[] = ['south', 'west', 'north', 'east'];
export const TRUCO_SEAT_ORDER_1V1: readonly TrucoSeat[] = ['south', 'north'];

export const TRUCO_SEAT_META: Record<TrucoSeat, { name: string; team: TrucoTeam }> = {
  south: { name: 'You', team: 'us' },
  west: { name: 'Mateo', team: 'them' },
  north: { name: 'Valeria', team: 'us' },
  east: { name: 'Bautista', team: 'them' },
};

export const TRUCO_BOT_NAMES_1V1: Record<TrucoSeat, string> = {
  south: 'You',
  west: 'Mateo',
  north: 'Don Facundo',
  east: 'Bautista',
};

export const TRUCO_LEVEL_LABELS: Record<0 | 1 | 2 | 3, string> = {
  0: 'Simple',
  1: 'Truco',
  2: 'Retruco',
  3: 'Vale Cuatro',
};

export const ENVIDO_CALL_LABELS: Record<TrucoCallType, string> = {
  envido: 'Envido',
  real_envido: 'Real Envido',
  falta_envido: 'Falta Envido',
};

export function getTrucoSeats(format: TrucoFormat): readonly TrucoSeat[] {
  return format === '1v1' ? TRUCO_SEAT_ORDER_1V1 : TRUCO_SEAT_ORDER_2V2;
}

export function getTrucoSeatTeam(seat: TrucoSeat, format: TrucoFormat = '2v2'): TrucoTeam {
  if (format === '1v1') {
    return seat === 'south' ? 'us' : 'them';
  }
  return TRUCO_SEAT_META[seat].team;
}

export function getOppositeTrucoTeam(team: TrucoTeam): TrucoTeam {
  return team === 'us' ? 'them' : 'us';
}

export function getTrucoPartnerSeat(seat: TrucoSeat, format: TrucoFormat = '2v2'): TrucoSeat | null {
  if (format === '1v1') return null;
  const map: Record<TrucoSeat, TrucoSeat> = {
    south: 'north',
    north: 'south',
    west: 'east',
    east: 'west',
  };
  return map[seat];
}

export function getNextTrucoSeat(seat: TrucoSeat, format: TrucoFormat): TrucoSeat {
  const order = getTrucoSeats(format);
  const idx = order.indexOf(seat);
  if (idx === -1) return order[0];
  return order[(idx + 1) % order.length];
}

/** Classic 40-card Baraja Española, Chapaco, or Mīzān (drops 8s & 9s). */
export function createTrucoDeck(deckType: 'spanish' | 'tarija' | 'mizan' = 'spanish'): PlayingCard[] {
  return createDeck(deckType).filter((c) => c.numericValue !== 8 && c.numericValue !== 9);
}

export function shuffleCards<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Argentine Truco card strength (14 = highest Ancho de Espadas, 1 = lowest 4s). */
export function getTrucoCardPower(card: PlayingCard): number {
  const v = card.numericValue;
  const s = card.suit;
  if (v === 1 && s === 'Espadas') return 14;
  if (v === 1 && s === 'Bastos') return 13;
  if (v === 7 && s === 'Espadas') return 12;
  if (v === 7 && s === 'Oros') return 11;
  if (v === 3) return 10;
  if (v === 2) return 9;
  if (v === 1) return 8; // Oros, Copas
  if (v === 12) return 7; // Rey
  if (v === 11) return 6; // Caballo
  if (v === 10) return 5; // Sota
  if (v === 7) return 4; // Copas, Bastos
  if (v === 6) return 3;
  if (v === 5) return 2;
  return 1; // 4s
}

export function getTrucoCardLabel(card: PlayingCard): string {
  const v = card.numericValue;
  if (v === 1 && card.suit === 'Espadas') return 'Ancho de Espadas';
  if (v === 1 && card.suit === 'Bastos') return 'Ancho de Bastos';
  if (v === 7 && card.suit === 'Espadas') return 'Siete Bravo';
  if (v === 7 && card.suit === 'Oros') return 'Siete de Oros';
  return card.name;
}

function getEnvidoPip(card: PlayingCard): number {
  return card.numericValue >= 10 ? 0 : card.numericValue;
}

export function calculateEnvidoScore(cards: readonly PlayingCard[]): number {
  if (cards.length === 0) return 0;
  const bySuit = new Map<string, number[]>();
  for (const c of cards) {
    const arr = bySuit.get(c.suit) ?? [];
    arr.push(getEnvidoPip(c));
    bySuit.set(c.suit, arr);
  }
  let best = 0;
  for (const pips of bySuit.values()) {
    if (pips.length >= 2) {
      const sorted = [...pips].sort((a, b) => b - a);
      const val = 20 + sorted[0] + sorted[1];
      if (val > best) best = val;
    } else if (pips[0] > best) {
      best = pips[0];
    }
  }
  return best;
}

export function hasFlor(cards: readonly PlayingCard[]): boolean {
  if (cards.length < 3) return false;
  return cards[0].suit === cards[1].suit && cards[1].suit === cards[2].suit;
}

export function calculateFlorScore(cards: readonly PlayingCard[]): number {
  if (!hasFlor(cards)) return 0;
  return 20 + getEnvidoPip(cards[0]) + getEnvidoPip(cards[1]) + getEnvidoPip(cards[2]);
}

export function sortTrucoHand(cards: readonly PlayingCard[]): PlayingCard[] {
  return [...cards].sort((a, b) => getTrucoCardPower(b) - getTrucoCardPower(a));
}

export function computeFaltaEnvidoPoints(
  scores: Record<TrucoTeam, number>,
  targetScore: 15 | 30
): number {
  const leader = Math.max(scores.us, scores.them);
  return Math.max(1, targetScore - leader);
}

function makeEmptyHands(): Record<TrucoSeat, PlayingCard[]> {
  return { south: [], west: [], north: [], east: [] };
}

function getSeatDistanceFromMano(seat: TrucoSeat, mano: TrucoSeat, format: TrucoFormat): number {
  const order = getTrucoSeats(format);
  const m = order.indexOf(mano);
  const s = order.indexOf(seat);
  if (m === -1 || s === -1) return 99;
  return (s - m + order.length) % order.length;
}

export function getNextEnvidoCalls(chain: readonly TrucoCallType[]): TrucoCallType[] {
  if (chain.length === 0) return ['envido', 'real_envido', 'falta_envido'];
  const last = chain[chain.length - 1];
  if (last === 'falta_envido') return [];
  const envidoCount = chain.filter((c) => c === 'envido').length;
  const hasReal = chain.includes('real_envido');
  const out: TrucoCallType[] = [];
  if (envidoCount < 2 && !hasReal) {
    out.push('envido');
  }
  if (!hasReal) {
    out.push('real_envido');
  }
  out.push('falta_envido');
  return out;
}

function computeEnvidoChainValues(
  chain: readonly TrucoCallType[],
  scores: Record<TrucoTeam, number>,
  targetScore: 15 | 30
): { acceptPoints: number | null; declinePoints: number; isFalta: boolean } {
  let sum = 0;
  let decline = 1;
  let isFalta = false;
  for (let i = 0; i < chain.length; i++) {
    const call = chain[i];
    if (i > 0) {
      decline = Math.max(1, sum);
    }
    if (call === 'envido') {
      sum += 2;
    } else if (call === 'real_envido') {
      sum += 3;
    } else {
      isFalta = true;
    }
  }
  if (isFalta) {
    return {
      acceptPoints: computeFaltaEnvidoPoints(scores, targetScore),
      declinePoints: decline,
      isFalta: true,
    };
  }
  return { acceptPoints: sum, declinePoints: decline, isFalta: false };
}

export function canSeatCallEnvido(state: TrucoState, seat: TrucoSeat): boolean {
  if (state.phase !== 'playing' || state.turnSeat !== seat) return false;
  if (state.envidoDone || state.envido !== null) return false;
  if (state.trucoLevel > 0) return false;
  if (state.completedTricks.length > 0) return false;
  // In Argentine Truco, Flor preempts Envido if Flor is enabled and declared.
  if (state.flor && state.flor.declaredBy.length > 0) return false;
  return true;
}

export function canSeatCallFlor(state: TrucoState, seat: TrucoSeat): boolean {
  if (!state.options.florEnabled) return false;
  if (state.phase !== 'playing' || state.turnSeat !== seat) return false;
  if (state.florDone || state.completedTricks.length > 0) return false;
  if (state.flor?.declaredBy.some((d) => d.seat === seat)) return false;
  return hasFlor(state.dealtHands[seat]);
}

export function canSeatCallTruco(state: TrucoState, seat: TrucoSeat): boolean {
  if (state.phase !== 'playing' || state.turnSeat !== seat) return false;
  if (state.trucoLevel >= 3) return false;
  const team = getTrucoSeatTeam(seat, state.options.format);
  if (state.trucoOwnerTeam === team) return false;
  return true;
}

export function getNextTrucoLevel(level: 0 | 1 | 2 | 3): 1 | 2 | 3 | null {
  if (level === 0) return 1;
  if (level === 1) return 2;
  if (level === 2) return 3;
  return null;
}

export function createTrucoMatch(
  options: Partial<TrucoOptions> = {},
  rng: () => number = Math.random
): TrucoState {
  const fullOptions: TrucoOptions = {
    format: options.format ?? '1v1',
    targetScore: options.targetScore ?? 30,
    florEnabled: options.florEnabled ?? false,
    deckType: options.deckType ?? 'spanish',
  };
  const seats = getTrucoSeats(fullOptions.format);
  const dealer = seats[Math.floor(rng() * seats.length)] ?? 'north';
  const matchId = `truco-${Date.now().toString(36)}-${Math.floor(rng() * 1e6).toString(36)}`;
  return dealTrucoHand(
    {
      matchId,
      handNumber: 0,
      options: fullOptions,
      phase: 'playing',
      dealer,
      mano: getNextTrucoSeat(dealer, fullOptions.format),
      turnSeat: getNextTrucoSeat(dealer, fullOptions.format),
      responseTeam: null,
      hands: makeEmptyHands(),
      dealtHands: makeEmptyHands(),
      currentTrick: [],
      completedTricks: [],
      lastTrickWinner: null,
      trucoLevel: 0,
      trucoOwnerTeam: null,
      pendingTrucoLevel: null,
      pendingTrucoCallerSeat: null,
      pendingTrucoCallerTeam: null,
      envido: null,
      envidoDone: false,
      flor: null,
      florDone: false,
      scores: { us: 0, them: 0 },
      lastHandSummary: null,
      matchWinner: null,
      statusNote: 'Ready to deal.',
    },
    rng,
    false
  );
}

export function dealTrucoHand(
  prev: TrucoState,
  rng: () => number = Math.random,
  rotateDealer = true
): TrucoState {
  const format = prev.options.format;
  const seats = getTrucoSeats(format);
  const dealer = rotateDealer ? getNextTrucoSeat(prev.dealer, format) : prev.dealer;
  const mano = getNextTrucoSeat(dealer, format);
  const deck = shuffleCards(createTrucoDeck(prev.options.deckType ?? 'spanish'), rng);
  const hands = makeEmptyHands();
  const dealtHands = makeEmptyHands();
  let cursor = 0;
  for (let round = 0; round < 3; round++) {
    for (const seat of seats) {
      const card = deck[cursor++];
      if (card) {
        hands[seat].push(card);
        dealtHands[seat].push(card);
      }
    }
  }
  for (const seat of seats) {
    hands[seat] = sortTrucoHand(hands[seat]);
  }
  return {
    ...prev,
    handNumber: prev.handNumber + 1,
    phase: 'playing',
    dealer,
    mano,
    turnSeat: mano,
    responseTeam: null,
    hands,
    dealtHands,
    currentTrick: [],
    completedTricks: [],
    lastTrickWinner: null,
    trucoLevel: 0,
    trucoOwnerTeam: null,
    pendingTrucoLevel: null,
    pendingTrucoCallerSeat: null,
    pendingTrucoCallerTeam: null,
    envido: null,
    envidoDone: false,
    flor: null,
    florDone: false,
    lastHandSummary: null,
    statusNote: `Hand ${prev.handNumber + 1} dealt — ${mano === 'south' ? 'you lead' : 'opponent leads'} first.`,
  };
}

function resolveTrickWinner(
  plays: readonly TrucoTrickPlay[],
  format: TrucoFormat
): { winnerSeat: TrucoSeat | null; winningTeam: TrucoTeam | 'tie' } {
  let bestPower = -1;
  let bestTeam: TrucoTeam | 'tie' = 'tie';
  let bestSeat: TrucoSeat | null = null;
  for (const play of plays) {
    const p = getTrucoCardPower(play.card);
    const team = getTrucoSeatTeam(play.seat, format);
    if (p > bestPower) {
      bestPower = p;
      bestTeam = team;
      bestSeat = play.seat;
    } else if (p === bestPower && bestTeam !== team) {
      bestTeam = 'tie';
      bestSeat = null;
    }
  }
  return { winnerSeat: bestSeat, winningTeam: bestTeam };
}

/**
 * Resolves Argentine Truco hand outcome from completed tricks (including parda rules).
 * Returns winning team if hand is decided, or null if play continues.
 */
export function evaluateTrucoHandWinner(
  tricks: readonly TrucoCompletedTrick[],
  mano: TrucoSeat,
  format: TrucoFormat
): TrucoTeam | null {
  if (tricks.length < 2) return null;
  const t1 = tricks[0].winningTeam;
  const t2 = tricks[1].winningTeam;

  if (tricks.length === 2) {
    if (t1 === 'tie' && t2 === 'tie') return null; // Decide on 3rd trick
    if (t1 === 'tie' && t2 !== 'tie') return t2; // Parda first -> second wins hand
    if (t1 !== 'tie' && t2 === 'tie') return t1; // Winner of first wins on parda second
    if (t1 !== 'tie' && t1 === t2) return t1; // Same team took both
    return null; // Split 1-1 -> play 3rd trick
  }

  const t3 = tricks[2].winningTeam;
  if (t3 !== 'tie') return t3;
  if (t1 !== 'tie') return t1; // Split then parda -> first trick winner
  if (t2 !== 'tie') return t2;
  return getTrucoSeatTeam(mano, format); // Triple parda -> mano
}

function awardPointsAndCheckMatch(
  state: TrucoState,
  extraPoints: Record<TrucoTeam, number>
): { scores: Record<TrucoTeam, number>; matchWinner: TrucoTeam | null } {
  const target = state.options.targetScore;
  const scores: Record<TrucoTeam, number> = {
    us: Math.min(target, state.scores.us + extraPoints.us),
    them: Math.min(target, state.scores.them + extraPoints.them),
  };
  let matchWinner: TrucoTeam | null = null;
  if (scores.us >= target) matchWinner = 'us';
  else if (scores.them >= target) matchWinner = 'them';
  return { scores, matchWinner };
}

function resolveEnvidoShowdown(state: TrucoState): {
  winnerTeam: TrucoTeam;
  winnerSeat: TrucoSeat;
  announcedScores: Partial<Record<TrucoSeat, number>>;
} {
  const seats = getTrucoSeats(state.options.format);
  let bestScore = -1;
  let bestDist = 999;
  let winnerSeat: TrucoSeat = state.mano;
  const announcedScores: Partial<Record<TrucoSeat, number>> = {};
  for (const seat of seats) {
    const score = calculateEnvidoScore(state.dealtHands[seat]);
    announcedScores[seat] = score;
    const dist = getSeatDistanceFromMano(seat, state.mano, state.options.format);
    if (score > bestScore || (score === bestScore && dist < bestDist)) {
      bestScore = score;
      bestDist = dist;
      winnerSeat = seat;
    }
  }
  return {
    winnerTeam: getTrucoSeatTeam(winnerSeat, state.options.format),
    winnerSeat,
    announcedScores,
  };
}

function finalizeFlorIfNeeded(state: TrucoState): TrucoState {
  if (!state.flor || state.flor.resolved || state.flor.declaredBy.length === 0) return state;
  let best = state.flor.declaredBy[0];
  let bestDist = getSeatDistanceFromMano(best.seat, state.mano, state.options.format);
  for (const d of state.flor.declaredBy.slice(1)) {
    const dist = getSeatDistanceFromMano(d.seat, state.mano, state.options.format);
    if (d.value > best.value || (d.value === best.value && dist < bestDist)) {
      best = d;
      bestDist = dist;
    }
  }
  const hasOpposingFlor = state.flor.declaredBy.some((d) => d.team !== best.team);
  const pointsAwarded = hasOpposingFlor ? 6 : 3;
  const extra: Record<TrucoTeam, number> = { us: 0, them: 0 };
  extra[best.team] = pointsAwarded;
  const { scores, matchWinner } = awardPointsAndCheckMatch(state, extra);
  return {
    ...state,
    scores,
    matchWinner,
    florDone: true,
    flor: {
      ...state.flor,
      resolved: true,
      winnerTeam: best.team,
      pointsAwarded,
    },
    statusNote: hasOpposingFlor
      ? `Contraflor! ${best.team === 'us' ? 'Your team' : 'Opponents'} take +${pointsAwarded} (${best.value} pts).`
      : `Flor! ${best.team === 'us' ? 'Your team' : 'Opponents'} take +${pointsAwarded}.`,
  };
}

function completeHand(
  state: TrucoState,
  trucoWinner: TrucoTeam,
  trucoFolded: boolean,
  reason: string
): TrucoState {
  const afterFlor = finalizeFlorIfNeeded(state);
  const trucoPoints = trucoFolded
    ? Math.max(1, afterFlor.trucoLevel)
    : afterFlor.trucoLevel === 0
      ? 1
      : afterFlor.trucoLevel + 1;

  // Award Truco points if match wasn't already won during Flor/Envido
  let scores = { ...afterFlor.scores };
  let matchWinner = afterFlor.matchWinner;
  const awardedTruco: Record<TrucoTeam, number> = { us: 0, them: 0 };
  if (!matchWinner) {
    awardedTruco[trucoWinner] = trucoPoints;
    const res = awardPointsAndCheckMatch(afterFlor, awardedTruco);
    scores = res.scores;
    matchWinner = res.matchWinner;
  }

  const envidoWinner = afterFlor.envido?.resolved ? (afterFlor.envido.winnerTeam ?? null) : null;
  const envidoPoints = afterFlor.envido?.resolved ? (afterFlor.envido.pointsAwarded ?? 0) : 0;
  const envidoNote = afterFlor.envido?.resolved
    ? afterFlor.envido.accepted
      ? `${afterFlor.envido.chain.map((c) => ENVIDO_CALL_LABELS[c]).join(' → ')}: ${envidoWinner === 'us' ? 'Us' : 'Them'} won +${envidoPoints}`
      : `${ENVIDO_CALL_LABELS[afterFlor.envido.chain[afterFlor.envido.chain.length - 1]]} declined: ${envidoWinner === 'us' ? 'Us' : 'Them'} +${envidoPoints}`
    : null;

  const florWinner = afterFlor.flor?.resolved ? (afterFlor.flor.winnerTeam ?? null) : null;
  const florPoints = afterFlor.flor?.resolved ? (afterFlor.flor.pointsAwarded ?? 0) : 0;
  const florNote = afterFlor.flor?.resolved
    ? `Flor: ${florWinner === 'us' ? 'Us' : 'Them'} +${florPoints}`
    : null;

  const totalAwarded: Record<TrucoTeam, number> = {
    us:
      awardedTruco.us +
      (envidoWinner === 'us' ? envidoPoints : 0) +
      (florWinner === 'us' ? florPoints : 0),
    them:
      awardedTruco.them +
      (envidoWinner === 'them' ? envidoPoints : 0) +
      (florWinner === 'them' ? florPoints : 0),
  };

  const summary: TrucoHandSummary = {
    handNumber: afterFlor.handNumber,
    envidoNote,
    envidoPoints,
    envidoWinner,
    florNote,
    florPoints,
    florWinner,
    trucoLevel: afterFlor.trucoLevel,
    trucoWinner,
    trucoPoints: awardedTruco[trucoWinner],
    trucoFolded,
    tricks: afterFlor.completedTricks.map((t) => ({
      index: t.index,
      winningTeam: t.winningTeam,
      winnerSeat: t.winnerSeat,
      plays: [...t.plays],
    })),
    pointsAwarded: totalAwarded,
    scoresAfter: scores,
    reason,
  };

  return {
    ...afterFlor,
    phase: matchWinner ? 'match_complete' : 'hand_complete',
    responseTeam: null,
    pendingTrucoLevel: null,
    pendingTrucoCallerSeat: null,
    pendingTrucoCallerTeam: null,
    scores,
    matchWinner,
    lastHandSummary: summary,
    statusNote: matchWinner
      ? `Match won by ${matchWinner === 'us' ? 'your team' : 'opponents'} (${scores.us}–${scores.them})!`
      : reason,
  };
}

export function callTrucoFlor(state: TrucoState, seat: TrucoSeat): TrucoState {
  if (!canSeatCallFlor(state, seat)) return state;
  const team = getTrucoSeatTeam(seat, state.options.format);
  const value = calculateFlorScore(state.dealtHands[seat]);
  const prevDeclared = state.flor?.declaredBy ?? [];
  const nextDeclared = [...prevDeclared, { seat, team, value }];
  return {
    ...state,
    envidoDone: true,
    flor: { declaredBy: nextDeclared, resolved: false },
    statusNote: `¡Flor! (${value} pts declared)`,
  };
}

export function callTrucoEnvido(
  state: TrucoState,
  seat: TrucoSeat,
  callType: TrucoCallType
): TrucoState {
  const team = getTrucoSeatTeam(seat, state.options.format);
  // Opening call
  if (state.phase === 'playing') {
    if (!canSeatCallEnvido(state, seat)) return state;
    const chain: TrucoCallType[] = [callType];
    const { acceptPoints, declinePoints, isFalta } = computeEnvidoChainValues(
      chain,
      state.scores,
      state.options.targetScore
    );
    const responseTeam = getOppositeTrucoTeam(team);
    return {
      ...state,
      phase: 'awaiting_envido',
      responseTeam,
      envido: {
        chain,
        calledBySeat: seat,
        calledByTeam: team,
        responseTeam,
        declinePoints,
        acceptPoints,
        isFalta,
        resolved: false,
      },
      statusNote: `¡${ENVIDO_CALL_LABELS[callType]}! Waiting for response.`,
    };
  }

  // Re-raising an active Envido chain
  if (state.phase === 'awaiting_envido' && state.envido && state.responseTeam === team) {
    const allowed = getNextEnvidoCalls(state.envido.chain);
    if (!allowed.includes(callType)) return state;
    const chain = [...state.envido.chain, callType];
    const { acceptPoints, declinePoints, isFalta } = computeEnvidoChainValues(
      chain,
      state.scores,
      state.options.targetScore
    );
    const responseTeam = getOppositeTrucoTeam(team);
    return {
      ...state,
      responseTeam,
      envido: {
        ...state.envido,
        chain,
        calledBySeat: seat,
        calledByTeam: team,
        responseTeam,
        declinePoints,
        acceptPoints,
        isFalta,
      },
      statusNote: `¡${ENVIDO_CALL_LABELS[callType]}!`,
    };
  }

  return state;
}

export function respondTrucoEnvido(
  state: TrucoState,
  seat: TrucoSeat,
  accepted: boolean
): TrucoState {
  if (state.phase !== 'awaiting_envido' || !state.envido) return state;
  const team = getTrucoSeatTeam(seat, state.options.format);
  if (team !== state.responseTeam) return state;

  if (!accepted) {
    const winnerTeam = state.envido.calledByTeam;
    const pointsAwarded = state.envido.declinePoints;
    const extra: Record<TrucoTeam, number> = { us: 0, them: 0 };
    extra[winnerTeam] = pointsAwarded;
    const { scores, matchWinner } = awardPointsAndCheckMatch(state, extra);
    const updated: TrucoState = {
      ...state,
      phase: matchWinner ? 'match_complete' : 'playing',
      responseTeam: null,
      envidoDone: true,
      scores,
      matchWinner,
      envido: {
        ...state.envido,
        resolved: true,
        accepted: false,
        winnerTeam,
        pointsAwarded,
      },
      statusNote: `No quiero — ${winnerTeam === 'us' ? 'your team' : 'opponents'} take +${pointsAwarded}.`,
    };
    if (matchWinner) {
      return {
        ...updated,
        lastHandSummary: {
          handNumber: updated.handNumber,
          envidoNote: `Envido declined: ${winnerTeam === 'us' ? 'Us' : 'Them'} +${pointsAwarded}`,
          envidoPoints: pointsAwarded,
          envidoWinner: winnerTeam,
          florNote: null,
          florPoints: 0,
          florWinner: null,
          trucoLevel: updated.trucoLevel,
          trucoWinner: null,
          trucoPoints: 0,
          trucoFolded: false,
          tricks: [],
          pointsAwarded: extra,
          scoresAfter: scores,
          reason: `Match won on Envido (${scores.us}–${scores.them})!`,
        },
      };
    }
    return updated;
  }

  // Accepted — compare dealt-hand Envido scores
  const showdown = resolveEnvidoShowdown(state);
  const pointsAwarded = state.envido.isFalta
    ? computeFaltaEnvidoPoints(state.scores, state.options.targetScore)
    : (state.envido.acceptPoints ?? 2);
  const extra: Record<TrucoTeam, number> = { us: 0, them: 0 };
  extra[showdown.winnerTeam] = pointsAwarded;
  const { scores, matchWinner } = awardPointsAndCheckMatch(state, extra);
  const winningScore = showdown.announcedScores[showdown.winnerSeat] ?? 0;

  const updated: TrucoState = {
    ...state,
    phase: matchWinner ? 'match_complete' : 'playing',
    responseTeam: null,
    envidoDone: true,
    scores,
    matchWinner,
    envido: {
      ...state.envido,
      resolved: true,
      accepted: true,
      winnerTeam: showdown.winnerTeam,
      winnerSeat: showdown.winnerSeat,
      pointsAwarded,
      announcedScores: showdown.announcedScores,
    },
    statusNote: `Quiero! ${showdown.winnerTeam === 'us' ? 'Your team' : 'Opponents'} win Envido with ${winningScore} (+${pointsAwarded}).`,
  };
  if (matchWinner) {
    return {
      ...updated,
      lastHandSummary: {
        handNumber: updated.handNumber,
        envidoNote: `Envido (${winningScore}): ${showdown.winnerTeam === 'us' ? 'Us' : 'Them'} +${pointsAwarded}`,
        envidoPoints: pointsAwarded,
        envidoWinner: showdown.winnerTeam,
        florNote: null,
        florPoints: 0,
        florWinner: null,
        trucoLevel: updated.trucoLevel,
        trucoWinner: null,
        trucoPoints: 0,
        trucoFolded: false,
        tricks: [],
        pointsAwarded: extra,
        scoresAfter: scores,
        reason: `Match won on Envido (${scores.us}–${scores.them})!`,
      },
    };
  }
  return updated;
}

export function callTrucoStake(state: TrucoState, seat: TrucoSeat): TrucoState {
  const team = getTrucoSeatTeam(seat, state.options.format);
  if (state.phase === 'playing') {
    if (!canSeatCallTruco(state, seat)) return state;
    const nextLevel = getNextTrucoLevel(state.trucoLevel);
    if (!nextLevel) return state;
    const responseTeam = getOppositeTrucoTeam(team);
    return {
      ...state,
      phase: 'awaiting_truco',
      responseTeam,
      pendingTrucoLevel: nextLevel,
      pendingTrucoCallerSeat: seat,
      pendingTrucoCallerTeam: team,
      statusNote: `¡${TRUCO_LEVEL_LABELS[nextLevel]}!`,
    };
  }
  // Raise while awaiting Truco response
  if (state.phase === 'awaiting_truco' && state.responseTeam === team && state.pendingTrucoLevel) {
    const nextLevel = getNextTrucoLevel(state.pendingTrucoLevel);
    if (!nextLevel) return state;
    const responseTeam = getOppositeTrucoTeam(team);
    return {
      ...state,
      responseTeam,
      trucoLevel: state.pendingTrucoLevel,
      trucoOwnerTeam: state.pendingTrucoCallerTeam,
      pendingTrucoLevel: nextLevel,
      pendingTrucoCallerSeat: seat,
      pendingTrucoCallerTeam: team,
      statusNote: `¡Quiero ${TRUCO_LEVEL_LABELS[nextLevel]}!`,
    };
  }
  return state;
}

export function respondTrucoStake(
  state: TrucoState,
  seat: TrucoSeat,
  accepted: boolean
): TrucoState {
  if (state.phase !== 'awaiting_truco' || !state.pendingTrucoLevel || !state.pendingTrucoCallerTeam) {
    return state;
  }
  const team = getTrucoSeatTeam(seat, state.options.format);
  if (team !== state.responseTeam) return state;

  if (!accepted) {
    const winnerTeam = state.pendingTrucoCallerTeam;
    const foldedLevel = state.pendingTrucoLevel;
    return completeHand(
      { ...state, trucoLevel: foldedLevel },
      winnerTeam,
      true,
      `No quiero to ${TRUCO_LEVEL_LABELS[state.pendingTrucoLevel]} — ${winnerTeam === 'us' ? 'your team' : 'opponents'} take the hand.`
    );
  }

  return {
    ...state,
    phase: 'playing',
    responseTeam: null,
    trucoLevel: state.pendingTrucoLevel,
    trucoOwnerTeam: state.pendingTrucoCallerTeam,
    pendingTrucoLevel: null,
    pendingTrucoCallerSeat: null,
    pendingTrucoCallerTeam: null,
    statusNote: `¡Quiero! ${TRUCO_LEVEL_LABELS[state.pendingTrucoLevel]} is on.`,
  };
}

export function foldTrucoHand(state: TrucoState, seat: TrucoSeat): TrucoState {
  if (state.phase !== 'playing') return state;
  const team = getTrucoSeatTeam(seat, state.options.format);
  const winnerTeam = getOppositeTrucoTeam(team);
  return completeHand(
    state,
    winnerTeam,
    state.trucoLevel > 0,
    `${team === 'us' ? 'You' : 'Opponents'} went al mazo (folded).`
  );
}

export function playTrucoCard(state: TrucoState, seat: TrucoSeat, cardId: string): TrucoState {
  if (state.phase !== 'playing' || state.turnSeat !== seat) return state;
  const hand = state.hands[seat];
  const cardIdx = hand.findIndex((c) => c.id === cardId);
  if (cardIdx === -1) return state;

  const card = hand[cardIdx];
  const nextHand = [...hand.slice(0, cardIdx), ...hand.slice(cardIdx + 1)];
  const nextHands = { ...state.hands, [seat]: nextHand };
  const nextTrick: TrucoTrickPlay[] = [...state.currentTrick, { seat, card }];
  const seats = getTrucoSeats(state.options.format);

  if (nextTrick.length < seats.length) {
    return {
      ...state,
      hands: nextHands,
      currentTrick: nextTrick,
      turnSeat: getNextTrucoSeat(seat, state.options.format),
      statusNote: `Played ${card.shortRank} of ${card.suit}.`,
    };
  }

  // Trick complete
  const resolved = resolveTrickWinner(nextTrick, state.options.format);
  const trickIndex = state.completedTricks.length;
  const leader = nextTrick[0].seat;
  const completed: TrucoCompletedTrick = {
    index: trickIndex,
    leader,
    plays: nextTrick,
    winnerSeat: resolved.winnerSeat,
    winningTeam: resolved.winningTeam,
  };
  const nextCompleted = [...state.completedTricks, completed];
  const nextLeader = resolved.winnerSeat ?? state.mano;

  // Check if hand is already won (wait in trick_complete so players can see the trick clearly)
  return {
    ...state,
    phase: 'trick_complete',
    hands: nextHands,
    currentTrick: nextTrick,
    completedTricks: nextCompleted,
    lastTrickWinner: resolved.winnerSeat,
    turnSeat: nextLeader,
    statusNote:
      resolved.winningTeam === 'tie'
        ? `Trick ${trickIndex + 1} is parda (tied).`
        : `${resolved.winningTeam === 'us' ? 'Your team' : 'Opponents'} take trick ${trickIndex + 1}.`,
  };
}

export function advanceTrucoTrick(state: TrucoState): TrucoState {
  if (state.phase !== 'trick_complete') return state;
  const winner = evaluateTrucoHandWinner(state.completedTricks, state.mano, state.options.format);
  if (winner) {
    return completeHand(
      { ...state, currentTrick: [] },
      winner,
      false,
      `${winner === 'us' ? 'Your team' : 'Opponents'} win the hand (${TRUCO_LEVEL_LABELS[state.trucoLevel]}).`
    );
  }
  const afterFlor = state.completedTricks.length === 1 ? finalizeFlorIfNeeded(state) : state;
  if (afterFlor.matchWinner) {
    return {
      ...afterFlor,
      phase: 'match_complete',
      currentTrick: [],
      lastHandSummary: {
        handNumber: afterFlor.handNumber,
        envidoNote: null,
        envidoPoints: 0,
        envidoWinner: null,
        florNote: `Flor: ${afterFlor.flor?.winnerTeam === 'us' ? 'Us' : 'Them'} +${afterFlor.flor?.pointsAwarded ?? 0}`,
        florPoints: afterFlor.flor?.pointsAwarded ?? 0,
        florWinner: afterFlor.flor?.winnerTeam ?? null,
        trucoLevel: afterFlor.trucoLevel,
        trucoWinner: null,
        trucoPoints: 0,
        trucoFolded: false,
        tricks: afterFlor.completedTricks.map((t) => ({
          index: t.index,
          winningTeam: t.winningTeam,
          winnerSeat: t.winnerSeat,
          plays: [...t.plays],
        })),
        pointsAwarded: {
          us: afterFlor.flor?.winnerTeam === 'us' ? (afterFlor.flor?.pointsAwarded ?? 0) : 0,
          them: afterFlor.flor?.winnerTeam === 'them' ? (afterFlor.flor?.pointsAwarded ?? 0) : 0,
        },
        scoresAfter: afterFlor.scores,
        reason: `Match won on Flor (${afterFlor.scores.us}–${afterFlor.scores.them})!`,
      },
    };
  }
  return {
    ...afterFlor,
    phase: 'playing',
    currentTrick: [],
    statusNote: `Trick ${afterFlor.completedTricks.length + 1} — ${afterFlor.turnSeat === 'south' ? 'your lead' : 'opponent leads'}.`,
  };
}

/** Matchstick / fósforo grouping helper (5 sticks per square, 15 Malas + 15 Buenas). */
export function getTantosBreakdown(score: number, targetScore: 15 | 30): {
  label: 'Malas' | 'Buenas';
  displayPoints: number;
  maxHalf: number;
  squares: number[];
} {
  if (targetScore === 15) {
    const clamped = Math.max(0, Math.min(15, score));
    const squares: number[] = [];
    for (let i = 0; i < 3; i++) {
      squares.push(Math.max(0, Math.min(5, clamped - i * 5)));
    }
    return { label: 'Buenas', displayPoints: clamped, maxHalf: 15, squares };
  }
  const inBuenas = score > 15;
  const displayPoints = inBuenas ? Math.min(15, score - 15) : Math.max(0, score);
  const squares: number[] = [];
  for (let i = 0; i < 3; i++) {
    squares.push(Math.max(0, Math.min(5, displayPoints - i * 5)));
  }
  return {
    label: inBuenas ? 'Buenas' : 'Malas',
    displayPoints,
    maxHalf: 15,
    squares,
  };
}

export type TrucoBotAction =
  | { kind: 'flor' }
  | { kind: 'envido'; callType: TrucoCallType }
  | { kind: 'envido_respond'; accepted: boolean }
  | { kind: 'truco_call' }
  | { kind: 'truco_respond'; accepted: boolean }
  | { kind: 'play'; cardId: string };

export function decideTrucoBotAction(
  state: TrucoState,
  seat: TrucoSeat,
  rng: () => number = Math.random
): TrucoBotAction | null {
  const team = getTrucoSeatTeam(seat, state.options.format);

  if (state.phase === 'awaiting_envido' && state.envido && state.responseTeam === team) {
    const myEnvido = calculateEnvidoScore(state.dealtHands[seat]);
    const nextCalls = getNextEnvidoCalls(state.envido.chain);
    if (myEnvido >= 31 && nextCalls.includes('falta_envido') && rng() < 0.55) {
      return { kind: 'envido', callType: 'falta_envido' };
    }
    if (myEnvido >= 29 && nextCalls.includes('real_envido') && rng() < 0.45) {
      return { kind: 'envido', callType: 'real_envido' };
    }
    if (myEnvido >= 27 && nextCalls.includes('envido') && rng() < 0.35) {
      return { kind: 'envido', callType: 'envido' };
    }
    const threshold = state.envido.isFalta ? 28 : state.envido.chain.includes('real_envido') ? 26 : 23;
    return { kind: 'envido_respond', accepted: myEnvido >= threshold || rng() < 0.14 };
  }

  if (state.phase === 'awaiting_truco' && state.responseTeam === team && state.pendingTrucoLevel) {
    const hand = state.hands[seat];
    const maxPower = Math.max(0, ...hand.map(getTrucoCardPower));
    const avgPower = hand.length > 0 ? hand.reduce((s, c) => s + getTrucoCardPower(c), 0) / hand.length : 0;
    const myTricks = state.completedTricks.filter((t) => t.winningTeam === team).length;
    const strength = maxPower + avgPower * 0.25 + myTricks * 3;
    const raiseLevel = getNextTrucoLevel(state.pendingTrucoLevel);
    if (raiseLevel && (maxPower >= 13 || strength >= 16.5) && rng() < 0.42) {
      return { kind: 'truco_call' };
    }
    const minAccept = state.pendingTrucoLevel === 1 ? 8.5 : state.pendingTrucoLevel === 2 ? 11.2 : 13.0;
    return { kind: 'truco_respond', accepted: strength >= minAccept || rng() < 0.12 };
  }

  if (state.phase !== 'playing' || state.turnSeat !== seat) return null;
  const hand = state.hands[seat];
  if (hand.length === 0) return null;

  // Declare Flor if eligible
  if (canSeatCallFlor(state, seat)) {
    return { kind: 'flor' };
  }

  // Maybe call Envido on Trick 1
  if (canSeatCallEnvido(state, seat) && state.currentTrick.length <= 1) {
    const myEnvido = calculateEnvidoScore(state.dealtHands[seat]);
    if (myEnvido >= 29 && rng() < 0.65) {
      return { kind: 'envido', callType: myEnvido >= 32 && rng() < 0.45 ? 'real_envido' : 'envido' };
    }
    if (myEnvido >= 26 && rng() < 0.35) {
      return { kind: 'envido', callType: 'envido' };
    }
  }

  // Maybe call Truco with a strong hand or late push
  if (canSeatCallTruco(state, seat)) {
    const maxPower = Math.max(...hand.map(getTrucoCardPower));
    const myTricks = state.completedTricks.filter((t) => t.winningTeam === team).length;
    const wantsPush =
      (maxPower >= 13 && rng() < 0.55) ||
      (myTricks === 1 && maxPower >= 10 && rng() < 0.45) ||
      (state.completedTricks.length === 2 && maxPower >= 10 && rng() < 0.55);
    if (wantsPush) {
      return { kind: 'truco_call' };
    }
  }

  // Pick card: if responding to a lead, play lowest card that beats opponent's highest
  const sortedAsc = [...hand].sort((a, b) => getTrucoCardPower(a) - getTrucoCardPower(b));
  if (state.currentTrick.length > 0) {
    const oppPower = Math.max(
      -1,
      ...state.currentTrick
        .filter((p) => getTrucoSeatTeam(p.seat, state.options.format) !== team)
        .map((p) => getTrucoCardPower(p.card))
    );
    const winning = sortedAsc.find((c) => getTrucoCardPower(c) > oppPower);
    if (winning) return { kind: 'play', cardId: winning.id };
    // Otherwise throw weakest card
    return { kind: 'play', cardId: sortedAsc[0].id };
  }

  // Leading: play middle/strong card on Trick 1, strongest on Trick 3
  if (sortedAsc.length === 3) {
    const pick = maxPowerIndex(sortedAsc) === 2 && getTrucoCardPower(sortedAsc[2]) >= 13 ? sortedAsc[1] : sortedAsc[sortedAsc.length - 1];
    return { kind: 'play', cardId: pick.id };
  }
  return { kind: 'play', cardId: sortedAsc[sortedAsc.length - 1].id };
}

function maxPowerIndex(cards: readonly PlayingCard[]): number {
  let idx = 0;
  let best = -1;
  cards.forEach((c, i) => {
    const p = getTrucoCardPower(c);
    if (p > best) {
      best = p;
      idx = i;
    }
  });
  return idx;
}
