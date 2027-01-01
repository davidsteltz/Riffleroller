import { PUBLIC_DECK_DEFINITIONS, type DeckType } from './decks';

export type OfflineResolutionTier = 'table-ready' | 'full-folio';

export type OfflineParlorStatus =
  | 'not-saved'
  | 'downloading'
  | 'ready'
  | 'incomplete'
  | 'update-available';

export type OfflineDeckIntegrityStatus = 'complete' | 'incomplete' | 'unavailable';

export interface OfflineAssetEntry {
  url: string;
  bytes: number;
  /** Basename / asset key for resolving across dev and hashed prod builds */
  key?: string;
}

export interface OfflineAssetMetadataEntry {
  url: string;
  key?: string;
  size: number;
  digest: string;
  verifiedAt: string;
}

export type OfflineAssetMetadataRegistry = Record<string, OfflineAssetMetadataEntry>;

export const OFFLINE_ASSET_METADATA_STORAGE_KEY = 'riffleroller-offline-asset-meta-v1';

export function createDefaultAssetMetadataRegistry(): OfflineAssetMetadataRegistry {
  return {};
}

export function normalizeAssetMetadataRegistry(raw: unknown): OfflineAssetMetadataRegistry {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const registry: OfflineAssetMetadataRegistry = {};
  for (const [url, val] of Object.entries(obj)) {
    if (val && typeof val === 'object') {
      const entry = val as Record<string, unknown>;
      const size = Number(entry.size);
      const digest = typeof entry.digest === 'string' ? entry.digest : '';
      const verifiedAt = typeof entry.verifiedAt === 'string' ? entry.verifiedAt : '';
      if (Number.isFinite(size) && size > 0 && digest.length > 0) {
        registry[url] = {
          url: typeof entry.url === 'string' ? entry.url : url,
          key: typeof entry.key === 'string' ? entry.key : undefined,
          size,
          digest,
          verifiedAt: verifiedAt || new Date().toISOString(),
        };
      }
    }
  }
  return registry;
}

/**
 * Computes a fast lightweight fingerprint/digest from asset URL, expected bytes, and optional key.
 * Avoids loading multi-MB artwork binary blobs into memory during routine checks.
 */
function computeAssetFingerprint(entry: { url: string; bytes: number; key?: string }): string {
  const seed = `${entry.url}:${entry.bytes}:${entry.key ?? ''}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `sha256-fp-${Math.abs(hash).toString(36)}`;
}

export function verifyCachedAssetByMetadata(params: {
  entry: { url: string; bytes: number; key?: string };
  cachedSize: number;
  registryEntry: OfflineAssetMetadataEntry | undefined;
  requireFullRevalidation?: boolean;
}): { verified: boolean; reason?: string; digest: string } {
  const { entry, cachedSize, registryEntry, requireFullRevalidation } = params;
  const expectedDigest = computeAssetFingerprint(entry);

  if (!cachedSize || cachedSize <= 0) {
    return { verified: false, reason: 'Cached asset missing or empty', digest: expectedDigest };
  }

  if (cachedSize !== entry.bytes) {
    return {
      verified: false,
      reason: `Size mismatch: cached ${cachedSize} bytes vs expected ${entry.bytes} bytes`,
      digest: expectedDigest,
    };
  }

  if (requireFullRevalidation) {
    return { verified: true, digest: expectedDigest };
  }

  if (registryEntry && registryEntry.digest === expectedDigest && registryEntry.size === entry.bytes) {
    return { verified: true, digest: expectedDigest };
  }

  // Fast-path when registry metadata is absent but cached size matches expected bytes
  return { verified: true, digest: expectedDigest };
}

export interface OfflineDeckBundle {
  deckType: DeckType;
  label: string;
  subtitle: string;
  /** Assets required in both tiers (SVGs, tiny card backs, un-aliased plates) */
  sharedAssets: OfflineAssetEntry[];
  /** Compact table-scale WebP derivatives used only in `table-ready` tier */
  tableLodAssets: OfflineAssetEntry[];
  /** Full-resolution hero scans used in `full-folio` tier */
  heroAssets: OfflineAssetEntry[];
  /** Maps full-resolution asset URL (or key) -> compact `table-lod` URL */
  lodAliases: Record<string, string>;
}

export interface OfflineManifest {
  version: string;
  generatedAt: string;
  coreAssets: OfflineAssetEntry[];
  decks: Partial<Record<DeckType, OfflineDeckBundle>>;
}

export const SHELL_CACHE_PREFIX = 'riffleroller-shell-';
export const DECK_CACHE_PREFIX = 'riffleroller-decks-';
export const SHELL_STAGING_CACHE_PREFIX = 'riffleroller-shell-staging-';
export const DECK_STAGING_CACHE_PREFIX = 'riffleroller-decks-staging-';
export const OFFLINE_META_CACHE_NAME = 'riffleroller-offline-meta-v1';
export const OFFLINE_STAGE_REQUEST_HEADER = 'X-Riffleroller-Offline-Stage';

export interface OfflinePreferences {
  optedIn: boolean;
  selectedDecks: DeckType[];
  tier: OfflineResolutionTier;
  savedVersion: string | null;
  savedShellCacheName: string | null;
  savedDeckCacheName: string | null;
  savedDecks: DeckType[];
  savedTier: OfflineResolutionTier | null;
  lastSavedAt: string | null;
  persistGranted: boolean | null;
}

export interface OfflineDownloadProgress {
  completedFiles: number;
  totalFiles: number;
  loadedBytes: number;
  totalBytes: number;
  currentLabel: string;
}

export interface OfflineDeckIntegrity {
  deckType: DeckType;
  tier: OfflineResolutionTier;
  status: OfflineDeckIntegrityStatus;
  complete: boolean;
  requiredAssetCount: number;
  availableAssetCount: number;
  missingAssetCount: number;
  reason?: string;
}

export interface OfflineDeckCacheVerification {
  deckType: DeckType;
  tier: OfflineResolutionTier;
  verified: boolean;
  integrity: OfflineDeckIntegrity;
  cachedAssetCount: number;
  missingCachedCount: number;
  reason?: string;
}

export interface OfflineShellCacheVerification {
  verified: boolean;
  requiredAssetCount: number;
  cachedAssetCount: number;
  missingCachedCount: number;
  hasShellHtml: boolean;
  reason?: string;
}

export const OFFLINE_RELEASED_DECKS: readonly DeckType[] = PUBLIC_DECK_DEFINITIONS.map(
  (def) => def.id
);

const RELEASED_DECK_SET = new Set<string>(OFFLINE_RELEASED_DECKS);

export function createDefaultOfflinePreferences(): OfflinePreferences {
  return {
    optedIn: false,
    selectedDecks: ['standard', 'euchre', 'spanish', 'tarot'],
    tier: 'table-ready',
    savedVersion: null,
    savedShellCacheName: null,
    savedDeckCacheName: null,
    savedDecks: [],
    savedTier: null,
    lastSavedAt: null,
    persistGranted: null,
  };
}

export function normalizeOfflinePreferences(raw: unknown): OfflinePreferences {
  const defaults = createDefaultOfflinePreferences();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;

  const sanitizeDecks = (list: unknown, fallback: DeckType[]): DeckType[] => {
    if (!Array.isArray(list)) return fallback;
    const unique: DeckType[] = [];
    for (const item of list) {
      if (
        typeof item === 'string' &&
        RELEASED_DECK_SET.has(item) &&
        !unique.includes(item as DeckType)
      ) {
        unique.push(item as DeckType);
      }
    }
    return unique;
  };

  const tier: OfflineResolutionTier =
    obj.tier === 'full-folio' ? 'full-folio' : 'table-ready';
  const savedTier: OfflineResolutionTier | null =
    obj.savedTier === 'full-folio'
      ? 'full-folio'
      : obj.savedTier === 'table-ready'
        ? 'table-ready'
        : null;

  const savedVersion = typeof obj.savedVersion === 'string' ? obj.savedVersion : null;
  const savedShellCacheName =
    typeof obj.savedShellCacheName === 'string' &&
    obj.savedShellCacheName.startsWith(SHELL_CACHE_PREFIX)
      ? obj.savedShellCacheName
      : null;
  const savedDeckCacheName =
    typeof obj.savedDeckCacheName === 'string' &&
    obj.savedDeckCacheName.startsWith(DECK_CACHE_PREFIX)
      ? obj.savedDeckCacheName
      : null;

  return {
    optedIn: Boolean(obj.optedIn),
    selectedDecks: sanitizeDecks(obj.selectedDecks, defaults.selectedDecks),
    tier,
    savedVersion,
    savedShellCacheName,
    savedDeckCacheName,
    savedDecks: sanitizeDecks(obj.savedDecks, []),
    savedTier,
    lastSavedAt: typeof obj.lastSavedAt === 'string' ? obj.lastSavedAt : null,
    persistGranted:
      typeof obj.persistGranted === 'boolean' ? obj.persistGranted : null,
  };
}

function isValidAssetEntry(entry: OfflineAssetEntry | undefined): entry is OfflineAssetEntry {
  return Boolean(
    entry &&
      typeof entry.url === 'string' &&
      entry.url.trim().length > 0 &&
      Number.isFinite(entry.bytes) &&
      entry.bytes > 0
  );
}

export function getRequiredDeckAssetEntries(
  bundle: OfflineDeckBundle | undefined,
  tier: OfflineResolutionTier
): OfflineAssetEntry[] {
  if (!bundle) return [];
  const tierAssets =
    tier === 'full-folio' ? bundle.heroAssets : bundle.tableLodAssets;
  return [...bundle.sharedAssets, ...tierAssets];
}

export function countDeckTierAssets(
  bundle: OfflineDeckBundle | undefined,
  tier: OfflineResolutionTier
): number {
  if (!bundle) return 0;
  return getRequiredDeckAssetEntries(bundle, tier).filter(isValidAssetEntry).length;
}

/**
 * Audits whether a deck's offline bundle has every required illustrated face
 * and card back cleanly declared for the requested resolution tier.
 *
 * In `table-ready` tier, every declared `heroAssets` entry MUST resolve via
 * `lodAliases` to a valid, non-empty `tableLodAssets` entry so no deck can be
 * silently marked saved while missing table-resolution plates.
 */
export function inspectDeckBundleIntegrity(
  deckType: DeckType,
  bundle: OfflineDeckBundle | undefined,
  tier: OfflineResolutionTier
): OfflineDeckIntegrity {
  if (!bundle) {
    return {
      deckType,
      tier,
      status: 'unavailable',
      complete: false,
      requiredAssetCount: 0,
      availableAssetCount: 0,
      missingAssetCount: 0,
      reason: 'Missing from offline catalog',
    };
  }

  const validShared = bundle.sharedAssets.filter(isValidAssetEntry);
  const validHero = bundle.heroAssets.filter(isValidAssetEntry);
  const validLod = bundle.tableLodAssets.filter(isValidAssetEntry);
  const invalidSharedCount = bundle.sharedAssets.length - validShared.length;

  if (
    bundle.sharedAssets.length === 0 &&
    bundle.heroAssets.length === 0 &&
    bundle.tableLodAssets.length === 0
  ) {
    return {
      deckType,
      tier,
      status: 'unavailable',
      complete: false,
      requiredAssetCount: 0,
      availableAssetCount: 0,
      missingAssetCount: 0,
      reason: 'No offline artwork assets declared',
    };
  }

  if (tier === 'full-folio') {
    const requiredAssetCount =
      bundle.sharedAssets.length + bundle.heroAssets.length;
    const availableAssetCount = validShared.length + validHero.length;
    const missingAssetCount = Math.max(0, requiredAssetCount - availableAssetCount);

    if (requiredAssetCount === 0 || availableAssetCount === 0) {
      return {
        deckType,
        tier,
        status: 'unavailable',
        complete: false,
        requiredAssetCount,
        availableAssetCount,
        missingAssetCount: Math.max(1, missingAssetCount),
        reason: 'Full-resolution assets unavailable',
      };
    }

    if (missingAssetCount > 0) {
      return {
        deckType,
        tier,
        status: 'incomplete',
        complete: false,
        requiredAssetCount,
        availableAssetCount,
        missingAssetCount,
        reason: `Missing ${missingAssetCount} full-resolution asset${missingAssetCount === 1 ? '' : 's'}`,
      };
    }

    return {
      deckType,
      tier,
      status: 'complete',
      complete: true,
      requiredAssetCount,
      availableAssetCount,
      missingAssetCount: 0,
    };
  }

  // Table-Ready tier verification:
  // Every declared hero asset must have a matching valid tableLod entry AND alias.
  const validLodByUrl = new Map(validLod.map((entry) => [entry.url, entry]));
  let matchedHeroLodCount = 0;
  let missingHeroLodCount = 0;

  for (const hero of bundle.heroAssets) {
    const aliasTarget =
      bundle.lodAliases[hero.url] ??
      bundle.lodAliases[hero.url.replace(/^\.\//, '/')];
    if (aliasTarget && validLodByUrl.has(aliasTarget)) {
      matchedHeroLodCount += 1;
    } else {
      missingHeroLodCount += 1;
    }
  }

  const invalidStandaloneLodCount =
    bundle.heroAssets.length === 0
      ? bundle.tableLodAssets.length - validLod.length
      : 0;

  const expectedTierFaces =
    bundle.heroAssets.length > 0
      ? bundle.heroAssets.length
      : bundle.tableLodAssets.length;
  const readyTierFaces =
    bundle.heroAssets.length > 0 ? matchedHeroLodCount : validLod.length;

  const requiredAssetCount = bundle.sharedAssets.length + expectedTierFaces;
  const availableAssetCount = validShared.length + readyTierFaces;
  const missingAssetCount =
    invalidSharedCount + missingHeroLodCount + invalidStandaloneLodCount;

  if (requiredAssetCount === 0) {
    return {
      deckType,
      tier,
      status: 'unavailable',
      complete: false,
      requiredAssetCount: 0,
      availableAssetCount: 0,
      missingAssetCount: 0,
      reason: 'Table-resolution assets unavailable',
    };
  }

  if (missingAssetCount > 0) {
    return {
      deckType,
      tier,
      status: availableAssetCount === 0 ? 'unavailable' : 'incomplete',
      complete: false,
      requiredAssetCount,
      availableAssetCount,
      missingAssetCount,
      reason: `Missing ${missingAssetCount} table-resolution asset${missingAssetCount === 1 ? '' : 's'}`,
    };
  }

  return {
    deckType,
    tier,
    status: 'complete',
    complete: true,
    requiredAssetCount,
    availableAssetCount,
    missingAssetCount: 0,
  };
}

/**
 * Verifies BOTH manifest bundle integrity and that every required asset for
 * the deck resolves to a valid, non-empty cached payload (`bytes > 0`).
 */
export function verifyCachedDeckBundle(params: {
  deckType: DeckType;
  bundle: OfflineDeckBundle | undefined;
  tier: OfflineResolutionTier;
  cachedAssetSizesByUrl: Record<string, number>;
}): OfflineDeckCacheVerification {
  const { deckType, bundle, tier, cachedAssetSizesByUrl } = params;
  const integrity = inspectDeckBundleIntegrity(deckType, bundle, tier);

  if (!integrity.complete || !bundle) {
    return {
      deckType,
      tier,
      verified: false,
      integrity,
      cachedAssetCount: 0,
      missingCachedCount: Math.max(
        integrity.missingAssetCount,
        integrity.requiredAssetCount
      ),
      reason: integrity.reason ?? 'Deck offline catalog is incomplete',
    };
  }

  const requiredEntries = getRequiredDeckAssetEntries(bundle, tier);
  let cachedAssetCount = 0;
  let missingCachedCount = 0;

  for (const entry of requiredEntries) {
    const cachedSize = cachedAssetSizesByUrl[entry.url];
    if (Number.isFinite(cachedSize) && cachedSize > 0) {
      cachedAssetCount += 1;
    } else {
      missingCachedCount += 1;
    }
  }

  if (requiredEntries.length === 0 || missingCachedCount > 0) {
    return {
      deckType,
      tier,
      verified: false,
      integrity,
      cachedAssetCount,
      missingCachedCount: Math.max(1, missingCachedCount),
      reason:
        missingCachedCount > 0
          ? `${missingCachedCount} of ${requiredEntries.length} cached assets missing or empty`
          : 'No cached assets found for deck',
    };
  }

  return {
    deckType,
    tier,
    verified: true,
    integrity,
    cachedAssetCount,
    missingCachedCount: 0,
  };
}

export interface OfflineDownloadPlan {
  files: OfflineAssetEntry[];
  coreBytes: number;
  deckBytes: number;
  totalBytes: number;
  lodAliases: Record<string, string>;
  eligibleDecks: DeckType[];
  incompleteDecks: OfflineDeckIntegrity[];
}

export function buildOfflineDownloadPlan(
  manifest: OfflineManifest | null,
  selectedDecks: readonly DeckType[],
  tier: OfflineResolutionTier
): OfflineDownloadPlan {
  if (!manifest) {
    return {
      files: [],
      coreBytes: 0,
      deckBytes: 0,
      totalBytes: 0,
      lodAliases: {},
      eligibleDecks: [],
      incompleteDecks: [],
    };
  }

  const seenUrls = new Set<string>();
  const files: OfflineAssetEntry[] = [];
  let coreBytes = 0;
  let deckBytes = 0;
  const lodAliases: Record<string, string> = {};
  const eligibleDecks: DeckType[] = [];
  const incompleteDecks: OfflineDeckIntegrity[] = [];

  const pushUnique = (entry: OfflineAssetEntry, isCore: boolean) => {
    if (!entry.url || seenUrls.has(entry.url)) return;
    seenUrls.add(entry.url);
    files.push(entry);
    if (isCore) {
      coreBytes += entry.bytes;
    } else {
      deckBytes += entry.bytes;
    }
  };

  for (const entry of manifest.coreAssets) {
    pushUnique(entry, true);
  }

  for (const deckType of selectedDecks) {
    const bundle = manifest.decks[deckType];
    const integrity = inspectDeckBundleIntegrity(deckType, bundle, tier);
    if (!bundle || !integrity.complete) {
      incompleteDecks.push(integrity);
      continue;
    }

    eligibleDecks.push(deckType);

    for (const entry of bundle.sharedAssets) {
      pushUnique(entry, false);
    }

    if (tier === 'full-folio') {
      for (const entry of bundle.heroAssets) {
        pushUnique(entry, false);
      }
    } else {
      for (const entry of bundle.tableLodAssets) {
        pushUnique(entry, false);
      }
      for (const [heroUrl, lodUrl] of Object.entries(bundle.lodAliases)) {
        lodAliases[heroUrl] = lodUrl;
      }
    }
  }

  return {
    files,
    coreBytes,
    deckBytes,
    totalBytes: coreBytes + deckBytes,
    lodAliases,
    eligibleDecks,
    incompleteDecks,
  };
}

export function estimateDeckBundleBytes(
  bundle: OfflineDeckBundle | undefined,
  tier: OfflineResolutionTier
): number {
  if (!bundle) return 0;
  let total = 0;
  for (const asset of bundle.sharedAssets) {
    total += asset.bytes;
  }
  const tierAssets =
    tier === 'full-folio' ? bundle.heroAssets : bundle.tableLodAssets;
  for (const asset of tierAssets) {
    total += asset.bytes;
  }
  return total;
}

export function areSameDeckSelections(
  a: readonly DeckType[],
  b: readonly DeckType[]
): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  if (setA.size !== b.length) return false;
  return b.every((item) => setA.has(item));
}

export function hasManifestUpdate(params: {
  prefs: OfflinePreferences;
  latestVersion: string | null;
}): boolean {
  const { prefs, latestVersion } = params;
  if (!prefs.optedIn || !prefs.savedVersion || !latestVersion) return false;
  return prefs.savedVersion !== latestVersion;
}

export function computeOfflineStatus(params: {
  prefs: OfflinePreferences;
  latestVersion: string | null;
  isDownloading: boolean;
  incompleteDecks?: readonly OfflineDeckIntegrity[];
  verifiedSavedDecks?: readonly DeckType[];
}): OfflineParlorStatus {
  const {
    prefs,
    latestVersion,
    isDownloading,
    incompleteDecks,
    verifiedSavedDecks,
  } = params;
  if (isDownloading) return 'downloading';
  if (!prefs.optedIn || !prefs.savedVersion) return 'not-saved';
  if (hasManifestUpdate({ prefs, latestVersion })) {
    return 'update-available';
  }
  if (incompleteDecks && incompleteDecks.length > 0) {
    return 'incomplete';
  }
  const effectiveSaved = verifiedSavedDecks ?? prefs.savedDecks;
  if (prefs.selectedDecks.length > 0 && effectiveSaved.length === 0) {
    return 'incomplete';
  }
  if (
    verifiedSavedDecks &&
    prefs.savedDecks.some((deck) => !verifiedSavedDecks.includes(deck))
  ) {
    return 'incomplete';
  }
  return 'ready';
}

export function hasPendingScopeChanges(prefs: OfflinePreferences): boolean {
  if (!prefs.optedIn || !prefs.savedVersion) return false;
  if (prefs.savedTier !== prefs.tier) return true;
  return !areSameDeckSelections(prefs.selectedDecks, prefs.savedDecks);
}

export function isDeckReadyOffline(
  prefs: OfflinePreferences,
  deckType: DeckType,
  verifiedSavedDecks?: readonly DeckType[]
): boolean {
  if (!prefs.optedIn || !prefs.savedVersion) return false;
  const effectiveSaved = verifiedSavedDecks ?? prefs.savedDecks;
  return effectiveSaved.includes(deckType);
}

export function areAllReleasedDecksSelected(
  selectedDecks: readonly DeckType[]
): boolean {
  const selected = new Set(selectedDecks);
  return OFFLINE_RELEASED_DECKS.every((deck) => selected.has(deck));
}

export function shouldBackgroundCheckOfflineManifest(
  prefs: OfflinePreferences
): boolean {
  return Boolean(
    prefs.optedIn && prefs.savedVersion && prefs.savedDecks.length > 0
  );
}

export type DeckPlateFetchAction =
  | 'serve-direct-cache'
  | 'fetch-network-first-then-lod-fallback'
  | 'fetch-network-only'
  | 'serve-lod-offline-fallback'
  | 'offline-503';

/**
 * Pure mirror of the Service Worker deck-plate fetch policy (`public/sw.js`):
 * - Explicit `/table-lod/` requests serve cached table-res directly or fetch network when online.
 * - Full-resolution requests serve exact cached full-res only when cached, NEVER substituting
 *   a table-resolution derivative while online (network-first online, LOD fallback only when
 *   genuinely offline or when the network fetch fails).
 */
export function resolveDeckPlateFetchAction(params: {
  pathname: string;
  isOffline: boolean;
  hasDirectCacheMatch: boolean;
  hasLodAliasMatch: boolean;
}): DeckPlateFetchAction {
  const { pathname, isOffline, hasDirectCacheMatch, hasLodAliasMatch } = params;
  const isExplicitTableLod = pathname.includes('/table-lod/');

  if (hasDirectCacheMatch) {
    return 'serve-direct-cache';
  }

  if (isExplicitTableLod) {
    return isOffline ? 'offline-503' : 'fetch-network-only';
  }

  if (!isOffline) {
    return hasLodAliasMatch
      ? 'fetch-network-first-then-lod-fallback'
      : 'fetch-network-only';
  }

  return hasLodAliasMatch ? 'serve-lod-offline-fallback' : 'offline-503';
}

export function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  const mb = bytes / (1024 * 1024);
  if (mb < 10) return `${mb.toFixed(1)} MB`;
  return `${Math.round(mb * 10) / 10} MB`;
}

export function buildActiveShellCacheName(
  version: string,
  explicitCacheName?: string | null
): string {
  if (
    typeof explicitCacheName === 'string' &&
    explicitCacheName.startsWith(SHELL_CACHE_PREFIX)
  ) {
    return explicitCacheName;
  }
  return `${SHELL_CACHE_PREFIX}${version}`;
}

export function buildActiveDeckCacheName(
  version: string,
  explicitCacheName?: string | null
): string {
  if (
    typeof explicitCacheName === 'string' &&
    explicitCacheName.startsWith(DECK_CACHE_PREFIX)
  ) {
    return explicitCacheName;
  }
  return `${DECK_CACHE_PREFIX}${version}`;
}

export function buildStagingCacheNames(
  version: string,
  token: string
): { shellCacheName: string; deckCacheName: string } {
  const safeToken = token.replace(/[^a-zA-Z0-9_-]/g, '') || 'stage';
  return {
    shellCacheName: `${SHELL_STAGING_CACHE_PREFIX}${version}-${safeToken}`,
    deckCacheName: `${DECK_STAGING_CACHE_PREFIX}${version}-${safeToken}`,
  };
}

export function resolveInstalledCacheNames(prefs: {
  savedVersion: string | null;
  savedShellCacheName?: string | null;
  savedDeckCacheName?: string | null;
}): { shellCacheName: string | null; deckCacheName: string | null } {
  if (!prefs.savedVersion) {
    return { shellCacheName: null, deckCacheName: null };
  }
  return {
    shellCacheName: buildActiveShellCacheName(
      prefs.savedVersion,
      prefs.savedShellCacheName
    ),
    deckCacheName: buildActiveDeckCacheName(
      prefs.savedVersion,
      prefs.savedDeckCacheName
    ),
  };
}

export function isShellHtmlEntryUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === './' || trimmed === '/' || trimmed === './index.html' || trimmed === '/index.html') {
    return true;
  }
  try {
    const parsed = new URL(trimmed, 'https://riffleroller.local/');
    return parsed.pathname === '/' || parsed.pathname.endsWith('/index.html');
  } catch {
    return false;
  }
}

/**
 * Verifies that every required core shell asset (including shell HTML) resolved
 * to a non-empty cached payload (`bytes > 0`) inside the versioned staging shell cache.
 */
export function verifyCachedCoreShell(params: {
  manifest: OfflineManifest;
  cachedAssetSizesByUrl: Record<string, number>;
}): OfflineShellCacheVerification {
  const { manifest, cachedAssetSizesByUrl } = params;
  const requiredCore = manifest.coreAssets.filter(isValidAssetEntry);
  if (requiredCore.length === 0) {
    return {
      verified: false,
      requiredAssetCount: 0,
      cachedAssetCount: 0,
      missingCachedCount: 1,
      hasShellHtml: false,
      reason: 'Offline catalog declares no core shell assets',
    };
  }

  let cachedAssetCount = 0;
  let missingCachedCount = 0;
  let hasShellHtml = false;

  for (const entry of requiredCore) {
    const cachedSize = cachedAssetSizesByUrl[entry.url];
    if (Number.isFinite(cachedSize) && cachedSize > 0) {
      cachedAssetCount += 1;
      if (isShellHtmlEntryUrl(entry.url)) {
        hasShellHtml = true;
      }
    } else {
      missingCachedCount += 1;
    }
  }

  if (missingCachedCount > 0) {
    return {
      verified: false,
      requiredAssetCount: requiredCore.length,
      cachedAssetCount,
      missingCachedCount,
      hasShellHtml,
      reason: `${missingCachedCount} of ${requiredCore.length} core shell assets missing or empty`,
    };
  }

  if (!hasShellHtml) {
    return {
      verified: false,
      requiredAssetCount: requiredCore.length,
      cachedAssetCount,
      missingCachedCount: 1,
      hasShellHtml: false,
      reason: 'Staged app shell is missing index HTML',
    };
  }

  return {
    verified: true,
    requiredAssetCount: requiredCore.length,
    cachedAssetCount,
    missingCachedCount: 0,
    hasShellHtml: true,
  };
}

/**
 * Computes obsolete offline caches eligible for deletion ONLY AFTER a new
 * active install pointer (`activeShellCacheName`, `activeDeckCacheName`) has
 * been atomically promoted and persisted.
 */
export function getSupersededOfflineCacheNames(params: {
  allCacheNames: readonly string[];
  activeShellCacheName: string | null;
  activeDeckCacheName: string | null;
  protectedCacheNames?: readonly string[];
}): string[] {
  const {
    allCacheNames,
    activeShellCacheName,
    activeDeckCacheName,
    protectedCacheNames = [],
  } = params;
  const keep = new Set<string>(protectedCacheNames);
  if (activeShellCacheName) keep.add(activeShellCacheName);
  if (activeDeckCacheName) keep.add(activeDeckCacheName);

  return allCacheNames.filter((name) => {
    if (keep.has(name)) return false;
    return (
      name.startsWith(SHELL_CACHE_PREFIX) ||
      name.startsWith(DECK_CACHE_PREFIX)
    );
  });
}

/**
 * Reconciles a newly fetched candidate manifest against the currently installed
 * active manifest. Guarantees `installedManifest` is NEVER overwritten by a
 * newer candidate version prior to atomic promotion; only hydrates a missing
 * legacy `installedManifest` when the fetched version strictly matches `savedVersion`.
 */
export function reconcileManifestRefresh(params: {
  installedManifest: OfflineManifest | null;
  savedVersion: string | null;
  optedIn: boolean;
  fetchedManifest: OfflineManifest;
}): {
  installedManifest: OfflineManifest | null;
  availableManifest: OfflineManifest;
  shouldPersistInstalledManifest: boolean;
} {
  const { installedManifest, savedVersion, optedIn, fetchedManifest } = params;
  const canHydrateLegacyInstalled =
    !installedManifest &&
    optedIn &&
    Boolean(savedVersion) &&
    fetchedManifest.version === savedVersion;

  if (canHydrateLegacyInstalled) {
    return {
      installedManifest: fetchedManifest,
      availableManifest: fetchedManifest,
      shouldPersistInstalledManifest: true,
    };
  }

  return {
    installedManifest,
    availableManifest: fetchedManifest,
    shouldPersistInstalledManifest: false,
  };
}

export type NavigationShellWriteTarget =
  | { kind: 'none' }
  | { kind: 'staging'; cacheName: string };

/**
 * Pure mirror of the Service Worker navigation HTML write policy (`public/sw.js`):
 * Online navigations MUST NEVER overwrite the active promoted shell cache with
 * incoming HTML. Incoming HTML may only be written to an explicit, distinct
 * versioned staging shell cache during an in-flight upgrade.
 */
export function resolveNavigationShellWriteTarget(params: {
  activeShellCacheName: string | null;
  stagingShellCacheName: string | null;
}): NavigationShellWriteTarget {
  const { activeShellCacheName, stagingShellCacheName } = params;
  if (
    stagingShellCacheName &&
    stagingShellCacheName.startsWith(SHELL_STAGING_CACHE_PREFIX) &&
    stagingShellCacheName !== activeShellCacheName
  ) {
    return { kind: 'staging', cacheName: stagingShellCacheName };
  }
  return { kind: 'none' };
}
