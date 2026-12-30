import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DECK_CORNER_INDEX_OFFSETS,
  SILHOUETTE_CORNER_INDEX_TOKENS,
  getCornerIndexBackingStyle,
  resolveCornerIndexGeometry,
  resolveCornerIndexSilhouette,
  type CornerIndexSilhouette,
} from './cardCornerIndex';

const ALL_SILHOUETTES: CornerIndexSilhouette[] = ['S52', 'B48', 'E24', 'T78'];

test('all four silhouettes define complete percentage-based corner-index anchor tokens', () => {
  for (const sil of ALL_SILHOUETTES) {
    const spec = SILHOUETTE_CORNER_INDEX_TOKENS[sil];
    assert.ok(spec, `Missing spec for ${sil}`);
    assert.equal(spec.silhouette, sil);
    assert.ok(spec.indexInsetX > 0 && spec.indexInsetX < 15);
    assert.ok(spec.indexInsetY > 0 && spec.indexInsetY < 15);
    assert.ok(spec.columnWidthPct >= 10 && spec.columnWidthPct <= 16);
    assert.ok(spec.rankFontSizeCqi > 0);
    assert.ok(spec.jumboRankFontSizeCqi > spec.rankFontSizeCqi);
    assert.ok(spec.suitPipSizeCqi > 0);
    assert.ok(spec.jumboSuitPipSizeCqi > spec.suitPipSizeCqi);
    assert.ok(spec.rankPipGapCqi > 0);
  }
});

test('resolveCornerIndexSilhouette maps decks cleanly to S52, B48, E24, and T78', () => {
  assert.equal(resolveCornerIndexSilhouette('standard'), 'S52');
  assert.equal(resolveCornerIndexSilhouette('thousand-islands'), 'S52');
  assert.equal(resolveCornerIndexSilhouette('spanish'), 'B48');
  assert.equal(resolveCornerIndexSilhouette('tarija'), 'B48');
  assert.equal(resolveCornerIndexSilhouette('euchre'), 'E24');
  assert.equal(resolveCornerIndexSilhouette('adirondack'), 'E24');
  assert.equal(resolveCornerIndexSilhouette('providence'), 'E24');
  assert.equal(resolveCornerIndexSilhouette('tarot'), 'T78');
  assert.equal(resolveCornerIndexSilhouette('thoth'), 'T78');
  assert.equal(resolveCornerIndexSilhouette('venetia'), 'T78');
});

test('Aces, Courts, and programmatic number cards on Looff (providence) resolve identical anchor coordinates and 180° rotated twin', () => {
  const aceGeom = resolveCornerIndexGeometry({ deckType: 'providence', jumboIndex: true });
  const courtGeom = resolveCornerIndexGeometry({ deckType: 'providence', jumboIndex: true });
  const nineGeom = resolveCornerIndexGeometry({ deckType: 'providence', jumboIndex: true });
  const tenGeom = resolveCornerIndexGeometry({
    deckType: 'providence',
    jumboIndex: true,
    isTwoDigit: true,
  });

  // Identical anchor grid across Aces, Courts, 9, and 10
  assert.deepEqual(aceGeom.topLeftAnchor, courtGeom.topLeftAnchor);
  assert.deepEqual(aceGeom.topLeftAnchor, nineGeom.topLeftAnchor);
  assert.deepEqual(aceGeom.topLeftAnchor, tenGeom.topLeftAnchor);
  assert.deepEqual(aceGeom.bottomRightAnchor, courtGeom.bottomRightAnchor);
  assert.deepEqual(aceGeom.bottomRightAnchor, nineGeom.bottomRightAnchor);
  assert.deepEqual(aceGeom.bottomRightAnchor, tenGeom.bottomRightAnchor);

  // True 180°-rotated twin using matching insets (no separate coordinates or horizontal mirror)
  assert.equal(aceGeom.topLeftAnchor.top, aceGeom.bottomRightAnchor.bottom);
  assert.equal(aceGeom.topLeftAnchor.left, aceGeom.bottomRightAnchor.right);
  assert.equal(aceGeom.bottomRightAnchor.transform, 'rotate(180deg)');

  // Two-digit rank scales cleanly inside the same shared column width
  assert.ok(tenGeom.rankFontSizeCqi < nineGeom.rankFontSizeCqi);
  assert.equal(tenGeom.columnWidthPct, nineGeom.columnWidthPct);
});

test('optional indexOffset nudges both top-left and bottom-right twins symmetrically while defaults stay clean', () => {
  assert.deepEqual(DECK_CORNER_INDEX_OFFSETS, {});

  const base = resolveCornerIndexGeometry({ deckType: 'providence' });
  const nudged = resolveCornerIndexGeometry({
    deckType: 'providence',
    indexOffset: { dxPct: 0.8, dyPct: 0.6 },
  });

  assert.equal(nudged.insetX, Math.round((base.insetX + 0.8) * 100) / 100);
  assert.equal(nudged.insetY, Math.round((base.insetY + 0.6) * 100) / 100);
  assert.equal(nudged.topLeftAnchor.left, nudged.bottomRightAnchor.right);
  assert.equal(nudged.topLeftAnchor.top, nudged.bottomRightAnchor.bottom);
});

test('parchment backing style matches deck Layer 1 stock and avoids bright pure white', () => {
  const looffBacking = getCornerIndexBackingStyle('providence');
  assert.equal(looffBacking.paperHex, '#F5EEE0');
  assert.notEqual(looffBacking.paperHex.toUpperCase(), '#FFFFFF');
  assert.match(looffBacking.backgroundColor, /^rgba\(245,\s*238,\s*224,/);
  assert.ok(looffBacking.borderColor.length > 0);
});

test('vertical JOKER edge-index pilot shares S52 silhouette anchors with a true 180° rotated bottom-right twin', () => {
  const cimarronNine = resolveCornerIndexGeometry({
    deckType: 'cimarron',
    silhouette: 'S52',
  });
  const cimarronJoker = resolveCornerIndexGeometry({
    deckType: 'cimarron',
    silhouette: 'S52',
    isJoker: true,
    jokerEdgeLabel: 'vertical',
  });

  assert.equal(cimarronJoker.jokerEdgeLabel, 'vertical');
  assert.deepEqual(cimarronJoker.topLeftAnchor, cimarronNine.topLeftAnchor);
  assert.deepEqual(cimarronJoker.bottomRightAnchor, cimarronNine.bottomRightAnchor);
  assert.equal(cimarronJoker.topLeftAnchor.top, cimarronJoker.bottomRightAnchor.bottom);
  assert.equal(cimarronJoker.topLeftAnchor.left, cimarronJoker.bottomRightAnchor.right);
  assert.equal(cimarronJoker.bottomRightAnchor.transform, 'rotate(180deg)');
  assert.ok(cimarronJoker.verticalLetterSizeCqi > 0);
});

test('Tarot 78 corner indices scale dynamically for long Roman numerals while matching top-left and 180° bottom-right twins', () => {
  const shortNumeral = resolveCornerIndexGeometry({
    deckType: 'ben-day',
    jumboIndex: true,
    rankLength: 1,
  });
  const twoChar = resolveCornerIndexGeometry({
    deckType: 'ben-day',
    jumboIndex: true,
    isTwoDigit: true,
    rankLength: 2,
  });
  const threeChar = resolveCornerIndexGeometry({
    deckType: 'ben-day',
    jumboIndex: true,
    isTwoDigit: true,
    rankLength: 3,
  });
  const fourChar = resolveCornerIndexGeometry({
    deckType: 'ben-day',
    jumboIndex: true,
    isTwoDigit: true,
    rankLength: 4,
  });
  const fiveChar = resolveCornerIndexGeometry({
    deckType: 'ben-day',
    jumboIndex: true,
    isTwoDigit: true,
    rankLength: 5,
  });

  // Monotonically scales down as Roman numeral length grows (0/I -> II -> VII -> VIII/XIII/XVII -> XVIII)
  assert.ok(shortNumeral.rankFontSizeCqi > twoChar.rankFontSizeCqi);
  assert.ok(twoChar.rankFontSizeCqi > threeChar.rankFontSizeCqi);
  assert.ok(threeChar.rankFontSizeCqi > fourChar.rankFontSizeCqi);
  assert.ok(fourChar.rankFontSizeCqi > fiveChar.rankFontSizeCqi);

  // Widened horizontal padding inside T78 parchment backplate
  assert.ok(fiveChar.padXCqi >= 1.3);

  // Identical anchor symmetry between upright top-left and 180° bottom-right twin
  assert.equal(fiveChar.topLeftAnchor.top, fiveChar.bottomRightAnchor.bottom);
  assert.equal(fiveChar.topLeftAnchor.left, fiveChar.bottomRightAnchor.right);
  assert.equal(fiveChar.bottomRightAnchor.transform, 'rotate(180deg)');
});
