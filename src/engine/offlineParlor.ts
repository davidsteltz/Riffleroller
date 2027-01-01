import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { getDeckDefinition, resolvePublicDeckType, type DeckType } from './decks';
import {
  buildActiveDeckCacheName,
  buildActiveShellCacheName,
  buildOfflineDownloadPlan,
  buildStagingCacheNames,
  computeOfflineStatus,
  createDefaultOfflinePreferences,
  DECK_CACHE_PREFIX,
  getRequiredDeckAssetEntries,
  getSupersededOfflineCacheNames,
  hasManifestUpdate,
  inspectDeckBundleIntegrity,
  isDeckReadyOffline as isDeckSavedInPrefs,
  isShellHtmlEntryUrl,
  normalizeAssetMetadataRegistry,
  normalizeOfflinePreferences,
  OFFLINE_META_CACHE_NAME,
  OFFLINE_RELEASED_DECKS,
  OFFLINE_STAGE_REQUEST_HEADER,
  reconcileManifestRefresh,
  resolveInstalledCacheNames,
  SHELL_CACHE_PREFIX,
  shouldBackgroundCheckOfflineManifest,
  verifyCachedCoreShell,
  verifyCachedDeckBundle,
  type OfflineAssetMetadataRegistry,
  type OfflineDeckCacheVerification,
  type OfflineDeckIntegrity,
  type OfflineDownloadProgress,
  type OfflineManifest,
  type OfflineParlorStatus,
  type OfflinePreferences,
  type OfflineResolutionTier,
  type OfflineShellCacheVerification,
} from './offlineParlorModel';

const OFFLINE_PREFS_STORAGE_KEY = 'riffleroller-offline-parlor-v1';
const INSTALLED_MANIFEST_STORAGE_KEY = `${OFFLINE_PREFS_STORAGE_KEY}:installed-manifest`;
const LEGACY_MANIFEST_SNAPSHOT_KEY = `${OFFLINE_PREFS_STORAGE_KEY}:manifest-snapshot`;
const ASSET_METADATA_STORAGE_KEY = 'riffleroller-offline-asset-meta-v1';

export const OFFLINE_CARD_FALLBACK_NOTE =
  'Not downloaded for offline play — switch to a saved deck or reconnect';

function readStoredOfflinePreferences(): OfflinePreferences {
  if (typeof window === 'undefined') return createDefaultOfflinePreferences();
  try {
    const raw = window.localStorage.getItem(OFFLINE_PREFS_STORAGE_KEY);
    if (!raw) return createDefaultOfflinePreferences();
    return normalizeOfflinePreferences(JSON.parse(raw));
  } catch {
    return createDefaultOfflinePreferences();
  }
}

function writeStoredOfflinePreferences(prefs: OfflinePreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OFFLINE_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

function isValidManifestObject(value: unknown): value is OfflineManifest {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.version === 'string' &&
    candidate.version.length > 0 &&
    Array.isArray(candidate.coreAssets) &&
    Boolean(candidate.decks && typeof candidate.decks === 'object')
  );
}

/**
 * Reads the currently active installed manifest from localStorage.
 * Strictly requires version equality with `expectedVersion` so a mismatched
 * or legacy candidate snapshot can never masquerade as the active install.
 */
function readStoredInstalledManifest(
  expectedVersion: string | null
): OfflineManifest | null {
  if (typeof window === 'undefined' || !expectedVersion) return null;
  for (const key of [INSTALLED_MANIFEST_STORAGE_KEY, LEGACY_MANIFEST_SNAPSHOT_KEY]) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (isValidManifestObject(parsed) && parsed.version === expectedVersion) {
        return parsed;
      }
    } catch {
      // Ignore parse errors
    }
  }
  return null;
}

function writeStoredInstalledManifest(manifest: OfflineManifest): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      INSTALLED_MANIFEST_STORAGE_KEY,
      JSON.stringify(manifest)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function removeStoredInstalledManifest(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(INSTALLED_MANIFEST_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_MANIFEST_SNAPSHOT_KEY);
  } catch {
    // Ignore storage errors
  }
}

function createStagingToken(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${ts}-${rand}`;
}
function readStoredAssetMetadataRegistry(): OfflineAssetMetadataRegistry {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ASSET_METADATA_STORAGE_KEY);
    if (!raw) return {};
    return normalizeAssetMetadataRegistry(JSON.parse(raw));
  } catch {
    return {};
  }
}

function writeStoredAssetMetadataRegistry(registry: OfflineAssetMetadataRegistry): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ASSET_METADATA_STORAGE_KEY, JSON.stringify(registry));
  } catch {
    // Ignore storage quota errors
  }
}

function removeStoredAssetMetadataRegistry(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ASSET_METADATA_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function resolveScopeUrl(relOrAbs: string): string {
  if (typeof window === 'undefined') return relOrAbs;
  return new URL(relOrAbs, window.location.href).href;
}

/**
 * Fast cache-membership & byte-length check without allocating heavy multi-MB Blob memory
 * unless content-length header is absent.
 */
async function readCachedResponseByteLength(
  resp: Response | undefined
): Promise<number> {
  if (!resp || !resp.ok) return 0;
  const headerLen = Number(resp.headers.get('content-length') ?? 0);
  if (Number.isFinite(headerLen) && headerLen > 0) {
    return headerLen;
  }
  try {
    const blob = await resp.clone().blob();
    return blob.size;
  } catch {
    return 0;
  }
}

async function verifyDeckInCache(params: {
  deckType: DeckType;
  manifest: OfflineManifest;
  tier: OfflineResolutionTier;
  deckCache: Cache | null;
}): Promise<OfflineDeckCacheVerification> {
  const { deckType, manifest, tier, deckCache } = params;
  const bundle = manifest.decks[deckType];
  const integrity = inspectDeckBundleIntegrity(deckType, bundle, tier);
  if (!integrity.complete || !bundle || !deckCache) {
    return verifyCachedDeckBundle({
      deckType,
      bundle,
      tier,
      cachedAssetSizesByUrl: {},
    });
  }

  const requiredEntries = getRequiredDeckAssetEntries(bundle, tier);
  const cachedAssetSizesByUrl: Record<string, number> = {};

  await Promise.all(
    requiredEntries.map(async (entry) => {
      const resolvedUrl = resolveScopeUrl(entry.url);
      const match =
        (await deckCache.match(resolvedUrl, { ignoreVary: true })) ??
        (await deckCache.match(entry.url, { ignoreVary: true }));
      cachedAssetSizesByUrl[entry.url] = await readCachedResponseByteLength(match);
    })
  );

  return verifyCachedDeckBundle({
    deckType,
    bundle,
    tier,
    cachedAssetSizesByUrl,
  });
}

async function verifyShellInCache(params: {
  manifest: OfflineManifest;
  shellCache: Cache | null;
}): Promise<OfflineShellCacheVerification> {
  const { manifest, shellCache } = params;
  if (!shellCache) {
    return verifyCachedCoreShell({
      manifest,
      cachedAssetSizesByUrl: {},
    });
  }

  const cachedAssetSizesByUrl: Record<string, number> = {};
  await Promise.all(
    manifest.coreAssets.map(async (entry) => {
      const resolvedUrl = resolveScopeUrl(entry.url);
      const match =
        (await shellCache.match(resolvedUrl, { ignoreVary: true })) ??
        (await shellCache.match(entry.url, { ignoreVary: true }));
      cachedAssetSizesByUrl[entry.url] = await readCachedResponseByteLength(match);
    })
  );

  return verifyCachedCoreShell({
    manifest,
    cachedAssetSizesByUrl,
  });
}

function isCoreShellResourceUrl(urlString: string, origin: string): boolean {
  try {
    const u = new URL(urlString);
    if (u.origin !== origin) return false;
    const p = u.pathname;
    if (p.endsWith('/offline-manifest.json') || p.endsWith('/sw.js')) return false;
    if (p.startsWith('/api/')) return false;
    if (p.includes('/table-lod/')) return false;
    if (p.includes('/src/assets/images/')) {
      if (u.searchParams.has('import')) return true;
      const name = p.split('/').pop() ?? '';
      return (
        name.startsWith('table_baize_felt') ||
        name.startsWith('rr_') ||
        name.startsWith('thumb_') ||
        p.includes('/thumbs/')
      );
    }
    if (p.includes('/assets/') && /\.(png|jpe?g|webp|svg|avif)$/i.test(p)) {
      const name = p.split('/').pop() ?? '';
      return (
        name.startsWith('table_baize_felt') ||
        name.startsWith('rr_') ||
        name.startsWith('thumb_') ||
        p.includes('/thumbs/')
      );
    }
    return true;
  } catch {
    return false;
  }
}

interface SwMessageResult {
  ok: boolean;
  noWorker?: boolean;
  timedOut?: boolean;
  error?: string;
}

async function postMessageToServiceWorker(
  registration: ServiceWorkerRegistration | null,
  message: Record<string, unknown>
): Promise<SwMessageResult> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return { ok: true, noWorker: true };
  }
  const reg =
    registration ?? (await navigator.serviceWorker.getRegistration().catch(() => null));
  const worker =
    navigator.serviceWorker.controller ?? reg?.active ?? reg?.waiting ?? reg?.installing;
  if (!worker) {
    return { ok: true, noWorker: true };
  }

  return await new Promise<SwMessageResult>((resolve) => {
    const channel = new MessageChannel();
    const timer = window.setTimeout(
      () => resolve({ ok: false, timedOut: true, error: 'Service Worker timed out' }),
      4000
    );
    channel.port1.onmessage = (event) => {
      window.clearTimeout(timer);
      const data = event.data as { ok?: boolean; error?: string } | undefined;
      if (data && data.ok === false) {
        resolve({ ok: false, error: data.error ?? 'Service Worker rejected message' });
      } else {
        resolve({ ok: true });
      }
    };
    try {
      worker.postMessage(message, [channel.port2]);
    } catch (err) {
      window.clearTimeout(timer);
      resolve({
        ok: false,
        error: err instanceof Error ? err.message : 'Service Worker message failed',
      });
    }
  });
}

async function writeDirectOfflineMeta(
  meta: Record<string, unknown>,
  scopeHref: string
): Promise<void> {
  const metaUrl = new URL('./__offline_parlor_meta__.json', scopeHref).href;
  const cache = await caches.open(OFFLINE_META_CACHE_NAME);
  await cache.put(
    metaUrl,
    new Response(JSON.stringify(meta), {
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  );
}

async function cleanupSupersededOfflineCaches(
  activeShellCacheName: string,
  activeDeckCacheName: string
): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  const keys = await caches.keys().catch(() => []);
  const obsolete = getSupersededOfflineCacheNames({
    allCacheNames: keys,
    activeShellCacheName,
    activeDeckCacheName,
  });
  await Promise.all(obsolete.map((k) => caches.delete(k).catch(() => false)));
}

async function cleanupAbandonedStagingCaches(params: {
  registration: ServiceWorkerRegistration | null;
  stagingShellCacheName: string;
  stagingDeckCacheName: string;
  activePrefs: OfflinePreferences;
}): Promise<void> {
  const {
    registration,
    stagingShellCacheName,
    stagingDeckCacheName,
    activePrefs,
  } = params;
  const activeNames = resolveInstalledCacheNames(activePrefs);

  await postMessageToServiceWorker(registration, {
    type: 'CLEANUP_STAGING_CACHE',
    shellCacheName: stagingShellCacheName,
    deckCacheName: stagingDeckCacheName,
  }).catch(() => {});

  if (typeof window === 'undefined' || !('caches' in window)) return;
  const deletions: Promise<boolean>[] = [];
  if (stagingShellCacheName !== activeNames.shellCacheName) {
    deletions.push(caches.delete(stagingShellCacheName).catch(() => false));
  }
  if (stagingDeckCacheName !== activeNames.deckCacheName) {
    deletions.push(caches.delete(stagingDeckCacheName).catch(() => false));
  }
  await Promise.all(deletions);
}

async function fetchManifestFromNetwork(signal?: AbortSignal): Promise<OfflineManifest> {
  const manifestUrl = new URL('./offline-manifest.json', window.location.href).href;
  const resp = await fetch(manifestUrl, {
    cache: 'no-store',
    signal,
  });
  if (!resp.ok) {
    throw new Error(`Unable to load offline catalog (${resp.status})`);
  }
  return (await resp.json()) as OfflineManifest;
}

export interface OfflineParlorContextValue {
  prefs: OfflinePreferences;
  /** Currently verified & active installed manifest (never overwritten prior to promotion) */
  installedManifest: OfflineManifest | null;
  /** Newly fetched candidate manifest from the network (unpromoted while version differs) */
  availableManifest: OfflineManifest | null;
  /** Effective display/planning manifest (candidate when online, installed when offline) */
  manifest: OfflineManifest | null;
  manifestLoading: boolean;
  manifestError: string | null;
  latestVersion: string | null;
  status: OfflineParlorStatus;
  isOnline: boolean;
  isDownloading: boolean;
  progress: OfflineDownloadProgress | null;
  downloadError: string | null;
  updateBannerReady: boolean;
  swSupported: boolean;
  storagePersistent: boolean | null;
  deckIntegrityById: Partial<Record<DeckType, OfflineDeckIntegrity>>;
  deckVerifications: Partial<Record<DeckType, OfflineDeckCacheVerification>>;
  incompleteSelectedDecks: OfflineDeckIntegrity[];
  verifiedSavedDecks: DeckType[];
  toggleDeckSelection: (deckType: DeckType) => void;
  toggleAllDecksSelection: () => void;
  setResolutionTier: (tier: OfflineResolutionTier) => void;
  startDownload: () => Promise<boolean>;
  cancelDownload: () => void;
  clearOfflineCache: () => Promise<void>;
  refreshManifest: () => Promise<void>;
  isDeckSavedOffline: (deckType: DeckType) => boolean;
}

const DEFAULT_CONTEXT: OfflineParlorContextValue = {
  prefs: createDefaultOfflinePreferences(),
  installedManifest: null,
  availableManifest: null,
  manifest: null,
  manifestLoading: false,
  manifestError: null,
  latestVersion: null,
  status: 'not-saved',
  isOnline: true,
  isDownloading: false,
  progress: null,
  downloadError: null,
  updateBannerReady: false,
  swSupported: false,
  storagePersistent: null,
  deckIntegrityById: {},
  deckVerifications: {},
  incompleteSelectedDecks: [],
  verifiedSavedDecks: [],
  toggleDeckSelection: () => {},
  toggleAllDecksSelection: () => {},
  setResolutionTier: () => {},
  startDownload: async () => false,
  cancelDownload: () => {},
  clearOfflineCache: async () => {},
  refreshManifest: async () => {},
  isDeckSavedOffline: () => false,
};

export const OfflineParlorContext =
  createContext<OfflineParlorContextValue>(DEFAULT_CONTEXT);

export function useOfflineParlor(): OfflineParlorContextValue {
  return useContext(OfflineParlorContext);
}

export const OfflineParlorProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [prefs, setPrefs] = useState<OfflinePreferences>(readStoredOfflinePreferences);
  const [installedManifest, setInstalledManifest] = useState<OfflineManifest | null>(() => {
    const initialPrefs = readStoredOfflinePreferences();
    return initialPrefs.optedIn
      ? readStoredInstalledManifest(initialPrefs.savedVersion)
      : null;
  });
  const [availableManifest, setAvailableManifest] = useState<OfflineManifest | null>(null);
  const [manifestLoading, setManifestLoading] = useState(false);
  const [manifestError, setManifestError] = useState<string | null>(null);
  const [latestVersion, setLatestVersion] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState<OfflineDownloadProgress | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [deckVerifications, setDeckVerifications] = useState<
    Partial<Record<DeckType, OfflineDeckCacheVerification>>
  >({});
  const [verifiedSavedDecks, setVerifiedSavedDecks] = useState<DeckType[] | null>(null);

  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const prefsRef = useRef<OfflinePreferences>(prefs);
  const installedManifestRef = useRef<OfflineManifest | null>(installedManifest);
  const availableManifestRef = useRef<OfflineManifest | null>(availableManifest);
  const manifestLoadedRef = useRef<boolean>(false);
  prefsRef.current = prefs;
  installedManifestRef.current = installedManifest;
  availableManifestRef.current = availableManifest;

  const swSupported =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator &&
    'caches' in window;

  useEffect(() => {
    writeStoredOfflinePreferences(prefs);
  }, [prefs]);

  // Register Service Worker cleanly without triggering background bulk downloads
  useEffect(() => {
    if (!swSupported) return;
    let active = true;
    const swUrl = new URL('./sw.js', window.location.href).href;
    navigator.serviceWorker
      .register(swUrl)
      .then((reg) => {
        if (!active) return;
        swRegRef.current = reg;
      })
      .catch(() => {
        // Ignore registration issues in unsupported embedded contexts
      });

    return () => {
      active = false;
    };
  }, [swSupported]);

  const refreshManifest = useCallback(async () => {
    if (typeof window === 'undefined') return;
    setManifestLoading(true);
    setManifestError(null);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      const storedInstalled = readStoredInstalledManifest(prefsRef.current.savedVersion);
      if (storedInstalled && !installedManifestRef.current) {
        setInstalledManifest(storedInstalled);
      }
      if (storedInstalled || installedManifestRef.current) {
        manifestLoadedRef.current = true;
      }
      setManifestLoading(false);
      return;
    }
    try {
      const next = await fetchManifestFromNetwork();
      const reconciled = reconcileManifestRefresh({
        installedManifest: installedManifestRef.current,
        savedVersion: prefsRef.current.savedVersion,
        optedIn: prefsRef.current.optedIn,
        fetchedManifest: next,
      });

      setAvailableManifest(reconciled.availableManifest);
      setLatestVersion(next.version);
      manifestLoadedRef.current = true;

      // Never overwrite the active installedManifest with a newer candidate before
      // staging + verification + promotion complete. Only hydrate a missing legacy
      // installedManifest when the fetched version strictly matches savedVersion.
      if (reconciled.shouldPersistInstalledManifest && reconciled.installedManifest) {
        setInstalledManifest(reconciled.installedManifest);
        writeStoredInstalledManifest(reconciled.installedManifest);
      }
    } catch (err) {
      // Preserve the active installedManifest when offline or network fetch fails
      const storedInstalled = readStoredInstalledManifest(prefsRef.current.savedVersion);
      if (storedInstalled && !installedManifestRef.current) {
        setInstalledManifest(storedInstalled);
        manifestLoadedRef.current = true;
      }
      setManifestError(
        err instanceof Error ? err.message : 'Unable to reach offline catalog'
      );
    } finally {
      setManifestLoading(false);
    }
  }, []);

  // Quiet background manifest check on mount ONLY for users who already have saved offline decks.
  // Normal online visitors fetch the manifest on demand when opening Offline Parlor.
  useEffect(() => {
    if (shouldBackgroundCheckOfflineManifest(prefsRef.current)) {
      void refreshManifest();
    }
  }, [refreshManifest]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOnline = () => {
      setIsOnline(true);
      if (
        shouldBackgroundCheckOfflineManifest(prefsRef.current) ||
        manifestLoadedRef.current
      ) {
        void refreshManifest();
      }
    };
    const onOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [refreshManifest]);

  // Re-verify persisted savedDecks strictly against the currently active installedManifest
  // and active promoted deck cache (never against an unpromoted candidate availableManifest).
  useEffect(() => {
    if (typeof window === 'undefined' || !('caches' in window)) return;
    if (
      !installedManifest ||
      !prefs.optedIn ||
      !prefs.savedVersion ||
      installedManifest.version !== prefs.savedVersion
    ) {
      setVerifiedSavedDecks(null);
      setDeckVerifications({});
      return;
    }

    let cancelled = false;
    const verifyTier = prefs.savedTier ?? prefs.tier;
    const activeDeckCacheName = buildActiveDeckCacheName(
      prefs.savedVersion,
      prefs.savedDeckCacheName
    );

    (async () => {
      const hasDeckCache = await caches.has(activeDeckCacheName).catch(() => false);
      const deckCache = hasDeckCache
        ? await caches.open(activeDeckCacheName).catch(() => null)
        : null;

      const nextVerifications: Partial<Record<DeckType, OfflineDeckCacheVerification>> = {};
      const nextVerified: DeckType[] = [];

      for (const deckType of prefs.savedDecks) {
        const result = await verifyDeckInCache({
          deckType,
          manifest: installedManifest,
          tier: verifyTier,
          deckCache,
        });
        nextVerifications[deckType] = result;
        if (result.verified) {
          nextVerified.push(deckType);
        }
      }

      if (cancelled) return;
      setDeckVerifications(nextVerifications);
      setVerifiedSavedDecks(nextVerified);
    })();

    return () => {
      cancelled = true;
    };
  }, [
    installedManifest,
    prefs.optedIn,
    prefs.savedVersion,
    prefs.savedDeckCacheName,
    prefs.savedDecks,
    prefs.savedTier,
    prefs.tier,
  ]);

  // Display/planning manifest: candidate manifest while online (for upgrade estimates),
  // active installed manifest while offline (so saved bundle stats remain accurate).
  const manifest = useMemo(
    () =>
      isOnline
        ? (availableManifest ?? installedManifest)
        : (installedManifest ?? availableManifest),
    [isOnline, availableManifest, installedManifest]
  );

  const deckIntegrityById = useMemo(() => {
    const map: Partial<Record<DeckType, OfflineDeckIntegrity>> = {};
    if (!manifest) return map;
    for (const deckType of OFFLINE_RELEASED_DECKS) {
      map[deckType] = inspectDeckBundleIntegrity(
        deckType,
        manifest.decks[deckType],
        prefs.tier
      );
    }
    return map;
  }, [manifest, prefs.tier]);

  const incompleteSelectedDecks = useMemo(() => {
    if (!manifest) return [];
    const incomplete: OfflineDeckIntegrity[] = [];
    for (const deckType of prefs.selectedDecks) {
      const integrity = deckIntegrityById[deckType];
      if (integrity && !integrity.complete) {
        incomplete.push(integrity);
      }
    }
    return incomplete;
  }, [manifest, prefs.selectedDecks, deckIntegrityById]);

  const toggleDeckSelection = useCallback((deckType: DeckType) => {
    setPrefs((prev) => {
      const exists = prev.selectedDecks.includes(deckType);
      const nextDecks = exists
        ? prev.selectedDecks.filter((d) => d !== deckType)
        : [...prev.selectedDecks, deckType];
      return {
        ...prev,
        selectedDecks: nextDecks,
      };
    });
  }, []);

  const toggleAllDecksSelection = useCallback(() => {
    setPrefs((prev) => {
      const allSelected = OFFLINE_RELEASED_DECKS.every((d) =>
        prev.selectedDecks.includes(d)
      );
      return {
        ...prev,
        selectedDecks: allSelected ? [] : [...OFFLINE_RELEASED_DECKS],
      };
    });
  }, []);

  const setResolutionTier = useCallback((tier: OfflineResolutionTier) => {
    setPrefs((prev) => (prev.tier === tier ? prev : { ...prev, tier }));
  }, []);

  const cancelDownload = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const startDownload = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('caches' in window)) {
      setDownloadError('Offline storage is unavailable in this browser context.');
      return false;
    }
    if (isDownloading) return false;

    const controller = new AbortController();
    abortRef.current = controller;
    setIsDownloading(true);
    setDownloadError(null);

    let reg: ServiceWorkerRegistration | null = swRegRef.current;
    let stagingCaches: { shellCacheName: string; deckCacheName: string } | null = null;
    let promoted = false;

    try {
      // 1. Request persistent storage gracefully on explicit opt-in
      let persistGranted: boolean | null = prefs.persistGranted;
      try {
        if (navigator.storage && typeof navigator.storage.persist === 'function') {
          persistGranted = await navigator.storage.persist();
        }
      } catch {
        persistGranted = false;
      }

      // 2. Fetch candidate manifest into availableManifest ONLY (never touch installedManifest yet)
      let candidateManifest = availableManifestRef.current ?? installedManifestRef.current;
      if (navigator.onLine || !candidateManifest) {
        candidateManifest = await fetchManifestFromNetwork(controller.signal);
        setAvailableManifest(candidateManifest);
        setLatestVersion(candidateManifest.version);
      }
      if (!candidateManifest) {
        throw new Error('Offline catalog unavailable.');
      }

      const plan = buildOfflineDownloadPlan(
        candidateManifest,
        prefs.selectedDecks,
        prefs.tier
      );

      // Fail loudly if every selected deck is incomplete/unavailable for this tier
      if (prefs.selectedDecks.length > 0 && plan.eligibleDecks.length === 0) {
        const missingSummary = plan.incompleteDecks
          .map((item) => {
            const label = getDeckDefinition(item.deckType).label;
            return `${label} (${item.reason ?? 'incomplete'})`;
          })
          .join(', ');
        throw new Error(
          `Cannot mark selected decks as saved — ${missingSummary}.`
        );
      }

      // Ensure Service Worker is registered (and updated when online) before opening
      // staging caches so activation cannot race with an in-flight staging write.
      if ('serviceWorker' in navigator) {
        if (!reg) {
          reg = await navigator.serviceWorker
            .register(new URL('./sw.js', window.location.href).href)
            .catch(() => null);
          swRegRef.current = reg;
        } else if (navigator.onLine) {
          await reg.update().catch(() => {});
        }
      }

      const totalBytes = Math.max(1, plan.totalBytes);
      setProgress({
        completedFiles: 0,
        totalFiles: Math.max(1, plan.files.length),
        loadedBytes: 0,
        totalBytes,
        currentLabel: 'Staging app shell…',
      });

      // Warm lazy route bundles during explicit opt-in so offline navigation across Tables, Gallery, and Foyer succeeds cleanly
      await Promise.allSettled([
        import('../components/CardTable'),
        import('../components/GolfTable'),
        import('../components/EuchreTable'),
        import('../components/TrucoTable'),
        import('../components/DominoTable'),
        import('../components/DiceTray'),
        import('../components/ArtworkGallery'),
        import('../components/StandaloneDailyBroadside'),
        import('../components/PrivacyPolicy'),
      ]);

      // In dev mode (where coreAssets does not enumerate built JS bundles), include loaded runtime shell scripts/styles/fonts
      // from DOM & performance timeline. In production builds, coreAssets already lists every emitted JS/CSS chunk for the
      // candidate version, avoiding stale old-version script URLs from a long-lived tab.
      const hasBundledJsInCore = candidateManifest.coreAssets.some((entry) =>
        /\.js($|\?)/i.test(entry.url)
      );
      const extraShellUrls: string[] = [];
      if (!hasBundledJsInCore) {
        try {
          const origin = window.location.origin;
          const resources = performance.getEntriesByType(
            'resource'
          ) as PerformanceResourceTiming[];
          const seen = new Set(plan.files.map((f) => resolveScopeUrl(f.url)));
          const addCandidate = (rawUrl: string | null | undefined) => {
            if (!rawUrl) return;
            const resolved = resolveScopeUrl(rawUrl);
            if (!seen.has(resolved) && isCoreShellResourceUrl(resolved, origin)) {
              seen.add(resolved);
              extraShellUrls.push(resolved);
            }
          };
          document
            .querySelectorAll('script[src], link[rel="stylesheet"][href]')
            .forEach((el) => {
              const attr = el.getAttribute('src') ?? el.getAttribute('href');
              addCandidate(attr);
            });
          for (const entry of resources) {
            addCandidate(entry.name);
          }
        } catch {
          // Ignore performance API restrictions
        }
      }

      const coreUrlSet = new Set(candidateManifest.coreAssets.map((c) => c.url));
      const totalFiles = plan.files.length + extraShellUrls.length;
      let completedFiles = 0;
      let loadedBytes = 0;

      setProgress({
        completedFiles: 0,
        totalFiles,
        loadedBytes: 0,
        totalBytes,
        currentLabel: 'Staging app shell…',
      });

      // 3. Allocate fresh versioned staging caches (distinct from any active promoted caches)
      stagingCaches = buildStagingCacheNames(
        candidateManifest.version,
        createStagingToken()
      );
      const stagingShellCache = await caches.open(stagingCaches.shellCacheName);
      const stagingDeckCache = await caches.open(stagingCaches.deckCacheName);

      // Inform SW of active staging target (in-memory only; active meta remains untouched)
      await postMessageToServiceWorker(reg, {
        type: 'SET_STAGING_TARGET',
        staging: {
          version: candidateManifest.version,
          shellCacheName: stagingCaches.shellCacheName,
          deckCacheName: stagingCaches.deckCacheName,
        },
      });

      // For cross-version and same-version upgrades, check if prior active caches contain
      // verified assets matching expected byte size and URL/key. Re-use them directly without
      // re-downloading unchanged assets (e.g. Ben-Day's ~185 MB full-folio plates).
      const assetMetaRegistry = readStoredAssetMetadataRegistry();
      const currentInstalled = installedManifestRef.current;
      const existingActiveShellName =
        prefs.optedIn && prefs.savedVersion
          ? buildActiveShellCacheName(prefs.savedVersion, prefs.savedShellCacheName)
          : null;
      const existingActiveDeckName =
        prefs.optedIn && prefs.savedVersion
          ? buildActiveDeckCacheName(prefs.savedVersion, prefs.savedDeckCacheName)
          : null;
      const existingActiveShellCache =
        existingActiveShellName && (await caches.has(existingActiveShellName).catch(() => false))
          ? await caches.open(existingActiveShellName).catch(() => null)
          : null;
      const existingActiveDeckCache =
        existingActiveDeckName && (await caches.has(existingActiveDeckName).catch(() => false))
          ? await caches.open(existingActiveDeckName).catch(() => null)
          : null;

      // Download in bounded parallel queue (max 6 concurrent) strictly into staging caches
      const queue: Array<{
        url: string;
        rawUrl: string;
        bytes: number;
        isCore: boolean;
        isHtml: boolean;
        label: string;
        assetKey?: string;
      }> = [
        ...plan.files.map((entry) => ({
          url: resolveScopeUrl(entry.url),
          rawUrl: entry.url,
          bytes: entry.bytes,
          isCore: coreUrlSet.has(entry.url),
          isHtml: isShellHtmlEntryUrl(entry.url),
          label: coreUrlSet.has(entry.url)
            ? 'Core App & Typography'
            : entry.key ?? 'Deck Plates',
          assetKey: entry.key,
        })),
        ...extraShellUrls.map((url) => ({
          url,
          rawUrl: url,
          bytes: 0,
          isCore: true,
          isHtml: isShellHtmlEntryUrl(url),
          label: 'App Bundle',
        })),
      ];

      let cursor = 0;
      const CONCURRENCY = 6;
      const newlyVerifiedAssetMeta: OfflineAssetMetadataRegistry = {};

      const worker = async () => {
        while (cursor < queue.length) {
          if (controller.signal.aborted) {
            throw new DOMException('Download canceled', 'AbortError');
          }
          const idx = cursor++;
          const task = queue[idx];
          const targetCache = task.isCore ? stagingShellCache : stagingDeckCache;

          let seeded = false;
          if (!task.isHtml) {
            const sourceCache = task.isCore
              ? existingActiveShellCache
              : existingActiveDeckCache;
            if (sourceCache) {
              const existing =
                (await sourceCache.match(task.url, { ignoreVary: true })) ??
                (await sourceCache.match(task.rawUrl, { ignoreVary: true }));
              const cachedSize = await readCachedResponseByteLength(existing);
              if (existing && cachedSize > 0) {
                // Fast-path asset reuse if size matches expected bytes
                if (cachedSize === task.bytes || task.bytes === 0) {
                  await targetCache.put(task.url, existing.clone());
                  seeded = true;
                  newlyVerifiedAssetMeta[task.rawUrl] = {
                    url: task.rawUrl,
                    key: task.assetKey,
                    size: cachedSize,
                    digest: `sha256-reuse-${task.rawUrl}-${cachedSize}`,
                    verifiedAt: new Date().toISOString(),
                  };
                }
              }
            }
          }

          if (!seeded) {
            const resp = await fetch(task.url, {
              signal: controller.signal,
              credentials: 'same-origin',
              cache: 'no-store',
              headers: {
                [OFFLINE_STAGE_REQUEST_HEADER]: '1',
              },
            });
            if (!resp.ok) {
              throw new Error(`Failed staging ${task.label} (${resp.status})`);
            }
            const payloadSize = await readCachedResponseByteLength(resp);
            if (payloadSize <= 0) {
              throw new Error(`Received empty payload for ${task.label}`);
            }
            await targetCache.put(task.url, resp.clone());
            if (task.bytes > 0) {
              newlyVerifiedAssetMeta[task.rawUrl] = {
                url: task.rawUrl,
                key: task.assetKey,
                size: payloadSize,
                digest: `sha256-dl-${task.rawUrl}-${payloadSize}`,
                verifiedAt: new Date().toISOString(),
              };
            }
          }

          completedFiles += 1;
          loadedBytes += task.bytes;
          setProgress({
            completedFiles,
            totalFiles,
            loadedBytes: Math.min(totalBytes, loadedBytes),
            totalBytes,
            currentLabel: task.label,
          });
        }
      };

      await Promise.all(
        Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker())
      );

      // 4. Strict post-staging verification pass BEFORE promoting:
      //    Both the staged app shell AND every eligible selected deck must verify cleanly.
      setProgress({
        completedFiles: totalFiles,
        totalFiles,
        loadedBytes: totalBytes,
        totalBytes,
        currentLabel: 'Verifying staged folio…',
      });

      const shellVerification = await verifyShellInCache({
        manifest: candidateManifest,
        shellCache: stagingShellCache,
      });
      if (!shellVerification.verified) {
        throw new Error(
          `Staged app shell failed verification — ${shellVerification.reason ?? 'incomplete shell'}.`
        );
      }

      const eligibleSet = new Set<DeckType>(plan.eligibleDecks);
      const verificationMap: Partial<Record<DeckType, OfflineDeckCacheVerification>> = {};
      const verifiedDecks: DeckType[] = [];
      const failedEligibleDecks: OfflineDeckCacheVerification[] = [];
      const failedCatalogDecks: OfflineDeckCacheVerification[] = [];

      for (const deckType of prefs.selectedDecks) {
        const result = await verifyDeckInCache({
          deckType,
          manifest: candidateManifest,
          tier: prefs.tier,
          deckCache: stagingDeckCache,
        });
        verificationMap[deckType] = result;
        if (result.verified) {
          verifiedDecks.push(deckType);
        } else if (eligibleSet.has(deckType)) {
          failedEligibleDecks.push(result);
        } else {
          failedCatalogDecks.push(result);
        }
      }

      // If any eligible deck failed staging verification (or zero decks verified when decks were requested),
      // abort promotion so the prior active install remains completely untouched.
      if (
        failedEligibleDecks.length > 0 ||
        (prefs.selectedDecks.length > 0 && verifiedDecks.length === 0)
      ) {
        const summary = [...failedEligibleDecks, ...failedCatalogDecks]
          .map((item) => {
            const label = getDeckDefinition(item.deckType).label;
            return `${label}: ${item.reason ?? 'incomplete'}`;
          })
          .join('; ');
        throw new Error(
          `Offline verification failed before promotion — ${summary}. Previous offline install preserved.`
        );
      }

      // Build SW asset lookup map & lodAliases strictly from verified decks
      const deckAssetPaths: Record<string, DeckType> = {};
      const verifiedLodAliases: Record<string, string> = {};
      for (const deckType of verifiedDecks) {
        const bundle = candidateManifest.decks[deckType];
        if (!bundle) continue;
        const entries = getRequiredDeckAssetEntries(bundle, prefs.tier);
        for (const item of entries) {
          const p = new URL(item.url, window.location.href).pathname;
          deckAssetPaths[p] = deckType;
        }
        if (prefs.tier === 'table-ready') {
          for (const [heroUrl, lodUrl] of Object.entries(bundle.lodAliases)) {
            verifiedLodAliases[heroUrl] = lodUrl;
          }
        }
      }

      // 5. Atomic Promotion: switch active SW metadata & cache pointers ONLY AFTER staging verified cleanly.
      const promotedAt = new Date().toISOString();
      const nextPrefs: OfflinePreferences = {
        ...prefs,
        optedIn: true,
        savedVersion: candidateManifest.version,
        savedShellCacheName: stagingCaches.shellCacheName,
        savedDeckCacheName: stagingCaches.deckCacheName,
        savedDecks: verifiedDecks,
        savedTier: prefs.tier,
        lastSavedAt: promotedAt,
        persistGranted,
      };

      const nextMeta = {
        optedIn: true,
        version: candidateManifest.version,
        shellCacheName: stagingCaches.shellCacheName,
        deckCacheName: stagingCaches.deckCacheName,
        savedDecks: nextPrefs.savedDecks,
        savedTier: nextPrefs.savedTier,
        lodAliases: verifiedLodAliases,
        deckAssetPaths,
        promotedAt,
      };

      const promoResult = await postMessageToServiceWorker(reg, {
        type: 'PROMOTE_OFFLINE_INSTALL',
        meta: nextMeta,
      });

      if (!promoResult.ok) {
        throw new Error(
          promoResult.error ?? 'Failed to promote staged offline install.'
        );
      }

      // If no SW worker was active yet (e.g. first-install before activation), persist
      // the active meta pointer directly and prune superseded caches ONLY after persisting.
      if (promoResult.noWorker) {
        const scopeHref = reg?.scope ?? window.location.href;
        await writeDirectOfflineMeta(nextMeta, scopeHref);
        await cleanupSupersededOfflineCaches(
          stagingCaches.shellCacheName,
          stagingCaches.deckCacheName
        );
      }

      promoted = true;

      // Commit installedManifest, merged asset registry, + preferences atomically after promotion succeeded
      const mergedAssetRegistry = { ...assetMetaRegistry, ...newlyVerifiedAssetMeta };
      writeStoredAssetMetadataRegistry(mergedAssetRegistry);
      writeStoredInstalledManifest(candidateManifest);
      writeStoredOfflinePreferences(nextPrefs);
      setInstalledManifest(candidateManifest);
      setDeckVerifications(verificationMap);
      setVerifiedSavedDecks(verifiedDecks);
      setPrefs(nextPrefs);

      if (failedCatalogDecks.length > 0) {
        const summary = failedCatalogDecks
          .map((item) => {
            const label = getDeckDefinition(item.deckType).label;
            return `${label}: ${item.reason ?? 'incomplete'}`;
          })
          .join('; ');
        setDownloadError(
          `Not all selected decks passed offline verification — ${summary}.`
        );
        return false;
      }

      return true;
    } catch (err) {
      // Interruption / failure rollback: remove abandoned staging caches and leave the
      // previously active installedManifest, prefs, SW meta, and active caches intact.
      if (!promoted && stagingCaches) {
        await cleanupAbandonedStagingCaches({
          registration: reg,
          stagingShellCacheName: stagingCaches.shellCacheName,
          stagingDeckCacheName: stagingCaches.deckCacheName,
          activePrefs: prefsRef.current,
        }).catch(() => {});
      }

      if (err instanceof DOMException && err.name === 'AbortError') {
        setDownloadError(null);
      } else {
        setDownloadError(
          err instanceof Error ? err.message : 'Unable to save offline bundle.'
        );
      }
      return false;
    } finally {
      abortRef.current = null;
      setIsDownloading(false);
      setProgress(null);
    }
  }, [isDownloading, prefs]);

  const clearOfflineCache = useCallback(async () => {
    cancelDownload();
    setDownloadError(null);
    setDeckVerifications({});
    setVerifiedSavedDecks(null);
    setInstalledManifest(null);
    if (typeof window !== 'undefined' && 'caches' in window) {
      await postMessageToServiceWorker(swRegRef.current, {
        type: 'CLEAR_OFFLINE_CACHES',
      });
      const keys = await caches.keys().catch(() => []);
      await Promise.all(
        keys
          .filter(
            (k) =>
              k.startsWith(SHELL_CACHE_PREFIX) ||
              k.startsWith(DECK_CACHE_PREFIX) ||
              k === OFFLINE_META_CACHE_NAME
          )
          .map((k) => caches.delete(k))
      );
    }
    removeStoredInstalledManifest();
    setPrefs((prev) => ({
      ...prev,
      optedIn: false,
      savedVersion: null,
      savedShellCacheName: null,
      savedDeckCacheName: null,
      savedDecks: [],
      savedTier: null,
      lastSavedAt: null,
    }));
  }, [cancelDownload]);

  const effectiveVerifiedDecks = useMemo(
    () => verifiedSavedDecks ?? prefs.savedDecks,
    [verifiedSavedDecks, prefs.savedDecks]
  );

  const effectiveLatestVersion = useMemo(
    () => (isOnline ? (availableManifest?.version ?? latestVersion) : null),
    [isOnline, availableManifest, latestVersion]
  );

  const status = useMemo(
    () =>
      computeOfflineStatus({
        prefs,
        latestVersion: effectiveLatestVersion,
        isDownloading,
        incompleteDecks: incompleteSelectedDecks,
        verifiedSavedDecks: verifiedSavedDecks ?? undefined,
      }),
    [
      prefs,
      effectiveLatestVersion,
      isDownloading,
      incompleteSelectedDecks,
      verifiedSavedDecks,
    ]
  );

  const updateBannerReady = useMemo(
    () =>
      isOnline &&
      hasManifestUpdate({
        prefs,
        latestVersion: availableManifest?.version ?? latestVersion,
      }),
    [isOnline, prefs, availableManifest, latestVersion]
  );

  const isDeckSavedOffline = useCallback(
    (deckType: DeckType) => {
      const publicId = resolvePublicDeckType(deckType);
      return isDeckSavedInPrefs(prefs, publicId, effectiveVerifiedDecks);
    },
    [prefs, effectiveVerifiedDecks]
  );

  const value = useMemo<OfflineParlorContextValue>(
    () => ({
      prefs,
      installedManifest,
      availableManifest,
      manifest,
      manifestLoading,
      manifestError,
      latestVersion,
      status,
      isOnline,
      isDownloading,
      progress,
      downloadError,
      updateBannerReady,
      swSupported,
      storagePersistent: prefs.persistGranted,
      deckIntegrityById,
      deckVerifications,
      incompleteSelectedDecks,
      verifiedSavedDecks: effectiveVerifiedDecks,
      toggleDeckSelection,
      toggleAllDecksSelection,
      setResolutionTier,
      startDownload,
      cancelDownload,
      clearOfflineCache,
      refreshManifest,
      isDeckSavedOffline,
    }),
    [
      prefs,
      installedManifest,
      availableManifest,
      manifest,
      manifestLoading,
      manifestError,
      latestVersion,
      status,
      isOnline,
      isDownloading,
      progress,
      downloadError,
      updateBannerReady,
      swSupported,
      deckIntegrityById,
      deckVerifications,
      incompleteSelectedDecks,
      effectiveVerifiedDecks,
      toggleDeckSelection,
      toggleAllDecksSelection,
      setResolutionTier,
      startDownload,
      cancelDownload,
      clearOfflineCache,
      refreshManifest,
      isDeckSavedOffline,
    ]
  );

  return React.createElement(
    OfflineParlorContext.Provider,
    { value },
    children
  );
};
