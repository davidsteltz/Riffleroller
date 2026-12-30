import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PUBLIC_DECK_DEFINITIONS } from './decks';
import {
  OFFLINE_RELEASED_DECKS,
  areAllReleasedDecksSelected,
  areSameDeckSelections,
  buildOfflineDownloadPlan,
  computeOfflineStatus,
  countDeckTierAssets,
  createDefaultOfflinePreferences,
  estimateDeckBundleBytes,
  formatStorageBytes,
  hasManifestUpdate,
  hasPendingScopeChanges,
  inspectDeckBundleIntegrity,
  isDeckReadyOffline,
  normalizeOfflinePreferences,
  resolveDeckPlateFetchAction,
  shouldBackgroundCheckOfflineManifest,
  verifyCachedDeckBundle,
  type OfflineDeckBundle,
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
  assert.deepEqual(tablePlan.eligibleDecks, ['standard', 'thoth']);
  assert.deepEqual(tablePlan.incompleteDecks, []);
});

test('estimateDeckBundleBytes and countDeckTierAssets compute tier-specific totals', () => {
  const thothBundle = SAMPLE_MANIFEST.decks.thoth;
  assert.equal(estimateDeckBundleBytes(thothBundle, 'table-ready'), 74_000);
  assert.equal(estimateDeckBundleBytes(thothBundle, 'full-folio'), 1_250_000);
  assert.equal(estimateDeckBundleBytes(undefined, 'table-ready'), 0);
  assert.equal(countDeckTierAssets(thothBundle, 'table-ready'), 2);
  assert.equal(countDeckTierAssets(thothBundle, 'full-folio'), 2);
});

test('inspectDeckBundleIntegrity flags decks with missing table-resolution entries instead of reporting complete', () => {
  const incompleteBauta: OfflineDeckBundle = {
    deckType: 'venetia',
    label: 'Bauta',
    subtitle: 'Tarot 78 · Signature Edition',
    sharedAssets: [{ url: './assets/venetia_card_back.svg', bytes: 629_570 }],
    tableLodAssets: [],
    heroAssets: [
      { url: './assets/venetia_01_magician.png', bytes: 1_200_000 },
      { url: './assets/venetia_02_priestess.png', bytes: 1_300_000 },
    ],
    lodAliases: {},
  };

  const tableIntegrity = inspectDeckBundleIntegrity(
    'venetia',
    incompleteBauta,
    'table-ready'
  );
  assert.equal(tableIntegrity.complete, false);
  assert.equal(tableIntegrity.status, 'incomplete');
  assert.equal(tableIntegrity.requiredAssetCount, 3);
  assert.equal(tableIntegrity.availableAssetCount, 1);
  assert.equal(tableIntegrity.missingAssetCount, 2);
  assert.match(tableIntegrity.reason ?? '', /Missing 2 table-resolution assets/i);

  // Full-folio is still complete when all hero + shared assets are valid
  const fullIntegrity = inspectDeckBundleIntegrity(
    'venetia',
    incompleteBauta,
    'full-folio'
  );
  assert.equal(fullIntegrity.complete, true);
  assert.equal(fullIntegrity.status, 'complete');

  // Missing bundle is unavailable
  const missingIntegrity = inspectDeckBundleIntegrity(
    'cimarron',
    undefined,
    'table-ready'
  );
  assert.equal(missingIntegrity.complete, false);
  assert.equal(missingIntegrity.status, 'unavailable');

  // buildOfflineDownloadPlan refuses to include incomplete deck in eligibleDecks
  const plan = buildOfflineDownloadPlan(
    {
      ...SAMPLE_MANIFEST,
      decks: {
        ...SAMPLE_MANIFEST.decks,
        venetia: incompleteBauta,
      },
    },
    ['standard', 'venetia'],
    'table-ready'
  );
  assert.deepEqual(plan.eligibleDecks, ['standard']);
  assert.equal(plan.incompleteDecks.length, 1);
  assert.equal(plan.incompleteDecks[0].deckType, 'venetia');
});

test('verifyCachedDeckBundle requires both manifest integrity and non-empty cached payloads for every asset', () => {
  const standardBundle = SAMPLE_MANIFEST.decks.standard!;

  // All required assets present with non-zero bytes -> verified
  const okResult = verifyCachedDeckBundle({
    deckType: 'standard',
    bundle: standardBundle,
    tier: 'table-ready',
    cachedAssetSizesByUrl: {
      './assets/standard_back.svg': 42_000,
      './table-lod/ace_spades.webp': 18_000,
    },
  });
  assert.equal(okResult.verified, true);
  assert.equal(okResult.cachedAssetCount, 2);
  assert.equal(okResult.missingCachedCount, 0);

  // Empty (0-byte) cached payload -> rejected
  const emptyPayloadResult = verifyCachedDeckBundle({
    deckType: 'standard',
    bundle: standardBundle,
    tier: 'table-ready',
    cachedAssetSizesByUrl: {
      './assets/standard_back.svg': 42_000,
      './table-lod/ace_spades.webp': 0,
    },
  });
  assert.equal(emptyPayloadResult.verified, false);
  assert.equal(emptyPayloadResult.missingCachedCount, 1);

  // Missing card back -> rejected
  const missingBackResult = verifyCachedDeckBundle({
    deckType: 'standard',
    bundle: standardBundle,
    tier: 'table-ready',
    cachedAssetSizesByUrl: {
      './table-lod/ace_spades.webp': 18_000,
    },
  });
  assert.equal(missingBackResult.verified, false);
  assert.equal(missingBackResult.missingCachedCount, 1);
});

test('computeOfflineStatus reflects opt-in, download, incomplete, update-available, and ready states', () => {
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
      verifiedSavedDecks: ['standard'],
    }),
    'ready'
  );

  // When a saved deck fails cache verification, status must report incomplete, never ready
  assert.equal(
    computeOfflineStatus({
      prefs: saved,
      latestVersion: 'v-2026-1',
      isDownloading: false,
      verifiedSavedDecks: [],
    }),
    'incomplete'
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
  assert.equal(isDeckReadyOffline(normalized, 'standard', []), false);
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

test('live offlineAssetCatalog.json audit: every shipped deck has complete non-empty masters and table-LOD assets on disk', () => {
  interface CatalogAssetRef {
    sourceFile: string;
    publicPath?: string;
    lodFile?: string;
    bytes: number;
  }
  interface CatalogDeckEntry {
    shared: CatalogAssetRef[];
    tableLod: CatalogAssetRef[];
    hero: CatalogAssetRef[];
  }

  const rootDir = path.resolve(process.cwd());
  const catalogPath = path.join(rootDir, 'src/engine/offlineAssetCatalog.json');
  const catalog = JSON.parse(
    fs.readFileSync(catalogPath, 'utf8')
  ) as Record<string, CatalogDeckEntry>;

  const resolveMasterPath = (item: CatalogAssetRef) =>
    item.publicPath
      ? path.join(rootDir, 'public', item.publicPath)
      : path.join(rootDir, 'src/assets/images', item.sourceFile);

  for (const def of PUBLIC_DECK_DEFINITIONS) {
    const entry = catalog[def.id];
    assert.ok(entry, `Shipped deck "${def.id}" (${def.label}) missing from offlineAssetCatalog.json`);

    const totalRequired = entry.shared.length + entry.hero.length;
    assert.ok(
      totalRequired > 0,
      `Shipped deck "${def.id}" must declare offline assets`
    );

    // Every shared + hero master must still exist untouched on disk with > 0 bytes
    for (const item of [...entry.shared, ...entry.hero]) {
      const abs = resolveMasterPath(item);
      assert.ok(
        fs.existsSync(abs),
        `Missing master file for "${def.id}": ${abs}`
      );
      const size = fs.statSync(abs).size;
      assert.ok(size > 0, `Master file is empty for "${def.id}": ${abs}`);
    }

    // Every hero asset must have a matching tableLod entry with a real non-empty WebP in public/table-lod/
    const lodBySource = new Map(entry.tableLod.map((x) => [x.sourceFile, x]));
    for (const heroItem of entry.hero) {
      const lodItem = lodBySource.get(heroItem.sourceFile);
      assert.ok(
        lodItem && lodItem.lodFile,
        `Shipped deck "${def.id}" hero asset "${heroItem.sourceFile}" is missing a tableLod entry`
      );
      const lodAbs = path.join(rootDir, 'public/table-lod', lodItem.lodFile);
      assert.ok(
        fs.existsSync(lodAbs),
        `Missing table-LOD file on disk for "${def.id}": ${lodAbs}`
      );
      const lodSize = fs.statSync(lodAbs).size;
      assert.ok(lodSize > 0, `Empty table-LOD file for "${def.id}": ${lodAbs}`);
    }
  }

  // Bauta (venetia) specific verification: 42 illustrated faces + card back = 43 lightweight table-LOD assets,
  // while ~54 MB full-resolution masters remain completely intact
  const bauta = catalog.venetia;
  assert.equal(bauta.hero.length, 43);
  assert.equal(bauta.tableLod.length, 43);
  const bautaHeroBytes = bauta.hero.reduce((s, x) => s + x.bytes, 0);
  const bautaLodBytes = bauta.tableLod.reduce((s, x) => s + x.bytes, 0);
  assert.ok(bautaHeroBytes > 50 * 1024 * 1024, 'Bauta full-res masters must remain intact (~54 MB)');
  assert.ok(bautaLodBytes < 3 * 1024 * 1024, 'Bauta Table-Ready bundle must be lightweight (< 3 MB)');

  // Spot-check newly added / audited shipped decks
  assert.equal(catalog.cimarron.tableLod.length, 19);
  assert.equal(catalog.providence.tableLod.length, 19);
  assert.equal(catalog['thousand-islands'].tableLod.length, 19);
  assert.equal(catalog['ben-day'].tableLod.length, 43);
});

test('shouldBackgroundCheckOfflineManifest only runs on boot for users with saved offline decks', () => {
  const defaults = createDefaultOfflinePreferences();
  assert.equal(shouldBackgroundCheckOfflineManifest(defaults), false);

  assert.equal(
    shouldBackgroundCheckOfflineManifest({
      ...defaults,
      optedIn: true,
      savedVersion: 'rr-123',
      savedDecks: [],
    }),
    false
  );

  assert.equal(
    shouldBackgroundCheckOfflineManifest({
      ...defaults,
      optedIn: true,
      savedVersion: 'rr-123',
      savedDecks: ['venetia'],
    }),
    true
  );
});

test('resolveDeckPlateFetchAction never substitutes table-LOD while online and sw.js never caches LOD under full-res URL', () => {
  // Online + full-res request + only table-LOD cached -> MUST fetch full-res from network first
  assert.equal(
    resolveDeckPlateFetchAction({
      pathname: '/assets/aistudio/00_The_Fool_v2_4511388a.jpg',
      isOffline: false,
      hasDirectCacheMatch: false,
      hasLodAliasMatch: true,
    }),
    'fetch-network-first-then-lod-fallback'
  );

  // Offline + full-res request + table-LOD cached -> serves table-LOD offline fallback
  assert.equal(
    resolveDeckPlateFetchAction({
      pathname: '/assets/aistudio/00_The_Fool_v2_4511388a.jpg',
      isOffline: true,
      hasDirectCacheMatch: false,
      hasLodAliasMatch: true,
    }),
    'serve-lod-offline-fallback'
  );

  // Explicit /table-lod/ request with cache match -> serves cached table-LOD directly
  assert.equal(
    resolveDeckPlateFetchAction({
      pathname: '/table-lod/00_The_Fool_v2_4511388a.webp',
      isOffline: false,
      hasDirectCacheMatch: true,
      hasLodAliasMatch: false,
    }),
    'serve-direct-cache'
  );

  // Direct full-res cache match (Full Inspector Folio) -> serves direct cached full-res
  assert.equal(
    resolveDeckPlateFetchAction({
      pathname: '/assets/aistudio/00_The_Fool_v2_4511388a.jpg',
      isOffline: false,
      hasDirectCacheMatch: true,
      hasLodAliasMatch: true,
    }),
    'serve-direct-cache'
  );

  // Static audit on public/sw.js: deckCache.put must never be invoked inside fetch handler
  const swSource = fs.readFileSync(
    path.resolve(process.cwd(), 'public/sw.js'),
    'utf8'
  );
  assert.equal(
    swSource.includes('deckCache.put'),
    false,
    'public/sw.js must never cache a table-LOD derivative under a full-resolution URL'
  );
});
