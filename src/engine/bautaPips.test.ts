import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  BAUTA_PIP_CENTER_X,
  BAUTA_PIP_CENTER_Y,
  BAUTA_PIP_PLATES,
  BAUTA_PIP_RANKS,
  BAUTA_PIP_SUITS,
  getPipCoordinates,
} from './bautaPips';
import { createDeck, isTarotDeck } from './decks';
import { getTarotCardReading } from './tarotMeanings';

test('BAUTA_PIP_PLATES generates exactly 36 Minor Arcana pip cards (2–10 across 4 suits)', () => {
  assert.equal(BAUTA_PIP_PLATES.length, 36);
  assert.equal(new Set(BAUTA_PIP_PLATES.map((c) => c.id)).size, 36);

  for (const suit of BAUTA_PIP_SUITS) {
    const suitCards = BAUTA_PIP_PLATES.filter((c) => c.suit === suit);
    assert.equal(suitCards.length, 9);
    for (const rank of BAUTA_PIP_RANKS) {
      const card = suitCards.find((c) => c.rank === rank);
      assert.ok(card, `Card ${rank} of ${suit} must exist`);
      assert.equal(card.numeral, String(rank));
      assert.equal(card.batch, 'pips');
      assert.equal(card.title, card.title.toUpperCase());
      assert.equal(card.caption, `${rank} of ${suit}`);
    }
  }
});

test('Every Bauta pip card has relic coordinates matching the exact rank count (2 through 10)', () => {
  for (const suit of BAUTA_PIP_SUITS) {
    for (const rank of BAUTA_PIP_RANKS) {
      const coords = getPipCoordinates(suit, rank);
      assert.equal(
        coords.length,
        rank,
        `Suit ${suit} Rank ${rank} must yield exactly ${rank} relic coordinates, got ${coords.length}`
      );
    }
  }
});

test('All Bauta pip relic coordinates sit safely inside inner frame boundaries without clipping top oval or bottom ribbon', () => {
  // Top oval cartouche lower rim is at ~y=135, bottom ribbon upper fold is at ~y=1148.
  // Inner hairline frame is x: 50..798.
  const SAFE_MIN_X = 100;
  const SAFE_MAX_X = 748;
  const SAFE_MIN_Y = 165;
  const SAFE_MAX_Y = 1115;

  for (const card of BAUTA_PIP_PLATES) {
    for (let i = 0; i < card.relics.length; i++) {
      const r = card.relics[i];
      assert.ok(
        r.x >= SAFE_MIN_X && r.x <= SAFE_MAX_X,
        `Card ${card.id} relic ${i} x=${r.x} must be between ${SAFE_MIN_X} and ${SAFE_MAX_X}`
      );
      assert.ok(
        r.y >= SAFE_MIN_Y && r.y <= SAFE_MAX_Y,
        `Card ${card.id} relic ${i} y=${r.y} must be between ${SAFE_MIN_Y} and ${SAFE_MAX_Y}`
      );
    }
  }
});

test('Every Bauta pip card maintains exact bilateral symmetry across center X and balanced vertical centroid around center Y', () => {
  for (const card of BAUTA_PIP_PLATES) {
    const sumX = card.relics.reduce((acc, r) => acc + r.x, 0);
    assert.equal(
      sumX / card.relics.length,
      BAUTA_PIP_CENTER_X,
      `Card ${card.id} mean X must equal ${BAUTA_PIP_CENTER_X}`
    );

    // Every off-center relic must have an exact mirrored counterpart at (2*cx - x, y)
    for (const r of card.relics) {
      if (r.x !== BAUTA_PIP_CENTER_X) {
        const twin = card.relics.find(
          (other) => other.x === 2 * BAUTA_PIP_CENTER_X - r.x && other.y === r.y
        );
        assert.ok(
          twin,
          `Card ${card.id} relic (${r.x}, ${r.y}) must have exact horizontal mirror partner`
        );
      }
    }

    // Even ranks (and Swords/Wands) center vertically at exactly CENTER_Y
    if (card.suit === 'Swords' || card.suit === 'Wands' || card.rank % 2 === 0) {
      const sumY = card.relics.reduce((acc, r) => acc + r.y, 0);
      assert.equal(
        sumY / card.relics.length,
        BAUTA_PIP_CENTER_Y,
        `Card ${card.id} mean Y must equal ${BAUTA_PIP_CENTER_Y}`
      );
    }
  }
});

test('Swords use curved Italian blades on flanking positions and upright ranks maintain clean horizontal clearance', () => {
  for (const rank of BAUTA_PIP_RANKS) {
    const coords = getPipCoordinates('Swords', rank);
    const flanking = coords.filter((r) => r.x !== BAUTA_PIP_CENTER_X);
    assert.ok(
      flanking.every((r) => (r.curveAmount ?? 0) < 0),
      `Swords ${rank} flanking blades must curve gracefully outward (negative curveAmount mirrored by flipX)`
    );

    if (rank >= 4) {
      const sortedX = coords.map((r) => r.x).sort((a, b) => a - b);
      for (let i = 1; i < sortedX.length; i++) {
        assert.ok(
          sortedX[i] - sortedX[i - 1] >= 55,
          `Swords ${rank} adjacent spacing ${sortedX[i] - sortedX[i - 1]} must be >= 55 units for ~80px legibility`
        );
      }
    }
  }
});

test('Corner index zones clear every pip relic across all 36 cards', () => {
  // Top-left index badge occupies x: 92..172, y: 120..274 (bottom-right mirrors around 424, 632).
  const tl = { x1: 92, x2: 172, y1: 120, y2: 274 };
  const br = { x1: 848 - tl.x2, x2: 848 - tl.x1, y1: 1264 - tl.y2, y2: 1264 - tl.y1 };

  const boxesOverlap = (
    a: { x1: number; x2: number; y1: number; y2: number },
    b: { x1: number; x2: number; y1: number; y2: number }
  ) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;

  for (const card of BAUTA_PIP_PLATES) {
    for (let i = 0; i < card.relics.length; i++) {
      const r = card.relics[i];
      const s = r.scale ?? 1;
      const box =
        card.suit === 'Pentacles'
          ? { x1: r.x - 62 * s, x2: r.x + 62 * s, y1: r.y - 62 * s, y2: r.y + 62 * s }
          : card.suit === 'Cups'
            ? { x1: r.x - 56 * s, x2: r.x + 56 * s, y1: r.y - 43 * s, y2: r.y + 70 * s }
            : { x1: r.x - 24 * s, x2: r.x + 24 * s, y1: r.y - 372 * s, y2: r.y + 372 * s };

      assert.ok(
        !boxesOverlap(box, tl),
        `Card ${card.id} relic ${i} overlaps top-left corner index`
      );
      assert.ok(
        !boxesOverlap(box, br),
        `Card ${card.id} relic ${i} overlaps bottom-right corner index`
      );
    }
  }
});

test('All 42 illustrated Bauta artwork files exist, are distinct, and form a complete 78-card roster with the 36 pips', () => {
  const templatePath = path.resolve(process.cwd(), 'src/components/BautaCardTemplate.tsx');
  const templateSrc = fs.readFileSync(templatePath, 'utf8');
  const importedFiles = [
    ...templateSrc.matchAll(/import\s+bauta[A-Za-z0-9]+Art\s+from\s+'([^']+)';/g),
  ].map((m) => path.resolve(path.dirname(templatePath), m[1]));
  const publicArtFiles = [
    ...templateSrc.matchAll(/src:\s*'(\/assets\/aistudio\/[^']+)'/g),
  ].map((m) => path.resolve(process.cwd(), 'public', m[1].replace(/^\//, '')));

  const artFiles = [...importedFiles, ...publicArtFiles];

  assert.equal(artFiles.length, 42, 'Expected 22 Majors + 4 Aces + 4 Pages + 4 Knights + 4 Queens + 4 Kings = 42 illustrated plates');
  assert.equal(artFiles.length + BAUTA_PIP_PLATES.length, 78, 'Total Bauta deck must equal exactly 78 cards');

  const hashes = artFiles.map((filePath) => {
    assert.ok(fs.existsSync(filePath), `Missing Bauta artwork asset: ${filePath}`);
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.length > 0, `Empty Bauta artwork asset: ${filePath}`);
    return crypto.createHash('md5').update(buf).digest('hex');
  });
  assert.equal(
    new Set(hashes).size,
    42,
    'All 42 illustrated Bauta artwork plates must be byte-distinct (no duplicate MD5 hashes)'
  );
});

test('createDeck("venetia") builds all 78 Bauta cards matching plate IDs and Tarot readings', () => {
  assert.equal(isTarotDeck('venetia'), true);
  const deck = createDeck('venetia', 0);
  assert.equal(deck.length, 78);
  assert.equal(new Set(deck.map((c) => c.id)).size, 78);

  const deckWithJokers = createDeck('venetia', 2);
  assert.equal(deckWithJokers.length, 80);
  assert.equal(deckWithJokers.filter((c) => c.isJoker).length, 2);

  for (const pip of BAUTA_PIP_PLATES) {
    assert.ok(deck.some((c) => c.id === pip.id), `Expected pip ID ${pip.id} in createDeck('venetia')`);
  }

  for (const card of deck) {
    const reading = getTarotCardReading(card);
    assert.ok(reading, `Expected Tarot reading for ${card.id}`);
    assert.ok(reading.meaning.length > 0);
  }
});
