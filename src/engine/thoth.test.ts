import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, isTarotDeck, THOTH_PIP_TITLES } from './decks';
import { CARD_BACKS, DECK_DEFAULT_CARD_BACKS, isValidCardBackId } from './cardBacks';
import { DECK_DEFAULT_THEMES } from './tableThemes';
import { getTarotCardReading } from './tarotMeanings';
import { DECK_LORE_META, BACK_LORE, getCardLore } from '../data/lore';

test('Thoth 78 deck follows Hermetic structure, courts, pip titles, and unique IDs', () => {
  const thoth = createDeck('thoth');
  assert.equal(thoth.length, 78);
  assert.equal(new Set(thoth.map((c) => c.id)).size, 78);
  assert.equal(isTarotDeck('thoth'), true);
  assert.equal(isTarotDeck('tarot'), true);
  assert.equal(isTarotDeck('venetia'), true);
  assert.equal(isTarotDeck('standard'), false);

  const majors = thoth.filter((c) => c.isMajorArcana);
  assert.equal(majors.length, 22);
  assert.equal(majors[0].name, 'The Fool');
  assert.equal(majors[8].name, 'Adjustment');
  assert.equal(majors[11].name, 'Lust');
  assert.equal(majors[14].name, 'Art');
  assert.equal(majors[20].name, 'The Aeon');
  assert.equal(majors[21].name, 'The Universe');

  const minors = thoth.filter((c) => !c.isMajorArcana);
  assert.equal(minors.length, 56);
  const suits = new Set(minors.map((c) => c.suit));
  assert.deepEqual(suits, new Set(['Wands', 'Cups', 'Swords', 'Disks']));

  // Courts: Princess, Prince, Queen, Knight
  for (const suit of suits) {
    const suitCourts = minors.filter((c) => c.suit === suit && c.numericValue >= 11);
    assert.deepEqual(
      suitCourts.map((c) => c.name),
      [`Princess of ${suit}`, `Prince of ${suit}`, `Queen of ${suit}`, `Knight of ${suit}`]
    );
  }

  // Required traditional pip titles
  const pipTitles = minors
    .map((c) => c.esotericTitle)
    .filter((t): t is string => Boolean(t));
  for (const expected of ['Dominion', 'Virtue', 'Ruin', 'Truce', 'Science', 'Work', 'Wealth']) {
    assert.ok(pipTitles.includes(expected), `Expected pip title "${expected}" to exist`);
  }
  assert.equal(Object.keys(THOTH_PIP_TITLES).length, 4);
});

test('Thoth 78 pairs with Solar Lithograph back, Smoked Velvet theme, and covers readings + lore', () => {
  assert.equal(isValidCardBackId('thoth'), true);
  assert.equal(CARD_BACKS.thoth.label, 'Solar Lithograph');
  assert.equal(DECK_DEFAULT_CARD_BACKS.thoth, 'thoth');
  for (const [id, label] of [
    ['rose', 'Stained-Glass Rose'],
    ['alchemical', 'Prismatic Hexagram'],
    ['ziggurat', "Draftsman's Ziggurat"],
  ] as const) {
    assert.equal(isValidCardBackId(id), true);
    assert.equal(CARD_BACKS[id].label, label);
    assert.equal(CARD_BACKS[id].deckOrigin, 'thoth');
  }
  assert.equal(DECK_DEFAULT_THEMES.thoth, 'smoked');
  assert.equal(DECK_LORE_META.thoth.cycleTitle, 'The Brass Meridian');
  assert.ok(BACK_LORE.thoth.length > 20);

  const thoth = createDeck('thoth');
  for (const card of thoth) {
    const upright = getTarotCardReading({ ...card, reversed: false });
    const reversed = getTarotCardReading({ ...card, reversed: true });
    assert.ok(upright && upright.meaning.length > 6, `Missing upright reading for ${card.id}`);
    assert.ok(reversed && reversed.meaning.length > 6, `Missing reversed reading for ${card.id}`);
    assert.notEqual(upright.meaning, reversed.meaning);

    const lore = getCardLore(card.id);
    assert.ok(lore && lore.lore.length > 10, `Missing lore for ${card.id}`);
  }
});
