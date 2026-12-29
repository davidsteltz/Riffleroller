import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RULES_FOLIO_REGISTRY,
  getAvailableFolioLocales,
  getFolioPaperGround,
  resolveCardTableFolioGameId,
  resolveRulesFolioEntry,
  type RulesFolioGameId,
} from './rulesFolio';

const ALL_GAME_IDS: RulesFolioGameId[] = [
  'golf',
  'euchre',
  'truco',
  'tarot-spreads',
  'freestyle-standard',
  'freestyle-baraja',
  'freestyle-euchre',
];

test('every playable game defines a complete English entry with 3–4 turn flow bullets and 4 suits', () => {
  for (const gameId of ALL_GAME_IDS) {
    const def = RULES_FOLIO_REGISTRY[gameId];
    assert.ok(def, `Missing definition for ${gameId}`);
    assert.equal(def.defaultLocale, 'en');
    const en = def.locales.en;
    assert.ok(en.title.trim().length > 0, `${gameId}: missing title`);
    assert.ok(en.silhouetteLabel.trim().length > 0, `${gameId}: missing silhouetteLabel`);
    assert.ok(en.objective.trim().length > 0, `${gameId}: missing objective`);
    assert.equal(en.suits.length, 4, `${gameId}: expected 4 suit legend entries`);
    assert.ok(
      en.turnFlow.length >= 3 && en.turnFlow.length <= 4,
      `${gameId}: expected 3 to 4 turn flow bullets, got ${en.turnFlow.length}`,
    );
    assert.ok(en.winCondition.trim().length > 0, `${gameId}: missing winCondition`);
  }
});

test('Truco exposes both English and Spanish locales while English-only games hide locale toggling', () => {
  const trucoLocales = getAvailableFolioLocales('truco');
  assert.deepEqual(trucoLocales, ['en', 'es']);

  const trucoEn = resolveRulesFolioEntry('truco', 'en');
  assert.equal(trucoEn.resolvedLocale, 'en');
  assert.equal(trucoEn.hasMultipleLocales, true);
  assert.match(trucoEn.entry.objective, /Rioplatense|Spanish/i);
  assert.match(trucoEn.entry.rankSummary, /sota.*caballo.*rey/i);

  const trucoEs = resolveRulesFolioEntry('truco', 'es');
  assert.equal(trucoEs.resolvedLocale, 'es');
  assert.equal(trucoEs.hasMultipleLocales, true);
  assert.equal(trucoEs.entry.title, 'Truco Argentino');
  assert.equal(trucoEs.entry.suits.length, 4);
  assert.ok(trucoEs.entry.scoringGroups && trucoEs.entry.scoringGroups.length >= 3);

  for (const englishOnlyId of ['golf', 'euchre', 'tarot-spreads', 'freestyle-standard'] as const) {
    const resolved = resolveRulesFolioEntry(englishOnlyId, 'en');
    assert.equal(resolved.hasMultipleLocales, false, `${englishOnlyId} should be English-only`);
    assert.deepEqual(resolved.availableLocales, ['en']);
  }
});

test('resolveRulesFolioEntry falls back cleanly to English when requested locale is unsupported or missing', () => {
  const golfFallback = resolveRulesFolioEntry('golf', 'es');
  assert.equal(golfFallback.resolvedLocale, 'en');
  assert.equal(golfFallback.entry.title, '9-Card Golf');

  const trucoFallback = resolveRulesFolioEntry('truco', 'fr');
  assert.equal(trucoFallback.resolvedLocale, 'en');
  assert.equal(trucoFallback.entry.title, 'Argentine Truco');

  const emptyFallback = resolveRulesFolioEntry('euchre', undefined);
  assert.equal(emptyFallback.resolvedLocale, 'en');
  assert.equal(emptyFallback.entry.title, 'Parlor Euchre');
});

test('Tarot spreads entry adapts suit & court terminology for Thoth decks', () => {
  const virgil = resolveRulesFolioEntry('tarot-spreads', 'en', 'tarot');
  assert.ok(virgil.entry.suits.some((s) => s.suitKey === 'Pentacles'));
  assert.match(virgil.entry.rankSummary, /Page, Knight, Queen, King/);

  const thoth = resolveRulesFolioEntry('tarot-spreads', 'en', 'thoth');
  assert.ok(thoth.entry.suits.some((s) => s.suitKey === 'Disks' && s.name === 'Disks'));
  assert.match(thoth.entry.rankSummary, /Princess, Prince, Queen, Knight/);
});

test('resolveCardTableFolioGameId maps all four silhouettes accurately', () => {
  assert.equal(resolveCardTableFolioGameId('standard'), 'freestyle-standard');
  assert.equal(resolveCardTableFolioGameId('thousand-islands'), 'freestyle-standard');
  assert.equal(resolveCardTableFolioGameId('wonderland'), 'freestyle-standard');
  assert.equal(resolveCardTableFolioGameId('spanish'), 'freestyle-baraja');
  assert.equal(resolveCardTableFolioGameId('tarija'), 'freestyle-baraja');
  assert.equal(resolveCardTableFolioGameId('euchre'), 'freestyle-euchre');
  assert.equal(resolveCardTableFolioGameId('adirondack'), 'freestyle-euchre');
  assert.equal(resolveCardTableFolioGameId('providence'), 'freestyle-euchre');
  assert.equal(resolveCardTableFolioGameId('tarot'), 'tarot-spreads');
  assert.equal(resolveCardTableFolioGameId('thoth'), 'tarot-spreads');
  assert.equal(resolveCardTableFolioGameId('venetia'), 'tarot-spreads');
});

test('getFolioPaperGround returns valid cream cardstock tokens derived from deck Layer 1', () => {
  const hexRe = /^#[0-9A-Fa-f]{6}$/;
  for (const deck of ['standard', 'adirondack', 'thousand-islands', 'tarija', 'tarot', 'thoth', 'venetia'] as const) {
    const paper = getFolioPaperGround(deck);
    assert.match(paper.background, hexRe, `Invalid background hex for ${deck}`);
    assert.match(paper.border, hexRe, `Invalid border hex for ${deck}`);
    assert.match(paper.ink, hexRe, `Invalid ink hex for ${deck}`);
  }
  assert.equal(getFolioPaperGround('tarija').background, '#F0E3C6');
  assert.equal(getFolioPaperGround('venetia').background, '#F3EBD6');
  assert.equal(getFolioPaperGround('adirondack').background, '#F3ECD6');
});

test('equal-suit games use compact-row suit strip while suit-specific games keep detailed grid boxes', () => {
  assert.equal(resolveRulesFolioEntry('golf', 'en').entry.suitLegendLayout, 'compact-row');
  assert.equal(resolveRulesFolioEntry('freestyle-standard', 'en').entry.suitLegendLayout, 'compact-row');
  assert.notEqual(resolveRulesFolioEntry('euchre', 'en').entry.suitLegendLayout, 'compact-row');
  assert.notEqual(resolveRulesFolioEntry('truco', 'en').entry.suitLegendLayout, 'compact-row');
  assert.notEqual(resolveRulesFolioEntry('tarot-spreads', 'en').entry.suitLegendLayout, 'compact-row');
});
