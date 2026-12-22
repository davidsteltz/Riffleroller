import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createDeck, createJokerCard } from '../engine/decks';
import { CARD_LORE } from './lore';
import {
  CARD_RELATIONSHIPS,
  MARKED_HANDS,
  findActiveTablePairings,
  getMarkedHands,
  getRelationshipsByFilter,
  getRelationshipsForCard,
} from './relationships';

const EUCHRE_COURT_IDS = [
  'euc-spades-j',
  'euc-spades-q',
  'euc-spades-k',
  'euc-hearts-j',
  'euc-hearts-q',
  'euc-hearts-k',
  'euc-clubs-j',
  'euc-clubs-q',
  'euc-clubs-k',
  'euc-diamonds-j',
  'euc-diamonds-q',
  'euc-diamonds-k',
];

const BANNED_PROSE_PATTERNS = [
  /\bethereal\b/i,
  /\bwhispers?\s+dance\b/i,
  /\bneon\b/i,
  /\bshimmering\s+portal\b/i,
  /\bdestiny\b/i,
];

describe('relationships data integrity', () => {
  it('references only valid card IDs present in CARD_LORE with no self-ties or duplicate pairs', () => {
    const seenPairs = new Set<string>();
    for (const rel of CARD_RELATIONSHIPS) {
      const [a, b] = rel.cards;
      assert.notEqual(a, b, `Self-tie found on ${rel.id}`);
      assert.ok(CARD_LORE[a], `Missing lore entry for ${a} in ${rel.id}`);
      assert.ok(CARD_LORE[b], `Missing lore entry for ${b} in ${rel.id}`);
      const key = [a, b].sort().join('::');
      assert.equal(seenPairs.has(key), false, `Duplicate relationship pair ${key}`);
      seenPairs.add(key);
    }

    for (const hand of MARKED_HANDS) {
      assert.ok(hand.beats.length >= 3 && hand.beats.length <= 5, `Hand ${hand.id} should have 3–5 beats`);
      for (const beat of hand.beats) {
        assert.ok(CARD_LORE[beat.cardId], `Missing lore entry for ${beat.cardId} in hand ${hand.id}`);
      }
    }
  });

const STANDARD_COURT_IDS = [
  'std-spades-j', 'std-spades-q', 'std-spades-k',
  'std-hearts-j', 'std-hearts-q', 'std-hearts-k',
  'std-clubs-j', 'std-clubs-q', 'std-clubs-k',
  'std-diamonds-j', 'std-diamonds-q', 'std-diamonds-k',
];

const SPANISH_COURT_IDS = [
  'esp-oros-10', 'esp-oros-11', 'esp-oros-12',
  'esp-copas-10', 'esp-copas-11', 'esp-copas-12',
  'esp-espadas-10', 'esp-espadas-11', 'esp-espadas-12',
  'esp-bastos-10', 'esp-bastos-11', 'esp-bastos-12',
];

const TAROT_COURT_IDS = [
  'tarot-wands-p', 'tarot-wands-kn', 'tarot-wands-q', 'tarot-wands-k',
  'tarot-cups-p', 'tarot-cups-kn', 'tarot-cups-q', 'tarot-cups-k',
  'tarot-swords-p', 'tarot-swords-kn', 'tarot-swords-q', 'tarot-swords-k',
  'tarot-pentacles-p', 'tarot-pentacles-kn', 'tarot-pentacles-q', 'tarot-pentacles-k',
];

  it('gives every court character across all four decks at least 2 connected ties', () => {
    for (const courtId of [
      ...EUCHRE_COURT_IDS,
      ...STANDARD_COURT_IDS,
      ...SPANISH_COURT_IDS,
      ...TAROT_COURT_IDS,
    ]) {
      const ties = getRelationshipsForCard(courtId);
      assert.ok(
        ties.length >= 2,
        `Expected court ${courtId} to have >= 2 ties, found ${ties.length}`
      );
    }
  });

  it('obeys editorial prose guardrails across all scenes and story beats', () => {
    const allCopy: string[] = [
      ...CARD_RELATIONSHIPS.flatMap((r) => [r.title, r.fromLabel, r.toLabel, r.scene]),
      ...MARKED_HANDS.flatMap((h) => [h.title, h.epigraph, ...h.beats.map((b) => b.beat)]),
    ];
    for (const text of allCopy) {
      for (const pattern of BANNED_PROSE_PATTERNS) {
        assert.equal(pattern.test(text), false, `Banned prose cliché matched "${pattern}" in: ${text}`);
      }
    }
  });

  it('filters Parlor Ledger ties and Marked Hands cleanly by deck and category', () => {
    const euchreTies = getRelationshipsByFilter('euchre');
    assert.ok(euchreTies.length >= 16);
    assert.ok(euchreTies.every((r) => r.deckType === 'euchre'));

    const euchreRivals = getRelationshipsByFilter('euchre', 'rival');
    assert.ok(euchreRivals.length >= 2);
    assert.ok(euchreRivals.every((r) => r.category === 'rival'));

    const euchreHands = getMarkedHands('euchre');
    assert.ok(euchreHands.length >= 2);
  });
});

describe('findActiveTablePairings', () => {
  const euchreDeck = createDeck('euchre');
  const findEuc = (id: string) => {
    const card = euchreDeck.find((c) => c.id === id);
    assert.ok(card, `Card ${id} missing from euchre deck`);
    return card;
  };

  it('triggers only when both connected cards are face-up', () => {
    const silas = findEuc('euc-spades-j');
    const robin = findEuc('euc-clubs-j');

    const oneFaceDown = findActiveTablePairings([
      { card: silas, faceUp: true },
      { card: robin, faceUp: false },
    ]);
    assert.equal(oneFaceDown.pairings.length, 0);
    assert.equal(oneFaceDown.totalCount, 0);

    const bothFaceUp = findActiveTablePairings([
      { card: silas, faceUp: true },
      { card: robin, faceUp: true },
    ]);
    assert.equal(bothFaceUp.pairings.length, 1);
    assert.equal(bothFaceUp.pairings[0].relationship.id, 'euc-black-bowers');
  });

  it('triggers a Joker wild interruption when a face-up Joker shares the baize with a face-up court', () => {
    const joker1 = createJokerCard('euchre', 1);
    const mrsLark = findEuc('euc-hearts-q');
    const nineSpades = findEuc('euc-spades-9');

    // Joker beside a pip card only: no court interruption
    const withPipOnly = findActiveTablePairings([
      { card: joker1, faceUp: true },
      { card: nineSpades, faceUp: true },
    ]);
    assert.equal(withPipOnly.jokerNotes.length, 0);

    // Joker beside a face-up Euchre court card: triggers Euchre-tuned Joker note
    const withCourt = findActiveTablePairings([
      { card: joker1, faceUp: true },
      { card: mrsLark, faceUp: true },
    ]);
    assert.equal(withCourt.jokerNotes.length, 1);
    assert.match(withCourt.jokerNotes[0].title, /Grand Joker I/);

    const joker2 = createJokerCard('euchre', 2);
    const withHarlequin = findActiveTablePairings([
      { card: joker2, faceUp: true },
      { card: mrsLark, faceUp: true },
    ]);
    assert.equal(withHarlequin.jokerNotes.length, 1);
    assert.match(withHarlequin.jokerNotes[0].title, /Harlequin Joker II/);
  });
});
