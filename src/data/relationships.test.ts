import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createDeck, createJokerCard, DECK_DEFINITIONS, isStageIDeck } from '../engine/decks';
import { EXHIBITION_WALKS } from './exhibitions';
import { BACK_LORE, CARD_LORE } from './lore';
import {
  CARD_RELATIONSHIPS,
  JOKER_INTERRUPTIONS,
  MARKED_HANDS,
  findActiveTablePairings,
  formatCardFallbackTitle,
  getCardDisplayName,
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

const THOTH_COURT_IDS = [
  'thoth-wands-pr', 'thoth-wands-pn', 'thoth-wands-q', 'thoth-wands-kn',
  'thoth-cups-pr', 'thoth-cups-pn', 'thoth-cups-q', 'thoth-cups-kn',
  'thoth-swords-pr', 'thoth-swords-pn', 'thoth-swords-q', 'thoth-swords-kn',
  'thoth-disks-pr', 'thoth-disks-pn', 'thoth-disks-q', 'thoth-disks-kn',
];

const VENETIA_COURT_IDS = [
  'bauta-page-wands', 'bauta-knight-wands', 'bauta-queen-wands', 'bauta-king-wands',
  'bauta-page-cups', 'bauta-knight-cups', 'bauta-queen-cups', 'bauta-king-cups',
  'bauta-page-swords', 'bauta-knight-swords', 'bauta-queen-swords', 'bauta-king-swords',
  'bauta-page-pentacles', 'bauta-knight-pentacles', 'bauta-queen-pentacles', 'bauta-king-pentacles',
];

const ADIRONDACK_COURT_IDS = [
  'adk-spades-j', 'adk-spades-q', 'adk-spades-k',
  'adk-hearts-j', 'adk-hearts-q', 'adk-hearts-k',
  'adk-clubs-j', 'adk-clubs-q', 'adk-clubs-k',
  'adk-diamonds-j', 'adk-diamonds-q', 'adk-diamonds-k',
];

const THOUSAND_ISLANDS_COURT_IDS = [
  'ti-spades-j', 'ti-spades-q', 'ti-spades-k',
  'ti-hearts-j', 'ti-hearts-q', 'ti-hearts-k',
  'ti-clubs-j', 'ti-clubs-q', 'ti-clubs-k',
  'ti-diamonds-j', 'ti-diamonds-q', 'ti-diamonds-k',
];

const CIMARRON_COURT_IDS = [
  'cim-spades-j', 'cim-spades-q', 'cim-spades-k',
  'cim-hearts-j', 'cim-hearts-q', 'cim-hearts-k',
  'cim-clubs-j', 'cim-clubs-q', 'cim-clubs-k',
  'cim-diamonds-j', 'cim-diamonds-q', 'cim-diamonds-k',
];

const TARIJA_COURT_IDS = [
  'tar-oros-10', 'tar-oros-11', 'tar-oros-12',
  'tar-copas-10', 'tar-copas-11', 'tar-copas-12',
  'tar-espadas-10', 'tar-espadas-11', 'tar-espadas-12',
  'tar-bastos-10', 'tar-bastos-11', 'tar-bastos-12',
];

const LA_TIGRA_COURT_IDS = [
  'ltg-spades-j', 'ltg-spades-q', 'ltg-spades-k',
  'ltg-hearts-j', 'ltg-hearts-q', 'ltg-hearts-k',
  'ltg-clubs-j', 'ltg-clubs-q', 'ltg-clubs-k',
  'ltg-diamonds-j', 'ltg-diamonds-q', 'ltg-diamonds-k',
];

const MIZAN_COURT_IDS = [
  'miz-oros-10', 'miz-oros-11', 'miz-oros-12',
  'miz-copas-10', 'miz-copas-11', 'miz-copas-12',
  'miz-espadas-10', 'miz-espadas-11', 'miz-espadas-12',
  'miz-bastos-10', 'miz-bastos-11', 'miz-bastos-12',
];

const BEN_DAY_COURT_IDS = [
  'bnd-wands-p', 'bnd-wands-kn', 'bnd-wands-q', 'bnd-wands-k',
  'bnd-cups-p', 'bnd-cups-kn', 'bnd-cups-q', 'bnd-cups-k',
  'bnd-swords-p', 'bnd-swords-kn', 'bnd-swords-q', 'bnd-swords-k',
  'bnd-pentacles-p', 'bnd-pentacles-kn', 'bnd-pentacles-q', 'bnd-pentacles-k',
];

const MASORAH_COURT_IDS = [
  'mas-spades-j', 'mas-spades-q', 'mas-spades-k',
  'mas-hearts-j', 'mas-hearts-q', 'mas-hearts-k',
  'mas-clubs-j', 'mas-clubs-q', 'mas-clubs-k',
  'mas-diamonds-j', 'mas-diamonds-q', 'mas-diamonds-k',
];

const HARVEY_COURT_IDS = [
  'hrv-wands-p', 'hrv-wands-kn', 'hrv-wands-q', 'hrv-wands-k',
  'hrv-cups-p', 'hrv-cups-kn', 'hrv-cups-q', 'hrv-cups-k',
  'hrv-swords-p', 'hrv-swords-kn', 'hrv-swords-q', 'hrv-swords-k',
  'hrv-pentacles-p', 'hrv-pentacles-kn', 'hrv-pentacles-q', 'hrv-pentacles-k',
];

const QUIET_HOURS_COURT_IDS = [
  'qhr-spades-j', 'qhr-spades-q', 'qhr-spades-k',
  'qhr-hearts-j', 'qhr-hearts-q', 'qhr-hearts-k',
  'qhr-clubs-j', 'qhr-clubs-q', 'qhr-clubs-k',
  'qhr-diamonds-j', 'qhr-diamonds-q', 'qhr-diamonds-k',
];

const WILDER_COURT_IDS = [
  'wld-spades-j', 'wld-spades-q', 'wld-spades-k',
  'wld-hearts-j', 'wld-hearts-q', 'wld-hearts-k',
  'wld-clubs-j', 'wld-clubs-q', 'wld-clubs-k',
  'wld-diamonds-j', 'wld-diamonds-q', 'wld-diamonds-k',
];

const GRIMM_COURT_IDS = [
  'grm-spades-j', 'grm-spades-q', 'grm-spades-k',
  'grm-hearts-j', 'grm-hearts-q', 'grm-hearts-k',
  'grm-clubs-j', 'grm-clubs-q', 'grm-clubs-k',
  'grm-diamonds-j', 'grm-diamonds-q', 'grm-diamonds-k',
];

const SWEETGRASS_COURT_IDS = [
  'swg-wands-p', 'swg-wands-kn', 'swg-wands-q', 'swg-wands-k',
  'swg-cups-p', 'swg-cups-kn', 'swg-cups-q', 'swg-cups-k',
  'swg-swords-p', 'swg-swords-kn', 'swg-swords-q', 'swg-swords-k',
  'swg-pentacles-p', 'swg-pentacles-kn', 'swg-pentacles-q', 'swg-pentacles-k',
];

const WONDERLAND_COURT_IDS = [
  'wnd-spades-j', 'wnd-spades-q', 'wnd-spades-k',
  'wnd-hearts-j', 'wnd-hearts-q', 'wnd-hearts-k',
  'wnd-clubs-j', 'wnd-clubs-q', 'wnd-clubs-k',
  'wnd-diamonds-j', 'wnd-diamonds-q', 'wnd-diamonds-k',
];

const EDO_COURT_IDS = [
  'edo-spades-j', 'edo-spades-q', 'edo-spades-k',
  'edo-hearts-j', 'edo-hearts-q', 'edo-hearts-k',
  'edo-clubs-j', 'edo-clubs-q', 'edo-clubs-k',
  'edo-diamonds-j', 'edo-diamonds-q', 'edo-diamonds-k',
];

const PROVIDENCE_COURT_IDS = [
  'prov-spades-j', 'prov-spades-q', 'prov-spades-k',
  'prov-hearts-j', 'prov-hearts-q', 'prov-hearts-k',
  'prov-clubs-j', 'prov-clubs-q', 'prov-clubs-k',
  'prov-diamonds-j', 'prov-diamonds-q', 'prov-diamonds-k',
];

const OBSERVATORY_COURT_IDS = [
  'obs-spades-j', 'obs-spades-q', 'obs-spades-k',
  'obs-hearts-j', 'obs-hearts-q', 'obs-hearts-k',
  'obs-clubs-j', 'obs-clubs-q', 'obs-clubs-k',
  'obs-diamonds-j', 'obs-diamonds-q', 'obs-diamonds-k',
];

const ENCORE_COURT_IDS = [
  'enc-spades-j', 'enc-spades-q', 'enc-spades-k',
  'enc-hearts-j', 'enc-hearts-q', 'enc-hearts-k',
  'enc-clubs-j', 'enc-clubs-q', 'enc-clubs-k',
  'enc-diamonds-j', 'enc-diamonds-q', 'enc-diamonds-k',
];

const AUDUBON_COURT_IDS = [
  'aud-spades-j', 'aud-spades-q', 'aud-spades-k',
  'aud-hearts-j', 'aud-hearts-q', 'aud-hearts-k',
  'aud-clubs-j', 'aud-clubs-q', 'aud-clubs-k',
  'aud-diamonds-j', 'aud-diamonds-q', 'aud-diamonds-k',
];

const AMENHOTEP_COURT_IDS = [
  'amn-spades-j', 'amn-spades-q', 'amn-spades-k',
  'amn-hearts-j', 'amn-hearts-q', 'amn-hearts-k',
  'amn-clubs-j', 'amn-clubs-q', 'amn-clubs-k',
  'amn-diamonds-j', 'amn-diamonds-q', 'amn-diamonds-k',
];

const URNES_COURT_IDS = [
  'urn-spades-j', 'urn-spades-q', 'urn-spades-k',
  'urn-hearts-j', 'urn-hearts-q', 'urn-hearts-k',
  'urn-clubs-j', 'urn-clubs-q', 'urn-clubs-k',
  'urn-diamonds-j', 'urn-diamonds-q', 'urn-diamonds-k',
];

  it('gives every court character across all twenty-seven integrated decks at least 2 connected ties', () => {
    for (const courtId of [
      ...EUCHRE_COURT_IDS,
      ...STANDARD_COURT_IDS,
      ...SPANISH_COURT_IDS,
      ...TAROT_COURT_IDS,
      ...THOTH_COURT_IDS,
      ...VENETIA_COURT_IDS,
      ...ADIRONDACK_COURT_IDS,
      ...THOUSAND_ISLANDS_COURT_IDS,
      ...CIMARRON_COURT_IDS,
      ...TARIJA_COURT_IDS,
      ...LA_TIGRA_COURT_IDS,
      ...MIZAN_COURT_IDS,
      ...BEN_DAY_COURT_IDS,
      ...MASORAH_COURT_IDS,
      ...HARVEY_COURT_IDS,
      ...QUIET_HOURS_COURT_IDS,
      ...WILDER_COURT_IDS,
      ...GRIMM_COURT_IDS,
      ...SWEETGRASS_COURT_IDS,
      ...WONDERLAND_COURT_IDS,
      ...EDO_COURT_IDS,
      ...PROVIDENCE_COURT_IDS,
      ...OBSERVATORY_COURT_IDS,
      ...ENCORE_COURT_IDS,
      ...AUDUBON_COURT_IDS,
      ...AMENHOTEP_COURT_IDS,
      ...URNES_COURT_IDS,
    ]) {
      const ties = getRelationshipsForCard(courtId);
      assert.ok(
        ties.length >= 2,
        `Expected court ${courtId} to have >= 2 ties, found ${ties.length}`
      );
    }
  });

  it('resolves every exhibition walk plate ID in CARD_LORE with a matching caption', () => {
    assert.ok(EXHIBITION_WALKS.length >= 7, `Expected at least 7 curated walks, found ${EXHIBITION_WALKS.length}`);
    for (const walk of EXHIBITION_WALKS) {
      for (const cardId of walk.cardIds) {
        assert.ok(CARD_LORE[cardId], `Missing CARD_LORE entry for ${cardId} in exhibition ${walk.id}`);
        assert.ok(
          typeof walk.captions[cardId] === 'string' && walk.captions[cardId].trim().length > 0,
          `Missing caption for ${cardId} in exhibition ${walk.id}`
        );
      }
    }
  });

  it('obeys editorial prose guardrails across all scenes, walks, lore, and story beats', () => {
    const allCopy: string[] = [
      ...CARD_RELATIONSHIPS.flatMap((r) => [r.title, r.fromLabel, r.toLabel, r.scene]),
      ...JOKER_INTERRUPTIONS.flatMap((j) => [j.title, j.line]),
      ...MARKED_HANDS.flatMap((h) => [h.title, h.epigraph, ...h.beats.map((b) => b.beat)]),
      ...EXHIBITION_WALKS.flatMap((w) => [
        w.title,
        w.subtitle,
        w.curatorialNote,
        ...Object.values(w.captions),
      ]),
      ...Object.values(BACK_LORE),
      ...Object.values(CARD_LORE).flatMap((entry) => [entry.character ?? '', entry.lore]),
    ];
    for (const text of allCopy) {
      for (const pattern of BANNED_PROSE_PATTERNS) {
        assert.equal(pattern.test(text), false, `Banned prose cliché matched "${pattern}" in: ${text}`);
      }
    }

    for (const [deck, aphorism] of Object.entries(BACK_LORE)) {
      assert.equal(
        /Turn the .* plate halfway round/i.test(aphorism),
        false,
        `Leftover BACK_LORE boilerplate found in ${deck}: ${aphorism}`
      );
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

    const thothTies = getRelationshipsByFilter('thoth');
    assert.ok(thothTies.length >= 20 && thothTies.length <= 24, `Expected 20–24 thoth ties, found ${thothTies.length}`);
    assert.ok(thothTies.every((r) => r.deckType === 'thoth'));
    for (const category of ['debt', 'vow', 'rival', 'unspoken', 'instrument'] as const) {
      assert.ok(
        getRelationshipsByFilter('thoth', category).length >= 3,
        `Expected balanced thoth coverage for category ${category}`
      );
    }

    const thothHands = getMarkedHands('thoth');
    assert.ok(thothHands.length >= 1);

    const integratedTargets = [
      { deck: 'venetia', min: 20, max: 24, minPerCategory: 3 },
      { deck: 'adirondack', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'thousand-islands', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'cimarron', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'tarija', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'la-tigra', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'mizan', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'ben-day', min: 20, max: 24, minPerCategory: 3 },
      { deck: 'masorah', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'harvey', min: 20, max: 24, minPerCategory: 3 },
      { deck: 'quiet-hours', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'wilder', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'grimm', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'sweetgrass', min: 20, max: 24, minPerCategory: 3 },
      { deck: 'wonderland', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'edo', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'providence', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'observatory-52', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'encore', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'audubon', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'amenhotep', min: 14, max: 18, minPerCategory: 2 },
      { deck: 'urnes', min: 14, max: 18, minPerCategory: 2 },
    ] as const;

    for (const target of integratedTargets) {
      const ties = getRelationshipsByFilter(target.deck);
      assert.ok(
        ties.length >= target.min && ties.length <= target.max,
        `Expected ${target.min}–${target.max} ties for ${target.deck}, found ${ties.length}`
      );
      assert.ok(ties.every((r) => r.deckType === target.deck));
      for (const category of ['debt', 'vow', 'rival', 'unspoken', 'instrument'] as const) {
        assert.ok(
          getRelationshipsByFilter(target.deck, category).length >= target.minPerCategory,
          `Expected balanced ${target.deck} coverage for category ${category}`
        );
      }
      assert.ok(
        getMarkedHands(target.deck).length >= 1,
        `Expected at least 1 Marked Hand for ${target.deck}`
      );
    }

    // Ben-Day now includes 2 deck-specific Jokers and interruptions
    assert.ok(CARD_LORE['joker-ben-day-1']);
    assert.ok(CARD_LORE['joker-ben-day-2']);
    assert.equal(
      JOKER_INTERRUPTIONS.filter((rule) => rule.deckType === 'ben-day').length,
      2
    );

    // Audubon edition must remain strictly heron-free across lore, relationships, jokers, and hands
    const audubonCopy = [
      ...Object.entries(CARD_LORE)
        .filter(([k]) => k.startsWith('aud-') || k.startsWith('joker-audubon-'))
        .flatMap(([, v]) => [v.character ?? '', v.lore]),
      ...CARD_RELATIONSHIPS.filter((r) => r.deckType === 'audubon').flatMap((r) => [
        r.title,
        r.fromLabel,
        r.toLabel,
        r.scene,
      ]),
      ...JOKER_INTERRUPTIONS.filter((j) => j.deckType === 'audubon').flatMap((j) => [
        j.title,
        j.line,
      ]),
      ...MARKED_HANDS.filter((h) => h.deckType === 'audubon').flatMap((h) => [
        h.title,
        h.epigraph,
        ...h.beats.map((b) => `${b.heading} ${b.beat}`),
      ]),
    ];
    for (const line of audubonCopy) {
      assert.equal(/\bherons?\b/i.test(line), false, `Audubon copy must remain heron-free: ${line}`);
    }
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

    const thothDeck = createDeck('thoth');
    const nerine = thothDeck.find((c) => c.id === 'thoth-cups-q');
    assert.ok(nerine, 'Card thoth-cups-q missing from thoth deck');

    const thothJoker1 = createJokerCard('thoth', 1);
    const withCounterfeitSun = findActiveTablePairings([
      { card: thothJoker1, faceUp: true },
      { card: nerine, faceUp: true },
    ]);
    assert.equal(withCounterfeitSun.jokerNotes.length, 1);
    assert.match(withCounterfeitSun.jokerNotes[0].title, /The Counterfeit Sun/);

    const thothJoker2 = createJokerCard('thoth', 2);
    const withMeridianJester = findActiveTablePairings([
      { card: thothJoker2, faceUp: true },
      { card: nerine, faceUp: true },
    ]);
    assert.equal(withMeridianJester.jokerNotes.length, 1);
    assert.match(withMeridianJester.jokerNotes[0].title, /The Meridian Jester/);

    const integratedJokerChecks = [
      { deck: 'venetia', courtId: 'bauta-queen-cups', j1: /Unmasked Prompter/, j2: /Canal Courier/ },
      { deck: 'adirondack', courtId: 'adk-spades-k', j1: /Ratirón:taks/, j2: /Partridge of Ahkwesáhsne/ },
      { deck: 'thousand-islands', courtId: 'ti-spades-k', j1: /River Skiff/, j2: /Channel Light/ },
      { deck: 'cimarron', courtId: 'cim-diamonds-k', j1: /Hourglass Raven/, j2: /Mirage Boot/ },
      { deck: 'tarija', courtId: 'tar-copas-11', j1: /El Diablo Chapaco/, j2: /La Alpaca T’ika/ },
      { deck: 'la-tigra', courtId: 'ltg-spades-q', j1: /El Mono Araña/, j2: /El Colibrí Esmeralda/ },
      { deck: 'mizan', courtId: 'miz-oros-12', j1: /Al-Jabr’s Paradox/, j2: /Eccentric Shamsa/ },
      { deck: 'ben-day', courtId: 'bnd-swords-k', j1: /The Wild Panel/, j2: /Plot Twist!/ },
      { deck: 'masorah', courtId: 'mas-swords-k', j1: /Master Sofer/, j2: /Keeper of the Rimonim/ },
      { deck: 'harvey', courtId: 'hrv-wands-q', j1: /Quilt Piecer/, j2: /Silk Dyer/ },
      { deck: 'quiet-hours', courtId: 'qhr-spades-q', j1: /Lantern Keeper/, j2: /Night Vine/ },
      { deck: 'wilder', courtId: 'wld-hearts-q', j1: /Fawn of Bramble/, j2: /Forest Piper/ },
      { deck: 'grimm', courtId: 'grm-spades-q', j1: /Lantern Keeper/, j2: /Hollow Key/ },
      { deck: 'sweetgrass', courtId: 'swg-pentacles-q', j1: /Basket Maker/, j2: /Three-Sisters Keeper/ },
      { deck: 'wonderland', courtId: 'wnd-hearts-q', j1: /Engraver/, j2: /Looking-Glass Clockmaker/ },
      { deck: 'edo', courtId: 'edo-spades-k', j1: /Midnight Watchman/, j2: /Rain-Eave Lantern/ },
      { deck: 'providence', courtId: 'prov-hearts-q', j1: /Broadsheet Devil/, j2: /Weir-Keeper/ },
      { deck: 'observatory-52', courtId: 'obs-spades-q', j1: /Trajectory Clerk/, j2: /Echoes on the Dish/ },
      { deck: 'encore', courtId: 'enc-hearts-q', j1: /Spotlight Blade/, j2: /Silk Norigae/ },
      { deck: 'audubon', courtId: 'aud-spades-q', j1: /Marsh Naturalist/, j2: /Plumage Keeper/ },
      { deck: 'amenhotep', courtId: 'amn-spades-k', j1: /Scarab Carver/, j2: /Keeper of the Nilometer/ },
      { deck: 'urnes', courtId: 'urn-clubs-q', j1: /Timber Wright/, j2: /Iron Riveter/ },
    ] as const;

    for (const check of integratedJokerChecks) {
      const deckCards = createDeck(check.deck);
      const courtCard = deckCards.find((c) => c.id === check.courtId);
      assert.ok(courtCard, `Card ${check.courtId} missing from ${check.deck} deck`);

      const j1Res = findActiveTablePairings([
        { card: createJokerCard(check.deck, 1), faceUp: true },
        { card: courtCard, faceUp: true },
      ]);
      assert.equal(j1Res.jokerNotes.length, 1, `Expected Joker I interruption for ${check.deck}`);
      assert.match(j1Res.jokerNotes[0].title, check.j1);

      const j2Res = findActiveTablePairings([
        { card: createJokerCard(check.deck, 2), faceUp: true },
        { card: courtCard, faceUp: true },
      ]);
      assert.equal(j2Res.jokerNotes.length, 1, `Expected Joker II interruption for ${check.deck}`);
      assert.match(j2Res.jokerNotes[0].title, check.j2);
    }
  });

  it('guarantees every referenced card has a non-slug human display name and disambiguates generic ranks', () => {
    const allReferencedCardIds = new Set<string>();
    for (const rel of CARD_RELATIONSHIPS) {
      allReferencedCardIds.add(rel.cards[0]);
      allReferencedCardIds.add(rel.cards[1]);
    }

    for (const cardId of allReferencedCardIds) {
      const name = getCardDisplayName(cardId);
      assert.ok(name && name.trim().length > 0, `Empty display name for ${cardId}`);
      // Must not be a raw hyphenated slug like wld-spades-a or amn-clubs-a
      assert.doesNotMatch(
        name,
        /^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+$/i,
        `Raw slug leaked as display name for ${cardId}: "${name}"`
      );
    }

    // Explicit checks for the previously leaking cards
    const wldSpadesA = getCardDisplayName('wld-spades-a', undefined, { disambiguate: true });
    assert.match(wldSpadesA, /Wilder/);
    assert.match(wldSpadesA, /Ace of Spades/);

    const amnClubsA = getCardDisplayName('amn-clubs-a', undefined, { disambiguate: true });
    assert.match(amnClubsA, /Amenhotep/);
    assert.match(amnClubsA, /Ace of Clubs/);

    // Verify all Stage II+ deck definitions have at least 1 relationship in CARD_RELATIONSHIPS,
    // while Stage I decks intentionally hold 0 relationships and 0 CARD_LORE face entries
    const decksWithTies = new Set(CARD_RELATIONSHIPS.map((r) => r.deckType));
    for (const def of DECK_DEFINITIONS) {
      if (isStageIDeck(def.id)) {
        assert.equal(
          decksWithTies.has(def.id),
          false,
          `Stage I deck ${def.id} (${def.label}) must not have CARD_RELATIONSHIPS yet`
        );
        const loreMatches = Object.keys(CARD_LORE).filter(
          (k) => k.startsWith('hes-') || k.includes(`-${def.id}-`)
        );
        assert.deepEqual(
          loreMatches,
          [],
          `Stage I deck ${def.id} must not have fabricated CARD_LORE face entries`
        );
        continue;
      }
      assert.ok(
        decksWithTies.has(def.id),
        `Live deck ${def.id} (${def.label}) has 0 Ledger ties in CARD_RELATIONSHIPS`
      );
    }
  });
});

