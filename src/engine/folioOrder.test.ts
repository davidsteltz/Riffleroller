import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD_BACKS } from './cardBacks';
import {
  buildCanonicalFolioItems,
  formatFolioAnnouncement,
  getFolioGroupChips,
} from './folioOrder';

const UNICODE_BRAILLE_PATTERN = /[\u2800-\u28FF]/;

test('Standard 52 (French & Wonderland) folio follows canonical Back -> Aces -> Courts -> Jokers -> Pips order', () => {
  for (const deckType of ['standard', 'wonderland'] as const) {
    const items = buildCanonicalFolioItems(deckType, CARD_BACKS[deckType]);
    // 1 back + 4 aces + 12 courts + 2 jokers + 36 pips = 55 plates
    assert.equal(items.length, 55);
    assert.equal(items[0].kind, 'back');
    assert.equal(items[0].group, 'back');

    const chips = getFolioGroupChips(items);
    assert.deepEqual(
      chips.map((c) => [c.id, c.count]),
      [
        ['back', 1],
        ['aces', 4],
        ['courts', 12],
        ['jokers', 2],
        ['pips', 36],
      ]
    );
    // Aces start at index 1 in canonical suit order (Spades, Hearts, Diamonds, Clubs)
    assert.equal(items[1].card?.suit, 'Spades');
    assert.equal(items[2].card?.suit, 'Hearts');
    assert.equal(items[3].card?.suit, 'Diamonds');
    assert.equal(items[4].card?.suit, 'Clubs');
    // Courts start with Kings
    assert.equal(items[5].card?.shortRank, 'K');
  }
});

test('Baraja 48 (Spanish & Chapaco) folio respects Baraja ranks and includes both finished Jokers', () => {
  for (const deckType of ['spanish', 'tarija'] as const) {
    const items = buildCanonicalFolioItems(deckType, CARD_BACKS[deckType]);
    const chips = getFolioGroupChips(items);
    // 1 back + 4 aces + 12 courts (10/11/12) + 2 jokers + 32 pips (2-9) = 51
    assert.equal(items.length, 51);
    assert.deepEqual(
      chips.map((c) => [c.id, c.count]),
      [
        ['back', 1],
        ['aces', 4],
        ['courts', 12],
        ['jokers', 2],
        ['pips', 32],
      ]
    );
  }
});

test('Euchre 24 (Victoria & Barkeater) folio adapts cleanly to 24-card deck (9-A + Back + Jokers)', () => {
  for (const deckType of ['euchre', 'adirondack'] as const) {
    const items = buildCanonicalFolioItems(deckType, CARD_BACKS[deckType]);
    const chips = getFolioGroupChips(items);
    // 1 back + 4 aces + 12 courts + 2 jokers + 8 pips (9s & 10s) = 27
    assert.equal(items.length, 27);
    assert.deepEqual(
      chips.map((c) => [c.id, c.count]),
      [
        ['back', 1],
        ['aces', 4],
        ['courts', 12],
        ['jokers', 2],
        ['pips', 8],
      ]
    );
  }
});

test('Tarot 78 (Arcadian, Meridian & Bauta) folio groups Back -> Major Arcana -> Aces -> Courts -> Jokers -> Pips', () => {
  for (const deckType of ['tarot', 'thoth', 'venetia'] as const) {
    const items = buildCanonicalFolioItems(deckType, CARD_BACKS[deckType]);
    const chips = getFolioGroupChips(items);
    // 1 back + 22 majors + 4 aces + 16 courts + 2 jokers + 36 pips = 81
    assert.equal(items.length, 81);
    assert.deepEqual(
      chips.map((c) => [c.id, c.count]),
      [
        ['back', 1],
        ['trumps', 22],
        ['aces', 4],
        ['courts', 16],
        ['jokers', 2],
        ['pips', 36],
      ]
    );
    assert.equal(items[1].card?.name, 'The Fool');
  }
});

test('formatFolioAnnouncement outputs clean plain English and strictly zero Unicode Braille', () => {
  const items = buildCanonicalFolioItems('wonderland', CARD_BACKS.wonderland);
  const faceAnnouncement = formatFolioAnnouncement(1, items);
  const flippedRotatedAnnouncement = formatFolioAnnouncement(5, items, {
    flipped: true,
    rotated180: true,
    backLabel: 'Guilloché Banknote',
  });

  assert.equal(UNICODE_BRAILLE_PATTERN.test(faceAnnouncement), false);
  assert.equal(UNICODE_BRAILLE_PATTERN.test(flippedRotatedAnnouncement), false);
  assert.match(faceAnnouncement, /^Plate 2 of 55:/);
  assert.match(flippedRotatedAnnouncement, /Guilloché Banknote/);
  assert.match(flippedRotatedAnnouncement, /180 degrees/);
});
