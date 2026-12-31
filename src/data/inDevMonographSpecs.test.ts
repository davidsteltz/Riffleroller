import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  IN_DEVELOPMENT_DECK_IDS,
  STAGE_I_DECK_IDS,
  createDeck,
  isStageIDeck,
} from '../engine/decks';
import {
  IN_DEV_MONOGRAPH_SPECS,
  getInDevMonographSpec,
} from './inDevMonographSpecs';
import { DECK_LORE_META, getBackLore } from './lore';

test('Every in-development deck has a complete monograph specimen sheet matching its format, suits, and on-disk asset', () => {
  const expectedIds = Array.from(IN_DEVELOPMENT_DECK_IDS).sort();
  const actualIds = Object.keys(IN_DEV_MONOGRAPH_SPECS).sort();

  assert.deepEqual(
    actualIds,
    expectedIds,
    'IN_DEV_MONOGRAPH_SPECS keys must match IN_DEVELOPMENT_DECK_IDS 1:1',
  );
  assert.equal(expectedIds.length, 14);
  assert.deepEqual(Array.from(STAGE_I_DECK_IDS), ['hesse']);

  for (const deckId of expectedIds) {
    const spec = getInDevMonographSpec(deckId);
    assert.ok(spec, `Missing monograph spec for ${deckId}`);
    assert.equal(spec.deckType, deckId);
    assert.ok(spec.title.trim().length > 0, `${deckId}: empty title`);
    assert.ok(spec.format.trim().length > 0, `${deckId}: empty format`);
    assert.ok(spec.backDimensions.trim().length > 0, `${deckId}: empty dimensions`);
    assert.ok(spec.conceptBlurb.trim().length > 20, `${deckId}: concept blurb too short`);
    assert.ok(spec.suitSectionHeading.trim().length > 0, `${deckId}: empty suit section heading`);

    // Stage semantics: Hesse is Stage I, the other 13 are Stage II
    if (isStageIDeck(deckId)) {
      assert.equal(spec.stage, 'I');
      assert.match(spec.statusLabel, /Stage I/i);
      assert.match(spec.shortBadge, /Stage I/i);
    } else {
      assert.equal(spec.stage, 'II');
      assert.match(spec.statusLabel, /Stage II/i);
      assert.match(spec.shortBadge, /Stage II/i);
    }

    // Palette must have 4 valid 6-digit hex swatches
    assert.equal(spec.palette.length, 4, `${deckId}: expected 4 palette tokens`);
    for (const token of spec.palette) {
      assert.match(token.hex, /^#[0-9A-Fa-f]{6}$/, `${deckId}: invalid hex ${token.hex}`);
      assert.ok(token.name.trim().length > 0, `${deckId}: empty palette token name`);
      assert.ok(token.role.trim().length > 0, `${deckId}: empty palette token role`);
    }

    // Suits must match createDeck(deckId) minor suits cleanly
    const deckSuits = new Set(
      createDeck(deckId)
        .filter((c) => !c.isMajorArcana)
        .map((c) => c.suit),
    );
    assert.equal(spec.suits.length, 4, `${deckId}: expected 4 suit specs`);
    assert.deepEqual(
      new Set(spec.suits.map((s) => s.suit)),
      deckSuits,
      `${deckId}: monograph suits must match createDeck(${deckId}) minor suits`,
    );
    for (const suitSpec of spec.suits) {
      assert.ok(suitSpec.summary.trim().length > 0, `${deckId}: empty suit summary for ${suitSpec.suit}`);
    }

    // Lore presence
    assert.ok(DECK_LORE_META[deckId], `${deckId}: missing DECK_LORE_META`);
    assert.ok(getBackLore(deckId).trim().length > 0, `${deckId}: empty getBackLore`);

    // Back asset exists on disk
    const diskRelPath = spec.backAssetPath.startsWith('/assets/')
      ? path.join('public', spec.backAssetPath.slice(1))
      : spec.backAssetPath;
    assert.equal(
      fs.existsSync(diskRelPath),
      true,
      `${deckId}: missing card-back asset at ${diskRelPath}`,
    );
  }
});
