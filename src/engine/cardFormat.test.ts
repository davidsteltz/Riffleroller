import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STANDARD_CARD_FORMAT,
  TAROT_78_CARD_FORMAT,
  TAROT_78_DECK_IDS,
  getCardDimensionsForWidth,
  getCardFormat,
  getCardFormatByMode,
  getTarotSealTokens,
  getTarot78BackGroundColor,
  getTarot78BackAccentToken,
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

test('All six Tarot 78 decks have seal tokens including Masorah oxblood crimson', () => {
  for (const deckId of TAROT_78_DECK_IDS) {
    assert.equal(isTarot78Format(deckId), true);
    const token = getTarotSealTokens(deckId);
    assert.ok(token.monogram.length >= 1);
    assert.ok(token.sealColor.startsWith('#'));
    assert.ok(token.cardstockBg.startsWith('#'));
  }
  const masorah = getTarotSealTokens('masorah');
  assert.equal(masorah.sealColor.toLowerCase(), '#7a2228');
  assert.equal(masorah.monogram, 'ד');
});

test('Tarot 78 back monogram overlay is suppressed on Tarot decks and backs', () => {
  for (const deckId of TAROT_78_DECK_IDS) {
    assert.equal(shouldSuppressBackMonogram(deckId, deckId), true);
    assert.equal(shouldSuppressBackMonogram('custom', deckId), true);
  }
  assert.equal(shouldSuppressBackMonogram('armillary', 'french'), true);
  assert.equal(shouldSuppressBackMonogram('french', 'french'), false);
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

