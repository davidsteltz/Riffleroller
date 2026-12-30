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
  buildOfflineDownloadPlan,
  computeOfflineStatus,
  createDefaultOfflinePreferences,
  getRequiredDeckAssetEntries,
  hasManifestUpdate,
  inspectDeckBundleIntegrity,
  isDeckReadyOffline as isDeckSavedInPrefs,
  normalizeOfflinePreferences,
  OFFLINE_RELEASED_DECKS,
  shouldBackgroundCheckOfflineManifest,
  verifyCachedDeckBundle,
  type OfflineDeckCacheVerification,
  type OfflineDeckIntegrity,
  type OfflineDownloadProgress,
  type OfflineManifest,
  type OfflineParlorStatus,
  type OfflinePreferences,
  type OfflineResolutionTier,
} from './offlineParlorModel';

const OFFLINE_PREFS_STORAGE_KEY = 'riffleroller-offline-parlor-v1';
const SHELL_CACHE_PREFIX = 'riffleroller-shell-';
const DECK_CACHE_PREFIX = 'riffleroller-decks-';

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

function resolveScopeUrl(relOrAbs: string): string {
  if (typeof window === 'undefined') return relOrAbs;
  return new URL(relOrAbs, window.location.href).href;
}

async function readCachedResponseByteLength(
  resp: Response | undefined
): Promise<number> {
  if (!resp || !resp.ok) return 0;
  try {
    const blob = await resp.clone().blob();
    return blob.size;
  } catch {
    const headerLen = Number(resp.headers.get('content-length') ?? 0);
    return Number.isFinite(headerLen) && headerLen > 0 ? headerLen : 0;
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

async function postMessageToServiceWorker(
  registration: ServiceWorkerRegistration | null,
  message: Record<string, unknown>
): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const reg = registration ?? (await navigator.serviceWorker.getRegistration().catch(() => null));
  const worker =
    navigator.serviceWorker.controller ?? reg?.active ?? reg?.waiting ?? reg?.installing;
  if (!worker) return;

  await new Promise<void>((resolve) => {
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => resolve(), 2500);
    channel.port1.onmessage = () => {
      window.clearTimeout(timer);
      resolve();
    };
    try {
      worker.postMessage(message, [channel.port2]);
    } catch {
      window.clearTimeout(timer);
      resolve();
    }
  });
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
  const [manifest, setManifest] = useState<OfflineManifest | null>(null);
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
  const manifestLoadedRef = useRef<boolean>(false);
  prefsRef.current = prefs;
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
      try {
        const snapshotRaw = window.localStorage.getItem(
          `${OFFLINE_PREFS_STORAGE_KEY}:manifest-snapshot`
        );
        if (snapshotRaw) {
          setManifest(JSON.parse(snapshotRaw) as OfflineManifest);
          manifestLoadedRef.current = true;
        }
      } catch {
        // Ignore parse issues
      } finally {
        setManifestLoading(false);
      }
      return;
    }
    try {
      const next = await fetchManifestFromNetwork();
      setManifest(next);
      setLatestVersion(next.version);
      manifestLoadedRef.current = true;
      // Only persist the manifest snapshot to localStorage for opted-in offline users
      if (prefsRef.current.optedIn) {
        try {
          window.localStorage.setItem(
            `${OFFLINE_PREFS_STORAGE_KEY}:manifest-snapshot`,
            JSON.stringify(next)
          );
        } catch {
          // Ignore quota errors
        }
      }
    } catch (err) {
      // Fall back to last cached snapshot when offline so estimates & saved deck labels remain visible
      try {
        const snapshotRaw = window.localStorage.getItem(
          `${OFFLINE_PREFS_STORAGE_KEY}:manifest-snapshot`
        );
        if (snapshotRaw) {
          const parsed = JSON.parse(snapshotRaw) as OfflineManifest;
          setManifest(parsed);
          manifestLoadedRef.current = true;
        }
      } catch {
        // Ignore parse issues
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

  // Re-verify persisted savedDecks against both manifest integrity and live Cache Storage
  useEffect(() => {
    if (typeof window === 'undefined' || !('caches' in window)) return;
    if (!manifest || !prefs.optedIn || !prefs.savedVersion) {
      setVerifiedSavedDecks(null);
      setDeckVerifications({});
      return;
    }

    let cancelled = false;
    const verifyTier = prefs.savedTier ?? prefs.tier;
    const deckCacheName = `${DECK_CACHE_PREFIX}${prefs.savedVersion}`;

    (async () => {
      const hasDeckCache = await caches.has(deckCacheName).catch(() => false);
      const deckCache = hasDeckCache
        ? await caches.open(deckCacheName).catch(() => null)
        : null;

      const nextVerifications: Partial<Record<DeckType, OfflineDeckCacheVerification>> = {};
      const nextVerified: DeckType[] = [];

      for (const deckType of prefs.savedDecks) {
        const result = await verifyDeckInCache({
          deckType,
          manifest,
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
  }, [manifest, prefs.optedIn, prefs.savedVersion, prefs.savedDecks, prefs.savedTier, prefs.tier]);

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

      // 2. Ensure latest manifest is fetched cleanly
      let activeManifest = manifest;
      if (navigator.onLine || !activeManifest) {
        activeManifest = await fetchManifestFromNetwork(controller.signal);
        setManifest(activeManifest);
        setLatestVersion(activeManifest.version);
      }
      if (!activeManifest) {
        throw new Error('Offline catalog unavailable.');
      }

      const plan = buildOfflineDownloadPlan(
        activeManifest,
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

      const totalBytes = Math.max(1, plan.totalBytes);
      setProgress({
        completedFiles: 0,
        totalFiles: Math.max(1, plan.files.length),
        loadedBytes: 0,
        totalBytes,
        currentLabel: 'Preparing app shell…',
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

      // Include loaded runtime shell scripts/styles/fonts from DOM & performance timeline so both dev & prod reload offline
      const extraShellUrls: string[] = [];
      try {
        const origin = window.location.origin;
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const seen = new Set(plan.files.map((f) => resolveScopeUrl(f.url)));
        const addCandidate = (rawUrl: string | null | undefined) => {
          if (!rawUrl) return;
          const resolved = resolveScopeUrl(rawUrl);
          if (!seen.has(resolved) && isCoreShellResourceUrl(resolved, origin)) {
            seen.add(resolved);
            extraShellUrls.push(resolved);
          }
        };
        document.querySelectorAll('script[src], link[rel="stylesheet"][href]').forEach((el) => {
          const attr = el.getAttribute('src') ?? el.getAttribute('href');
          addCandidate(attr);
        });
        for (const entry of resources) {
          addCandidate(entry.name);
        }
      } catch {
        // Ignore performance API restrictions
      }

      const coreUrlSet = new Set(activeManifest.coreAssets.map((c) => c.url));
      const totalFiles = plan.files.length + extraShellUrls.length;
      let completedFiles = 0;
      let loadedBytes = 0;

      setProgress({
        completedFiles: 0,
        totalFiles,
        loadedBytes: 0,
        totalBytes,
        currentLabel: 'Preparing app shell…',
      });

      const shellCacheName = `${SHELL_CACHE_PREFIX}${activeManifest.version}`;
      const deckCacheName = `${DECK_CACHE_PREFIX}${activeManifest.version}`;
      const shellCache = await caches.open(shellCacheName);
      const deckCache = await caches.open(deckCacheName);

      // Download in clean bounded parallel queue (max 6 concurrent) with abort & non-empty payload validation
      const queue: Array<{
        url: string;
        bytes: number;
        isCore: boolean;
        label: string;
      }> = [
        ...plan.files.map((entry) => ({
          url: resolveScopeUrl(entry.url),
          bytes: entry.bytes,
          isCore: coreUrlSet.has(entry.url),
          label: coreUrlSet.has(entry.url)
            ? 'Core App & Typography'
            : entry.key ?? 'Deck Plates',
        })),
        ...extraShellUrls.map((url) => ({
          url,
          bytes: 0,
          isCore: true,
          label: 'App Bundle',
        })),
      ];

      let cursor = 0;
      const CONCURRENCY = 6;

      const worker = async () => {
        while (cursor < queue.length) {
          if (controller.signal.aborted) {
            throw new DOMException('Download canceled', 'AbortError');
          }
          const idx = cursor++;
          const task = queue[idx];
          const targetCache = task.isCore ? shellCache : deckCache;

          const existing = await targetCache.match(task.url);
          const existingSize = await readCachedResponseByteLength(existing);
          if (!existing || existingSize <= 0) {
            if (existing) {
              await targetCache.delete(task.url).catch(() => {});
            }
            const resp = await fetch(task.url, {
              signal: controller.signal,
              credentials: 'same-origin',
            });
            if (!resp.ok) {
              throw new Error(`Failed caching ${task.label} (${resp.status})`);
            }
            const payloadSize = await readCachedResponseByteLength(resp);
            if (payloadSize <= 0) {
              throw new Error(`Received empty payload for ${task.label}`);
            }
            await targetCache.put(task.url, resp.clone());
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

      // 3. Strict post-download verification pass: only mark a deck as saved when EVERY required face + card back resolves to a non-empty cached asset
      setProgress({
        completedFiles: totalFiles,
        totalFiles,
        loadedBytes: totalBytes,
        totalBytes,
        currentLabel: 'Verifying cached plates…',
      });

      const verificationMap: Partial<Record<DeckType, OfflineDeckCacheVerification>> = {};
      const verifiedDecks: DeckType[] = [];
      const failedVerifications: OfflineDeckCacheVerification[] = [];

      for (const deckType of prefs.selectedDecks) {
        const result = await verifyDeckInCache({
          deckType,
          manifest: activeManifest,
          tier: prefs.tier,
          deckCache,
        });
        verificationMap[deckType] = result;
        if (result.verified) {
          verifiedDecks.push(deckType);
        } else {
          failedVerifications.push(result);
        }
      }

      // Build SW asset lookup map & lodAliases strictly from verified decks
      const deckAssetPaths: Record<string, DeckType> = {};
      const verifiedLodAliases: Record<string, string> = {};
      for (const deckType of verifiedDecks) {
        const bundle = activeManifest.decks[deckType];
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

      // Register Service Worker if needed and commit verified opt-in metadata
      let reg = swRegRef.current;
      if ('serviceWorker' in navigator) {
        if (!reg) {
          reg = await navigator.serviceWorker
            .register(new URL('./sw.js', window.location.href).href)
            .catch(() => null);
          swRegRef.current = reg;
        }
      }

      const nextPrefs: OfflinePreferences = {
        ...prefs,
        optedIn: true,
        savedVersion: activeManifest.version,
        savedDecks: verifiedDecks,
        savedTier: prefs.tier,
        lastSavedAt: new Date().toISOString(),
        persistGranted,
      };

      await postMessageToServiceWorker(reg, {
        type: 'SET_OFFLINE_META',
        meta: {
          optedIn: true,
          version: activeManifest.version,
          savedDecks: nextPrefs.savedDecks,
          savedTier: nextPrefs.savedTier,
          lodAliases: verifiedLodAliases,
          deckAssetPaths,
        },
      });

      setDeckVerifications(verificationMap);
      setVerifiedSavedDecks(verifiedDecks);
      setPrefs(nextPrefs);
      try {
        window.localStorage.setItem(
          `${OFFLINE_PREFS_STORAGE_KEY}:manifest-snapshot`,
          JSON.stringify(activeManifest)
        );
      } catch {
        // Ignore quota errors
      }

      if (failedVerifications.length > 0) {
        const summary = failedVerifications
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
  }, [isDownloading, manifest, prefs]);

  const clearOfflineCache = useCallback(async () => {
    cancelDownload();
    setDownloadError(null);
    setDeckVerifications({});
    setVerifiedSavedDecks(null);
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
              k === 'riffleroller-offline-meta-v1'
          )
          .map((k) => caches.delete(k))
      );
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(
          `${OFFLINE_PREFS_STORAGE_KEY}:manifest-snapshot`
        );
      } catch {
        // Ignore storage errors
      }
    }
    setPrefs((prev) => ({
      ...prev,
      optedIn: false,
      savedVersion: null,
      savedDecks: [],
      savedTier: null,
      lastSavedAt: null,
    }));
  }, [cancelDownload]);

  const effectiveVerifiedDecks = useMemo(
    () => verifiedSavedDecks ?? prefs.savedDecks,
    [verifiedSavedDecks, prefs.savedDecks]
  );

  const status = useMemo(
    () =>
      computeOfflineStatus({
        prefs,
        latestVersion,
        isDownloading,
        incompleteDecks: incompleteSelectedDecks,
        verifiedSavedDecks: verifiedSavedDecks ?? undefined,
      }),
    [prefs, latestVersion, isDownloading, incompleteSelectedDecks, verifiedSavedDecks]
  );

  const updateBannerReady = useMemo(
    () =>
      isOnline &&
      hasManifestUpdate({
        prefs,
        latestVersion,
      }),
    [isOnline, prefs, latestVersion]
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
