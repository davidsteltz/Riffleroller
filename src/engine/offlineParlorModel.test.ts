import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OFFLINE_RELEASED_DECKS,
  areAllReleasedDecksSelected,
  areSameDeckSelections,
  buildOfflineDownloadPlan,
  computeOfflineStatus,
  createDefaultOfflinePreferences,
  estimateDeckBundleBytes,
  formatStorageBytes,
  hasManifestUpdate,
  hasPendingScopeChanges,
  isDeckReadyOffline,
  normalizeOfflinePreferences,
  type OfflineManifest,
} from './offlineParlorModel';

const SAMPLE_MANIFEST: OfflineManifest = {
  version: 'v-2026-1',
  generatedAt: '2026-12-27T12:00:00.000Z',
  coreAssets: [
    { url: './index.html', bytes: 8_000 },
    { url: './assets/main.js', bytes: 320_000 },
    { url: './assets/fraunces.woff2', bytes: 124_000 },
  ],
  decks: {
    standard: {
      deckType: 'standard',
      label: 'Lyon',
      subtitle: 'Standard 52 · House Edition',
      sharedAssets: [{ url: './assets/standard_back.svg', bytes: 42_000 }],
      tableLodAssets: [{ url: './table-lod/ace_spades.webp', bytes: 18_000 }],
      heroAssets: [{ url: './assets/ace_spades.webp', bytes: 480_000 }],
      lodAliases: {
        './assets/ace_spades.webp': './table-lod/ace_spades.webp',
      },
    },
    thoth: {
      deckType: 'thoth',
      label: 'Ferriss',
      subtitle: 'Tarot 78 · Signature Edition',
      sharedAssets: [{ url: './assets/deco_back.svg', bytes: 50_000 }],
      tableLodAssets: [{ url: './table-lod/thoth_fool.webp', bytes: 24_000 }],
      heroAssets: [{ url: './assets/thoth_fool.jpg', bytes: 1_200_000 }],
      lodAliases: {
        './assets/thoth_fool.jpg': './table-lod/thoth_fool.webp',
      },
    },
  },
};

test('table-ready plan is substantially lighter than full-folio plan and registers aliases', () => {
  const tablePlan = buildOfflineDownloadPlan(
    SAMPLE_MANIFEST,
    ['standard', 'thoth'],
    'table-ready'
  );
  const fullPlan = buildOfflineDownloadPlan(
    SAMPLE_MANIFEST,
    ['standard', 'thoth'],
    'full-folio'
  );

  assert.equal(tablePlan.coreBytes, 452_000);
  assert.equal(tablePlan.deckBytes, 42_000 + 18_000 + 50_000 + 24_000);
  assert.equal(fullPlan.deckBytes, 42_000 + 480_000 + 50_000 + 1_200_000);
  assert.ok(tablePlan.totalBytes < fullPlan.totalBytes);
  assert.equal(
    tablePlan.lodAliases['./assets/thoth_fool.jpg'],
    './table-lod/thoth_fool.webp'
  );
  assert.deepEqual(fullPlan.lodAliases, {});
});

test('estimateDeckBundleBytes computes tier-specific deck storage totals', () => {
  const thothBundle = SAMPLE_MANIFEST.decks.thoth;
  assert.equal(estimateDeckBundleBytes(thothBundle, 'table-ready'), 74_000);
  assert.equal(estimateDeckBundleBytes(thothBundle, 'full-folio'), 1_250_000);
  assert.equal(estimateDeckBundleBytes(undefined, 'table-ready'), 0);
});

test('computeOfflineStatus reflects opt-in, download, update-available, and ready states', () => {
  const defaults = createDefaultOfflinePreferences();
  assert.equal(
    computeOfflineStatus({
      prefs: defaults,
      latestVersion: 'v-2026-1',
      isDownloading: false,
    }),
    'not-saved'
  );

  assert.equal(
    computeOfflineStatus({
      prefs: defaults,
      latestVersion: 'v-2026-1',
      isDownloading: true,
    }),
    'downloading'
  );

  const saved = {
    ...defaults,
    optedIn: true,
    savedVersion: 'v-2026-1',
    savedDecks: ['standard'] as typeof defaults.selectedDecks,
    savedTier: 'table-ready' as const,
  };
  assert.equal(
    computeOfflineStatus({
      prefs: saved,
      latestVersion: 'v-2026-1',
      isDownloading: false,
    }),
    'ready'
  );
  assert.equal(
    computeOfflineStatus({
      prefs: saved,
      latestVersion: 'v-2026-2',
      isDownloading: false,
    }),
    'update-available'
  );
  assert.equal(
    hasManifestUpdate({ prefs: saved, latestVersion: 'v-2026-2' }),
    true
  );
});

test('scope change detection, deck readiness, and preference normalization', () => {
  const normalized = normalizeOfflinePreferences({
    optedIn: true,
    selectedDecks: ['standard', 'edo', 'venetia', 'standard', 'thoth'],
    tier: 'full-folio',
    savedVersion: 'v1',
    savedDecks: ['standard'],
    savedTier: 'table-ready',
  });

  // Unreleased preview decks (edo) and duplicates are filtered cleanly while released decks (venetia) remain
  assert.deepEqual(normalized.selectedDecks, ['standard', 'venetia', 'thoth']);
  assert.equal(normalized.tier, 'full-folio');
  assert.equal(hasPendingScopeChanges(normalized), true);
  assert.equal(isDeckReadyOffline(normalized, 'standard'), true);
  assert.equal(isDeckReadyOffline(normalized, 'thoth'), false);

  assert.equal(areSameDeckSelections(['standard', 'thoth'], ['thoth', 'standard']), true);
  assert.equal(areAllReleasedDecksSelected(OFFLINE_RELEASED_DECKS), true);
  assert.equal(areAllReleasedDecksSelected(['standard']), false);
});

test('formatStorageBytes produces readable KB and MB labels', () => {
  assert.equal(formatStorageBytes(0), '0 KB');
  assert.equal(formatStorageBytes(18_432), '18 KB');
  assert.equal(formatStorageBytes(4.25 * 1024 * 1024), '4.3 MB');
  assert.equal(formatStorageBytes(48 * 1024 * 1024), '48 MB');
});
