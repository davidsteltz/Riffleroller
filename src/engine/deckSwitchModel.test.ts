import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCompatibleDeckGroups,
  getCompatibleDecksForTable,
  getCompatibleFormatForTable,
  getDeckFormatCode,
  getGroupedCardBacks,
  getPlayTargetForDeck,
  resolveDeckForTable,
  resolveDeckSwitchBackState,
  resolveEuchreCardEdition,
  resolveManualBackSelectionState,
  skinEuchreCard,
} from './deckSwitchModel';
import { DECK_DEFINITIONS, createDeck, getDeckBySlug, isEuchreDeck } from './decks';
import {
  PREVIEW_CARD_BACK_LIST,
  PUBLIC_CARD_BACK_LIST,
  STANDARD_CARD_BACK_LIST,
  resolveCardBackForDeck,
} from './cardBacks';
import { getLooffRasterPlate } from './looffLayout';

test('getDeckFormatCode maps every registered deck to S52, B48, E24, or T78', () => {
  assert.equal(getDeckFormatCode('standard'), 'S52');
  assert.equal(getDeckFormatCode('wonderland'), 'S52');
  assert.equal(getDeckFormatCode('thousand-islands'), 'S52');
  assert.equal(getDeckFormatCode('spanish'), 'B48');
  assert.equal(getDeckFormatCode('tarija'), 'B48');
  assert.equal(getDeckFormatCode('la-tigra'), 'B48');
  assert.equal(getDeckFormatCode('mizan'), 'B48');
  assert.equal(getDeckFormatCode('euchre'), 'E24');
  assert.equal(getDeckFormatCode('adirondack'), 'E24');
  assert.equal(getDeckFormatCode('providence'), 'E24');
  assert.equal(getDeckFormatCode('tarot'), 'T78');
  assert.equal(getDeckFormatCode('thoth'), 'T78');
  assert.equal(getDeckFormatCode('masorah'), 'T78');
  assert.equal(getDeckFormatCode('ben-day'), 'T78');
  assert.equal(getDeckFormatCode('sweetgrass'), 'T78');
  assert.equal(getDeckFormatCode('harvey'), 'T78');
  assert.equal(getDeckFormatCode('hesse'), 'T78');
});

test('getCompatibleDecksForTable filters strictly by game format and marks playable vs in-dev', () => {
  const euchre = getCompatibleDecksForTable('euchre');
  assert.deepEqual(
    euchre.map((o) => o.deck.id),
    ['euchre', 'adirondack', 'providence', 'north-country']
  );
  assert.equal(euchre[0].playable, true);
  assert.equal(euchre[1].playable, true);
  assert.equal(euchre[2].playable, true);
  assert.equal(euchre[2].inDevelopment, false);
  assert.equal(euchre[3].playable, false);
  assert.equal(euchre[3].inDevelopment, true);

  const truco = getCompatibleDecksForTable('truco');
  assert.deepEqual(
    truco.map((o) => o.deck.id),
    ['spanish', 'tarija', 'mizan', 'la-tigra']
  );
  assert.equal(truco[0].playable, true);
  assert.equal(truco[1].playable, true);
  assert.equal(truco[2].playable, true);
  assert.equal(truco[2].inDevelopment, false);
  assert.equal(truco[3].inDevelopment, true);

  const golf = getCompatibleDecksForTable('golf');
  assert.deepEqual(
    golf.filter((o) => o.playable).map((o) => o.deck.id),
    ['standard', 'wonderland', 'cimarron', 'thousand-islands']
  );
  assert.ok(golf.every((o) => o.formatCode === 'S52'));

  const cardsAll = getCompatibleDecksForTable('cards');
  assert.equal(cardsAll.length, DECK_DEFINITIONS.length);
  const groups = getCompatibleDeckGroups('freestyle');
  assert.deepEqual(
    groups.map((g) => g.formatCode),
    ['S52', 'B48', 'E24', 'T78']
  );
});

test('getCompatibleFormatForTable matches format constraints', () => {
  assert.equal(getCompatibleFormatForTable('euchre'), 'E24');
  assert.equal(getCompatibleFormatForTable('truco'), 'B48');
  assert.equal(getCompatibleFormatForTable('golf'), 'S52');
  assert.equal(getCompatibleFormatForTable('cards'), null);
  assert.equal(getCompatibleFormatForTable('freestyle'), null);
});

test('getGroupedCardBacks partitions PUBLIC_CARD_BACK_LIST without leaking private backs', () => {
  const { baseBacks, alternatePlates } = getGroupedCardBacks();
  assert.equal(baseBacks.length + alternatePlates.length, PUBLIC_CARD_BACK_LIST.length);
  assert.ok(baseBacks.every((b) => b.tier === 'House Edition' || b.tier === 'Signature Edition'));
  assert.ok(alternatePlates.every((b) => b.tier === 'Alternate Plate'));
  assert.equal(
    baseBacks.some((b) => b.id === 'encore'),
    true
  );
  assert.equal(
    alternatePlates.some((b) => b.id === 'encore'),
    false
  );
  assert.ok(baseBacks.some((b) => b.id === 'masorah'));
  assert.ok(baseBacks.some((b) => b.id === 'adirondack'));
  assert.ok(alternatePlates.some((b) => b.id === 'guilloche'));
  assert.ok(alternatePlates.some((b) => b.id === 'azulejo'));
  assert.ok(alternatePlates.some((b) => b.id === 'observatory'));
  assert.ok(alternatePlates.some((b) => b.id === 'rose'));
});

test('resolveDeckForTable safely enforces compatibility and released status', () => {
  assert.equal(resolveDeckForTable('euchre', 'adirondack'), 'adirondack');
  assert.equal(resolveDeckForTable('euchre', 'standard'), 'euchre');
  assert.equal(resolveDeckForTable('euchre', 'providence'), 'providence');
  assert.equal(resolveDeckForTable('euchre', 'cimarron'), 'euchre');
  assert.equal(resolveDeckForTable('truco', 'tarija'), 'tarija');
  assert.equal(resolveDeckForTable('truco', 'la-tigra'), 'spanish');
  assert.equal(resolveDeckForTable('truco', 'tarot'), 'spanish');
  assert.equal(resolveDeckForTable('golf', 'wonderland'), 'wonderland');
  assert.equal(resolveDeckForTable('golf', 'edo'), 'standard');
  assert.equal(resolveDeckForTable('golf', 'euchre'), 'standard');
  assert.equal(resolveDeckForTable('cards', 'thoth'), 'thoth');
  assert.equal(resolveDeckForTable('cards', 'masorah'), 'standard');
});

test('getPlayTargetForDeck routes Gallery Play buttons to compatible tables', () => {
  assert.deepEqual(getPlayTargetForDeck('euchre'), {
    tableMode: 'euchre',
    deckType: 'euchre',
    label: 'Euchre',
  });
  assert.deepEqual(getPlayTargetForDeck('adirondack'), {
    tableMode: 'euchre',
    deckType: 'adirondack',
    label: 'Euchre',
  });
  assert.deepEqual(getPlayTargetForDeck('spanish'), {
    tableMode: 'truco',
    deckType: 'spanish',
    label: 'Truco',
  });
  assert.deepEqual(getPlayTargetForDeck('tarija'), {
    tableMode: 'truco',
    deckType: 'tarija',
    label: 'Truco',
  });
  assert.deepEqual(getPlayTargetForDeck('standard'), {
    tableMode: 'golf',
    deckType: 'standard',
    label: '9-Card Golf',
  });
  assert.deepEqual(getPlayTargetForDeck('wonderland'), {
    tableMode: 'golf',
    deckType: 'wonderland',
    label: '9-Card Golf',
  });
  assert.deepEqual(getPlayTargetForDeck('tarot'), {
    tableMode: 'cards',
    deckType: 'tarot',
    label: 'Card Table',
  });
  assert.deepEqual(getPlayTargetForDeck('thoth'), {
    tableMode: 'cards',
    deckType: 'thoth',
    label: 'Card Table',
  });
  assert.deepEqual(getPlayTargetForDeck('providence'), {
    tableMode: 'euchre',
    deckType: 'providence',
    label: 'Euchre',
  });
  assert.deepEqual(getPlayTargetForDeck('cimarron'), {
    tableMode: 'golf',
    deckType: 'cimarron',
    label: '9-Card Golf',
  });
});

test('Looff (providence) leaves preview/in-dev back lists, deduplicates PUBLIC_CARD_BACK_LIST, and resolves loof/looff slugs', () => {
  assert.equal(STANDARD_CARD_BACK_LIST.some((b) => b.id === 'providence'), true);
  assert.equal(PREVIEW_CARD_BACK_LIST.some((b) => b.id === 'providence'), false);
  assert.equal(
    PUBLIC_CARD_BACK_LIST.filter((b) => b.id === 'providence').length,
    1,
    'providence back must appear once in PUBLIC_CARD_BACK_LIST'
  );
  assert.equal(isEuchreDeck('providence'), true);
  assert.equal(getDeckBySlug('looff')?.id, 'providence');
  assert.equal(getDeckBySlug('loof')?.id, 'providence');
  assert.equal(STANDARD_CARD_BACK_LIST.some((b) => b.id === 'cimarron'), true);
  assert.equal(PREVIEW_CARD_BACK_LIST.some((b) => b.id === 'cimarron'), false);
  assert.equal(getDeckBySlug('cimarron')?.id, 'cimarron');
});

test('Euchre deck switcher resolves Victoria, Barkeater, and Looff fronts and defaults to native back+front unless overridden', () => {
  assert.equal(resolveEuchreCardEdition('euchre'), 'euchre');
  assert.equal(resolveEuchreCardEdition('adirondack'), 'adirondack');
  assert.equal(resolveEuchreCardEdition('providence'), 'providence');
  assert.equal(resolveEuchreCardEdition('standard'), 'euchre');

  const euchreCards = createDeck('euchre');
  assert.equal(euchreCards.length, 24);

  // Skinning every Euchre card to Looff (providence) wires all 16 Aces/Courts to raster plates and 8 9s/10s to Looff pip cards
  const looffSkinned = euchreCards.map((c) => skinEuchreCard(c, 'providence'));
  assert.ok(looffSkinned.every((c) => c.deckType === 'providence' && c.id.startsWith('prov-')));
  const looffPlates = looffSkinned.filter((c) => getLooffRasterPlate(c) !== null);
  assert.equal(looffPlates.length, 16);

  // Skinning to Barkeater (adirondack) wires all 24 cards to adirondack
  const barkeaterSkinned = euchreCards.map((c) => skinEuchreCard(c, 'adirondack'));
  assert.ok(barkeaterSkinned.every((c) => c.deckType === 'adirondack' && c.id.startsWith('adk-')));

  // Switching deck always resets to native back + front pairing
  const afterSwitchToLooff = resolveDeckSwitchBackState('providence');
  assert.deepEqual(afterSwitchToLooff, { cardBack: 'providence', matchDeckCardBack: true });
  assert.equal(
    resolveCardBackForDeck('providence', afterSwitchToLooff.cardBack, afterSwitchToLooff.matchDeckCardBack),
    'providence'
  );

  // Intentionally picking a custom back overrides only the back
  const customOverride = resolveManualBackSelectionState('adirondack', 'providence');
  assert.deepEqual(customOverride, { cardBack: 'adirondack', matchDeckCardBack: false });
  assert.equal(
    resolveCardBackForDeck('providence', customOverride.cardBack, customOverride.matchDeckCardBack),
    'adirondack'
  );

  // Switching deck again restores native back + front for the newly selected deck
  const afterSwitchToBarkeater = resolveDeckSwitchBackState('adirondack');
  assert.deepEqual(afterSwitchToBarkeater, { cardBack: 'adirondack', matchDeckCardBack: true });
  assert.equal(
    resolveCardBackForDeck('adirondack', afterSwitchToBarkeater.cardBack, afterSwitchToBarkeater.matchDeckCardBack),
    'adirondack'
  );

  // Picking the active deck's native back restores matched state
  const restoredNative = resolveManualBackSelectionState('adirondack', 'adirondack');
  assert.deepEqual(restoredNative, { cardBack: 'adirondack', matchDeckCardBack: true });
});
