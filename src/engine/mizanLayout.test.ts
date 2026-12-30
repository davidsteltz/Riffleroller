import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createDeck, getDeckDefinition, isBarajaDeck, isInDevelopmentDeck } from './decks';
import {
  MIZAN_CARD_BACK_URL,
  MIZAN_RASTER_PLATES,
  MIZAN_SUIT_SPECS,
  getMizanAbbasidSuitName,
  getMizanCardDisplayTitle,
  getMizanPipCoordinates,
  getMizanPipSizeClass,
  getMizanRasterPlate,
  getPendingMizanCourtKeys,
  getShippedMizanFacePlateUrls,
} from './mizanLayout';
import { getCardThumbnailUrl } from './cardThumbnails';
import { resolveRulesFolioEntry } from './rulesFolio';
import { buildCanonicalFolioItems } from './folioOrder';
import { CARD_BACKS } from './cardBacks';
import { createTrucoDeck } from './trucoEngine';

test('Mīzān maps Baraja 48 suits cleanly to Abbasid equivalents and authentic la pinta breaks', () => {
  assert.equal(getMizanAbbasidSuitName('Oros'), 'Coins');
  assert.equal(getMizanAbbasidSuitName('Copas'), 'Goblets');
  assert.equal(getMizanAbbasidSuitName('Espadas'), 'Scimitars');
  assert.equal(getMizanAbbasidSuitName('Bastos'), 'Polo Sticks');

  assert.equal(MIZAN_SUIT_SPECS.Oros.pintaBreaks, 0);
  assert.equal(MIZAN_SUIT_SPECS.Copas.pintaBreaks, 1);
  assert.equal(MIZAN_SUIT_SPECS.Espadas.pintaBreaks, 2);
  assert.equal(MIZAN_SUIT_SPECS.Bastos.pintaBreaks, 3);
});

test('Mīzān ships all 4 Ace raster plates + Card Back on disk with matching WebP thumbnails and table-LOD assets', () => {
  const deck = createDeck('mizan', 0);
  assert.equal(deck.length, 48);

  const shippedCourtsAndAces = deck.filter(
    (c) => c.numericValue === 1 || c.numericValue >= 10
  );
  assert.equal(shippedCourtsAndAces.length, 16);
  for (const card of shippedCourtsAndAces) {
    const url = getMizanRasterPlate(card);
    assert.ok(url && url.startsWith('/assets/aistudio/'), `Expected canonical plate URL for ${card.id}`);
    const absMaster = path.resolve(process.cwd(), 'public', url.replace(/^\/+/, ''));
    assert.equal(fs.existsSync(absMaster), true, `Missing master raster on disk: ${absMaster}`);
    assert.ok(fs.statSync(absMaster).size > 0);

    const thumbUrl = getCardThumbnailUrl(url);
    assert.ok(thumbUrl.startsWith('/assets/aistudio/thumbs/') && thumbUrl.endsWith('.webp'));
    const absThumb = path.resolve(process.cwd(), 'public', thumbUrl.replace(/^\/+/, ''));
    assert.equal(fs.existsSync(absThumb), true, `Missing Gallery WebP thumbnail on disk: ${absThumb}`);
    assert.ok(fs.statSync(absThumb).size > 0);
  }

  // Card back + its thumbnail
  const absBack = path.resolve(process.cwd(), 'public', MIZAN_CARD_BACK_URL.replace(/^\/+/, ''));
  assert.equal(fs.existsSync(absBack), true);
  const backThumbUrl = getCardThumbnailUrl(MIZAN_CARD_BACK_URL);
  const absBackThumb = path.resolve(process.cwd(), 'public', backThumbUrl.replace(/^\/+/, ''));
  assert.equal(fs.existsSync(absBackThumb), true);

  // Confirm all 16 face plates (+ Card Back = 17 core plates) are shipped with zero pending courts
  const shippedFaces = getShippedMizanFacePlateUrls();
  assert.equal(shippedFaces.length, 16);
  assert.equal(new Set(shippedFaces).size, 16);
  assert.equal(getPendingMizanCourtKeys().length, 0);

  // Programmatic 2–9 pip cards never resolve to raster plates
  const pips = deck.filter((c) => c.numericValue >= 2 && c.numericValue <= 9);
  assert.equal(pips.length, 32);
  assert.ok(pips.every((c) => getMizanRasterPlate(c) === null));
});

test('Mīzān programmatic SVG pip coordinates for ranks 2–9 have exact counts and safe B48 bounds', () => {
  for (let rank = 2; rank <= 9; rank++) {
    const coords = getMizanPipCoordinates(rank);
    assert.equal(coords.length, rank, `Rank ${rank} must render exactly ${rank} pips`);
    assert.ok(getMizanPipSizeClass(rank).includes('cqi'));
    for (const [x, y] of coords) {
      assert.ok(x >= 28 && x <= 72, `Rank ${rank} pip x=${x} out of safe horizontal bounds`);
      assert.ok(y >= 19 && y <= 81, `Rank ${rank} pip y=${y} out of safe vertical bounds`);
    }
  }
});

test('Mīzān deck metadata, Rules Folio legend, Folio Order, and Truco integration stay consistent', () => {
  const def = getDeckDefinition('mizan');
  assert.equal(def.slug, 'mizan');
  assert.equal(isBarajaDeck('mizan'), true);
  assert.equal(isInDevelopmentDeck('mizan'), false);
  assert.equal(def.defaultSurfaceId, 'midnight');
  assert.equal(def.formatSubtitle, 'Baraja 48');
  assert.equal(def.editionTier, 'Signature Edition');

  // Display titles use Abbasid suit equivalents
  const aceOros = createDeck('mizan', 0).find((c) => c.suit === 'Oros' && c.numericValue === 1)!;
  const sotaCopas = createDeck('mizan', 0).find((c) => c.suit === 'Copas' && c.numericValue === 10)!;
  assert.equal(getMizanCardDisplayTitle(aceOros), 'Ace of Coins');
  assert.equal(getMizanCardDisplayTitle(sotaCopas), 'Sota of Goblets');

  // Rules Folio adapts suit legend for Mīzān
  const freestyleFolio = resolveRulesFolioEntry('freestyle-baraja', 'en', 'mizan');
  assert.deepEqual(
    freestyleFolio.entry.suits.map((s) => s.name),
    ['Coins (Oros)', 'Goblets (Copas)', 'Scimitars (Espadas)', 'Polo Sticks (Bastos)'],
  );
  const trucoFolio = resolveRulesFolioEntry('truco', 'en', 'mizan');
  assert.deepEqual(
    trucoFolio.entry.suits.map((s) => s.name),
    ['Scimitars (Espadas)', 'Polo Sticks (Bastos)', 'Coins (Oros)', 'Goblets (Copas)'],
  );

  // Folio order respects Baraja 48 ordering for Mīzān (back + 4 aces + 12 courts + 32 pips)
  const ordered = buildCanonicalFolioItems('mizan', CARD_BACKS.mizan);
  const orderedAces = ordered.filter((item) => item.group === 'aces');
  const orderedCourts = ordered.filter((item) => item.group === 'courts');
  const orderedPips = ordered.filter((item) => item.group === 'pips');
  assert.equal(orderedAces.length, 4);
  assert.equal(orderedCourts.length, 12);
  assert.equal(orderedPips.length, 32);

  // Truco 40-card pack supports Mīzān cleanly
  const trucoDeck = createTrucoDeck('mizan');
  assert.equal(trucoDeck.length, 40);
  assert.ok(trucoDeck.every((c) => c.deckType === 'mizan' && c.numericValue !== 8 && c.numericValue !== 9));

  // Registry keys include all 16 face plates (4 Aces + 12 Courts)
  assert.equal(Object.keys(MIZAN_RASTER_PLATES).length, 16);
});
