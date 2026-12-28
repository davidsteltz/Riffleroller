import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeck, createJokerCard } from './decks';
import {
  containsBrailleUnicode,
  encodeCardBrailleCells,
  encodeUebToken,
  formatCardAriaLabel,
  formatDieAriaLabel,
  formatDominoAriaLabel,
  formatYachtRowAriaLabel,
} from './brailleAccessibility';

test('encodeUebToken produces authentic UEB Grade-1 dot matrices with number indicator', () => {
  // k = [1,3], h = [1,2,5]
  assert.deepEqual(encodeUebToken('kh'), [
    [1, 3],
    [1, 2, 5],
  ]);
  // 10c = number sign [3,4,5,6], 1=[1], 0=[2,4,5], c=[1,4]
  assert.deepEqual(encodeUebToken('10c'), [
    [3, 4, 5, 6],
    [1],
    [2, 4, 5],
    [1, 4],
  ]);
});

test('encodeCardBrailleCells covers Standard, Euchre, Spanish, Woodblock Tarot, Thoth, and Jokers', () => {
  const stdDeck = createDeck('standard');
  const kHearts = stdDeck.find((c) => c.shortRank === 'K' && c.suit === 'Hearts')!;
  const tenClubs = stdDeck.find((c) => c.shortRank === '10' && c.suit === 'Clubs')!;
  assert.equal(encodeCardBrailleCells(kHearts).code, 'kh');
  assert.equal(encodeCardBrailleCells(tenClubs).code, '10c');
  assert.equal(encodeCardBrailleCells(tenClubs).cells.length, 4);

  const euchreDeck = createDeck('euchre');
  const jSpades = euchreDeck.find((c) => c.shortRank === 'J' && c.suit === 'Spades')!;
  assert.equal(encodeCardBrailleCells(jSpades).code, 'js');

  const spanishDeck = createDeck('spanish');
  const sieteOros = spanishDeck.find((c) => c.numericValue === 7 && c.suit === 'Oros')!;
  const doceBastos = spanishDeck.find((c) => c.numericValue === 12 && c.suit === 'Bastos')!;
  assert.equal(encodeCardBrailleCells(sieteOros).code, '7o');
  assert.equal(encodeCardBrailleCells(doceBastos).code, '12b');

  const tarotDeck = createDeck('tarot');
  const fool = tarotDeck.find((c) => c.isMajorArcana && c.numericValue === 0)!;
  const world = tarotDeck.find((c) => c.isMajorArcana && c.numericValue === 21)!;
  const pageCups = tarotDeck.find((c) => !c.isMajorArcana && c.suit === 'Cups' && c.numericValue === 11)!;
  assert.equal(encodeCardBrailleCells(fool).code, '0');
  assert.equal(encodeCardBrailleCells(world).code, '21');
  assert.equal(encodeCardBrailleCells(pageCups).code, 'pnc');

  const thothDeck = createDeck('thoth');
  const princeWands = thothDeck.find((c) => !c.isMajorArcana && c.suit === 'Wands' && c.numericValue === 12)!;
  const aceDisks = thothDeck.find((c) => !c.isMajorArcana && c.suit === 'Disks' && c.numericValue === 1)!;
  assert.equal(encodeCardBrailleCells(princeWands).code, 'prw');
  assert.equal(encodeCardBrailleCells(aceDisks).code, 'ad');

  const joker = createJokerCard('standard', 1);
  assert.equal(encodeCardBrailleCells(joker).code, 'jk');
});

test('front-loaded accessible labels stay concise and never contain Unicode Braille characters', () => {
  const stdDeck = createDeck('standard');
  const kHearts = stdDeck.find((c) => c.shortRank === 'K' && c.suit === 'Hearts')!;
  const qDiamonds = stdDeck.find((c) => c.shortRank === 'Q' && c.suit === 'Diamonds')!;
  const nineClubs = stdDeck.find((c) => c.shortRank === '9' && c.suit === 'Clubs')!;

  const l1 = formatCardAriaLabel({ card: kHearts, faceUp: false });
  const l2 = formatCardAriaLabel({ card: qDiamonds, faceUp: true, row: 0, col: 2, selected: true });
  const l3 = formatCardAriaLabel({ card: nineClubs, faceUp: true, playable: true });
  assert.equal(l1, 'Facedown');
  assert.equal(l2, 'Q♦ · R1 C3 · selected');
  assert.equal(l3, '9♣ · playable');

  assert.equal(formatDominoAriaLabel({ a: 6, b: 4, playable: true }), '6|4 · playable');
  assert.equal(formatDominoAriaLabel({ a: 3, b: 3 }), '3|3 · double');
  assert.equal(formatDieAriaLabel({ sides: 6, value: 1, held: true }), 'd6: 1 · held');
  assert.equal(formatDieAriaLabel({ sides: 20, value: 19 }), 'd20: 19');
  assert.equal(formatDieAriaLabel({ sides: 6, value: 5, unrolled: true }), 'd6 · unrolled');
  assert.equal(formatDieAriaLabel({ sides: 20, value: 1, unrolled: true }), 'd20 · unrolled');
  assert.equal(
    formatYachtRowAriaLabel({ label: 'Full House', scored: false, canPreview: true, preview: 25 }),
    'Full House · open · 25 pts'
  );
  assert.equal(
    formatYachtRowAriaLabel({ label: 'Sixes', scored: true, committed: 18 }),
    'Sixes · scored · 18'
  );

  for (const label of [l1, l2, l3]) {
    assert.equal(containsBrailleUnicode(label), false);
    assert.equal(/click to|press enter|button/i.test(label), false);
  }
});
