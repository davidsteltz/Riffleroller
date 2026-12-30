import test from 'node:test';
import assert from 'node:assert/strict';
import { DECK_DEFINITIONS, getDeckDefinition, isInDevelopmentDeck } from './decks';
import { getDeckFormatCode } from './deckSwitchModel';
import { formatGalleryHeroSubtitle, groupGalleryDeckRooms, type GalleryNavRoom } from './galleryNav';

function toRoom(id: GalleryNavRoom['id']): GalleryNavRoom {
  const def = getDeckDefinition(id);
  return {
    id: def.id,
    title: def.label,
    subtitle: `${def.contextSubtitle} · ${def.editionTier}`,
    badge: def.formatSubtitle,
  };
}

test('groupGalleryDeckRooms groups live Wing II playing decks cleanly into S52, B48, and E24', () => {
  const livePlayingIds = [
    'standard',
    'wonderland',
    'thousand-islands',
    'cimarron',
    'spanish',
    'tarija',
    'euchre',
    'adirondack',
    'providence',
  ] as const;

  const groups = groupGalleryDeckRooms(livePlayingIds.map(toRoom));
  assert.deepEqual(
    groups.map((g) => g.formatCode),
    ['S52', 'B48', 'E24']
  );
  assert.deepEqual(
    groups[0].rooms.map((r) => r.title),
    ['Lyon', 'Carroll', 'River Rat', 'Cimarron']
  );
  assert.deepEqual(
    groups[1].rooms.map((r) => r.title),
    ['Majo', 'Chapaco']
  );
  assert.deepEqual(
    groups[2].rooms.map((r) => r.title),
    ['Victoria', 'Barkeater', 'Looff']
  );
});

test('groupGalleryDeckRooms scales past 12+ editions without inventing empty groups', () => {
  const allNonTarot = DECK_DEFINITIONS.filter((d) => getDeckFormatCode(d.id) !== 'T78').map((d) =>
    toRoom(d.id)
  );
  assert.ok(allNonTarot.length >= 16);

  const groups = groupGalleryDeckRooms(allNonTarot);
  assert.deepEqual(
    groups.map((g) => g.formatCode),
    ['S52', 'B48', 'E24']
  );

  const tarotRooms = DECK_DEFINITIONS.filter(
    (d) => getDeckFormatCode(d.id) === 'T78' && !isInDevelopmentDeck(d.id)
  ).map((d) => toRoom(d.id));
  const tarotGroups = groupGalleryDeckRooms(tarotRooms);
  assert.deepEqual(
    tarotGroups.map((g) => g.formatCode),
    ['T78']
  );
  assert.deepEqual(
    tarotGroups[0].rooms.map((r) => r.title),
    ['Virgil', 'Ferriss', 'Bauta', 'Ben-Day']
  );
});

test('formatGalleryHeroSubtitle drops redundant deck title echoes while keeping full origin metadata', () => {
  assert.equal(
    formatGalleryHeroSubtitle(getDeckDefinition('cimarron')),
    'Standard 52 · Signature Edition'
  );
  assert.equal(
    formatGalleryHeroSubtitle(getDeckDefinition('standard')),
    'French · Standard 52 · House Edition'
  );
  assert.equal(
    formatGalleryHeroSubtitle(getDeckDefinition('wonderland')),
    'Wonderland · Standard 52 · Signature Edition'
  );
  assert.equal(
    formatGalleryHeroSubtitle(getDeckDefinition('thousand-islands')),
    'Thousand Islands · Standard 52 · Signature Edition'
  );
  assert.equal(
    formatGalleryHeroSubtitle(getDeckDefinition('providence')),
    'Providence · Euchre 24 · Signature Edition'
  );
  assert.equal(
    formatGalleryHeroSubtitle(getDeckDefinition('mizan')),
    'Abbasid Baghdad · Baraja 48 · Signature Edition'
  );
  assert.equal(
    formatGalleryHeroSubtitle(getDeckDefinition('ben-day')),
    'Golden Age · Tarot 78 · Signature Edition'
  );
  assert.equal(
    toRoom('ben-day').subtitle,
    'Golden Age · Tarot 78 · Signature Edition'
  );
});
