import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyClassicDrawTile,
  applyClassicPassTurn,
  applyClassicPlayTile,
  createClassicDominoMatch,
  getClassicOpenEndSum,
  getLegalClassicMoves,
  isSpinnerUnlocked,
} from './classicDominoEngine';

function makeRng(seed = 7): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('Draw dominoes deals 7 tiles each on double-6 and leaves 14 in boneyard', () => {
  const s = createClassicDominoMatch('draw', 'double-6', makeRng(1));
  assert.equal(s.hands.south.length, 7);
  assert.equal(s.hands.north.length, 7);
  assert.equal(s.boneyard.length, 14);
  assert.equal(s.phase, 'playing');
});

test('Block dominoes disallows drawing from boneyard', () => {
  const s = createClassicDominoMatch('block', 'double-6', makeRng(3));
  assert.throws(() => applyClassicDrawTile(s, s.turnSeat), /disabled/);
});

test('All Fives scores multiples of 5 immediately and unlocks spinner arms after left and right fill', () => {
  let s = createClassicDominoMatch('all-fives', 'double-6', makeRng(9));
  s = {
    ...s,
    turnSeat: 'south',
    hands: {
      south: [
        { id: 'd-5-5', a: 5, b: 5 },
        { id: 'd-5-0', a: 5, b: 0 },
        { id: 'd-5-2', a: 5, b: 2 },
      ],
      north: [
        { id: 'd-5-4', a: 5, b: 4 },
        { id: 'd-1-1', a: 1, b: 1 },
      ],
    },
    boneyard: [],
  };

  // Opening [5|5] scores 10
  s = applyClassicPlayTile(s, 'south', 'd-5-5', 'left');
  assert.equal(s.scores.south, 10);
  assert.equal(getClassicOpenEndSum(s), 10);
  assert.equal(isSpinnerUnlocked(s), false);

  // North plays [5|4] on left -> ends are 4 + 10 (center double) = 14 (no score)
  s = applyClassicPlayTile(s, 'north', 'd-5-4', 'left');
  assert.equal(getClassicOpenEndSum(s), 14);
  assert.equal(s.scores.north, 0);
  assert.equal(isSpinnerUnlocked(s), false);

  // South plays [5|0] on right -> ends are 4 + 0 = 4; spinner now unlocks!
  s = applyClassicPlayTile(s, 'south', 'd-5-0', 'right');
  assert.equal(isSpinnerUnlocked(s), true);
  assert.equal(getClassicOpenEndSum(s), 4);

  // Verify north has no moves -> pass; south plays [5|2] on top arm
  const southMoves = getLegalClassicMoves({ ...s, turnSeat: 'south' }, 'south');
  assert.ok(southMoves.some((m) => m.arm === 'top' && m.tileId === 'd-5-2'));
});

test('Consecutive passes end a blocked round and award difference to lower pip hand', () => {
  let s = createClassicDominoMatch('block', 'double-6', makeRng(5));
  s = {
    ...s,
    centerTile: { id: 'd-6-6', a: 6, b: 6 },
    centerPlayedBy: 'south',
    turnSeat: 'south',
    hands: {
      south: [{ id: 'd-1-0', a: 1, b: 0 }],
      north: [{ id: 'd-2-3', a: 2, b: 3 }],
    },
    boneyard: [],
  };

  s = applyClassicPassTurn(s, 'south');
  s = applyClassicPassTurn(s, 'north');
  assert.equal(s.phase, 'round_complete');
  assert.equal(s.lastRoundSummary?.winnerSeat, 'south');
  assert.equal(s.scores.south, 4);
  assert.equal(s.scores.north, 0);
});
