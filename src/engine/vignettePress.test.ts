import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, createJokerCard, type PlayingCard } from './decks';
import {
  WEEKDAY_ETYMOLOGY,
  WITNESS_TONES,
  formatAlmanacDates,
  formatBroadsidePlainText,
  generateBroadsideVignette,
  generateDailyBroadside,
  generateStandaloneDailyBroadside,
  getBeatRoles,
  getWeekdayEtymology,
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
    assert.equal(a.almanacDates.weekday, 'Tuesday');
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
    assert.equal(a.vignette.almanacDates?.weekday, 'Tuesday');
    assert.equal(a.vignette.almanacDates?.line, a.almanacDates.line);
    const plainText = formatBroadsidePlainText(a.vignette);
    assert.ok(plainText.startsWith('TUESDAY · TODAY’S BROADSIDE\n'));
    assert.ok(plainText.includes(a.almanacDates.line));
  });

  it('computes accurate Hebrew and Chinese lunisolar dates including leap months and pre-Lunar-New-Year boundaries', () => {
    const leapDate = formatAlmanacDates(new Date(2025, 6, 30));
    assert.equal(leapDate.weekday, 'Wednesday');
    assert.equal(leapDate.gregorian, 'July 30, 2025');
    assert.equal(leapDate.hebrew, '5 Av 5785');
    assert.equal(leapDate.hebrewNative, 'ה׳ אב תשפ״ה');
    assert.equal(leapDate.hebrewCompact, 'ה׳ אב');
    assert.equal(leapDate.chinese, 'Leap 6th Month 6, Yi-Si');
    assert.equal(leapDate.chineseNative, '乙巳年閏六月初六');
    assert.equal(leapDate.chineseCompact, '乙巳 閏六月初六');

    const janFirst = formatAlmanacDates(new Date(2026, 0, 1));
    assert.equal(janFirst.weekday, 'Thursday');
    assert.equal(janFirst.hebrew, '12 Tevet 5786');
    assert.equal(janFirst.hebrewNative, 'י״ב טבת תשפ״ו');
    assert.equal(janFirst.chinese, '11th Month 13, Yi-Si');
    assert.equal(janFirst.chineseNative, '乙巳年十一月十三');

    // Gematria special cases: 15 (ט״ו) and 16 (ט״ז), single-digit geresh (׳), twenties (כ׳ / 廿)
    const tevet15 = formatAlmanacDates(new Date(2026, 11, 25));
    assert.equal(tevet15.weekday, 'Friday');
    assert.equal(tevet15.hebrew, '15 Tevet 5787');
    assert.equal(tevet15.hebrewNative, 'ט״ו טבת תשפ״ז');
    assert.equal(tevet15.chineseNative, '丙午年十一月十七');

    const tevet16 = formatAlmanacDates(new Date(2026, 11, 26));
    assert.equal(tevet16.weekday, 'Saturday');
    assert.equal(tevet16.hebrew, '16 Tevet 5787');
    assert.equal(tevet16.hebrewNative, 'ט״ז טבת תשפ״ז');
    assert.equal(tevet16.chineseNative, '丙午年十一月十八');

    const tevet20 = formatAlmanacDates(new Date(2026, 11, 30));
    assert.equal(tevet20.weekday, 'Wednesday');
    assert.equal(tevet20.hebrew, '20 Tevet 5787');
    assert.equal(tevet20.hebrewNative, 'כ׳ טבת תשפ״ז');
    assert.equal(tevet20.chineseNative, '丙午年十一月廿二');

    // Re-generating with dateKey preserves almanac dates and weekday when switching tone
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
    assert.equal(retoned.almanacDates?.weekday, 'Tuesday');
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

  it('deduplicates coda from tie highlights, avoids doubled entry sentences, and avoids stray mid-sentence caps', () => {
    // 1. Coda does not repeat Ledger Tie scene prose
    const vDaily = generateDailyBroadside(catalog, new Date(2026, 11, 29)).vignette;
    assert.ok(vDaily.tieHighlights.length > 0);
    assert.equal(vDaily.coda, vDaily.tone.closingLine);
    assert.ok(!vDaily.coda.includes(vDaily.tieHighlights[0].scene));

    // 2. Redundant single-sentence lore + tie stance folds cleanly without doubling
    const courier = catalog.get('tarot-pentacles-kn')!;
    const ansel = catalog.get('tarot-pentacles-p')!;
    const ace = catalog.get('tarot-pentacles-a')!;
    const solsticeV = generateBroadsideVignette([ace, ansel, courier], { toneId: 'dry' });
    assert.doesNotMatch(solsticeV.beats[2].prose, /clears customs.*clears customs/i);
    assert.doesNotMatch(solsticeV.beats[2].prose, /,\s+The\b/);

    // 3. Common leading words ("The", "Split") lowercase properly after comma bridges
    const fiveSpades = catalog.get('std-spades-5')!;
    const twoDiamonds = catalog.get('std-diamonds-2')!;
    const commaV = generateBroadsideVignette([ace, fiveSpades, twoDiamonds], { toneId: 'hushed' });
    for (const b of commaV.beats) {
      assert.doesNotMatch(b.prose, /,\s+(The|Split|Inverted|Twin)\b/);
    }
  });

  it('provides complete 7-day multilingual weekday etymology and appends colophon line to daily plain text', () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
    assert.deepEqual(Object.keys(WEEKDAY_ETYMOLOGY), [...days]);
    for (const day of days) {
      const entry = getWeekdayEtymology(day);
      assert.ok(entry);
      assert.equal(getWeekdayEtymology(day.toLowerCase()), entry);
      assert.ok(entry.oldEnglish.length > 0 && entry.gloss.length > 0);
      assert.ok(entry.french.term.length > 0 && entry.french.gloss.length > 0);
      assert.ok(entry.japanese.term.length > 0 && entry.japanese.gloss.length > 0);
      assert.ok(entry.hebrew.term.length > 0 && entry.hebrew.gloss.length > 0);
    }

    const tue = getWeekdayEtymology('Tuesday')!;
    assert.equal(tue.oldEnglish, 'Tīwesdæg');
    assert.equal(tue.gloss, "Tiw's Day");
    assert.equal(tue.french.term, 'Mardi');
    assert.equal(tue.japanese.term, '火曜日');
    assert.equal(tue.hebrew.term, 'יום שלישי');

    const vDaily = generateDailyBroadside(catalog, new Date(2026, 11, 29)).vignette;
    assert.ok(
      formatBroadsidePlainText(vDaily).endsWith("Tuesday · Tiw's Day · Mardi · 火曜日 · יום שלישי")
    );
  });

  it('always resolves 3 cards and a valid vignette across year-boundary dates and partial/empty catalogs', () => {
    const boundaryDates = [
      new Date(2026, 11, 30),
      new Date(2026, 11, 31),
      new Date(2027, 0, 1),
      new Date(2027, 0, 2),
    ];

    for (const d of boundaryDates) {
      const fromCatalog = generateDailyBroadside(catalog, d);
      assert.equal(fromCatalog.cards.length, 3, `Expected 3 cards for ${d.toDateString()}`);
      assert.ok(fromCatalog.vignette.beats.length === 3);
      assert.ok(fromCatalog.vignette.tieHighlights.length >= 1);

      const standalone = generateStandaloneDailyBroadside(d);
      assert.equal(standalone.cards.length, 3, `Expected 3 standalone cards for ${d.toDateString()}`);
      assert.ok(standalone.vignette.beats.length === 3);
      assert.ok(standalone.vignette.tieHighlights.length >= 1);

      const emptyCatalogFallback = generateDailyBroadside(new Map(), d);
      assert.equal(emptyCatalogFallback.cards.length, 3);
      assert.ok(emptyCatalogFallback.vignette.tieHighlights.length >= 1);
    }
  });
});

