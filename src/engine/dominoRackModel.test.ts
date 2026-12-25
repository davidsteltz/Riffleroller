import test from 'node:test';
import assert from 'node:assert/strict';
import { createDominoSet } from './dominoEngine';
import {
  applyCustomTileOrder,
  computeRackViewDimensions,
  formatRackTurnStatus,
  groupRackTilesWithDoublesFirst,
  moveRackOrderItem,
  nudgeRackOrderByTileId,
  sortRackTilesByPips,
  splitRackIntoRows,
} from './dominoRackModel';

const SAMPLE_HAND = [
  { id: 'dom-4-6', a: 4, b: 6 },
  { id: 'dom-0-1', a: 0, b: 1 },
  { id: 'dom-3-3', a: 3, b: 3 },
  { id: 'dom-6-6', a: 6, b: 6 },
  { id: 'dom-1-5', a: 1, b: 5 },
];

test('sortRackTilesByPips and groupRackTilesWithDoublesFirst order domino hands cleanly', () => {
  const byPips = sortRackTilesByPips(SAMPLE_HAND);
  assert.deepEqual(byPips, ['dom-0-1', 'dom-3-3', 'dom-1-5', 'dom-4-6', 'dom-6-6']);

  const doublesFirst = groupRackTilesWithDoublesFirst(SAMPLE_HAND);
  assert.deepEqual(doublesFirst, ['dom-6-6', 'dom-3-3', 'dom-4-6', 'dom-1-5', 'dom-0-1']);

  const reordered = applyCustomTileOrder(SAMPLE_HAND, doublesFirst);
  assert.deepEqual(
    reordered.map((t) => t.id),
    ['dom-6-6', 'dom-3-3', 'dom-4-6', 'dom-1-5', 'dom-0-1']
  );
});

test('moveRackOrderItem and nudgeRackOrderByTileId reorder strictly within bounds', () => {
  const baseIds = SAMPLE_HAND.map((t) => t.id);
  const moved = moveRackOrderItem(baseIds, 0, 3);
  assert.deepEqual(moved, ['dom-0-1', 'dom-3-3', 'dom-6-6', 'dom-4-6', 'dom-1-5']);

  // Out-of-bounds nudge leaves order untouched
  assert.deepEqual(nudgeRackOrderByTileId(SAMPLE_HAND, 'dom-4-6', -1), baseIds);
  assert.deepEqual(
    nudgeRackOrderByTileId(SAMPLE_HAND, 'dom-0-1', -1),
    ['dom-0-1', 'dom-4-6', 'dom-3-3', 'dom-6-6', 'dom-1-5']
  );
});

test('computeRackViewDimensions and splitRackIntoRows scale gracefully for Double-6, Double-9, and Double-12', () => {
  // Double-6 7 tiles on desktop -> 1 spacious row
  const d6Desktop = computeRackViewDimensions(7, 1280);
  assert.equal(d6Desktop.rows, 1);
  assert.ok(d6Desktop.tileWidthPx >= 72);

  // Double-12 12 tiles -> 2 clean rows on both desktop & mobile without overflowing
  const d12Desktop = computeRackViewDimensions(12, 1280);
  assert.equal(d12Desktop.rows, 2);
  assert.equal(d12Desktop.maxPerRow, 6);

  const d12Mobile = computeRackViewDimensions(12, 390);
  assert.equal(d12Mobile.rows, 2);
  assert.ok(d12Mobile.tileWidthPx >= 46);

  const hand12 = createDominoSet('double-12').slice(0, 12);
  const split = splitRackIntoRows(hand12, d12Desktop.maxPerRow);
  assert.equal(split.length, 2);
  assert.equal(split[0].length, 6);
  assert.equal(split[1].length, 6);
});

test('formatRackTurnStatus summarizes turn & open ends concisely', () => {
  assert.equal(
    formatRackTurnStatus({ isMyTurn: true, openEnds: [6] }),
    'Your turn · open end 6'
  );
  assert.equal(
    formatRackTurnStatus({ isMyTurn: true, openEnds: [4, 9, 4] }),
    'Your turn · open ends 4, 9'
  );
  assert.equal(
    formatRackTurnStatus({ isMyTurn: false, opponentName: 'Beatrice' }),
    'Waiting for Beatrice'
  );
});
