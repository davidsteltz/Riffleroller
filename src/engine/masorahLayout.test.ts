import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  MASORAH_CARD_BACK_URL,
  MASORAH_FACE_PAPER_HEX,
  MASORAH_RASTER_PLATES,
  getMasorahMajorTitle,
  getMasorahPipCoordinates,
  getMasorahPipSizeClass,
  getMasorahPlateTrim,
  getMasorahRasterPlate,
  getMasorahSuitInk,
} from './masorahLayout';
import { createDeck } from './decks';
import { isCourtCard } from '../data/relationships';

test('Masorah paper stock and canonical T78 card back match klaf carpet-page palette', () => {
  assert.equal(MASORAH_FACE_PAPER_HEX, '#F4ECE0');
  assert.equal(
    MASORAH_CARD_BACK_URL,
    '/assets/aistudio/Masorah_Carpet_Seal_Extended_T78_4680de21.png',
  );
  const backAbs = path.resolve(process.cwd(), 'public', MASORAH_CARD_BACK_URL.replace(/^\//, ''));
  assert.equal(fs.existsSync(backAbs), true);
});

test('Masorah Batch 1 plates (00–03) resolve cleanly to approved files and never cross-substitute', () => {
  const deck = createDeck('masorah', 0);
  assert.equal(deck.length, 78);

  const expectedBatch1: Record<number, string> = {
    0: '/assets/aistudio/00_The_Fool_7ed17ee5.jpg',
    1: '/assets/aistudio/01_The_Magician_b793be34.jpg',
    2: '/assets/aistudio/02_The_High_Priestess_c3c33902.jpg',
    3: '/assets/aistudio/03_The_Empress_bd04fc75.jpg',
  };

  for (const [numStr, expectedUrl] of Object.entries(expectedBatch1)) {
    const num = Number(numStr);
    const card = deck.find((c) => c.isMajorArcana && c.numericValue === num);
    assert.ok(card, `Expected masorah Major Arcana ${num}`);
    assert.equal(getMasorahRasterPlate(card), expectedUrl);
    const abs = path.resolve(process.cwd(), 'public', expectedUrl.replace(/^\//, ''));
    assert.equal(fs.existsSync(abs), true, `Missing approved plate file: ${abs}`);
  }

  // Remaining 18 Majors (04–21), 4 Minor Aces, 16 Courts, and 36 Numbered Pips resolve to null
  for (const card of deck) {
    if (card.isMajorArcana && card.numericValue <= 3) continue;
    assert.equal(
      getMasorahRasterPlate(card),
      null,
      `Expected pending/pip card ${card.id} to resolve null without cross-deck substitution`,
    );
  }

  // Check explicitly staged null keys exist in MASORAH_RASTER_PLATES for all 38 pending plates
  for (let i = 4; i <= 21; i++) {
    assert.equal(MASORAH_RASTER_PLATES[`major:${i}`], null);
  }
  for (const suit of ['Wands', 'Cups', 'Swords', 'Pentacles']) {
    assert.equal(MASORAH_RASTER_PLATES[`${suit}:1`], null);
    for (const rank of [11, 12, 13, 14]) {
      assert.equal(MASORAH_RASTER_PLATES[`${suit}:${rank}`], null);
    }
  }
});

test('Masorah per-plate trims isolate black corner triangles (00–02) and Empress outer shadow', () => {
  const foolTrim = getMasorahPlateTrim('/assets/aistudio/00_The_Fool_7ed17ee5.jpg');
  assert.ok(foolTrim.clipPath.includes('inset(0.8%'));
  assert.ok(foolTrim.scale > 1);

  const empressTrim = getMasorahPlateTrim('/assets/aistudio/03_The_Empress_bd04fc75.jpg');
  assert.ok(empressTrim.clipPath.includes('inset(5.2% 5.8%'));
  assert.ok(empressTrim.scale > foolTrim.scale);
});

test('Masorah suit inks and pip layouts cover all Tarot 78 suits and ranks 2–10', () => {
  const colors = new Set(
    ['Wands', 'Cups', 'Swords', 'Pentacles', 'Major Arcana'].map(
      (s) => getMasorahSuitInk(s).hex,
    ),
  );
  assert.equal(colors.size, 5);
  assert.equal(getMasorahMajorTitle(2), 'THE HIGH PRIESTESS');

  for (let count = 2; count <= 10; count++) {
    const coords = getMasorahPipCoordinates(count);
    assert.equal(coords.length, count);
    assert.ok(getMasorahPipSizeClass(count).includes('%'));
  }

  const deckWithJokers = createDeck('masorah', 2);
  assert.equal(deckWithJokers.length, 80);
  const courts = deckWithJokers.filter((c) => isCourtCard(c));
  assert.equal(courts.length, 16);
});
