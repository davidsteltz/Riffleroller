import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createDeck, createJokerCard, getDeckDefaultSurfaceId, getDeckDefinition } from './decks';
import { getDeckFaceGroundColor } from './cardFormat';
import {
  CIMARRON_FACE_PAPER_HEX,
  CIMARRON_PIP_LAYOUTS,
  CIMARRON_RASTER_PLATES,
  getCimarronPipCoordinates,
  getCimarronPipSizeClass,
  getCimarronRasterPlate,
  getCimarronSuitInk,
} from './cimarronLayout';
import { resolveCornerIndexGeometry } from './cardCornerIndex';

test('all 18 Cimarron uploaded Ace, Court, and Joker raster plate assets exist on disk under public/', () => {
  const keys = Object.keys(CIMARRON_RASTER_PLATES);
  assert.deepEqual(keys.sort(), [
    'Clubs:1',
    'Clubs:11',
    'Clubs:12',
    'Clubs:13',
    'Diamonds:1',
    'Diamonds:11',
    'Diamonds:12',
    'Diamonds:13',
    'Hearts:1',
    'Hearts:11',
    'Hearts:12',
    'Hearts:13',
    'Spades:1',
    'Spades:11',
    'Spades:12',
    'Spades:13',
    'joker:1',
    'joker:2',
  ]);
  for (const key of keys) {
    const webPath = CIMARRON_RASTER_PLATES[key];
    const absPath = path.join(process.cwd(), 'public', webPath.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(absPath), `Missing Cimarron plate asset ${absPath}`);
  }
  const backAbsPath = path.join(
    process.cwd(),
    'public',
    'assets/aistudio/Card_Back_180_FIXED_5c7b8e6a.png'
  );
  assert.ok(fs.existsSync(backAbsPath), `Missing Cimarron card back asset ${backAbsPath}`);
});

test('Cimarron · Standard 52 resolves all 16 Aces & Courts plus 2 Jokers to uploaded raster plates, and 2-10 to programmatic pips', () => {
  const def = getDeckDefinition('cimarron');
  assert.equal(def.slug, 'cimarron');
  assert.equal(def.editionTier, 'Signature Edition');
  assert.equal(def.cardCount, 52);
  assert.equal(getDeckDefaultSurfaceId('cimarron'), 'leather');
  assert.equal(getDeckFaceGroundColor('cimarron'), CIMARRON_FACE_PAPER_HEX);

  const deck = createDeck('cimarron');
  assert.equal(deck.length, 52);

  const illustrated = deck.filter(
    (c) => c.numericValue === 1 || c.numericValue >= 11
  );
  assert.equal(illustrated.length, 16);
  for (const card of illustrated) {
    assert.ok(getCimarronRasterPlate(card), `${card.id} should map to uploaded raster asset`);
  }

  const numberCards = deck.filter((c) => c.numericValue >= 2 && c.numericValue <= 10);
  assert.equal(numberCards.length, 36);
  for (const card of numberCards) {
    assert.equal(getCimarronRasterPlate(card), null);
    assert.equal(getCimarronPipCoordinates(card.numericValue).length, card.numericValue);
    assert.ok(getCimarronPipSizeClass(card.numericValue).length > 0);
  }

  const jokers = [createJokerCard('cimarron', 1), createJokerCard('cimarron', 2)];
  for (const joker of jokers) {
    assert.equal(joker.isJoker, true);
    assert.ok(getCimarronRasterPlate(joker), `Joker ${joker.id} should map to uploaded raster asset`);
    const geom = resolveCornerIndexGeometry({
      deckType: 'cimarron',
      silhouette: 'S52',
      isJoker: true,
      jokerEdgeLabel: 'vertical',
    });
    assert.equal(geom.jokerEdgeLabel, 'vertical');
    assert.equal(geom.bottomRightAnchor.transform, 'rotate(180deg)');
  }
});

test('Cimarron pip layouts are complete for 2–10 and suit inks maintain greyscale separation', () => {
  for (let rank = 2; rank <= 10; rank += 1) {
    assert.equal(CIMARRON_PIP_LAYOUTS[rank].length, rank);
  }
  const hearts = getCimarronSuitInk('Hearts');
  const diamonds = getCimarronSuitInk('Diamonds');
  const spades = getCimarronSuitInk('Spades');
  const clubs = getCimarronSuitInk('Clubs');
  assert.notEqual(hearts.hex, spades.hex);
  assert.notEqual(diamonds.hex, clubs.hex);
});
