import { createDeck, type PlayingCard } from './decks';

export type EuchreSuit = 'Spades' | 'Hearts' | 'Clubs' | 'Diamonds';
export type EuchreSeat = 'south' | 'west' | 'north' | 'east';
export type EuchreTeam = 'us' | 'them';

export type EuchrePhase =
  | 'bidding_r1'
  | 'dealer_discard'
  | 'bidding_r2'
  | 'playing'
  | 'trick_complete'
  | 'hand_complete'
  | 'match_complete';

export type HandOutcomeKind = 'point' | 'march' | 'lone_march' | 'euchre' | 'misdeal';

export interface EuchreTrickPlay {
  seat: EuchreSeat;
  card: PlayingCard;
}

export interface EuchreCompletedTrick {
  leader: EuchreSeat;
  ledSuit: EuchreSuit;
  plays: EuchreTrickPlay[];
  winner: EuchreSeat;
  winningTeam: EuchreTeam;
}

export interface EuchreHandSummary {
  handNumber: number;
  dealer: EuchreSeat;
  trump: EuchreSuit | null;
  makerTeam: EuchreTeam | null;
  makerSeat: EuchreSeat | null;
  alone: boolean;
  tricksWon: Record<EuchreTeam, number>;
  awardedTeam: EuchreTeam | null;
  pointsAwarded: number;
  outcome: HandOutcomeKind;
  headline: string;
  detail: string;
}

export interface EuchreOptions {
  stickTheDealer: boolean;
  targetScore: number;
}

export interface EuchreState {
  matchId: string;
  handNumber: number;
  options: EuchreOptions;
  dealer: EuchreSeat;
  turnSeat: EuchreSeat;
  phase: EuchrePhase;
  hands: Record<EuchreSeat, PlayingCard[]>;
  kitty: PlayingCard[];
  upcard: PlayingCard | null;
  turnedDownSuit: EuchreSuit | null;
  biddingPassCount: number;
  trump: EuchreSuit | null;
  makerTeam: EuchreTeam | null;
  makerSeat: EuchreSeat | null;
  aloneSeat: EuchreSeat | null;
  sittingOutSeat: EuchreSeat | null;
  currentTrick: EuchreTrickPlay[];
  completedTricks: EuchreCompletedTrick[];
  lastTrickWinner: EuchreSeat | null;
  tricksWon: Record<EuchreTeam, number>;
  scores: Record<EuchreTeam, number>;
  lastHandSummary: EuchreHandSummary | null;
  matchWinner: EuchreTeam | null;
  statusNote: string;
}

export const EUCHRE_SEAT_ORDER: readonly EuchreSeat[] = ['south', 'west', 'north', 'east'];

export const EUCHRE_SEAT_META: Record<
  EuchreSeat,
  { name: string; shortLabel: string; role: string; team: EuchreTeam }
> = {
  south: { name: 'You', shortLabel: 'You', role: 'South', team: 'us' },
  west: { name: 'Silas Pike', shortLabel: 'Silas', role: 'West', team: 'them' },
  north: { name: 'Aunt Rue', shortLabel: 'Aunt Rue', role: 'Partner · North', team: 'us' },
  east: { name: 'Mrs. Vale', shortLabel: 'Mrs. Vale', role: 'East', team: 'them' },
};

export const EUCHRE_SUITS: readonly EuchreSuit[] = ['Spades', 'Hearts', 'Clubs', 'Diamonds'];

export function getSameColorSuit(suit: EuchreSuit): EuchreSuit {
  switch (suit) {
    case 'Spades':
      return 'Clubs';
    case 'Clubs':
      return 'Spades';
    case 'Hearts':
      return 'Diamonds';
    case 'Diamonds':
      return 'Hearts';
  }
}

export function getSeatTeam(seat: EuchreSeat): EuchreTeam {
  return seat === 'south' || seat === 'north' ? 'us' : 'them';
}

export function getOppositeTeam(team: EuchreTeam): EuchreTeam {
  return team === 'us' ? 'them' : 'us';
}

export function getPartnerSeat(seat: EuchreSeat): EuchreSeat {
  switch (seat) {
    case 'south':
      return 'north';
    case 'north':
      return 'south';
    case 'west':
      return 'east';
    case 'east':
      return 'west';
  }
}

export function nextSeat(seat: EuchreSeat): EuchreSeat {
  const idx = EUCHRE_SEAT_ORDER.indexOf(seat);
  return EUCHRE_SEAT_ORDER[(idx + 1) % EUCHRE_SEAT_ORDER.length];
}

export function nextActiveSeat(seat: EuchreSeat, sittingOutSeat: EuchreSeat | null): EuchreSeat {
  let cursor = nextSeat(seat);
  if (sittingOutSeat && cursor === sittingOutSeat) {
    cursor = nextSeat(cursor);
  }
  return cursor;
}

export function isRightBower(card: PlayingCard, trump: EuchreSuit | null): boolean {
  return trump !== null && card.shortRank === 'J' && card.suit === trump;
}

export function isLeftBower(card: PlayingCard, trump: EuchreSuit | null): boolean {
  return trump !== null && card.shortRank === 'J' && card.suit === getSameColorSuit(trump);
}

export function isBower(card: PlayingCard, trump: EuchreSuit | null): boolean {
  return isRightBower(card, trump) || isLeftBower(card, trump);
}

export function getEffectiveSuit(card: PlayingCard, trump: EuchreSuit | null): EuchreSuit {
  if (isLeftBower(card, trump) && trump !== null) {
    return trump;
  }
  return card.suit as EuchreSuit;
}

export function getNaturalRankValue(card: PlayingCard): number {
  switch (card.shortRank) {
    case 'A':
      return 14;
    case 'K':
      return 13;
    case 'Q':
      return 12;
    case 'J':
      return 11;
    case '10':
      return 10;
    case '9':
      return 9;
    default:
      return card.numericValue === 1 ? 14 : card.numericValue;
  }
}

/**
 * Computes strict comparable trick strength for a card given trump and led suit.
 * Right Bower (300) > Left Bower (290) > Trump A..9 (214..209) > Led A..9 (114..109) > Off-suit (0..14).
 */
export function getCardTrickPower(
  card: PlayingCard,
  trump: EuchreSuit | null,
  ledSuit: EuchreSuit | null
): number {
  if (isRightBower(card, trump)) return 300;
  if (isLeftBower(card, trump)) return 290;

  const effective = getEffectiveSuit(card, trump);
  const rankVal = getNaturalRankValue(card);

  if (trump !== null && effective === trump) {
    return 200 + rankVal;
  }
  if (ledSuit !== null && effective === ledSuit) {
    return 100 + rankVal;
  }
  return rankVal;
}

export function getSuitDisplayOrder(trump: EuchreSuit | null): EuchreSuit[] {
  const alternating: EuchreSuit[] = ['Spades', 'Hearts', 'Clubs', 'Diamonds'];
  if (!trump) return alternating;
  // Place trump first, then alternate suit colors cleanly so adjacent suits stay distinct
  const partner = getSameColorSuit(trump);
  const otherColors = alternating.filter((s) => s !== trump && s !== partner);
  return [trump, otherColors[0], partner, otherColors[1]];
}

export function sortEuchreHand(hand: PlayingCard[], trump: EuchreSuit | null): PlayingCard[] {
  const suitOrder = getSuitDisplayOrder(trump);
  return [...hand].sort((a, b) => {
    const suitA = getEffectiveSuit(a, trump);
    const suitB = getEffectiveSuit(b, trump);
    const idxA = suitOrder.indexOf(suitA);
    const idxB = suitOrder.indexOf(suitB);
    if (idxA !== idxB) return idxA - idxB;
    return getCardTrickPower(b, trump, suitB) - getCardTrickPower(a, trump, suitA);
  });
}

export function getCurrentLedSuit(state: EuchreState): EuchreSuit | null {
  if (state.currentTrick.length === 0) return null;
  return getEffectiveSuit(state.currentTrick[0].card, state.trump);
}

export function getLegalPlays(
  hand: PlayingCard[],
  ledSuit: EuchreSuit | null,
  trump: EuchreSuit | null
): PlayingCard[] {
  if (!ledSuit) return [...hand];
  const matching = hand.filter((card) => getEffectiveSuit(card, trump) === ledSuit);
  return matching.length > 0 ? matching : [...hand];
}

export function getTrickWinningPlay(
  trick: EuchreTrickPlay[],
  trump: EuchreSuit | null
): EuchreTrickPlay | null {
  if (trick.length === 0) return null;
  const ledSuit = getEffectiveSuit(trick[0].card, trump);
  let best = trick[0];
  let bestPower = getCardTrickPower(best.card, trump, ledSuit);

  for (let i = 1; i < trick.length; i++) {
    const candidate = trick[i];
    const power = getCardTrickPower(candidate.card, trump, ledSuit);
    if (power > bestPower) {
      best = candidate;
      bestPower = power;
    }
  }
  return best;
}

function shuffleCards(cards: PlayingCard[], rng: () => number): PlayingCard[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface CreateEuchreMatchParams {
  options?: Partial<EuchreOptions>;
  initialDealer?: EuchreSeat;
  rng?: () => number;
}

export function createEuchreMatch(params: CreateEuchreMatchParams = {}): EuchreState {
  const options: EuchreOptions = {
    stickTheDealer: params.options?.stickTheDealer ?? true,
    targetScore: Math.max(5, Math.min(21, Math.trunc(params.options?.targetScore ?? 10))),
  };
  const dealer = params.initialDealer ?? 'east'; // So "You" (south) get first bid on Hand 1!
  const baseState: EuchreState = {
    matchId: `euchre-${Date.now().toString(36)}`,
    handNumber: 0,
    options,
    dealer,
    turnSeat: nextSeat(dealer),
    phase: 'bidding_r1',
    hands: { south: [], west: [], north: [], east: [] },
    kitty: [],
    upcard: null,
    turnedDownSuit: null,
    biddingPassCount: 0,
    trump: null,
    makerTeam: null,
    makerSeat: null,
    aloneSeat: null,
    sittingOutSeat: null,
    currentTrick: [],
    completedTricks: [],
    lastTrickWinner: null,
    tricksWon: { us: 0, them: 0 },
    scores: { us: 0, them: 0 },
    lastHandSummary: null,
    matchWinner: null,
    statusNote: '',
  };
  return dealEuchreHand(baseState, { dealer, handNumber: 1, rng: params.rng });
}

export function dealEuchreHand(
  state: EuchreState,
  overrides: { dealer?: EuchreSeat; handNumber?: number; rng?: () => number; deckOrder?: PlayingCard[] } = {}
): EuchreState {
  const rng = overrides.rng ?? Math.random;
  const dealer = overrides.dealer ?? state.dealer;
  const handNumber = overrides.handNumber ?? state.handNumber + 1;
  const shuffled = overrides.deckOrder ? [...overrides.deckOrder] : shuffleCards(createDeck('euchre'), rng);

  const hands: Record<EuchreSeat, PlayingCard[]> = {
    south: sortEuchreHand(shuffled.slice(0, 5), null),
    west: sortEuchreHand(shuffled.slice(5, 10), null),
    north: sortEuchreHand(shuffled.slice(10, 15), null),
    east: sortEuchreHand(shuffled.slice(15, 20), null),
  };

  const upcard = shuffled[20] ?? null;
  const kitty = shuffled.slice(21, 24);
  const firstBidder = nextSeat(dealer);

  return {
    ...state,
    handNumber,
    dealer,
    turnSeat: firstBidder,
    phase: 'bidding_r1',
    hands,
    kitty,
    upcard,
    turnedDownSuit: null,
    biddingPassCount: 0,
    trump: null,
    makerTeam: null,
    makerSeat: null,
    aloneSeat: null,
    sittingOutSeat: null,
    currentTrick: [],
    completedTricks: [],
    lastTrickWinner: null,
    tricksWon: { us: 0, them: 0 },
    statusNote: `${EUCHRE_SEAT_META[dealer].name} dealt. ${EUCHRE_SEAT_META[firstBidder].name} to bid on ${upcard?.name ?? 'the turn-up'}.`,
  };
}

function resortAllHands(hands: Record<EuchreSeat, PlayingCard[]>, trump: EuchreSuit | null): Record<EuchreSeat, PlayingCard[]> {
  return {
    south: sortEuchreHand(hands.south, trump),
    west: sortEuchreHand(hands.west, trump),
    north: sortEuchreHand(hands.north, trump),
    east: sortEuchreHand(hands.east, trump),
  };
}

export function bidRound1(
  state: EuchreState,
  seat: EuchreSeat,
  action: { type: 'pass' } | { type: 'order_up'; alone?: boolean }
): EuchreState {
  if (state.phase !== 'bidding_r1' || state.turnSeat !== seat || !state.upcard) {
    return state;
  }

  if (action.type === 'order_up') {
    const trump = state.upcard.suit as EuchreSuit;
    const alone = Boolean(action.alone);
    const makerTeam = getSeatTeam(seat);
    const sittingOutSeat = alone ? getPartnerSeat(seat) : null;
    const dealerHandWithUpcard = sortEuchreHand([...state.hands[state.dealer], state.upcard], trump);
    const nextHands = resortAllHands(
      {
        ...state.hands,
        [state.dealer]: dealerHandWithUpcard,
      },
      trump
    );

    const isDealerSelf = seat === state.dealer;
    const actorName = EUCHRE_SEAT_META[seat].name;
    const dealerName = EUCHRE_SEAT_META[state.dealer].name;
    const note = isDealerSelf
      ? `${actorName} picked up ${state.upcard.name}${alone ? ' (going alone)' : ''} and must discard 1 card.`
      : `${actorName} ordered ${state.upcard.name} up to ${dealerName}${alone ? ' (going alone)' : ''}. ${dealerName} to discard.`;

    return {
      ...state,
      phase: 'dealer_discard',
      turnSeat: state.dealer,
      trump,
      makerTeam,
      makerSeat: seat,
      aloneSeat: alone ? seat : null,
      sittingOutSeat,
      hands: nextHands,
      upcard: null,
      statusNote: note,
    };
  }

  const nextPassCount = state.biddingPassCount + 1;
  if (nextPassCount >= 4) {
    const turnedDownSuit = state.upcard.suit as EuchreSuit;
    const firstR2 = nextSeat(state.dealer);
    return {
      ...state,
      phase: 'bidding_r2',
      turnSeat: firstR2,
      turnedDownSuit,
      kitty: [...state.kitty, state.upcard],
      upcard: null,
      biddingPassCount: 0,
      statusNote: `Everyone passed on ${turnedDownSuit}. ${EUCHRE_SEAT_META[firstR2].name} may name another trump suit.`,
    };
  }

  const upcoming = nextSeat(seat);
  return {
    ...state,
    turnSeat: upcoming,
    biddingPassCount: nextPassCount,
    statusNote: `${EUCHRE_SEAT_META[seat].name} passed. ${EUCHRE_SEAT_META[upcoming].name} to bid.`,
  };
}

export function discardDealerCard(state: EuchreState, seat: EuchreSeat, cardId: string): EuchreState {
  if (state.phase !== 'dealer_discard' || state.turnSeat !== seat || seat !== state.dealer) {
    return state;
  }
  const dealerHand = state.hands[seat];
  const target = dealerHand.find((c) => c.id === cardId);
  if (!target) return state;

  const trimmed = sortEuchreHand(
    dealerHand.filter((c) => c.id !== cardId),
    state.trump
  );
  const firstLead = nextActiveSeat(state.dealer, state.sittingOutSeat);

  return {
    ...state,
    phase: 'playing',
    turnSeat: firstLead,
    hands: {
      ...state.hands,
      [seat]: trimmed,
    },
    kitty: [...state.kitty, target],
    statusNote: `${state.trump} is trump${state.aloneSeat ? ` (${EUCHRE_SEAT_META[state.aloneSeat].name} going alone)` : ''}. ${EUCHRE_SEAT_META[firstLead].name} leads Trick 1.`,
  };
}

export function bidRound2(
  state: EuchreState,
  seat: EuchreSeat,
  action: { type: 'pass' } | { type: 'call'; suit: EuchreSuit; alone?: boolean },
  rng: () => number = Math.random
): EuchreState {
  if (state.phase !== 'bidding_r2' || state.turnSeat !== seat) {
    return state;
  }

  if (action.type === 'call') {
    if (action.suit === state.turnedDownSuit) return state;
    const trump = action.suit;
    const alone = Boolean(action.alone);
    const makerTeam = getSeatTeam(seat);
    const sittingOutSeat = alone ? getPartnerSeat(seat) : null;
    const firstLead = nextActiveSeat(state.dealer, sittingOutSeat);

    return {
      ...state,
      phase: 'playing',
      turnSeat: firstLead,
      trump,
      makerTeam,
      makerSeat: seat,
      aloneSeat: alone ? seat : null,
      sittingOutSeat,
      hands: resortAllHands(state.hands, trump),
      statusNote: `${EUCHRE_SEAT_META[seat].name} called ${trump}${alone ? ' alone' : ''}. ${EUCHRE_SEAT_META[firstLead].name} leads Trick 1.`,
    };
  }

  // Stick the Dealer forbids the dealer from passing on passCount === 3
  const isDealer = seat === state.dealer;
  if (isDealer && state.options.stickTheDealer) {
    return state;
  }

  const nextPassCount = state.biddingPassCount + 1;
  if (nextPassCount >= 4) {
    // Passed around without Stick the Dealer: misdeal, advance dealer and deal fresh hand
    const nextDealer = nextSeat(state.dealer);
    const summary: EuchreHandSummary = {
      handNumber: state.handNumber,
      dealer: state.dealer,
      trump: null,
      makerTeam: null,
      makerSeat: null,
      alone: false,
      tricksWon: { us: 0, them: 0 },
      awardedTeam: null,
      pointsAwarded: 0,
      outcome: 'misdeal',
      headline: 'Passed Around — Throw-In',
      detail: `All four seats passed in Round 2. Deal passes to ${EUCHRE_SEAT_META[nextDealer].name}.`,
    };
    const redealt = dealEuchreHand(
      { ...state, lastHandSummary: summary },
      { dealer: nextDealer, handNumber: state.handNumber + 1, rng }
    );
    return {
      ...redealt,
      statusNote: `Hand thrown in. ${redealt.statusNote}`,
    };
  }

  const upcoming = nextSeat(seat);
  return {
    ...state,
    turnSeat: upcoming,
    biddingPassCount: nextPassCount,
    statusNote: `${EUCHRE_SEAT_META[seat].name} passed. ${EUCHRE_SEAT_META[upcoming].name} to call${
      upcoming === state.dealer && state.options.stickTheDealer ? ' (Stick the Dealer)' : ''
    }.`,
  };
}

export function playEuchreCard(state: EuchreState, seat: EuchreSeat, cardId: string): EuchreState {
  if (state.phase !== 'playing' || state.turnSeat !== seat || state.sittingOutSeat === seat) {
    return state;
  }

  const hand = state.hands[seat];
  const ledSuit = getCurrentLedSuit(state);
  const legal = getLegalPlays(hand, ledSuit, state.trump);
  const chosen = legal.find((c) => c.id === cardId);
  if (!chosen) return state;

  const remainingHand = hand.filter((c) => c.id !== cardId);
  const nextTrick: EuchreTrickPlay[] = [...state.currentTrick, { seat, card: chosen }];
  const requiredPlays = state.sittingOutSeat ? 3 : 4;

  if (nextTrick.length < requiredPlays) {
    const nextTurn = nextActiveSeat(seat, state.sittingOutSeat);
    return {
      ...state,
      hands: {
        ...state.hands,
        [seat]: remainingHand,
      },
      currentTrick: nextTrick,
      turnSeat: nextTurn,
      statusNote: `${EUCHRE_SEAT_META[seat].name} played ${chosen.name}. ${EUCHRE_SEAT_META[nextTurn].name} to follow.`,
    };
  }

  const winningPlay = getTrickWinningPlay(nextTrick, state.trump)!;
  const winningTeam = getSeatTeam(winningPlay.seat);
  const nextTricksWon: Record<EuchreTeam, number> = {
    ...state.tricksWon,
    [winningTeam]: state.tricksWon[winningTeam] + 1,
  };

  return {
    ...state,
    phase: 'trick_complete',
    hands: {
      ...state.hands,
      [seat]: remainingHand,
    },
    currentTrick: nextTrick,
    lastTrickWinner: winningPlay.seat,
    turnSeat: winningPlay.seat,
    tricksWon: nextTricksWon,
    statusNote: `${EUCHRE_SEAT_META[winningPlay.seat].name} took Trick ${state.completedTricks.length + 1} with ${winningPlay.card.name}.`,
  };
}

export function collectCompletedTrick(state: EuchreState): EuchreState {
  if (state.phase !== 'trick_complete' || state.currentTrick.length === 0 || !state.lastTrickWinner) {
    return state;
  }

  const ledSuit = getEffectiveSuit(state.currentTrick[0].card, state.trump);
  const completed: EuchreCompletedTrick = {
    leader: state.currentTrick[0].seat,
    ledSuit,
    plays: state.currentTrick,
    winner: state.lastTrickWinner,
    winningTeam: getSeatTeam(state.lastTrickWinner),
  };

  const nextCompletedTricks = [...state.completedTricks, completed];

  if (nextCompletedTricks.length < 5) {
    return {
      ...state,
      phase: 'playing',
      currentTrick: [],
      completedTricks: nextCompletedTricks,
      turnSeat: state.lastTrickWinner,
      statusNote: `${EUCHRE_SEAT_META[state.lastTrickWinner].name} leads Trick ${nextCompletedTricks.length + 1}.`,
    };
  }

  // Hand complete — compute official Euchre score
  const makerTeam = state.makerTeam ?? 'us';
  const defenderTeam = getOppositeTeam(makerTeam);
  const makerTricks = state.tricksWon[makerTeam];
  const isAlone = state.aloneSeat !== null;

  let awardedTeam: EuchreTeam;
  let pointsAwarded: number;
  let outcome: HandOutcomeKind;
  let headline: string;
  let detail: string;

  const makerLabel = makerTeam === 'us' ? 'Your Partnership' : 'Opponents';
  const defenderLabel = defenderTeam === 'us' ? 'Your Partnership' : 'Opponents';

  if (makerTricks === 5) {
    awardedTeam = makerTeam;
    if (isAlone) {
      pointsAwarded = 4;
      outcome = 'lone_march';
      headline = `${makerLabel} — Lone March (+4)`;
      detail = `${EUCHRE_SEAT_META[state.aloneSeat!].name} swept all 5 tricks alone in ${state.trump}.`;
    } else {
      pointsAwarded = 2;
      outcome = 'march';
      headline = `${makerLabel} — March (+2)`;
      detail = `${makerLabel} swept all 5 tricks in ${state.trump}.`;
    }
  } else if (makerTricks >= 3) {
    awardedTeam = makerTeam;
    pointsAwarded = 1;
    outcome = 'point';
    headline = `${makerLabel} Made Trump (+1)`;
    detail = `${makerLabel} took ${makerTricks} of 5 tricks in ${state.trump}.`;
  } else {
    awardedTeam = defenderTeam;
    pointsAwarded = 2;
    outcome = 'euchre';
    headline = `${defenderLabel} Scored a Euchre (+2)`;
    detail = `${makerLabel} called ${state.trump} but only managed ${makerTricks} trick${makerTricks === 1 ? '' : 's'}.`;
  }

  const nextScores: Record<EuchreTeam, number> = {
    ...state.scores,
    [awardedTeam]: state.scores[awardedTeam] + pointsAwarded,
  };

  const matchWinner: EuchreTeam | null =
    nextScores.us >= state.options.targetScore
      ? 'us'
      : nextScores.them >= state.options.targetScore
        ? 'them'
        : null;

  const summary: EuchreHandSummary = {
    handNumber: state.handNumber,
    dealer: state.dealer,
    trump: state.trump,
    makerTeam,
    makerSeat: state.makerSeat,
    alone: isAlone,
    tricksWon: { ...state.tricksWon },
    awardedTeam,
    pointsAwarded,
    outcome,
    headline,
    detail,
  };

  return {
    ...state,
    phase: matchWinner ? 'match_complete' : 'hand_complete',
    currentTrick: [],
    completedTricks: nextCompletedTricks,
    scores: nextScores,
    lastHandSummary: summary,
    matchWinner,
    statusNote: headline,
  };
}

export function startNextHand(state: EuchreState, rng: () => number = Math.random): EuchreState {
  if (state.phase === 'match_complete') return state;
  const nextDealer = nextSeat(state.dealer);
  return dealEuchreHand(state, {
    dealer: nextDealer,
    handNumber: state.handNumber + 1,
    rng,
  });
}

// ── Parlor Bot Tactical AI ────────────────────────────────────────────────

function scoreHandForSuit(hand: PlayingCard[], trump: EuchreSuit): number {
  let score = 0;
  let trumpCount = 0;
  const offSuitCounts: Record<EuchreSuit, number> = {
    Spades: 0,
    Hearts: 0,
    Clubs: 0,
    Diamonds: 0,
  };

  for (const card of hand) {
    const eff = getEffectiveSuit(card, trump);
    if (eff === trump) {
      trumpCount++;
      if (isRightBower(card, trump)) score += 3.3;
      else if (isLeftBower(card, trump)) score += 2.65;
      else {
        const val = getNaturalRankValue(card);
        if (val === 14) score += 2.0;
        else if (val === 13) score += 1.55;
        else if (val === 12) score += 1.25;
        else if (val === 10) score += 0.9;
        else score += 0.7;
      }
    } else {
      offSuitCounts[eff]++;
      const val = getNaturalRankValue(card);
      if (val === 14) score += 1.25;
      else if (val === 13) score += 0.4;
    }
  }

  // Reward off-suit voids when holding at least 2 trumps
  if (trumpCount >= 2) {
    for (const s of EUCHRE_SUITS) {
      if (s !== trump && offSuitCounts[s] === 0) {
        score += 0.65;
      }
    }
  }
  if (trumpCount >= 3) {
    score += 0.6;
  }

  return score;
}

export function decideBotDiscard(handWithSix: PlayingCard[], trump: EuchreSuit | null): PlayingCard {
  const counts: Record<EuchreSuit, number> = {
    Spades: 0,
    Hearts: 0,
    Clubs: 0,
    Diamonds: 0,
  };
  for (const card of handWithSix) {
    counts[getEffectiveSuit(card, trump)]++;
  }

  let worstCard = handWithSix[0];
  let worstKeepScore = Infinity;

  for (const card of handWithSix) {
    const eff = getEffectiveSuit(card, trump);
    const val = getNaturalRankValue(card);

    let keepScore: number;
    if (trump && eff === trump) {
      keepScore = 100 + getCardTrickPower(card, trump, eff);
    } else {
      // Keep Aces strongly; prefer voiding weak singletons
      keepScore = val === 14 ? 42 : val;
      if (counts[eff] === 1 && val < 14) {
        keepScore -= 5.5; // Voiding a weak singleton improves trump play
      } else if (counts[eff] === 2 && val < 13) {
        keepScore -= 1.5;
      }
    }

    if (keepScore < worstKeepScore) {
      worstKeepScore = keepScore;
      worstCard = card;
    }
  }

  return worstCard;
}

export function decideBotBid1(
  state: EuchreState,
  seat: EuchreSeat
): { type: 'pass' } | { type: 'order_up'; alone: boolean } {
  if (!state.upcard) return { type: 'pass' };
  const candidateTrump = state.upcard.suit as EuchreSuit;
  const hand = state.hands[seat];
  let score = scoreHandForSuit(hand, candidateTrump);

  if (seat === state.dealer) {
    // Dealer physically swaps upcard for weakest card
    const sixCards = [...hand, state.upcard];
    const drop = decideBotDiscard(sixCards, candidateTrump);
    const bestFive = sixCards.filter((c) => c.id !== drop.id);
    score = scoreHandForSuit(bestFive, candidateTrump);
  } else {
    const upPower = isRightBower(state.upcard, candidateTrump)
      ? 1.5
      : getNaturalRankValue(state.upcard) >= 13
        ? 0.85
        : 0.45;
    if (getPartnerSeat(seat) === state.dealer) {
      score += upPower;
    } else {
      score -= upPower * 0.9;
    }
  }

  if (score >= 5.75) {
    return { type: 'order_up', alone: score >= 9.6 };
  }
  return { type: 'pass' };
}

export function decideBotBid2(
  state: EuchreState,
  seat: EuchreSeat
): { type: 'pass' } | { type: 'call'; suit: EuchreSuit; alone: boolean } {
  const candidates = EUCHRE_SUITS.filter((s) => s !== state.turnedDownSuit);
  const hand = state.hands[seat];
  let bestSuit = candidates[0];
  let bestScore = -Infinity;

  for (const suit of candidates) {
    const score = scoreHandForSuit(hand, suit);
    if (score > bestScore) {
      bestScore = score;
      bestSuit = suit;
    }
  }

  const forced = seat === state.dealer && state.options.stickTheDealer && state.biddingPassCount >= 3;
  if (forced || bestScore >= 5.55) {
    return { type: 'call', suit: bestSuit, alone: bestScore >= 9.6 };
  }
  return { type: 'pass' };
}

export function decideBotPlay(state: EuchreState, seat: EuchreSeat): PlayingCard {
  const hand = state.hands[seat];
  const ledSuit = getCurrentLedSuit(state);
  const legal = getLegalPlays(hand, ledSuit, state.trump);
  if (legal.length === 1) return legal[0];

  const trump = state.trump;
  const myTeam = getSeatTeam(seat);

  // Leading a trick
  if (state.currentTrick.length === 0 || !ledSuit) {
    const rightBower = legal.find((c) => isRightBower(c, trump));
    if (rightBower && state.makerTeam === myTeam) {
      return rightBower;
    }

    // Off-suit Ace is usually a prime lead
    const offAces = legal.filter(
      (c) => getEffectiveSuit(c, trump) !== trump && getNaturalRankValue(c) === 14
    );
    if (offAces.length > 0) {
      return offAces[0];
    }

    // Lead strongest off-suit card, or trump if holding >= 3 trumps as maker
    const offSuitCards = legal
      .filter((c) => getEffectiveSuit(c, trump) !== trump)
      .sort((a, b) => getNaturalRankValue(b) - getNaturalRankValue(a));

    const trumps = legal
      .filter((c) => getEffectiveSuit(c, trump) === trump)
      .sort((a, b) => getCardTrickPower(b, trump, trump) - getCardTrickPower(a, trump, trump));

    if (state.makerTeam === myTeam && trumps.length >= 3) {
      return trumps[0];
    }
    if (offSuitCards.length > 0) {
      return offSuitCards[0];
    }
    return trumps[0] ?? legal[0];
  }

  // Following in a trick
  const bestSoFar = getTrickWinningPlay(state.currentTrick, trump)!;
  const bestPower = getCardTrickPower(bestSoFar.card, trump, ledSuit);
  const partnerWinning = getSeatTeam(bestSoFar.seat) === myTeam;
  const requiredPlays = state.sittingOutSeat ? 3 : 4;
  const isLastToPlay = state.currentTrick.length === requiredPlays - 1;

  const winningOptions = legal
    .filter((c) => getCardTrickPower(c, trump, ledSuit) > bestPower)
    .sort((a, b) => getCardTrickPower(a, trump, ledSuit) - getCardTrickPower(b, trump, ledSuit));

  const losingOptions = [...legal].sort(
    (a, b) => getCardTrickPower(a, trump, ledSuit) - getCardTrickPower(b, trump, ledSuit)
  );

  if (partnerWinning) {
    // If partner is safely winning or last to act, never over-trump or waste a high card on partner
    const partnerCardStrong =
      bestPower >= 214 ||
      (getEffectiveSuit(bestSoFar.card, trump) === ledSuit && getNaturalRankValue(bestSoFar.card) === 14);
    if (isLastToPlay || partnerCardStrong || winningOptions.length === 0) {
      return losingOptions[0];
    }
    // Second-last seat and partner only holds a vulnerable low card: only overtake with non-trump Ace
    const nonTrumpAceWinner = winningOptions.find(
      (c) => getEffectiveSuit(c, trump) !== trump && getNaturalRankValue(c) === 14
    );
    return nonTrumpAceWinner ?? losingOptions[0];
  }

  // Opponent currently leads the trick
  if (winningOptions.length > 0) {
    if (isLastToPlay) {
      // Win as cheaply as possible!
      return winningOptions[0];
    }
    // Mid-trick: prefer winning cheaply with non-bower if available, or strongest if ace/right
    const nonBowerWin = winningOptions.find((c) => !isBower(c, trump));
    return nonBowerWin ?? winningOptions[0];
  }

  // Cannot beat current high card: discard lowest value card (preferring weak off-suit singletons)
  return decideBotDiscard(legal, trump);
}
