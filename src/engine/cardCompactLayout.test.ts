import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPACT_PIP_MAX_WIDTH_PX,
  MICRO_CARD_MAX_WIDTH_PX,
  MICRO_PIP_MAX_WIDTH_PX,
  getMaxNumberPipRank,
  isMicroCardEligible,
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

test('resolveCardPipRenderMode switches cleanly at compact (49..108px) and micro (<=48px) tiers across numbers, courts, aces, and jokers', () => {
  const threeOfSpades = { deckType: 'standard' as const, numericValue: 3 };
  const tenOfClubs = { deckType: 'thousand-islands' as const, numericValue: 10 };
  const kingOfClubs = { deckType: 'standard' as const, numericValue: 13 };
  const aceOfHearts = { deckType: 'standard' as const, numericValue: 1 };
  const joker = { deckType: 'standard' as const, numericValue: 0, isJoker: true };
  const tarotCard = { deckType: 'tarot' as const, numericValue: 3 };

  assert.equal(MICRO_CARD_MAX_WIDTH_PX, 48);
  assert.equal(MICRO_PIP_MAX_WIDTH_PX, 48);

  // Compact Discard (75px) & Golf 3x3 player grid (88px) & exact boundary (108px)
  assert.equal(resolveCardPipRenderMode(75, threeOfSpades), 'compact');
  assert.equal(resolveCardPipRenderMode(88, tenOfClubs), 'compact');
  assert.equal(resolveCardPipRenderMode(COMPACT_PIP_MAX_WIDTH_PX, tenOfClubs), 'compact');

  // Micro opponent mini-cards (32–36px) & exact boundary (48px) apply to numbers, courts, aces, and jokers
  assert.equal(resolveCardPipRenderMode(32, threeOfSpades), 'micro');
  assert.equal(resolveCardPipRenderMode(34, kingOfClubs), 'micro');
  assert.equal(resolveCardPipRenderMode(36, aceOfHearts), 'micro');
  assert.equal(resolveCardPipRenderMode(36, joker), 'micro');
  assert.equal(resolveCardPipRenderMode(MICRO_CARD_MAX_WIDTH_PX, tenOfClubs), 'micro');
  assert.equal(resolveCardPipRenderMode(MICRO_CARD_MAX_WIDTH_PX + 1, tenOfClubs), 'compact');

  // At compact widths (49..108px), courts/aces keep their full artwork while number cards use compact pip emblem
  assert.equal(resolveCardPipRenderMode(72, kingOfClubs), 'full');
  assert.equal(resolveCardPipRenderMode(84, aceOfHearts), 'full');

  // Standard table cards (158px–232px) & Inspect / Loupe View (280px–360px) stay full
  assert.equal(resolveCardPipRenderMode(COMPACT_PIP_MAX_WIDTH_PX + 1, threeOfSpades), 'full');
  assert.equal(resolveCardPipRenderMode(176, threeOfSpades), 'full');
  assert.equal(resolveCardPipRenderMode(308, tenOfClubs), 'full');

  // Tarot 78 decks are not micro-card eligible and stay full
  assert.equal(isMicroCardEligible(tarotCard), false);
  assert.equal(isMicroCardEligible(kingOfClubs), true);
  assert.equal(resolveCardPipRenderMode(32, tarotCard), 'full');
});

test('resolveScaledCardCompactProp maps transform-scaled stacks accurately', () => {
  const tenOfSpades = { deckType: 'euchre' as const, numericValue: 10 };
  const aceOfSpades = { deckType: 'euchre' as const, numericValue: 1 };

  // 176 * 0.50 = 88px -> compact
  assert.equal(resolveScaledCardCompactProp(176, 0.5, tenOfSpades), 'compact');
  // 176 * 0.25 = 44px -> micro (both numbers and aces/courts)
  assert.equal(resolveScaledCardCompactProp(176, 0.25, tenOfSpades), 'micro');
  assert.equal(resolveScaledCardCompactProp(176, 0.25, aceOfSpades), 'micro');
  // 176 * 0.72 = 127px -> full (undefined override)
  assert.equal(resolveScaledCardCompactProp(176, 0.72, tenOfSpades), undefined);
  // Aces at compact width (79px) stay full
  assert.equal(resolveScaledCardCompactProp(176, 0.45, aceOfSpades), undefined);
  // Max number rank sanity check
  assert.equal(getMaxNumberPipRank('spanish'), 9);
  assert.equal(getMaxNumberPipRank('standard'), 10);
  assert.equal(getMaxNumberPipRank('tarot'), 0);
});
