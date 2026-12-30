import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, createJokerCard, type PlayingCard } from './decks';
import {
  DEFAULT_GOLF_OPTIONS,
  evaluateGolfColumnMatch,
  evaluateGolfGrid,
  findBestSwapSlot,
  type GolfGridSlot,
  type GolfOptions,
} from './golfEngine';

const deck = createDeck('standard');

function pickCard(shortRank: string, suit: PlayingCard['suit'] = 'Spades'): PlayingCard {
  const found = deck.find((c) => c.shortRank === shortRank && c.suit === suit);
  if (!found) throw new Error(`Missing card ${shortRank} of ${suit}`);
  return found;
}

function makeGrid(cards: PlayingCard[], faceUpMask?: boolean[]): GolfGridSlot[] {
  return cards.map((card, idx) => ({
    card,
    faceUp: faceUpMask ? Boolean(faceUpMask[idx]) : true,
  }));
}

const joker1 = createJokerCard('standard', 1);
const joker2 = createJokerCard('standard', 2);

test('evaluateGolfColumnMatch handles exact triples vs Wild Jokers accurately', () => {
  const sevenS = pickCard('7', 'Spades');
  const sevenH = pickCard('7', 'Hearts');
  const eightC = pickCard('8', 'Clubs');

  // Non-wild: 7 + 7 + Joker does NOT match
  assert.deepEqual(
    evaluateGolfColumnMatch([sevenS, sevenH, joker1], { wildJokers: false }),
    { matched: false, matchedRank: null }
  );
  // Non-wild: three Jokers still match
  assert.deepEqual(
    evaluateGolfColumnMatch([joker1, joker2, joker1], { wildJokers: false }),
    { matched: true, matchedRank: 'JKR' }
  );

  // Wild: 7 + 7 + Joker matches as 7
  assert.deepEqual(
    evaluateGolfColumnMatch([sevenS, sevenH, joker1], { wildJokers: true }),
    { matched: true, matchedRank: '7' }
  );
  // Wild: 7 + Joker + Joker matches as 7
  assert.deepEqual(
    evaluateGolfColumnMatch([sevenS, joker1, joker2], { wildJokers: true }),
    { matched: true, matchedRank: '7' }
  );
  // Wild: 7 + 8 + Joker does NOT match
  assert.deepEqual(
    evaluateGolfColumnMatch([sevenS, eightC, joker1], { wildJokers: true }),
    { matched: false, matchedRank: null }
  );
});

test('evaluateGolfGrid enforces Wild Jokers and Triple 2s (-6 vs 0) rules cleanly', () => {
  const kS = pickCard('K', 'Spades');
  const aH = pickCard('A', 'Hearts');
  const threeD = pickCard('3', 'Diamonds');

  const twoS = pickCard('2', 'Spades');
  const twoH = pickCard('2', 'Hearts');
  const twoC = pickCard('2', 'Clubs');
  const qS = pickCard('Q', 'Spades');
  const qH = pickCard('Q', 'Hearts');

  // Col 0: [2, 2, 2]
  // Col 1: [Q, Q, JKR]
  // Col 2: [K, A, 3] => 0 + 1 + 3 = 4
  const grid = makeGrid([
    twoS, qS, kS,
    twoH, qH, aH,
    twoC, joker1, threeD,
  ]);

  // 1. Default rules: Col 0 cancels (0), Col 1 does NOT cancel (10+10-2 = 18), Col 2 = 4 => 22
  const defaultEval = evaluateGolfGrid(grid, DEFAULT_GOLF_OPTIONS);
  assert.deepEqual(defaultEval.cancelledColumns, [true, false, false]);
  assert.deepEqual(defaultEval.columnScores, [0, 18, 4]);
  assert.equal(defaultEval.visibleScore, 22);

  // 2. Wild Jokers ON, Triple 2s default (0): Col 0 = 0, Col 1 cancels via Wild Joker (0), Col 2 = 4 => 4
  const wildOnlyEval = evaluateGolfGrid(grid, {
    twosMinusTwo: true,
    wildJokers: true,
    keepTripleTwos: false,
  });
  assert.deepEqual(wildOnlyEval.cancelledColumns, [true, true, false]);
  assert.deepEqual(wildOnlyEval.columnScores, [0, 0, 4]);
  assert.equal(wildOnlyEval.visibleScore, 4);

  // 3. Wild Jokers ON + Triple 2s Stack (-6): Col 0 = -6 (not cancelled), Col 1 = 0 (cancelled), Col 2 = 4 => -2
  const bothEval = evaluateGolfGrid(grid, {
    twosMinusTwo: true,
    wildJokers: true,
    keepTripleTwos: true,
  });
  assert.deepEqual(bothEval.cancelledColumns, [false, true, false]);
  assert.deepEqual(bothEval.columnScores, [-6, 0, 4]);
  assert.equal(bothEval.visibleScore, -2);

  // 4. If 2s = +2, keepTripleTwos does NOT turn triple 2s into +6 — they cancel to 0
  const plusTwoEval = evaluateGolfGrid(grid, {
    twosMinusTwo: false,
    wildJokers: true,
    keepTripleTwos: true,
  });
  assert.deepEqual(plusTwoEval.cancelledColumns, [true, true, false]);
  assert.deepEqual(plusTwoEval.columnScores, [0, 0, 4]);
  assert.equal(plusTwoEval.visibleScore, 4);

  // 5. Wild Joker completing a column of 2s ([2, 2, JKR]) also keeps -6 when keepTripleTwos is true
  const wildTwoGrid = makeGrid([
    twoS, kS, kS,
    twoH, kS, kS,
    joker1, kS, kS,
  ]);
  const wildTwoStackEval = evaluateGolfGrid(wildTwoGrid, {
    twosMinusTwo: true,
    wildJokers: true,
    keepTripleTwos: true,
  });
  assert.equal(wildTwoStackEval.cancelledColumns[0], false);
  assert.equal(wildTwoStackEval.columnScores[0], -6);
});

test('Golf bot AI prioritizes Wild Joker column completion and Triple 2s (-6) stacks', () => {
  const twoS = pickCard('2', 'Spades');
  const twoH = pickCard('2', 'Hearts');
  const twoC = pickCard('2', 'Clubs');
  const qS = pickCard('Q', 'Spades');
  const qH = pickCard('Q', 'Hearts');
  const jD = pickCard('J', 'Diamonds');
  const kS = pickCard('K', 'Spades');
  const fourC = pickCard('4', 'Clubs');

  // Col 0 has [Q, Q, J(10)], Col 1 has [K, 4, K], Col 2 has [K, K, K] (cancelled)
  const gridForWild = makeGrid([
    qS, kS, kS,
    qH, fourC, kS,
    jD, kS, kS,
  ]);
  const wildOpts: GolfOptions = {
    ...DEFAULT_GOLF_OPTIONS,
    includeJokers: true,
    wildJokers: true,
  };
  const wildSwap = findBestSwapSlot(gridForWild, joker1, wildOpts, false);
  assert.equal(wildSwap.slotIndex, 6);
  assert.equal(wildSwap.completesColumn, true);

  // Col 0 has [2, 2, Q(10)], Col 1 has [4, 4, 4] (cancelled), Col 2 has [K, K, K] (cancelled)
  const gridForTwos = makeGrid([
    twoS, fourC, kS,
    twoH, fourC, kS,
    qS, fourC, kS,
  ]);
  const tripleTwosOpts: GolfOptions = {
    ...DEFAULT_GOLF_OPTIONS,
    twosMinusTwo: true,
    keepTripleTwos: true,
  };
  const twoSwap = findBestSwapSlot(gridForTwos, twoC, tripleTwosOpts, false);
  assert.equal(twoSwap.slotIndex, 6);
  assert.equal(twoSwap.completesColumn, true);
  assert.ok(twoSwap.gain > 10);
});
