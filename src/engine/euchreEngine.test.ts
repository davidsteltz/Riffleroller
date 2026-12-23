import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, type PlayingCard } from './decks';
import {
  EUCHRE_SEAT_ORDER,
  bidRound1,
  bidRound2,
  collectCompletedTrick,
  createEuchreMatch,
  decideBotBid1,
  decideBotBid2,
  decideBotDiscard,
  decideBotPlay,
  discardDealerCard,
  getCardTrickPower,
  getEffectiveSuit,
  getLegalPlays,
  getTrickWinningPlay,
  isLeftBower,
  isRightBower,
  playEuchreCard,
  sortEuchreHand,
  startNextHand,
  type EuchreState,
} from './euchreEngine';

function makeSeededRng(seed = 1234): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function collectAllCardIds(state: EuchreState): string[] {
  const ids: string[] = [];
  for (const seat of EUCHRE_SEAT_ORDER) {
    for (const c of state.hands[seat]) ids.push(c.id);
  }
  for (const c of state.kitty) ids.push(c.id);
  if (state.upcard) ids.push(state.upcard.id);
  for (const p of state.currentTrick) ids.push(p.card.id);
  for (const t of state.completedTricks) {
    for (const p of t.plays) ids.push(p.card.id);
  }
  return ids;
}

function cardById(id: string): PlayingCard {
  const found = createDeck('euchre').find((c) => c.id === id);
  assert.ok(found, `Missing euchre card ${id}`);
  return found;
}

test('Right and Left Bowers resolve effective suit, hierarchy, and follow-suit rules accurately', () => {
  const jackSpades = cardById('euc-spades-j');
  const jackClubs = cardById('euc-clubs-j');
  const aceSpades = cardById('euc-spades-a');
  const aceClubs = cardById('euc-clubs-a');
  const kingSpades = cardById('euc-spades-k');
  const nineHearts = cardById('euc-hearts-9');

  // Spades trump -> J♠ is Right Bower, J♣ is Left Bower (effective suit Spades!)
  assert.equal(isRightBower(jackSpades, 'Spades'), true);
  assert.equal(isLeftBower(jackClubs, 'Spades'), true);
  assert.equal(getEffectiveSuit(jackClubs, 'Spades'), 'Spades');

  assert.ok(
    getCardTrickPower(jackSpades, 'Spades', 'Hearts') >
      getCardTrickPower(jackClubs, 'Spades', 'Hearts')
  );
  assert.ok(
    getCardTrickPower(jackClubs, 'Spades', 'Hearts') >
      getCardTrickPower(aceSpades, 'Spades', 'Hearts')
  );
  assert.ok(
    getCardTrickPower(aceSpades, 'Spades', 'Hearts') >
      getCardTrickPower(kingSpades, 'Spades', 'Hearts')
  );

  // Follow-suit rule: Spades led when Spades is trump -> player holding J♣ and A♣ MUST play J♣
  const hand = [jackClubs, aceClubs, nineHearts];
  const legalOnSpades = getLegalPlays(hand, 'Spades', 'Spades');
  assert.deepEqual(
    legalOnSpades.map((c) => c.id),
    ['euc-clubs-j']
  );

  // Follow-suit rule: Clubs led when Spades is trump -> J♣ is NOT a Club, so A♣ is the only Club!
  const legalOnClubs = getLegalPlays(hand, 'Clubs', 'Spades');
  assert.deepEqual(
    legalOnClubs.map((c) => c.id),
    ['euc-clubs-a']
  );

  // Trick winner check: Left Bower beats Ace of trump and off-suit Ace
  const winner = getTrickWinningPlay(
    [
      { seat: 'west', card: aceSpades },
      { seat: 'north', card: jackClubs },
      { seat: 'east', card: nineHearts },
      { seat: 'south', card: kingSpades },
    ],
    'Spades'
  );
  assert.equal(winner?.seat, 'north');

  // Hand sorting places trump cards first (Right -> Left -> A..9)
  const sorted = sortEuchreHand([nineHearts, aceSpades, jackClubs, jackSpades], 'Spades');
  assert.deepEqual(
    sorted.slice(0, 3).map((c) => c.id),
    ['euc-spades-j', 'euc-clubs-j', 'euc-spades-a']
  );
});

test('Round 1 order-up, dealer pickup/discard, and conservation of 24 cards', () => {
  let state = createEuchreMatch({ initialDealer: 'east', rng: makeSeededRng(77) });
  assert.equal(state.phase, 'bidding_r1');
  assert.equal(state.turnSeat, 'south');
  assert.equal(collectAllCardIds(state).length, 24);
  assert.equal(new Set(collectAllCardIds(state)).size, 24);

  const upcard = state.upcard!;
  // South passes, West orders it up to East (dealer)
  state = bidRound1(state, 'south', { type: 'pass' });
  assert.equal(state.turnSeat, 'west');
  state = bidRound1(state, 'west', { type: 'order_up', alone: false });

  assert.equal(state.phase, 'dealer_discard');
  assert.equal(state.turnSeat, 'east');
  assert.equal(state.trump, upcard.suit);
  assert.equal(state.hands.east.length, 6);
  assert.equal(state.upcard, null);

  const discardCard = state.hands.east[state.hands.east.length - 1];
  state = discardDealerCard(state, 'east', discardCard.id);
  assert.equal(state.phase, 'playing');
  assert.equal(state.hands.east.length, 5);
  assert.equal(state.kitty.length, 4);
  assert.equal(state.turnSeat, 'south');
  assert.equal(new Set(collectAllCardIds(state)).size, 24);
});

test('Round 2 Stick the Dealer enforces selection, while throw-in advances dealer when disabled', () => {
  // With stickTheDealer: true
  let stickState = createEuchreMatch({
    initialDealer: 'east',
    options: { stickTheDealer: true },
    rng: makeSeededRng(10),
  });
  for (const seat of ['south', 'west', 'north', 'east'] as const) {
    stickState = bidRound1(stickState, seat, { type: 'pass' });
  }
  assert.equal(stickState.phase, 'bidding_r2');
  assert.ok(stickState.turnedDownSuit);
  for (const seat of ['south', 'west', 'north'] as const) {
    stickState = bidRound2(stickState, seat, { type: 'pass' });
  }
  assert.equal(stickState.turnSeat, 'east');

  // Dealer cannot pass when stuck
  const afterIllegalPass = bidRound2(stickState, 'east', { type: 'pass' });
  assert.equal(afterIllegalPass.phase, 'bidding_r2');
  assert.equal(afterIllegalPass.turnSeat, 'east');

  // Calling the turned-down suit is rejected
  const afterInvalidCall = bidRound2(stickState, 'east', {
    type: 'call',
    suit: stickState.turnedDownSuit!,
  });
  assert.equal(afterInvalidCall.phase, 'bidding_r2');

  // Calling any other suit starts play
  const validSuit = (['Spades', 'Hearts', 'Clubs', 'Diamonds'] as const).find(
    (s) => s !== stickState.turnedDownSuit
  )!;
  const started = bidRound2(stickState, 'east', { type: 'call', suit: validSuit });
  assert.equal(started.phase, 'playing');
  assert.equal(started.trump, validSuit);

  // With stickTheDealer: false -> 4 passes in Round 2 triggers misdeal & rotates dealer
  let throwState = createEuchreMatch({
    initialDealer: 'east',
    options: { stickTheDealer: false },
    rng: makeSeededRng(20),
  });
  for (const seat of ['south', 'west', 'north', 'east'] as const) {
    throwState = bidRound1(throwState, seat, { type: 'pass' });
  }
  for (const seat of ['south', 'west', 'north', 'east'] as const) {
    throwState = bidRound2(throwState, seat, { type: 'pass' }, makeSeededRng(21));
  }
  assert.equal(throwState.handNumber, 2);
  assert.equal(throwState.dealer, 'south');
  assert.equal(throwState.phase, 'bidding_r1');
  assert.equal(throwState.lastHandSummary?.outcome, 'misdeal');
});

test('Going Alone skips partner on tricks and awards 4 points for a 5-trick sweep', () => {
  let state = createEuchreMatch({ initialDealer: 'west', rng: makeSeededRng(55) });
  // Construct deterministic Spades monster hand for South going alone
  state = {
    ...state,
    phase: 'bidding_r2',
    turnSeat: 'south',
    turnedDownSuit: 'Hearts',
    biddingPassCount: 2,
    hands: {
      south: [
        cardById('euc-spades-j'),
        cardById('euc-clubs-j'),
        cardById('euc-spades-a'),
        cardById('euc-spades-k'),
        cardById('euc-spades-q'),
      ],
      west: [
        cardById('euc-spades-10'),
        cardById('euc-hearts-9'),
        cardById('euc-hearts-10'),
        cardById('euc-clubs-9'),
        cardById('euc-diamonds-9'),
      ],
      north: [
        cardById('euc-hearts-j'),
        cardById('euc-hearts-q'),
        cardById('euc-clubs-10'),
        cardById('euc-diamonds-10'),
        cardById('euc-diamonds-q'),
      ],
      east: [
        cardById('euc-spades-9'),
        cardById('euc-hearts-k'),
        cardById('euc-hearts-a'),
        cardById('euc-clubs-q'),
        cardById('euc-diamonds-a'),
      ],
    },
  };

  state = bidRound2(state, 'south', { type: 'call', suit: 'Spades', alone: true });
  assert.equal(state.phase, 'playing');
  assert.equal(state.aloneSeat, 'south');
  assert.equal(state.sittingOutSeat, 'north');
  // North sits out (partner of South), West is left of South, East is dealer's opposite -> West is left of West? Dealer was West, so next active seat after West is North -> skipped -> East!
  assert.equal(state.turnSeat, 'east');

  for (let trick = 0; trick < 5; trick++) {
    assert.equal(state.phase, 'playing');
    for (let step = 0; step < 3; step++) {
      const seat = state.turnSeat;
      assert.notEqual(seat, 'north', 'Partner must sit out during lone hand');
      const card =
        seat === 'south'
          ? state.hands.south[0]
          : decideBotPlay(state, seat);
      state = playEuchreCard(state, seat, card.id);
    }
    assert.equal(state.phase, 'trick_complete');
    assert.equal(state.currentTrick.length, 3);
    state = collectCompletedTrick(state);
  }

  assert.equal(state.phase, 'hand_complete');
  assert.equal(state.scores.us, 4);
  assert.equal(state.lastHandSummary?.outcome, 'lone_march');
  assert.equal(state.lastHandSummary?.pointsAwarded, 4);
});

test('Full AI match plays deterministically to target score of 10 with zero deadlocks', () => {
  const rng = makeSeededRng(2027);
  let state = createEuchreMatch({
    options: { stickTheDealer: true, targetScore: 10 },
    rng,
  });

  let guard = 0;
  while (state.phase !== 'match_complete' && guard < 2000) {
    guard++;
    if (state.phase === 'bidding_r1') {
      const decision = decideBotBid1(state, state.turnSeat);
      state = bidRound1(state, state.turnSeat, decision);
    } else if (state.phase === 'dealer_discard') {
      const drop = decideBotDiscard(state.hands[state.dealer], state.trump);
      state = discardDealerCard(state, state.dealer, drop.id);
    } else if (state.phase === 'bidding_r2') {
      const decision = decideBotBid2(state, state.turnSeat);
      state = bidRound2(state, state.turnSeat, decision, rng);
    } else if (state.phase === 'playing') {
      const play = decideBotPlay(state, state.turnSeat);
      state = playEuchreCard(state, state.turnSeat, play.id);
    } else if (state.phase === 'trick_complete') {
      state = collectCompletedTrick(state);
    } else if (state.phase === 'hand_complete') {
      state = startNextHand(state, rng);
    }

    assert.equal(collectAllCardIds(state).length, 24);
    assert.equal(new Set(collectAllCardIds(state)).size, 24);
  }

  assert.equal(state.phase, 'match_complete');
  assert.ok(state.matchWinner === 'us' || state.matchWinner === 'them');
  assert.ok(state.scores[state.matchWinner] >= 10);
});
