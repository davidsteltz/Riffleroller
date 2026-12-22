import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, createJokerCard, type PlayingCard } from './decks';
import {
  WITNESS_TONES,
  formatBroadsidePlainText,
  generateBroadsideVignette,
  generateDailyBroadside,
  getBeatRoles,
} from './vignettePress';

function buildCatalog(): Map<string, PlayingCard> {
  const map = new Map<string, PlayingCard>();
  for (const dt of ['standard', 'euchre', 'spanish', 'tarot'] as const) {
    for (const c of createDeck(dt)) map.set(c.id, c);
    for (const idx of [1, 2]) {
      const j = createJokerCard(dt, idx);
      map.set(j.id, j);
    }
  }
  return map;
}

describe('vignettePress narrative grammar', () => {
  const catalog = buildCatalog();

  it('assigns dramatic beat progressions matching hand length', () => {
    assert.deepEqual(getBeatRoles(1), ['Omen']);
    assert.deepEqual(getBeatRoles(3), ['Omen', 'Turn', 'Reckoning']);
    assert.deepEqual(getBeatRoles(5), ['Omen', 'Approach', 'Turn', 'Escalation', 'Reckoning']);
    assert.equal(getBeatRoles(7).length, 7);
    assert.equal(getBeatRoles(7)[6], 'Aftermath');
  });

  it('weaves live Ledger ties when connected court cards are dealt together', () => {
    const amane = catalog.get('std-spades-q')!;
    const oren = catalog.get('std-spades-k')!;
    const ace = catalog.get('std-spades-a')!;
    const v = generateBroadsideVignette([ace, amane, oren], { toneId: 'dry' });

    assert.equal(v.beats.length, 3);
    assert.ok(v.tieHighlights.length >= 1, 'Expected at least one woven tie highlight');
    assert.equal(v.title, v.tieHighlights[0].title);
    assert.match(v.beats[1].prose, /Oren|Amané/i);
    assert.match(formatBroadsidePlainText(v), /RIFFLEROLLER/i);
  });

  it('reflects Tarot reversals and deck-specific Joker intrusions', () => {
    const tower = { ...catalog.get('tarot-major-16')!, reversed: true };
    const joker = catalog.get('joker-tarot-1')!;
    const queen = catalog.get('tarot-cups-q')!;
    const v = generateBroadsideVignette([tower, joker, queen], { dieFace: 3 });

    assert.equal(v.tone.id, 'ominous');
    assert.equal(v.beats[0].isReversed, true);
    assert.match(v.beats[0].prose, /inverted|upside down|reversed/i);
    assert.equal(v.beats[1].isJoker, true);
    assert.match(v.beats[1].prose, /unlisted trump/i);
  });

  it('produces a deterministic Daily Broadside for any fixed calendar date', () => {
    const date = new Date(2026, 11, 22);
    const a = generateDailyBroadside(catalog, date);
    const b = generateDailyBroadside(catalog, date);
    const nextDay = generateDailyBroadside(catalog, new Date(2026, 11, 23));

    assert.equal(a.vignette.id, b.vignette.id);
    assert.equal(a.cards.length, 3);
    assert.ok(a.vignette.tieHighlights.length >= 1, 'Daily broadside should always carry a live tie');
    assert.notEqual(a.vignette.dateKey, nextDay.vignette.dateKey);
    assert.equal(WITNESS_TONES.length, 6);
  });
});
