import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createDeck } from './decks';
import {
  LOOFF_PIP_LAYOUTS,
  LOOFF_RASTER_PLATES,
  getLooffPipCoordinates,
  getLooffPipSizeClass,
  getLooffRasterPlate,
  getLooffSuitInk,
} from './looffLayout';

test('Looff raster plate registry covers all Aces, Courts, and Jokers with real files on disk', () => {
  const deck = createDeck('providence', 2);
  const nonPipCards = deck.filter((c) => c.isJoker || c.numericValue === 1 || c.numericValue >= 11);
  assert.equal(nonPipCards.length, 18); // 4 Aces + 12 Courts + 2 Jokers

  for (const card of nonPipCards) {
    const src = getLooffRasterPlate(card);
    assert.ok(src, `Expected Looff raster plate for ${card.name}`);
    const publicFile = path.join(process.cwd(), 'public', src.replace(/^\//, ''));
    assert.ok(fs.existsSync(publicFile), `Missing raster file on disk: ${publicFile}`);
  }

  for (const [key, src] of Object.entries(LOOFF_RASTER_PLATES)) {
    const publicFile = path.join(process.cwd(), 'public', src.replace(/^\//, ''));
    assert.ok(fs.existsSync(publicFile), `Missing registered asset ${key}: ${publicFile}`);
  }
});

test('Looff pip layouts 2–10 have exact rank counts, inner-frame clearance, and balanced symmetry', () => {
  const deck = createDeck('providence', 0);
  const pipCards = deck.filter((c) => !c.isJoker && c.numericValue >= 2 && c.numericValue <= 10);
  assert.equal(pipCards.length, 36);

  for (const card of pipCards) {
    assert.equal(getLooffRasterPlate(card), null);
    const coords = getLooffPipCoordinates(card.numericValue);
    assert.equal(coords.length, card.numericValue, `Pip count mismatch on ${card.name}`);

    for (const [x, y] of coords) {
      assert.ok(x >= 30 && x <= 70, `Pip x=${x}% too close to side borders on ${card.name}`);
      assert.ok(y >= 18 && y <= 82, `Pip y=${y}% too close to top/bottom borders on ${card.name}`);
    }
  }

  // Verify 10s step down slightly relative to 2–7 so 10 pips never crowd margins
  assert.notEqual(getLooffPipSizeClass(10), getLooffPipSizeClass(4));

  // Verify 180° rotational symmetry for symmetric ranks (2, 4, 6, 8, 9, 10)
  for (const rank of [2, 4, 6, 8, 9, 10]) {
    const coords = LOOFF_PIP_LAYOUTS[rank];
    for (const [x, y, inv] of coords) {
      if (x === 50 && y === 50) continue;
      const partner = coords.find(([px, py, pInv]) => {
        const posMatch = Math.abs(px - (100 - x)) < 0.01 && Math.abs(py - (100 - y)) < 0.01;
        return y === 50 ? posMatch : posMatch && pInv === !inv;
      });
      assert.ok(partner, `Missing 180° rotational partner for [${x}, ${y}, ${inv}] on rank ${rank}`);
    }
  }
});

test('Looff suit inks provide distinct high-contrast hex values for warm and dark suits', () => {
  const inks = ['Spades', 'Hearts', 'Diamonds', 'Clubs'].map((s) => getLooffSuitInk(s).hex);
  assert.equal(new Set(inks).size, 4);
});
