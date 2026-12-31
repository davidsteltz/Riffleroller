import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACK_IDS_WITH_INTEGRATED_CENTER_SEAL,
  CARD_BACK_EDGE_GROUNDS,
  DEFAULT_TAROT_SEAL_TOKEN,
  PLATE_CORNER_TRIM_PCT,
  STANDARD_BACK_SAFE_INSET,
  STANDARD_CARD_FORMAT,
  TAROT_78_BACK_IDS,
  TAROT_78_BACK_SAFE_HORIZONTAL_PCT,
  TAROT_78_CARD_FORMAT,
  TAROT_78_DECK_IDS,
  getCardBackPlateSpec,
  getCardDimensionsForWidth,
  getCardFormat,
  getCardFormatByMode,
  getDeckFaceGroundColor,
  getTarotSealTokens,
  getTarotWaxMarkId,
  getTarot78BackGroundColor,
  getTarot78BackAccentToken,
  isTarot78BackLayout,
  isTarot78Format,
  shouldSuppressBackMonogram,
} from './cardFormat';
import { computeSpatialSpreadMetrics } from './tarotSpreads';

test('Tarot 78 format uses exact 2.75:4.75 traditional silhouette (176x304)', () => {
  assert.equal(TAROT_78_CARD_FORMAT.baseWidth, 176);
  assert.equal(TAROT_78_CARD_FORMAT.baseHeight, 304);
  assert.ok(Math.abs(TAROT_78_CARD_FORMAT.aspectRatio - 2.75 / 4.75) < 1e-6);
  assert.ok(Math.abs(TAROT_78_CARD_FORMAT.baseWidth / TAROT_78_CARD_FORMAT.baseHeight - 2.75 / 4.75) < 1e-4);
  assert.equal(getCardFormatByMode('tarot78'), TAROT_78_CARD_FORMAT);
});

test('Standard 52, Baraja 48, and Euchre 24 formats remain unchanged at 176x248', () => {
  assert.equal(STANDARD_CARD_FORMAT.baseWidth, 176);
  assert.equal(STANDARD_CARD_FORMAT.baseHeight, 248);
  for (const deckType of ['french', 'baraja', 'euchre', 'deco', 'chapaco']) {
    assert.equal(isTarot78Format(deckType), false);
    assert.equal(getCardFormat(deckType), STANDARD_CARD_FORMAT);
    assert.equal(shouldSuppressBackMonogram(deckType, deckType), false);
  }
});

test('Tarot 78 vertical bands sum to 100% with +7% to +9% extra bottom thumb-rest band', () => {
  const { topBandPct, coreHeightPct, bottomBandPct } = TAROT_78_CARD_FORMAT;
  assert.ok(Math.abs(topBandPct + coreHeightPct + bottomBandPct - 100) < 1e-6);
  const extraBottom = bottomBandPct - topBandPct;
  assert.ok(extraBottom >= 7 && extraBottom <= 9, `expected extra bottom band in [7,9], got ${extraBottom}`);
});

test('Tarot 78 card backs use strictly symmetric vertical centering with no upright/reversed cue', () => {
  const { coreHeightPct, backVerticalMarginPct } = TAROT_78_CARD_FORMAT;
  assert.ok(Math.abs(backVerticalMarginPct * 2 + coreHeightPct - 100) < 1e-6);
});

test('~80px table scale preserves exact 2.75:4.75 vs Standard proportions', () => {
  assert.deepEqual(getCardDimensionsForWidth('venetia', 80), { width: 80, height: 138 });
  assert.deepEqual(getCardDimensionsForWidth('thoth', 80), { width: 80, height: 138 });
  assert.deepEqual(getCardDimensionsForWidth('french', 80), { width: 80, height: 113 });
});

test('Tarot 78 seal tokens use blind-debossed wax palettes, bespoke maker marks, and rosette fallbacks', () => {
  for (const deckId of TAROT_78_DECK_IDS) {
    assert.equal(isTarot78Format(deckId), true);
    const token = getTarotSealTokens(deckId);
    assert.ok(token.markId.length >= 1);
    assert.match(token.sealColor, /^#[0-9A-F]{6}$/i);
    assert.match(token.sealCatchlight, /^#[0-9A-F]{6}$/i);
    assert.match(token.sealRecess, /^#[0-9A-F]{6}$/i);
    assert.match(token.sealMarkBody, /^#[0-9A-F]{6}$/i);
    assert.match(token.cardstockBg, /^#[0-9A-F]{6}$/i);
  }

  assert.equal(getTarotWaxMarkId('tarot'), 'virgil-star');
  assert.equal(getTarotWaxMarkId('thoth'), 'ferriss-spire');
  assert.equal(getTarotWaxMarkId('venetia'), 'bauta-mask');
  assert.equal(getTarotWaxMarkId('ben-day'), 'benday-sunburst');
  assert.equal(getTarotWaxMarkId('sweetgrass'), 'sweetgrass-braid');
  assert.equal(getTarotWaxMarkId('harvey'), 'harvey-star');
  assert.equal(getTarotWaxMarkId('masorah'), 'masorah-star');
  assert.equal(getTarotWaxMarkId('hesse'), 'hesse-compass');

  // Other / future Tarot decks fall back cleanly to the plain blind-debossed rosette ring
  assert.equal(getTarotWaxMarkId('grimm'), 'rosette');
  assert.equal(getTarotWaxMarkId('future-tarot-deck'), 'rosette');
  assert.equal(getTarotSealTokens(undefined), DEFAULT_TAROT_SEAL_TOKEN);
  assert.equal(getTarotSealTokens('masorah').sealColor.toLowerCase(), '#7a2228');
});

test('Tarot 78 medallion backs render Layer 4 center monogram while integrated-center backs suppress it', () => {
  assert.equal(TAROT_78_CARD_FORMAT.suppressBackMonogram, false);

  for (const backId of TAROT_78_BACK_IDS) {
    assert.equal(isTarot78BackLayout(backId, backId), true);
    if (backId === 'ben-day' || backId === 'sweetgrass' || backId === 'harvey' || backId === 'hesse') {
      assert.equal(shouldSuppressBackMonogram(backId, backId), true);
    } else {
      assert.equal(
        shouldSuppressBackMonogram(backId, backId),
        false,
        `expected Tarot 78 medallion back ${backId} to render Layer 4 center monogram`,
      );
    }
  }

  for (const deckId of TAROT_78_DECK_IDS) {
    assert.equal(isTarot78BackLayout('adirondack', deckId), true);
    assert.equal(shouldSuppressBackMonogram('adirondack', deckId), false);
  }

  assert.equal(isTarot78BackLayout('armillary', 'french'), true);
  assert.equal(isTarot78BackLayout('french', 'french'), false);

  for (const bakedBackId of BACK_IDS_WITH_INTEGRATED_CENTER_SEAL) {
    assert.equal(shouldSuppressBackMonogram(bakedBackId, 'standard'), true);
  }
});

test('computeSpatialSpreadMetrics honors Tarot 78 tall aspect ratio when deckType is passed', () => {
  const std = computeSpatialSpreadMetrics('celtic-cross', 960, 'standard');
  const tarot = computeSpatialSpreadMetrics('celtic-cross', 960, 'venetia');
  assert.ok(tarot.cardHeight > std.cardHeight);
  assert.ok(Math.abs(tarot.cardHeight / tarot.cardWidth - 4.75 / 2.75) < 0.03);
  assert.ok(Math.abs(std.cardHeight / std.cardWidth - 1.41) < 0.03);
});

test('Tarot 78 edge-matched paper ground tokens remove two-tone margin seam', () => {
  assert.equal(getTarot78BackGroundColor('tarot', 'tarot'), '#F7EFDD');
  assert.equal(getTarot78BackGroundColor('thoth', 'thoth'), '#F6EFDD');
  assert.equal(getTarot78BackGroundColor('venetia', 'venetia'), '#DCC9A9');
  assert.equal(getTarot78BackGroundColor('grimm', 'grimm'), '#F4ECD6');
  assert.equal(getTarot78BackGroundColor('masorah', 'masorah'), '#F6E8C9');
  assert.equal(getTarot78BackGroundColor('ben-day', 'ben-day'), '#EEDDBF');
  assert.equal(getTarot78BackGroundColor('sweetgrass', 'sweetgrass'), '#F5DDBC');
  assert.equal(getTarot78BackGroundColor('harvey', 'harvey'), '#E2CCAE');
  assert.equal(getTarot78BackGroundColor('hesse', 'hesse'), '#F4F0E6');

  // Fallback to deck token cardstockBg when given an unmapped ID
  const fallback = getTarot78BackGroundColor('unmapped-custom-back', 'tarot');
  assert.equal(fallback, '#F6EFE0');
});

test('Tarot 78 quiet frame accent tokens provide restrained stroke and opacity', () => {
  const astralAccent = getTarot78BackAccentToken('tarot', 'tarot');
  assert.ok(astralAccent.stroke.startsWith('#'));
  assert.ok(astralAccent.opacity > 0.3 && astralAccent.opacity < 0.6);

  for (const deckId of TAROT_78_DECK_IDS) {
    const accent = getTarot78BackAccentToken(deckId, deckId);
    assert.ok(accent.stroke.startsWith('#'));
    assert.ok(accent.opacity >= 0.4 && accent.opacity <= 0.5);
  }
});

test('getCardBackPlateSpec returns edge-matched grounds, stock flags, and balanced insets', () => {
  const barkeater = getCardBackPlateSpec('adirondack', 'adirondack');
  assert.equal(barkeater.groundColor, '#F8EDD3');
  assert.equal(barkeater.isDarkStock, false);
  assert.equal(barkeater.clipPlateCorners, false);
  assert.equal(barkeater.paddingXPercent, STANDARD_BACK_SAFE_INSET.paddingXPercent);
  assert.equal(barkeater.paddingYPercent, STANDARD_BACK_SAFE_INSET.paddingYPercent);

  const wilder = getCardBackPlateSpec('wilder', 'wilder');
  assert.equal(wilder.groundColor, '#F8F6EA');
  assert.equal(wilder.isDarkStock, false);

  for (const darkId of ['edo', 'encore', 'urnes']) {
    const spec = getCardBackPlateSpec(darkId, darkId);
    assert.equal(spec.isDarkStock, true);
    assert.match(spec.groundColor, /^#[0-9A-F]{6}$/i);
  }

  for (const clipId of ['providence', 'quiet-hours', 'urnes', 'tarija', 'venetia']) {
    const spec = getCardBackPlateSpec(clipId, clipId);
    assert.equal(spec.clipPlateCorners, true);
  }

  const tarotBack = getCardBackPlateSpec('tarot', 'tarot');
  assert.equal(tarotBack.groundColor, '#F7EFDD');
  assert.equal(tarotBack.paddingXPercent, TAROT_78_BACK_SAFE_HORIZONTAL_PCT);
  assert.equal(tarotBack.paddingYPercent, TAROT_78_CARD_FORMAT.backVerticalMarginPct);

  const masorahBack = getCardBackPlateSpec('masorah', 'masorah');
  assert.equal(masorahBack.groundColor, '#F6E8C9');
  assert.equal(masorahBack.clipPlateCorners, false);

  const fallback = getCardBackPlateSpec('unknown-back-id', 'standard');
  assert.equal(fallback.groundColor, '#F6EFE0');
  assert.equal(fallback.isDarkStock, false);
});

test('All CARD_BACK_EDGE_GROUNDS entries are valid 6-digit hex colors', () => {
  const entries = Object.entries(CARD_BACK_EDGE_GROUNDS);
  assert.ok(entries.length >= 36);
  for (const [id, hex] of entries) {
    assert.match(hex, /^#[0-9A-F]{6}$/i, `invalid edge ground hex for ${id}: ${hex}`);
  }
});

test('getDeckFaceGroundColor harmonizes illustrated deck face grounds with warm parchment fallback', () => {
  assert.equal(getDeckFaceGroundColor('adirondack'), '#F3ECD6');
  assert.equal(getDeckFaceGroundColor('thousand-islands'), '#F4EDE0');
  assert.equal(getDeckFaceGroundColor('tarija'), '#F0E3C6');
  assert.equal(getDeckFaceGroundColor('wonderland'), '#F5EED8');
  assert.equal(getDeckFaceGroundColor('la-tigra'), '#F5EFE0');
  assert.equal(getDeckFaceGroundColor('standard'), '#F6EFE0');
  assert.equal(getDeckFaceGroundColor(undefined), '#F6EFE0');
});

test('Contain-fitted plates inside STANDARD_BACK_SAFE_INSET clear the 12px rounded card silhouette corners', () => {
  const cardW = STANDARD_CARD_FORMAT.baseWidth; // 176
  const cardH = STANDARD_CARD_FORMAT.baseHeight; // 248
  const cornerR = 12;
  const innerW = cardW * (1 - (2 * STANDARD_BACK_SAFE_INSET.paddingXPercent) / 100);
  const innerH = cardH * (1 - (2 * STANDARD_BACK_SAFE_INSET.paddingYPercent) / 100);

  for (const plateAspect of [0.667, 0.671, 0.695, 0.747]) {
    let drawnW: number;
    let drawnH: number;
    if (plateAspect > innerW / innerH) {
      drawnW = innerW;
      drawnH = innerW / plateAspect;
    } else {
      drawnH = innerH;
      drawnW = innerH * plateAspect;
    }
    const left = (cardW - drawnW) / 2;
    const top = (cardH - drawnH) / 2;
    // Distance from corner arc center (cornerR, cornerR) to top-left plate corner (left, top)
    // Only need to check if corner lies inside the corner quadrant (left < cornerR && top < cornerR).
    if (left < cornerR && top < cornerR) {
      const dx = cornerR - left;
      const dy = cornerR - top;
      const dist = Math.hypot(dx, dy);
      assert.ok(
        dist < cornerR,
        `plate aspect ${plateAspect} clips 12px corner radius (dist=${dist.toFixed(2)} >= ${cornerR})`,
      );
    }
  }
});

test('Tarot 78 mounted back plate clears double-hairline rules and trims curved corner arcs cleanly', () => {
  const bauta = getCardBackPlateSpec('venetia', 'venetia');
  assert.equal(bauta.clipPlateCorners, true);
  assert.ok(
    PLATE_CORNER_TRIM_PCT >= 1.5 && PLATE_CORNER_TRIM_PCT <= 2.0,
    `expected corner trim in [1.5, 2.0], got ${PLATE_CORNER_TRIM_PCT}`,
  );
  assert.equal(bauta.cornerTrimPercent, PLATE_CORNER_TRIM_PCT);
  assert.ok(bauta.cornerTrimScale > 1.03 && bauta.cornerTrimScale < 1.05);
  assert.match(bauta.matteBorderColor, /^rgba\(/);

  // On 176×304 Tarot 78 silhouette: inner hairline rule is at x=8 (4.545%), top diamond tick ends at y=19.8
  const cardW = TAROT_78_CARD_FORMAT.baseWidth;
  const cardH = TAROT_78_CARD_FORMAT.baseHeight;
  const plateLeft = (cardW * bauta.paddingXPercent) / 100;
  const plateW = cardW - plateLeft * 2;
  const plateH = plateW / (848 / 1264);
  const plateTop = (cardH - plateH) / 2;

  assert.ok(plateLeft >= 11.5, `expected left edge >= 11.5px to clear 8px inner rule, got ${plateLeft.toFixed(2)}`);
  assert.ok(plateTop > 26, `expected top edge > 26px to clear 19.8px top diamond tick, got ${plateTop.toFixed(2)}`);
});



