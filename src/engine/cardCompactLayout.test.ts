import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPACT_PIP_MAX_WIDTH_PX,
  MICRO_PIP_MAX_WIDTH_PX,
  getMaxNumberPipRank,
  isProgrammaticNumberCard,
  resolveCardPipRenderMode,
  resolveScaledCardCompactProp,
} from './cardCompactLayout';

test('isProgrammaticNumberCard identifies number cards across French, Euchre, and Baraja decks while excluding Aces, Courts, Jokers, and Tarot', () => {
  // 3 of Spades & 10 of Diamonds in Standard 52
  assert.equal(isProgrammaticNumberCard({ deckType: 'standard', numericValue: 3 }), true);
  assert.equal(isProgrammaticNumberCard({ deckType: 'standard', numericValue: 10 }), true);

  // River Rat, Barkeater, Wonderland, Looff Providence, La Tigra number cards
  assert.equal(isProgrammaticNumberCard({ deckType: 'thousand-islands', numericValue: 3 }), true);
  assert.equal(isProgrammaticNumberCard({ deckType: 'adirondack', numericValue: 10 }), true);
  assert.equal(isProgrammaticNumberCard({ deckType: 'wonderland', numericValue: 7 }), true);
  assert.equal(isProgrammaticNumberCard({ deckType: 'providence', numericValue: 10 }), true);
  assert.equal(isProgrammaticNumberCard({ deckType: 'la-tigra', numericValue: 2 }), true);

  // Aces, Courts, and Jokers are illustrated plates (never compact-pip)
  assert.equal(isProgrammaticNumberCard({ deckType: 'standard', numericValue: 1 }), false);
  assert.equal(isProgrammaticNumberCard({ deckType: 'standard', numericValue: 11 }), false);
  assert.equal(isProgrammaticNumberCard({ deckType: 'standard', numericValue: 13 }), false);
  assert.equal(isProgrammaticNumberCard({ deckType: 'standard', numericValue: 0, isJoker: true }), false);

  // Spanish & Tarija Baraja: 2–9 are number cards, 10 (Sota) is a court card
  assert.equal(isProgrammaticNumberCard({ deckType: 'spanish', numericValue: 3 }), true);
  assert.equal(isProgrammaticNumberCard({ deckType: 'spanish', numericValue: 9 }), true);
  assert.equal(isProgrammaticNumberCard({ deckType: 'spanish', numericValue: 10 }), false);
  assert.equal(isProgrammaticNumberCard({ deckType: 'tarija', numericValue: 9 }), true);
  assert.equal(isProgrammaticNumberCard({ deckType: 'tarija', numericValue: 10 }), false);

  // Tarot 78 decks always render full plates
  assert.equal(isProgrammaticNumberCard({ deckType: 'tarot', numericValue: 3 }), false);
  assert.equal(isProgrammaticNumberCard({ deckType: 'thoth', numericValue: 10 }), false);
  assert.equal(isProgrammaticNumberCard({ deckType: 'venetia', numericValue: 5 }), false);
});

test('resolveCardPipRenderMode switches cleanly at compact (<=108px) and micro (<=56px) thresholds', () => {
  const threeOfSpades = { deckType: 'standard' as const, numericValue: 3 };
  const tenOfClubs = { deckType: 'thousand-islands' as const, numericValue: 10 };
  const kingOfHearts = { deckType: 'standard' as const, numericValue: 13 };

  // Compact Discard (75px) & Golf 3x3 grid (88px) & exact boundary (108px)
  assert.equal(resolveCardPipRenderMode(75, threeOfSpades), 'compact');
  assert.equal(resolveCardPipRenderMode(88, tenOfClubs), 'compact');
  assert.equal(resolveCardPipRenderMode(COMPACT_PIP_MAX_WIDTH_PX, tenOfClubs), 'compact');

  // Micro opponent mini-cards (32px) & exact boundary (56px)
  assert.equal(resolveCardPipRenderMode(32, threeOfSpades), 'micro');
  assert.equal(resolveCardPipRenderMode(MICRO_PIP_MAX_WIDTH_PX, tenOfClubs), 'micro');
  assert.equal(resolveCardPipRenderMode(MICRO_PIP_MAX_WIDTH_PX + 1, tenOfClubs), 'compact');

  // Standard table cards (158px–232px) & Inspect / Loupe View (280px–360px) stay full
  assert.equal(resolveCardPipRenderMode(COMPACT_PIP_MAX_WIDTH_PX + 1, threeOfSpades), 'full');
  assert.equal(resolveCardPipRenderMode(176, threeOfSpades), 'full');
  assert.equal(resolveCardPipRenderMode(308, tenOfClubs), 'full');

  // Non-number cards stay full regardless of width
  assert.equal(resolveCardPipRenderMode(72, kingOfHearts), 'full');
  assert.equal(resolveCardPipRenderMode(32, kingOfHearts), 'full');
});

test('resolveScaledCardCompactProp maps transform-scaled stacks accurately', () => {
  const tenOfSpades = { deckType: 'euchre' as const, numericValue: 10 };
  const aceOfSpades = { deckType: 'euchre' as const, numericValue: 1 };

  // 176 * 0.50 = 88px -> compact
  assert.equal(resolveScaledCardCompactProp(176, 0.5, tenOfSpades), 'compact');
  // 176 * 0.28 = 49px -> micro
  assert.equal(resolveScaledCardCompactProp(176, 0.28, tenOfSpades), 'micro');
  // 176 * 0.72 = 127px -> full (undefined override)
  assert.equal(resolveScaledCardCompactProp(176, 0.72, tenOfSpades), undefined);
  // Aces never get compact pip override
  assert.equal(resolveScaledCardCompactProp(176, 0.45, aceOfSpades), undefined);
  // Max number rank sanity check
  assert.equal(getMaxNumberPipRank('spanish'), 9);
  assert.equal(getMaxNumberPipRank('standard'), 10);
  assert.equal(getMaxNumberPipRank('tarot'), 0);
});
