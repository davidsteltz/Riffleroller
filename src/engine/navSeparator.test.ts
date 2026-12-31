import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHiddenSeparatorIndices,
  shouldHideWrappedSeparator,
} from './navSeparator';

test('keeps all separators visible when every sibling shares the same row', () => {
  const hidden = computeHiddenSeparatorIndices([100, 100, 100, 100]);
  assert.equal(hidden.size, 0);
});

test('tolerates subpixel baseline jitter on the same wrapped line', () => {
  const hidden = computeHiddenSeparatorIndices([100, 101.5, 99.2, 100.4]);
  assert.equal(hidden.size, 0);
});

test('hides trailing separator at the end of a wrapped line while keeping intra-row separators', () => {
  // Row 1: Lyon (0), Carroll (1), River Rat (2) -> Row 2: Cimarron (3)
  const hidden = computeHiddenSeparatorIndices([10, 10, 10, 44]);
  assert.deepEqual([...hidden], [2]);
});

test('hides separator on every row boundary across multi-line wraps and solo wrapped items', () => {
  // Row 1: [0, 1], Row 2: [2], Row 3: [3, 4]
  const hidden = computeHiddenSeparatorIndices([0, 0, 36, 72, 72]);
  assert.deepEqual([...hidden], [1, 2]);
});

test('never hides separator for a missing next item or invalid coordinates', () => {
  assert.equal(shouldHideWrappedSeparator(10, null), false);
  assert.equal(shouldHideWrappedSeparator(Number.NaN, 40), false);
  assert.equal(computeHiddenSeparatorIndices([]).size, 0);
  assert.equal(computeHiddenSeparatorIndices([24]).size, 0);
});
