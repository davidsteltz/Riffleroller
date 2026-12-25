import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, createJokerCard, type PlayingCard } from './decks';
import {
  WITNESS_TONES,
  formatAlmanacDates,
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
    assert.equal(a.almanacDates.gregorian, 'December 22, 2026');
    assert.equal(a.almanacDates.hebrew, '12 Tevet 5787');
    assert.equal(a.almanacDates.hebrewNative, 'י״ב טבת תשפ״ז');
    assert.equal(a.almanacDates.hebrewCompact, 'י״ב טבת');
    assert.equal(a.almanacDates.chinese, '11th Month 14, Bing-Wu');
    assert.equal(a.almanacDates.chineseNative, '丙午年十一月十四');
    assert.equal(a.almanacDates.chineseCompact, '丙午 十一月十四');
    assert.equal(
      a.almanacDates.line,
      'December 22, 2026 · י״ב טבת תשפ״ז (12 Tevet 5787) · 丙午年十一月十四 (11th Month 14, Bing-Wu)'
    );
    assert.equal(a.vignette.almanacDates?.line, a.almanacDates.line);
    assert.ok(formatBroadsidePlainText(a.vignette).includes(a.almanacDates.line));
  });

  it('computes accurate Hebrew and Chinese lunisolar dates including leap months and pre-Lunar-New-Year boundaries', () => {
    const leapDate = formatAlmanacDates(new Date(2025, 6, 30));
    assert.equal(leapDate.gregorian, 'July 30, 2025');
    assert.equal(leapDate.hebrew, '5 Av 5785');
    assert.equal(leapDate.hebrewNative, 'ה׳ אב תשפ״ה');
    assert.equal(leapDate.hebrewCompact, 'ה׳ אב');
    assert.equal(leapDate.chinese, 'Leap 6th Month 6, Yi-Si');
    assert.equal(leapDate.chineseNative, '乙巳年閏六月初六');
    assert.equal(leapDate.chineseCompact, '乙巳 閏六月初六');

    const janFirst = formatAlmanacDates(new Date(2026, 0, 1));
    assert.equal(janFirst.hebrew, '12 Tevet 5786');
    assert.equal(janFirst.hebrewNative, 'י״ב טבת תשפ״ו');
    assert.equal(janFirst.chinese, '11th Month 13, Yi-Si');
    assert.equal(janFirst.chineseNative, '乙巳年十一月十三');

    // Gematria special cases: 15 (ט״ו) and 16 (ט״ז), single-digit geresh (׳), twenties (כ׳ / 廿)
    const tevet15 = formatAlmanacDates(new Date(2026, 11, 25));
    assert.equal(tevet15.hebrew, '15 Tevet 5787');
    assert.equal(tevet15.hebrewNative, 'ט״ו טבת תשפ״ז');
    assert.equal(tevet15.chineseNative, '丙午年十一月十七');

    const tevet16 = formatAlmanacDates(new Date(2026, 11, 26));
    assert.equal(tevet16.hebrew, '16 Tevet 5787');
    assert.equal(tevet16.hebrewNative, 'ט״ז טבת תשפ״ז');
    assert.equal(tevet16.chineseNative, '丙午年十一月十八');

    const tevet20 = formatAlmanacDates(new Date(2026, 11, 30));
    assert.equal(tevet20.hebrew, '20 Tevet 5787');
    assert.equal(tevet20.hebrewNative, 'כ׳ טבת תשפ״ז');
    assert.equal(tevet20.chineseNative, '丙午年十一月廿二');

    // Re-generating with dateKey preserves almanac dates when switching tone
    const picked = [
      catalog.get('std-spades-a')!,
      catalog.get('std-spades-q')!,
      catalog.get('std-spades-k')!,
    ];
    const retoned = generateBroadsideVignette(picked, {
      source: 'daily',
      dateKey: '2026-12-22',
      toneId: 'wry',
    });
    assert.equal(retoned.almanacDates?.hebrew, '12 Tevet 5787');
    assert.equal(retoned.almanacDates?.hebrewNative, 'י״ב טבת תשפ״ז');
    assert.equal(retoned.almanacDates?.chinese, '11th Month 14, Bing-Wu');
    assert.equal(retoned.almanacDates?.chineseNative, '丙午年十一月十四');
  });

  it('stitches fragments cleanly without colon splices, abrupt perspective jumps, or repeated reversals', () => {
    const death = catalog.get('tarot-major-13')!;
    const solon = catalog.get('tarot-swords-k')!;
    const barley = catalog.get('tarot-pentacles-k')!;
    const reversedTower = { ...catalog.get('tarot-major-16')!, reversed: true };

    for (const tone of WITNESS_TONES) {
      const v = generateBroadsideVignette([death, solon, barley], { toneId: tone.id });
      for (const beat of v.beats) {
        assert.doesNotMatch(beat.prose, /:\s+[A-Z]/, `Unexpected colon splice in ${beat.prose}`);
        assert.doesNotMatch(beat.prose, /\.\.|,\.|\s{2,}/, `Malformed punctuation in ${beat.prose}`);
      }
      // First-person lore on Death should be framed as a quoted voice
      assert.match(v.beats[0].prose, /“[^”]*\bmy\b[^”]*”/i);
      // Ledger tie beat should weave smoothly with "Beside ..."
      assert.match(v.beats[1].prose, /^.*Beside Barley, Solon [a-z]/);

      const revV = generateBroadsideVignette([reversedTower, solon, barley], { toneId: tone.id });
      const revProse = revV.beats[0].prose;
      assert.match(revProse, /Yet turned upside down, the plate speaks of [^;(]+; [a-z]/);
      assert.doesNotMatch(revProse, /upside down.*upside down|inverted.*inverted/i);
      assert.doesNotMatch(revProse, /\([^)]*reversed[^)]*\)/i);
    }
  });
});
