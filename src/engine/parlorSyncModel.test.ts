import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SYNCED_PREFERENCES,
  MAX_CHAPBOOK_ENTRIES,
  MAX_LEDGER_NOTES,
  areSyncedPreferencesEqual,
  mergeChapbookById,
  mergeLedgerNotesById,
  sanitizeChapbookEntries,
  sanitizeLedgerNoteEntries,
  sanitizeSyncedPreferences,
  type SyncedLedgerNoteEntry,
} from './parlorSyncModel.ts';
import type { SavedChapbookEntry } from './vignettePress.ts';

function makeNote(id: string, body = `Note ${id}`): SyncedLedgerNoteEntry {
  return {
    id,
    createdAt: 'Dec 22, 10:00 PM',
    deckLabel: 'Tarot 78',
    spreadSummary: 'The Tower',
    body,
  };
}

function makeChapbook(id: string, savedAt: string): SavedChapbookEntry {
  return {
    id,
    serial: `No. ${id}`,
    title: `Title ${id}`,
    subtitle: 'Table Proof · Standard 52',
    deckType: 'standard',
    toneId: 'hushed',
    cardIds: ['s-A', 'h-K'],
    reversedIds: [],
    savedAt,
    excerpt: 'An excerpt.',
  };
}

describe('parlorSyncModel', () => {
  it('sanitizes invalid preference values and clamps numeric bounds', () => {
    const clean = sanitizeSyncedPreferences({
      tableTheme: 'plum', // invalid theme id should fall back
      matchDeckTheme: false,
      cardBack: 'tarot',
      matchDeckCardBack: false,
      soundEnabled: false,
      soundVolume: 4.5,
      hapticsEnabled: true,
      hapticIntensity: 0.01,
      tarotReversals: false,
      diceMaterial: 'brass',
      skipFoyerOnReturn: true,
      reducedMotion: true,
      confirmToPlay: true,
      contrastMode: 'high',
      extraJunk: 'should-strip',
    });

    assert.equal(clean.tableTheme, DEFAULT_SYNCED_PREFERENCES.tableTheme);
    assert.equal(clean.matchDeckTheme, false);
    assert.equal(clean.cardBack, 'tarot');
    assert.equal(clean.matchDeckCardBack, false);
    assert.equal(clean.soundEnabled, false);
    assert.equal(clean.soundVolume, 1);
    assert.equal(clean.hapticsEnabled, true);
    assert.equal(clean.hapticIntensity, 0.1);
    assert.equal(clean.tarotReversals, false);
    assert.equal(clean.diceMaterial, 'brass');
    assert.equal(clean.skipFoyerOnReturn, true);
    assert.equal(clean.reducedMotion, true);
    assert.equal(clean.confirmToPlay, true);
    assert.equal(clean.contrastMode, 'high');
    assert.equal('extraJunk' in clean, false);

    const invalidBack = sanitizeSyncedPreferences({ cardBack: 'velvet-neon', contrastMode: 'bright' });
    assert.equal(invalidBack.cardBack, DEFAULT_SYNCED_PREFERENCES.cardBack);
    assert.equal(invalidBack.contrastMode, 'standard');
    assert.equal(DEFAULT_SYNCED_PREFERENCES.soundEnabled, false);
  });

  it('compares synced preferences cleanly', () => {
    const a = { ...DEFAULT_SYNCED_PREFERENCES };
    const b = { ...DEFAULT_SYNCED_PREFERENCES };
    assert.equal(areSyncedPreferencesEqual(a, b), true);
    assert.equal(areSyncedPreferencesEqual(a, { ...b, diceMaterial: 'obsidian' }), false);
    assert.equal(areSyncedPreferencesEqual(a, { ...b, cardBack: 'euchre' }), false);
    assert.equal(areSyncedPreferencesEqual(a, { ...b, matchDeckCardBack: false }), false);
    assert.equal(areSyncedPreferencesEqual(a, { ...b, reducedMotion: true }), false);
    assert.equal(areSyncedPreferencesEqual(a, { ...b, confirmToPlay: true }), false);
    assert.equal(areSyncedPreferencesEqual(a, { ...b, contrastMode: 'high' }), false);
  });

  it('merges ledger notes without losing pre-login local notes and caps at 50', () => {
    const cloud = [makeNote('c1'), makeNote('c2')];
    const local = [makeNote('l1'), makeNote('c1')];

    const { merged, changedCloud, changedLocal } = mergeLedgerNotesById(cloud, local);
    assert.deepEqual(
      merged.map((n) => n.id),
      ['l1', 'c1', 'c2']
    );
    assert.equal(changedCloud, true);
    assert.equal(changedLocal, true);

    const exactMatch = mergeLedgerNotesById(merged, merged);
    assert.equal(exactMatch.changedCloud, false);
    assert.equal(exactMatch.changedLocal, false);

    const overflow = Array.from({ length: 65 }, (_, i) => makeNote(`n-${i}`));
    assert.equal(sanitizeLedgerNoteEntries(overflow).length, MAX_LEDGER_NOTES);
  });

  it('merges chapbook entries by id sorted newest first and caps at 36', () => {
    const cloud = [
      makeChapbook('b', '2026-12-20T12:00:00.000Z'),
      makeChapbook('a', '2026-12-18T12:00:00.000Z'),
    ];
    const local = [
      makeChapbook('c', '2026-12-22T15:00:00.000Z'),
      makeChapbook('a', '2026-12-18T12:00:00.000Z'),
    ];

    const { merged, changedCloud, changedLocal } = mergeChapbookById(cloud, local);
    assert.deepEqual(
      merged.map((e) => e.id),
      ['c', 'b', 'a']
    );
    assert.equal(changedCloud, true);
    assert.equal(changedLocal, true);

    const overflow = Array.from({ length: 45 }, (_, i) =>
      makeChapbook(`ch-${i}`, '2026-12-22T12:00:00.000Z')
    );
    assert.equal(sanitizeChapbookEntries(overflow).length, MAX_CHAPBOOK_ENTRIES);
  });
});
