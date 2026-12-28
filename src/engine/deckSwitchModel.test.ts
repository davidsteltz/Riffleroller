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
} from './deckSwitchModel';
import { DECK_DEFINITIONS } from './decks';
import { PUBLIC_CARD_BACK_LIST } from './cardBacks';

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
});

test('getCompatibleDecksForTable filters strictly by game format and marks playable vs in-dev', () => {
  const euchre = getCompatibleDecksForTable('euchre');
  assert.deepEqual(
    euchre.map((o) => o.deck.id),
    ['euchre', 'adirondack', 'providence']
  );
  assert.equal(euchre[0].playable, true);
  assert.equal(euchre[1].playable, true);
  assert.equal(euchre[2].playable, true);
  assert.equal(euchre[2].inDevelopment, false);

  const truco = getCompatibleDecksForTable('truco');
  assert.deepEqual(
    truco.map((o) => o.deck.id),
    ['spanish', 'tarija', 'la-tigra', 'mizan']
  );
  assert.equal(truco[0].playable, true);
  assert.equal(truco[1].playable, true);
  assert.equal(truco[2].inDevelopment, true);
  assert.equal(truco[3].inDevelopment, true);

  const golf = getCompatibleDecksForTable('golf');
  assert.deepEqual(
    golf.filter((o) => o.playable).map((o) => o.deck.id),
    ['standard', 'wonderland', 'thousand-islands']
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
});
