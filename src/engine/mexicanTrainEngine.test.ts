import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MT_SEAT_ORDER,
  applyMtDrawTile,
  applyMtPassTurn,
  applyMtPlayTile,
  createMexicanTrainMatch,
  decideMtBotMove,
  getEligibleMtTrains,
  getLegalMtMoves,
  getMtHandSizeForSet,
  getMtPlacementDisplayPips,
  getTrainOpenPip,
  startNextMexicanTrainRound,
  type MtState,
} from './mexicanTrainEngine';

function makeSeededRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('setup conserves all tiles for double-12, double-9, and double-6', () => {
  const cases = [
    { setId: 'double-12' as const, total: 91, maxPip: 12 },
    { setId: 'double-9' as const, total: 55, maxPip: 9 },
    { setId: 'double-6' as const, total: 28, maxPip: 6 },
  ];

  for (const { setId, total, maxPip } of cases) {
    const state = createMexicanTrainMatch({ setId }, makeSeededRng(100));
    assert.equal(state.enginePip, maxPip);
    assert.equal(state.engineTile.a, maxPip);
    assert.equal(state.engineTile.b, maxPip);
    const handSize = getMtHandSizeForSet(setId);
    let dealtCount = 0;
    const seen = new Set<string>([state.engineTile.id]);
    for (const seat of MT_SEAT_ORDER) {
      assert.equal(state.hands[seat].length, handSize);
      assert.equal(state.handCounts[seat], handSize);
      dealtCount += state.hands[seat].length;
      for (const tile of state.hands[seat]) {
        assert.equal(seen.has(tile.id), false);
        seen.add(tile.id);
      }
    }
    for (const tile of state.boneyard) {
      assert.equal(seen.has(tile.id), false);
      seen.add(tile.id);
    }
    assert.equal(1 + dealtCount + state.boneyard.length, total);
    assert.equal(state.boneyardCount, state.boneyard.length);
  }
});

test('playing a double requires follow-up on that train and restricts other seats until satisfied', () => {
  const base = createMexicanTrainMatch({ setId: 'double-6' }, makeSeededRng(7));
  const custom: MtState = {
    ...base,
    enginePip: 6,
    engineTile: { id: '6-6', a: 6, b: 6 },
    turnSeat: 'south',
    hands: {
      south: [
        { id: '6-3', a: 6, b: 3 },
        { id: '3-3', a: 3, b: 3 },
        { id: '3-1', a: 3, b: 1 },
        { id: '5-4', a: 5, b: 4 },
      ],
      west: [
        { id: '6-5', a: 6, b: 5 },
        { id: '3-2', a: 3, b: 2 },
      ],
      north: [{ id: '6-4', a: 6, b: 4 }],
      east: [{ id: '6-2', a: 6, b: 2 }],
    },
    handCounts: { south: 4, west: 2, north: 1, east: 1 },
    boneyard: [{ id: '0-0', a: 0, b: 0 }],
    boneyardCount: 1,
  };

  const s1 = applyMtPlayTile(custom, 'south', '6-3', 'south');
  assert.equal(s1.turnSeat, 'west');
  assert.equal(getTrainOpenPip(s1.trains.south, 6), 3);

  // Check orientation alignment helper
  const orient = getMtPlacementDisplayPips(s1.trains.south[0], 6);
  assert.deepEqual(orient, { leftPip: 6, rightPip: 3 });

  // Jump turn back to south to test laying double 3-3 on south train
  const s2Setup: MtState = { ...s1, turnSeat: 'south', markers: { ...s1.markers, south: true } };
  const s2 = applyMtPlayTile(s2Setup, 'south', '3-3', 'south');
  assert.equal(s2.turnSeat, 'south', 'Player who plays a double keeps turn for follow-up');
  assert.equal(s2.markers.south, false, 'Playing on own train clears open marker');
  assert.deepEqual(s2.pendingDouble, { trainId: 'south', pip: 3, playedBy: 'south' });
  assert.deepEqual(getEligibleMtTrains(s2, 'south'), ['south']);

  // Cover the double with 3-1
  const s3 = applyMtPlayTile(s2, 'south', '3-1', 'south');
  assert.equal(s3.pendingDouble, null);
  assert.equal(s3.turnSeat, 'west');
  assert.equal(getTrainOpenPip(s3.trains.south, 6), 1);

  // If south instead drew & passed, west is forced onto pendingDouble train
  const sDraw = applyMtDrawTile(s2, 'south');
  const sPass = applyMtPassTurn(sDraw, 'south');
  assert.equal(sPass.markers.south, true);
  assert.equal(sPass.turnSeat, 'west');
  assert.deepEqual(getEligibleMtTrains(sPass, 'west'), ['south']);
  const westMoves = getLegalMtMoves(sPass, 'west');
  assert.equal(westMoves.length, 1);
  assert.equal(westMoves[0].tileId, '3-2');
  assert.equal(westMoves[0].trainId, 'south');
});

test('cannot pass before drawing when boneyard is non-empty', () => {
  const base = createMexicanTrainMatch({ setId: 'double-6' }, makeSeededRng(12));
  assert.throws(() => applyMtPassTurn(base, 'south'), /must draw/i);
});

test('blocked round ends after 4 consecutive passes with empty boneyard and honors doubleBlankFifty', () => {
  const base = createMexicanTrainMatch(
    { setId: 'double-6', doubleBlankFifty: true },
    makeSeededRng(3)
  );
  let state: MtState = {
    ...base,
    enginePip: 6,
    boneyard: [],
    boneyardCount: 0,
    hands: {
      south: [{ id: '0-0', a: 0, b: 0 }],
      west: [{ id: '1-2', a: 1, b: 2 }],
      north: [{ id: '2-3', a: 2, b: 3 }],
      east: [{ id: '4-4', a: 4, b: 4 }],
    },
    handCounts: { south: 1, west: 1, north: 1, east: 1 },
  };

  for (let i = 0; i < 4; i += 1) {
    state = applyMtPassTurn(state, state.turnSeat);
  }
  assert.equal(state.phase, 'round_complete');
  assert.equal(state.lastRoundSummary?.blocked, true);
  assert.equal(state.lastRoundSummary?.winnerSeat, 'west');
  assert.equal(state.scores.south, 50);
  assert.equal(state.scores.west, 3);
  assert.equal(state.scores.north, 5);
  assert.equal(state.scores.east, 8);
});

test('going out ends round immediately and advances engine countdown to match_complete', () => {
  const base = createMexicanTrainMatch({ setId: 'double-6' }, makeSeededRng(9));
  const roundZero: MtState = {
    ...base,
    enginePip: 0,
    engineTile: { id: '0-0', a: 0, b: 0 },
    hands: {
      south: [{ id: '0-4', a: 0, b: 4 }],
      west: [{ id: '1-5', a: 1, b: 5 }],
      north: [{ id: '2-2', a: 2, b: 2 }],
      east: [{ id: '3-1', a: 3, b: 1 }],
    },
    handCounts: { south: 1, west: 1, north: 1, east: 1 },
  };

  const finished = applyMtPlayTile(roundZero, 'south', '0-4', 'mexican');
  assert.equal(finished.phase, 'match_complete');
  assert.equal(finished.scores.south, 0);
  assert.equal(finished.scores.west, 6);
  assert.equal(finished.scores.north, 4);
  assert.equal(finished.scores.east, 4);
});

test('deterministic bot-only full double-6 match plays to completion', () => {
  const rng = makeSeededRng(2026);
  let state = createMexicanTrainMatch({ setId: 'double-6' }, rng);
  let safety = 0;

  while (state.phase !== 'match_complete' && safety < 2500) {
    safety += 1;
    if (state.phase === 'round_complete') {
      const prevEngine = state.enginePip;
      state = startNextMexicanTrainRound(state, rng);
      assert.equal(state.enginePip, prevEngine - 1);
      continue;
    }
    const action = decideMtBotMove(state, state.turnSeat);
    if (action.kind === 'play') {
      state = applyMtPlayTile(state, state.turnSeat, action.tileId, action.trainId);
    } else if (action.kind === 'draw') {
      state = applyMtDrawTile(state, state.turnSeat);
    } else {
      state = applyMtPassTurn(state, state.turnSeat);
    }
  }

  assert.equal(state.phase, 'match_complete');
  assert.equal(state.enginePip, 0);
  assert.ok(safety < 2500, 'Match should conclude cleanly without looping');
});
