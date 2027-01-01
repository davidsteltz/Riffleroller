import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { PUBLIC_DECK_DEFINITIONS } from './decks';
import {
  DECK_STAGING_CACHE_PREFIX,
  OFFLINE_META_CACHE_NAME,
  OFFLINE_RELEASED_DECKS,
  SHELL_STAGING_CACHE_PREFIX,
  areAllReleasedDecksSelected,
  areSameDeckSelections,
  buildActiveDeckCacheName,
  buildActiveShellCacheName,
  buildOfflineDownloadPlan,
  buildStagingCacheNames,
  computeOfflineStatus,
  countDeckTierAssets,
  createDefaultOfflinePreferences,
  estimateDeckBundleBytes,
  formatStorageBytes,
  getSupersededOfflineCacheNames,
  hasManifestUpdate,
  hasPendingScopeChanges,
  inspectDeckBundleIntegrity,
  isDeckReadyOffline,
  normalizeAssetMetadataRegistry,
  normalizeOfflinePreferences,
  reconcileManifestRefresh,
  resolveDeckPlateFetchAction,
  resolveInstalledCacheNames,
  resolveNavigationShellWriteTarget,
  shouldBackgroundCheckOfflineManifest,
  verifyCachedAssetByMetadata,
  verifyCachedCoreShell,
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

  // Static audit on public/sw.js: active deckCache.put and shellCache.put must never be invoked inside fetch handler
  const swSource = fs.readFileSync(
    path.resolve(process.cwd(), 'public/sw.js'),
    'utf8'
  );
  assert.equal(
    swSource.includes('deckCache.put'),
    false,
    'public/sw.js must never cache a table-LOD derivative under a full-resolution URL'
  );
  assert.equal(
    swSource.includes('shellCache.put'),
    false,
    'public/sw.js must never overwrite the active promoted shellCache during fetch'
  );
});

test('reconcileManifestRefresh keeps installedManifest separate from newly fetched availableManifest', () => {
  const v1: OfflineManifest = { ...SAMPLE_MANIFEST, version: 'v-2026-1' };
  const v2: OfflineManifest = {
    ...SAMPLE_MANIFEST,
    version: 'v-2026-2',
    coreAssets: [
      { url: './index.html', bytes: 8_200 },
      { url: './assets/main-v2.js', bytes: 330_000 },
    ],
  };

  // Fetching v2 while v1 is installed MUST NOT overwrite installedManifest
  const refreshWithUpdate = reconcileManifestRefresh({
    installedManifest: v1,
    savedVersion: 'v-2026-1',
    optedIn: true,
    fetchedManifest: v2,
  });
  assert.equal(refreshWithUpdate.installedManifest?.version, 'v-2026-1');
  assert.equal(refreshWithUpdate.availableManifest.version, 'v-2026-2');
  assert.equal(refreshWithUpdate.shouldPersistInstalledManifest, false);

  // Legacy hydration: missing installedManifest with exact matching savedVersion hydrates cleanly
  const legacyHydrate = reconcileManifestRefresh({
    installedManifest: null,
    savedVersion: 'v-2026-1',
    optedIn: true,
    fetchedManifest: v1,
  });
  assert.equal(legacyHydrate.installedManifest?.version, 'v-2026-1');
  assert.equal(legacyHydrate.shouldPersistInstalledManifest, true);

  // Missing installedManifest when server already moved to v2 MUST NOT adopt v2 as installedManifest
  const legacyMismatch = reconcileManifestRefresh({
    installedManifest: null,
    savedVersion: 'v-2026-1',
    optedIn: true,
    fetchedManifest: v2,
  });
  assert.equal(legacyMismatch.installedManifest, null);
  assert.equal(legacyMismatch.availableManifest.version, 'v-2026-2');
  assert.equal(legacyMismatch.shouldPersistInstalledManifest, false);
});

test('versioned staging cache naming, preference pointer normalization, shell verification, and superseded cleanup', () => {
  const stageA = buildStagingCacheNames('v-2026-2', 'tok-a');
  const stageB = buildStagingCacheNames('v-2026-2', 'tok-b');
  assert.ok(stageA.shellCacheName.startsWith(SHELL_STAGING_CACHE_PREFIX));
  assert.ok(stageA.deckCacheName.startsWith(DECK_STAGING_CACHE_PREFIX));
  assert.notEqual(stageA.shellCacheName, stageB.shellCacheName);
  assert.notEqual(stageA.deckCacheName, stageB.deckCacheName);

  // Explicit promoted cache pointers are honored; legacy installs fall back to version-derived names
  assert.equal(
    buildActiveShellCacheName('v-2026-1', stageA.shellCacheName),
    stageA.shellCacheName
  );
  assert.equal(buildActiveShellCacheName('v-2026-1', null), 'riffleroller-shell-v-2026-1');
  assert.equal(
    buildActiveDeckCacheName('v-2026-1', stageA.deckCacheName),
    stageA.deckCacheName
  );
  assert.equal(buildActiveDeckCacheName('v-2026-1', null), 'riffleroller-decks-v-2026-1');

  const normalized = normalizeOfflinePreferences({
    optedIn: true,
    savedVersion: 'v-2026-2',
    savedShellCacheName: stageA.shellCacheName,
    savedDeckCacheName: stageA.deckCacheName,
    savedDecks: ['standard'],
    savedTier: 'full-folio',
  });
  assert.deepEqual(resolveInstalledCacheNames(normalized), {
    shellCacheName: stageA.shellCacheName,
    deckCacheName: stageA.deckCacheName,
  });

  // Navigation write policy only permits writes to a distinct staging shell cache
  assert.deepEqual(
    resolveNavigationShellWriteTarget({
      activeShellCacheName: 'riffleroller-shell-v-2026-1',
      stagingShellCacheName: null,
    }),
    { kind: 'none' }
  );
  assert.deepEqual(
    resolveNavigationShellWriteTarget({
      activeShellCacheName: stageA.shellCacheName,
      stagingShellCacheName: stageA.shellCacheName,
    }),
    { kind: 'none' }
  );
  assert.deepEqual(
    resolveNavigationShellWriteTarget({
      activeShellCacheName: 'riffleroller-shell-v-2026-1',
      stagingShellCacheName: stageA.shellCacheName,
    }),
    { kind: 'staging', cacheName: stageA.shellCacheName }
  );

  // Staged shell verification requires every core asset and index HTML to be non-empty
  const validShell = verifyCachedCoreShell({
    manifest: SAMPLE_MANIFEST,
    cachedAssetSizesByUrl: {
      './index.html': 8_000,
      './assets/main.js': 320_000,
      './assets/fraunces.woff2': 124_000,
    },
  });
  assert.equal(validShell.verified, true);
  assert.equal(validShell.hasShellHtml, true);

  const missingHtmlShell = verifyCachedCoreShell({
    manifest: SAMPLE_MANIFEST,
    cachedAssetSizesByUrl: {
      './index.html': 0,
      './assets/main.js': 320_000,
      './assets/fraunces.woff2': 124_000,
    },
  });
  assert.equal(missingHtmlShell.verified, false);
  assert.equal(missingHtmlShell.hasShellHtml, false);

  // Superseded cleanup deletes only obsolete shell/deck caches while protecting active + in-flight staging + meta
  const obsolete = getSupersededOfflineCacheNames({
    allCacheNames: [
      'riffleroller-shell-v-2026-1',
      'riffleroller-decks-v-2026-1',
      stageA.shellCacheName,
      stageA.deckCacheName,
      stageB.shellCacheName,
      stageB.deckCacheName,
      OFFLINE_META_CACHE_NAME,
      'unrelated-cache',
    ],
    activeShellCacheName: stageA.shellCacheName,
    activeDeckCacheName: stageA.deckCacheName,
    protectedCacheNames: [stageB.shellCacheName, stageB.deckCacheName],
  });
  assert.deepEqual(obsolete, [
    'riffleroller-shell-v-2026-1',
    'riffleroller-decks-v-2026-1',
  ]);
});

test('public/sw.js atomic upgrade simulation preserves prior Full Folio install across online browsing and interrupted upgrades', async () => {
  const swSource = fs.readFileSync(
    path.resolve(process.cwd(), 'public/sw.js'),
    'utf8'
  );

  // Lightweight in-memory CacheStorage + SW harness
  const store = new Map<string, Map<string, Response>>();
  const createCacheHandle = (name: string) => {
    if (!store.has(name)) {
      store.set(name, new Map());
    }
    const bucket = store.get(name)!;
    return {
      async match(req: string | Request) {
        const key = typeof req === 'string' ? req : req.url;
        const found = bucket.get(key);
        return found ? found.clone() : undefined;
      },
      async put(req: string | Request, res: Response) {
        const key = typeof req === 'string' ? req : req.url;
        bucket.set(key, res.clone());
      },
      async delete(req: string | Request) {
        const key = typeof req === 'string' ? req : req.url;
        return bucket.delete(key);
      },
    };
  };

  const mockCaches = {
    async open(name: string) {
      return createCacheHandle(name);
    },
    async has(name: string) {
      return store.has(name);
    },
    async keys() {
      return Array.from(store.keys());
    },
    async delete(name: string) {
      return store.delete(name);
    },
  };

  let isOnline = true;
  const networkResponses = new Map<string, string>([
    ['https://parlor.test/', '<html>v2-shell</html>'],
    ['https://parlor.test/index.html', '<html>v2-shell</html>'],
    ['https://parlor.test/assets/main-v2.js', 'console.log("v2");'],
    ['https://parlor.test/assets/thoth_fool.jpg', 'v2-full-folio-hero'],
  ]);

  const listeners = new Map<string, (event: unknown) => void>();
  const mockSelf: Record<string, unknown> = {
    location: { origin: 'https://parlor.test' },
    registration: { scope: 'https://parlor.test/' },
    navigator: {
      get onLine() {
        return isOnline;
      },
    },
    skipWaiting: () => {},
    clients: { claim: async () => {} },
    addEventListener: (type: string, fn: (event: unknown) => void) => {
      listeners.set(type, fn);
    },
  };

  const sandbox = {
    self: mockSelf,
    caches: mockCaches,
    URL,
    Response,
    Request,
    Headers,
    fetch: async (input: string | Request) => {
      if (!isOnline) {
        throw new Error('Offline');
      }
      const url = typeof input === 'string' ? input : input.url;
      const body = networkResponses.get(url);
      if (body === undefined) {
        return new Response('Not found', { status: 404 });
      }
      return new Response(body, { status: 200 });
    },
  };

  vm.runInNewContext(swSource, sandbox);

  const sendMessage = async (data: Record<string, unknown>) => {
    const handler = listeners.get('message');
    assert.ok(handler, 'sw.js must register message listener');
    let replyPayload: unknown = null;
    const waitPromises: Promise<unknown>[] = [];
    handler({
      data,
      ports: [
        {
          postMessage: (payload: unknown) => {
            replyPayload = payload;
          },
        },
      ],
      waitUntil: (p: Promise<unknown>) => {
        waitPromises.push(p);
      },
    });
    await Promise.all(waitPromises);
    return replyPayload as { ok: boolean; error?: string };
  };

  const dispatchFetch = async (
    url: string,
    opts?: { mode?: string; headers?: Record<string, string> }
  ): Promise<Response> => {
    const handler = listeners.get('fetch');
    assert.ok(handler, 'sw.js must register fetch listener');
    let responsePromise: Promise<Response> | undefined;
    const headers = new Headers(opts?.headers);
    const req = {
      url,
      method: 'GET',
      mode: opts?.mode ?? 'cors',
      headers,
    };
    handler({
      request: req,
      respondWith: (p: Promise<Response>) => {
        responsePromise = p;
      },
    });
    if (!responsePromise) {
      assert.fail(`sw.js should handle fetch for ${url}`);
    }
    return await responsePromise;
  };

  // Phase 1: Stage and promote v1 Full Folio install
  const v1Caches = buildStagingCacheNames('v1', 'full1');
  const v1Shell = await mockCaches.open(v1Caches.shellCacheName);
  await v1Shell.put('https://parlor.test/index.html', new Response('<html>v1-shell</html>'));
  await v1Shell.put('https://parlor.test/assets/main-v1.js', new Response('console.log("v1");'));
  const v1Deck = await mockCaches.open(v1Caches.deckCacheName);
  await v1Deck.put(
    'https://parlor.test/assets/thoth_fool.jpg',
    new Response('v1-full-folio-hero')
  );

  const promoV1 = await sendMessage({
    type: 'PROMOTE_OFFLINE_INSTALL',
    meta: {
      optedIn: true,
      version: 'v1',
      shellCacheName: v1Caches.shellCacheName,
      deckCacheName: v1Caches.deckCacheName,
      savedDecks: ['thoth'],
      savedTier: 'full-folio',
      lodAliases: {},
      deckAssetPaths: { '/assets/thoth_fool.jpg': 'thoth' },
    },
  });
  assert.equal(promoV1.ok, true);

  // Phase 2: Online navigation after v2 deploys MUST NOT overwrite v1 active shell cache
  const onlineNav = await dispatchFetch('https://parlor.test/', { mode: 'navigate' });
  assert.equal(await onlineNav.text(), '<html>v2-shell</html>');
  const v1CachedHtmlAfterBrowse = await (
    await v1Shell.match('https://parlor.test/index.html')
  )?.text();
  assert.equal(v1CachedHtmlAfterBrowse, '<html>v1-shell</html>');

  // Phase 3: Begin staging v2, stage incoming navigation HTML into v2 staging cache, then interrupt/abort
  const v2Aborted = buildStagingCacheNames('v2', 'aborted');
  await sendMessage({
    type: 'SET_STAGING_TARGET',
    staging: {
      version: 'v2',
      shellCacheName: v2Aborted.shellCacheName,
      deckCacheName: v2Aborted.deckCacheName,
    },
  });
  const navDuringStage = await dispatchFetch('https://parlor.test/', { mode: 'navigate' });
  assert.equal(await navDuringStage.text(), '<html>v2-shell</html>');
  // Incoming HTML landed ONLY in v2 staging cache, NOT in active v1 shell cache
  const stagedHtml = await (
    await (await mockCaches.open(v2Aborted.shellCacheName)).match('https://parlor.test/index.html')
  )?.text();
  assert.equal(stagedHtml, '<html>v2-shell</html>');
  assert.equal(
    await (await v1Shell.match('https://parlor.test/index.html'))?.text(),
    '<html>v1-shell</html>'
  );

  // Attempting promotion against a missing staged deck cache MUST fail without switching active meta
  const badPromo = await sendMessage({
    type: 'PROMOTE_OFFLINE_INSTALL',
    meta: {
      optedIn: true,
      version: 'v2',
      shellCacheName: v2Aborted.shellCacheName,
      deckCacheName: v2Aborted.deckCacheName,
      savedDecks: ['thoth'],
      savedTier: 'full-folio',
      lodAliases: {},
      deckAssetPaths: { '/assets/thoth_fool.jpg': 'thoth' },
    },
  });
  assert.equal(badPromo.ok, false);

  // Cleanup abandoned staging caches after interruption
  await sendMessage({
    type: 'CLEANUP_STAGING_CACHE',
    shellCacheName: v2Aborted.shellCacheName,
    deckCacheName: v2Aborted.deckCacheName,
  });
  assert.equal(await mockCaches.has(v2Aborted.shellCacheName), false);
  assert.equal(await mockCaches.has(v1Caches.shellCacheName), true);
  assert.equal(await mockCaches.has(v1Caches.deckCacheName), true);

  // Go offline: prior v1 Full Folio install (HTML + JS + full-res hero scan) serves completely intact!
  isOnline = false;
  const offlineV1Nav = await dispatchFetch('https://parlor.test/', { mode: 'navigate' });
  assert.equal(await offlineV1Nav.text(), '<html>v1-shell</html>');
  const offlineV1Js = await dispatchFetch('https://parlor.test/assets/main-v1.js');
  assert.equal(await offlineV1Js.text(), 'console.log("v1");');
  const offlineV1Hero = await dispatchFetch('https://parlor.test/assets/thoth_fool.jpg');
  assert.equal(await offlineV1Hero.text(), 'v1-full-folio-hero');

  // Phase 4: Reconnect, complete v2 staging, promote atomically, and verify superseded v1 caches are pruned ONLY after promotion
  isOnline = true;
  const v2Final = buildStagingCacheNames('v2', 'final');
  const v2Shell = await mockCaches.open(v2Final.shellCacheName);
  await v2Shell.put('https://parlor.test/index.html', new Response('<html>v2-shell</html>'));
  await v2Shell.put('https://parlor.test/assets/main-v2.js', new Response('console.log("v2");'));
  const v2Deck = await mockCaches.open(v2Final.deckCacheName);
  await v2Deck.put(
    'https://parlor.test/assets/thoth_fool.jpg',
    new Response('v2-full-folio-hero')
  );

  const promoV2 = await sendMessage({
    type: 'PROMOTE_OFFLINE_INSTALL',
    meta: {
      optedIn: true,
      version: 'v2',
      shellCacheName: v2Final.shellCacheName,
      deckCacheName: v2Final.deckCacheName,
      savedDecks: ['thoth'],
      savedTier: 'full-folio',
      lodAliases: {},
      deckAssetPaths: { '/assets/thoth_fool.jpg': 'thoth' },
    },
  });
  assert.equal(promoV2.ok, true);

  // Superseded v1 caches cleaned up after promotion; new v2 caches active
  assert.equal(await mockCaches.has(v1Caches.shellCacheName), false);
  assert.equal(await mockCaches.has(v1Caches.deckCacheName), false);
  assert.equal(await mockCaches.has(v2Final.shellCacheName), true);
  assert.equal(await mockCaches.has(v2Final.deckCacheName), true);

  // Offline mode now serves the promoted v2 Full Folio install cleanly
  isOnline = false;
  const offlineV2Nav = await dispatchFetch('https://parlor.test/', { mode: 'navigate' });
  assert.equal(await offlineV2Nav.text(), '<html>v2-shell</html>');
  const offlineV2Hero = await dispatchFetch('https://parlor.test/assets/thoth_fool.jpg');
  assert.equal(await offlineV2Hero.text(), 'v2-full-folio-hero');
});

test('asset metadata registry normalization and fast fingerprint verification avoid heavy blob re-reads', () => {
  const sampleRaw = {
    './assets/thoth_fool.jpg': {
      url: './assets/thoth_fool.jpg',
      key: 'thoth_fool.jpg',
      size: 1_200_000,
      digest: 'sha256-fp-test',
      verifiedAt: '2026-12-31T12:00:00.000Z',
    },
    invalid: { size: -1 },
  };

  const registry = normalizeAssetMetadataRegistry(sampleRaw);
  assert.equal(Object.keys(registry).length, 1);
  assert.equal(registry['./assets/thoth_fool.jpg'].size, 1_200_000);

  const assetEntry = { url: './assets/thoth_fool.jpg', bytes: 1_200_000, key: 'thoth_fool.jpg' };
  const checkOk = verifyCachedAssetByMetadata({
    entry: assetEntry,
    cachedSize: 1_200_000,
    registryEntry: registry['./assets/thoth_fool.jpg'],
  });
  assert.equal(checkOk.verified, true);

  const checkSizeMismatch = verifyCachedAssetByMetadata({
    entry: assetEntry,
    cachedSize: 500_000,
    registryEntry: registry['./assets/thoth_fool.jpg'],
  });
  assert.equal(checkSizeMismatch.verified, false);
  assert.match(checkSizeMismatch.reason ?? '', /Size mismatch/i);
});
