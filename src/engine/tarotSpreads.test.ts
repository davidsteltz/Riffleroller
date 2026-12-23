import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PATTERN_SPREAD_LIST,
  TAROT_SPREADS,
  isPatternSpreadId,
  isValidSpreadLayout,
  mergeSpreadTemplatesById,
  resolveSpreadLabels,
  sanitizeSpreadTemplates,
} from './tarotSpreads';

test('all patterned Tarot spreads have consistent slot counts and indices', () => {
  for (const spread of PATTERN_SPREAD_LIST) {
    assert.equal(spread.slots.length, spread.cardCount);
    spread.slots.forEach((slot, idx) => {
      assert.equal(slot.index, idx);
      assert.ok(slot.defaultLabel.trim().length > 0);
      assert.ok(slot.roman.trim().length > 0);
      if (spread.layoutMode === 'spatial') {
        assert.equal(typeof slot.xPct, 'number');
        assert.equal(typeof slot.yPct, 'number');
      } else {
        assert.equal(typeof slot.gridCol, 'number');
        assert.equal(typeof slot.gridRow, 'number');
      }
    });
  }
  assert.equal(TAROT_SPREADS['celtic-cross'].slots[1].rotated, true);
  assert.ok(isPatternSpreadId('celtic-cross'));
  assert.ok(isPatternSpreadId('portrait-3x3'));
  assert.ok(isValidSpreadLayout('fan'));
  assert.equal(isPatternSpreadId('fan'), false);
});

test('resolveSpreadLabels falls back cleanly to defaults for empty entries', () => {
  const resolved = resolveSpreadLabels('three-card', ['  Root  ', '', ' Horizon '], 'tarot');
  assert.deepEqual(resolved, ['Root', 'Present', 'Horizon']);

  const nonTarot = resolveSpreadLabels('three-card', null, 'standard');
  assert.deepEqual(nonTarot, ['Card I', 'Card II', 'Card III']);
});

test('sanitizeSpreadTemplates enforces lengths, deduplicates, and fills missing labels', () => {
  const cleaned = sanitizeSpreadTemplates([
    {
      id: 't1',
      name: '  Evening   Cross  ',
      baseSpreadId: 'celtic-cross',
      labels: ['Now', 'Block', '', 'Foundation'],
      updatedAt: '2026-12-23T12:00:00Z',
    },
    {
      id: 't1',
      name: 'Duplicate',
      baseSpreadId: 'three-card',
      labels: ['A', 'B', 'C'],
      updatedAt: '2026-12-23T12:01:00Z',
    },
    {
      id: 'bad',
      name: 'Unknown Base',
      baseSpreadId: 'nonexistent',
      labels: ['A'],
      updatedAt: '2026-12-23T12:01:00Z',
    },
  ]);

  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].name, 'Evening Cross');
  assert.equal(cleaned[0].labels.length, 10);
  assert.equal(cleaned[0].labels[0], 'Now');
  assert.equal(cleaned[0].labels[2], 'Above / Goal');
});

test('mergeSpreadTemplatesById keeps newest update and preserves unique local/cloud templates', () => {
  const merged = mergeSpreadTemplatesById(
    [
      {
        id: 'shared',
        name: 'Shared Old',
        baseSpreadId: 'three-card',
        labels: ['A', 'B', 'C'],
        updatedAt: '2026-12-23T10:00:00Z',
      },
      {
        id: 'cloud-only',
        name: 'Cloud Star',
        baseSpreadId: 'pentagram',
        labels: ['1', '2', '3', '4', '5'],
        updatedAt: '2026-12-23T11:00:00Z',
      },
    ],
    [
      {
        id: 'shared',
        name: 'Shared New',
        baseSpreadId: 'three-card',
        labels: ['X', 'Y', 'Z'],
        updatedAt: '2026-12-23T12:00:00Z',
      },
      {
        id: 'local-only',
        name: 'Local Box',
        baseSpreadId: 'portrait-3x3',
        labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
        updatedAt: '2026-12-23T09:00:00Z',
      },
    ]
  );

  assert.equal(merged.merged.length, 3);
  assert.equal(merged.merged[0].id, 'shared');
  assert.equal(merged.merged[0].name, 'Shared New');
  assert.equal(merged.changedCloud, true);
  assert.equal(merged.changedLocal, true);
});
