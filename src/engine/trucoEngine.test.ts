import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceTrucoTrick,
  calculateEnvidoScore,
  calculateFlorScore,
  callTrucoEnvido,
  callTrucoFlor,
  callTrucoStake,
  createTrucoDeck,
  createTrucoMatch,
  decideTrucoBotAction,
  evaluateTrucoHandWinner,
  getTantosBreakdown,
  getTrucoCardPower,
  hasFlor,
  playTrucoCard,
  respondTrucoEnvido,
  respondTrucoStake,
  type TrucoState,
} from './trucoEngine';
import type { PlayingCard } from './decks';

function card(suit: string, value: number): PlayingCard {
  return {
    id: `esp-${suit.toLowerCase()}-${value}`,
    deckType: 'spanish',
    name: `${value} of ${suit}`,
    shortRank: String(value),
    suit,
    suitSymbol: '✦',
    colorTone: 'gold',
    numericValue: value,
  };
}

test('createTrucoDeck drops 8s and 9s for a 40-card Baraja Española and Chapaco deck', () => {
  const spanish = createTrucoDeck('spanish');
  assert.equal(spanish.length, 40);
  assert.equal(spanish.some((c) => c.numericValue === 8 || c.numericValue === 9), false);
  assert.equal(spanish.every((c) => c.deckType === 'spanish'), true);

  const chapaco = createTrucoDeck('tarija');
  assert.equal(chapaco.length, 40);
  assert.equal(chapaco.some((c) => c.numericValue === 8 || c.numericValue === 9), false);
  assert.equal(chapaco.every((c) => c.deckType === 'tarija'), true);
});

test('Argentine Truco card hierarchy orders Anchos, Sietes, Tres, and Cuatro properly', () => {
  assert.ok(getTrucoCardPower(card('Espadas', 1)) > getTrucoCardPower(card('Bastos', 1)));
  assert.ok(getTrucoCardPower(card('Bastos', 1)) > getTrucoCardPower(card('Espadas', 7)));
  assert.ok(getTrucoCardPower(card('Espadas', 7)) > getTrucoCardPower(card('Oros', 7)));
  assert.ok(getTrucoCardPower(card('Oros', 7)) > getTrucoCardPower(card('Copas', 3)));
  assert.ok(getTrucoCardPower(card('Copas', 3)) > getTrucoCardPower(card('Bastos', 2)));
  assert.ok(getTrucoCardPower(card('Bastos', 2)) > getTrucoCardPower(card('Oros', 1)));
  assert.ok(getTrucoCardPower(card('Oros', 1)) > getTrucoCardPower(card('Espadas', 12)));
  assert.ok(getTrucoCardPower(card('Espadas', 12)) > getTrucoCardPower(card('Espadas', 11)));
  assert.ok(getTrucoCardPower(card('Espadas', 11)) > getTrucoCardPower(card('Espadas', 10)));
  assert.ok(getTrucoCardPower(card('Espadas', 10)) > getTrucoCardPower(card('Copas', 7)));
  assert.ok(getTrucoCardPower(card('Copas', 6)) > getTrucoCardPower(card('Oros', 4)));
});

test('Envido and Flor calculations handle face cards as zero and suited pairs', () => {
  assert.equal(calculateEnvidoScore([card('Oros', 7), card('Oros', 6), card('Copas', 12)]), 33);
  assert.equal(calculateEnvidoScore([card('Oros', 12), card('Oros', 11), card('Copas', 5)]), 20);
  assert.equal(calculateEnvidoScore([card('Oros', 4), card('Copas', 6), card('Bastos', 10)]), 6);
  assert.equal(hasFlor([card('Espadas', 1), card('Espadas', 4), card('Espadas', 12)]), true);
  assert.equal(calculateFlorScore([card('Espadas', 1), card('Espadas', 4), card('Espadas', 12)]), 25);
  assert.equal(hasFlor([card('Espadas', 1), card('Espadas', 4), card('Oros', 12)]), false);
});

test('evaluateTrucoHandWinner handles parda tie-breakers faithfully', () => {
  // Parda first, then 'them' wins second -> 'them'
  assert.equal(
    evaluateTrucoHandWinner(
      [
        { index: 0, leader: 'south', plays: [], winnerSeat: null, winningTeam: 'tie' },
        { index: 1, leader: 'south', plays: [], winnerSeat: 'north', winningTeam: 'them' },
      ],
      'south',
      '1v1'
    ),
    'them'
  );
  // 'us' wins first, parda second -> 'us'
  assert.equal(
    evaluateTrucoHandWinner(
      [
        { index: 0, leader: 'south', plays: [], winnerSeat: 'south', winningTeam: 'us' },
        { index: 1, leader: 'south', plays: [], winnerSeat: null, winningTeam: 'tie' },
      ],
      'south',
      '1v1'
    ),
    'us'
  );
  // Split then parda -> first trick winner
  assert.equal(
    evaluateTrucoHandWinner(
      [
        { index: 0, leader: 'south', plays: [], winnerSeat: 'north', winningTeam: 'them' },
        { index: 1, leader: 'north', plays: [], winnerSeat: 'south', winningTeam: 'us' },
        { index: 2, leader: 'south', plays: [], winnerSeat: null, winningTeam: 'tie' },
      ],
      'south',
      '1v1'
    ),
    'them'
  );
});

test('Envido -> Real Envido -> Quiero awards 5 points to highest dealt hand', () => {
  let state = createTrucoMatch({ format: '1v1', targetScore: 30, florEnabled: false }, () => 0.25);
  state = {
    ...state,
    mano: 'south',
    turnSeat: 'south',
    dealtHands: {
      south: [card('Oros', 7), card('Oros', 6), card('Copas', 4)],
      north: [card('Espadas', 5), card('Espadas', 3), card('Bastos', 2)],
      west: [],
      east: [],
    },
    hands: {
      south: [card('Oros', 7), card('Oros', 6), card('Copas', 4)],
      north: [card('Espadas', 5), card('Espadas', 3), card('Bastos', 2)],
      west: [],
      east: [],
    },
  };
  state = callTrucoEnvido(state, 'south', 'envido');
  assert.equal(state.phase, 'awaiting_envido');
  state = callTrucoEnvido(state, 'north', 'real_envido');
  assert.equal(state.envido?.acceptPoints, 5);
  assert.equal(state.envido?.declinePoints, 2);
  state = respondTrucoEnvido(state, 'south', true);
  assert.equal(state.scores.us, 5);
  assert.equal(state.envidoDone, true);
  assert.equal(state.phase, 'playing');
});

test('Truco -> Retruco -> No Quiero awards 2 points to raising team', () => {
  let state = createTrucoMatch({ format: '1v1', targetScore: 30, florEnabled: false }, () => 0.1);
  state = { ...state, turnSeat: 'south', mano: 'south' };
  state = callTrucoStake(state, 'south');
  assert.equal(state.pendingTrucoLevel, 1);
  state = callTrucoStake(state, 'north');
  assert.equal(state.pendingTrucoLevel, 2);
  state = respondTrucoStake(state, 'south', false);
  assert.equal(state.phase, 'hand_complete');
  assert.equal(state.scores.them, 2);
});

test('Tantos breakdown splits 30-point match into 15 Malas and 15 Buenas', () => {
  assert.deepEqual(getTantosBreakdown(7, 30), {
    label: 'Malas',
    displayPoints: 7,
    maxHalf: 15,
    squares: [5, 2, 0],
  });
  assert.deepEqual(getTantosBreakdown(21, 30), {
    label: 'Buenas',
    displayPoints: 6,
    maxHalf: 15,
    squares: [5, 1, 0],
  });
});

test('Deterministic bot play completes a full Truco hand cleanly', () => {
  let state: TrucoState = createTrucoMatch({ format: '1v1', targetScore: 30, florEnabled: true }, () => 0.42);
  let steps = 0;
  while (state.phase !== 'hand_complete' && state.phase !== 'match_complete' && steps < 40) {
    steps++;
    if (state.phase === 'trick_complete') {
      state = advanceTrucoTrick(state);
      continue;
    }
    const actor =
      state.phase === 'playing'
        ? state.turnSeat
        : state.responseTeam === 'us'
          ? 'south'
          : 'north';
    const act = decideTrucoBotAction(state, actor, () => 0.5);
    assert.ok(act);
    if (act.kind === 'flor') state = callTrucoFlor(state, actor);
    else if (act.kind === 'envido') state = callTrucoEnvido(state, actor, act.callType);
    else if (act.kind === 'envido_respond') state = respondTrucoEnvido(state, actor, act.accepted);
    else if (act.kind === 'truco_call') state = callTrucoStake(state, actor);
    else if (act.kind === 'truco_respond') state = respondTrucoStake(state, actor, act.accepted);
    else if (act.kind === 'play') state = playTrucoCard(state, actor, act.cardId);
  }
  assert.ok(state.phase === 'hand_complete' || state.phase === 'match_complete');
  assert.ok(state.scores.us + state.scores.them > 0);
});
