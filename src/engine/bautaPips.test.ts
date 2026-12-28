import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAUTA_PIP_PLATES,
  BAUTA_PIP_RANKS,
  BAUTA_PIP_SUITS,
  getPipCoordinates,
} from './bautaPips';

test('BAUTA_PIP_PLATES generates exactly 36 Minor Arcana pip cards (2–10 across 4 suits)', () => {
  assert.equal(BAUTA_PIP_PLATES.length, 36);
  assert.equal(new Set(BAUTA_PIP_PLATES.map((c) => c.id)).size, 36);

  for (const suit of BAUTA_PIP_SUITS) {
    const suitCards = BAUTA_PIP_PLATES.filter((c) => c.suit === suit);
    assert.equal(suitCards.length, 9);
    for (const rank of BAUTA_PIP_RANKS) {
      const card = suitCards.find((c) => c.rank === rank);
      assert.ok(card, `Card ${rank} of ${suit} must exist`);
      assert.equal(card.numeral, String(rank));
      assert.equal(card.batch, 'pips');
      assert.equal(card.title, card.title.toUpperCase());
      assert.equal(card.caption, `${rank} of ${suit}`);
    }
  }
});

test('Every Bauta pip card has relic coordinates matching the exact rank count (2 through 10)', () => {
  for (const suit of BAUTA_PIP_SUITS) {
    for (const rank of BAUTA_PIP_RANKS) {
      const coords = getPipCoordinates(suit, rank);
      assert.equal(
        coords.length,
        rank,
        `Suit ${suit} Rank ${rank} must yield exactly ${rank} relic coordinates, got ${coords.length}`
      );
    }
  }
});

test('All Bauta pip relic coordinates sit safely inside inner frame boundaries without clipping top oval or bottom ribbon', () => {
  // Top oval cartouche lower rim is at ~y=135, bottom ribbon upper fold is at ~y=1148.
  // Inner hairline frame is x: 50..798.
  const SAFE_MIN_X = 100;
  const SAFE_MAX_X = 748;
  const SAFE_MIN_Y = 165;
  const SAFE_MAX_Y = 1115;

  for (const card of BAUTA_PIP_PLATES) {
    for (let i = 0; i < card.relics.length; i++) {
      const r = card.relics[i];
      assert.ok(
        r.x >= SAFE_MIN_X && r.x <= SAFE_MAX_X,
        `Card ${card.id} relic ${i} x=${r.x} must be between ${SAFE_MIN_X} and ${SAFE_MAX_X}`
      );
      assert.ok(
        r.y >= SAFE_MIN_Y && r.y <= SAFE_MAX_Y,
        `Card ${card.id} relic ${i} y=${r.y} must be between ${SAFE_MIN_Y} and ${SAFE_MAX_Y}`
      );
    }
  }
});
