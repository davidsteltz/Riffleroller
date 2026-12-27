import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeck } from './decks';
import {
  buildNotchedCornerPaths,
  buildOctagonPoints,
  buildRadialRaySegments,
  DECO_FOIL_EDITION,
  getThothFoilConfig,
} from './thothFinishing';

test('getThothFoilConfig returns valid unified finishing parameters across all 78 Meridian cards', () => {
  const deck = createDeck('thoth');
  assert.equal(deck.length, 78);

  const counts = { major: 0, court: 0, ace: 0, pip: 0 };

  for (const card of deck) {
    const cfg = getThothFoilConfig(card.suit, card.numericValue, Boolean(card.isMajorArcana));
    counts[cfg.category] += 1;

    // Consistent edition foil line weight across all 78 cards
    assert.equal(cfg.foilStrokeWidth, DECO_FOIL_EDITION.hairlineWidth);

    // Subtle interior hatching keeps pigments luminous (never murky)
    assert.ok(cfg.hatchOpacity > 0 && cfg.hatchOpacity <= DECO_FOIL_EDITION.maxHatchOpacity);

    // Focal hub & face-safe zone stay cleanly inside the 180×258 art plate
    assert.ok(cfg.centerX >= 20 && cfg.centerX <= 160, `centerX out of range for ${card.id}`);
    assert.ok(cfg.centerY >= 20 && cfg.centerY <= 220, `centerY out of range for ${card.id}`);
    assert.ok(cfg.safeZone.rx > 20 && cfg.safeZone.ry > 20, `safeZone too small for ${card.id}`);

    // Radial rays stay bounded
    assert.ok(cfg.rayCount >= 8 && cfg.rayCount <= 16);
    assert.notEqual(cfg.hatchAngleA, cfg.hatchAngleB, `hatching angles should vary for ${card.id}`);
  }

  assert.deepEqual(counts, {
    major: 22,
    court: 16,
    ace: 4,
    pip: 36,
  });
});

test('radial rays, octagon meridian wire, and corner brackets stay symmetrically bounded', () => {
  const rays = buildRadialRaySegments(90, 112, 16, 56, 130);
  assert.equal(rays.length, 16);
  assert.equal(rays.filter((r) => r.isCardinal).length, 4);

  const oct = buildOctagonPoints(180, 258, 8, 34);
  const pts = oct.split(' ');
  assert.equal(pts.length, 8);

  const corners = buildNotchedCornerPaths(180, 258, 4, 16, 4.5);
  assert.equal(corners.length, 4);
  for (const path of corners) {
    assert.ok(path.startsWith('M '));
  }
});
