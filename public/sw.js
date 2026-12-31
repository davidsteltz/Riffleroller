/* Riffleroller Opt-In Offline Parlor Service Worker */
const SHELL_CACHE_PREFIX = 'riffleroller-shell-';
const DECK_CACHE_PREFIX = 'riffleroller-decks-';
const SHELL_STAGING_CACHE_PREFIX = 'riffleroller-shell-staging-';
const DECK_STAGING_CACHE_PREFIX = 'riffleroller-decks-staging-';
const META_CACHE_NAME = 'riffleroller-offline-meta-v1';
const STAGE_REQUEST_HEADER = 'x-riffleroller-offline-stage';
const META_REQUEST_URL = new URL('./__offline_parlor_meta__.json', self.registration.scope).href;

let inMemoryMeta = null;
let inMemoryStaging = null;

function getActiveShellCacheName(meta) {
  if (!meta || !meta.version) return null;
  if (
    typeof meta.shellCacheName === 'string' &&
    meta.shellCacheName.startsWith(SHELL_CACHE_PREFIX)
  ) {
    return meta.shellCacheName;
  }
  return `${SHELL_CACHE_PREFIX}${meta.version}`;
}

function getActiveDeckCacheName(meta) {
  if (!meta || !meta.version) return null;
  if (
    typeof meta.deckCacheName === 'string' &&
    meta.deckCacheName.startsWith(DECK_CACHE_PREFIX)
  ) {
    return meta.deckCacheName;
  }
  return `${DECK_CACHE_PREFIX}${meta.version}`;
}

async function readOfflineMeta() {
  if (inMemoryMeta) return inMemoryMeta;
  try {
    const cache = await caches.open(META_CACHE_NAME);
    const res = await cache.match(META_REQUEST_URL);
    if (!res) return null;
    inMemoryMeta = await res.json();
    return inMemoryMeta;
  } catch {
    return null;
  }
}

async function writeOfflineMeta(nextMeta) {
  const cache = await caches.open(META_CACHE_NAME);
  await cache.put(
    META_REQUEST_URL,
    new Response(JSON.stringify(nextMeta), {
      headers: {'Content-Type': 'application/json; charset=utf-8'},
    })
  );
  inMemoryMeta = nextMeta;
}

async function cleanupSupersededCaches(activeShell, activeDeck, protectedNames = []) {
  const keep = new Set(protectedNames.filter(Boolean));
  if (activeShell) keep.add(activeShell);
  if (activeDeck) keep.add(activeDeck);

  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter((k) => {
        if (keep.has(k)) return false;
        return k.startsWith(SHELL_CACHE_PREFIX) || k.startsWith(DECK_CACHE_PREFIX);
      })
      .map((k) => caches.delete(k))
  );
}

async function clearAllOfflineCaches() {
  inMemoryMeta = null;
  inMemoryStaging = null;
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter(
        (key) =>
          key.startsWith(SHELL_CACHE_PREFIX) ||
          key.startsWith(DECK_CACHE_PREFIX) ||
          key === META_CACHE_NAME
      )
      .map((key) => caches.delete(key))
  );
}

function getScopeRelativePathname(urlString) {
  const scopeUrl = new URL(self.registration.scope);
  const targetUrl = new URL(urlString);
  const scopePath = scopeUrl.pathname.endsWith('/') ? scopeUrl.pathname : `${scopeUrl.pathname}/`;
  if (targetUrl.pathname.startsWith(scopePath)) {
    return `./${targetUrl.pathname.slice(scopePath.length)}`;
  }
  return targetUrl.pathname;
}

function isCoreGraphicPath(pathname) {
  const name = pathname.split('/').pop() || '';
  return (
    name.startsWith('table_baize_felt') ||
    name.startsWith('rr_') ||
    name.startsWith('thumb_') ||
    pathname.includes('/thumbs/') ||
    pathname.includes('/icons/') ||
    pathname.includes('/splash/') ||
    name === 'favicon.svg' ||
    name === 'rr-monogram.svg' ||
    name === 'apple-touch-icon.png' ||
    name === 'manifest.webmanifest'
  );
}

function isDeckPlatePath(url, meta) {
  const pathname = url.pathname;
  // Vite dev ESM wrappers (?import / ?url) are JS modules in the app shell, not raster image payloads
  if (url.searchParams.has('import')) return false;
  if (pathname.includes('/table-lod/')) return true;
  if (isCoreGraphicPath(pathname)) return false;
  if (pathname.includes('/src/assets/images/')) return true;
  if (pathname.includes('/assets/') && /\.(png|jpe?g|webp|svg|avif)$/i.test(pathname)) {
    return true;
  }
  if (meta && meta.deckAssetPaths && meta.deckAssetPaths[pathname]) {
    return true;
  }
  return false;
}

function resolveLodAliasUrl(urlString, meta) {
  if (!meta || !meta.lodAliases) return null;
  const relPath = getScopeRelativePathname(urlString);
  const absPath = new URL(urlString).pathname;
  const alias = meta.lodAliases[relPath] || meta.lodAliases[absPath] || meta.lodAliases[urlString];
  if (!alias) return null;
  return new URL(alias, self.registration.scope).href;
}

async function promoteOfflineInstall(candidateMeta) {
  if (!candidateMeta || !candidateMeta.optedIn || !candidateMeta.version) {
    throw new Error('Invalid offline promotion metadata');
  }

  const nextShell = getActiveShellCacheName(candidateMeta);
  const nextDeck = getActiveDeckCacheName(candidateMeta);
  if (!nextShell || !nextDeck) {
    throw new Error('Missing target cache pointers for promotion');
  }

  // Refuse to promote if the staged caches are not present in Cache Storage.
  const hasShell = await caches.has(nextShell);
  if (!hasShell) {
    throw new Error(`Staged shell cache not found: ${nextShell}`);
  }
  const hasSelectedDecks =
    Array.isArray(candidateMeta.savedDecks) && candidateMeta.savedDecks.length > 0;
  if (hasSelectedDecks) {
    const hasDeck = await caches.has(nextDeck);
    if (!hasDeck) {
      throw new Error(`Staged deck cache not found: ${nextDeck}`);
    }
  }

  const normalizedMeta = {
    ...candidateMeta,
    shellCacheName: nextShell,
    deckCacheName: nextDeck,
  };

  // Atomic pointer flip: persist new active meta before touching any old caches.
  await writeOfflineMeta(normalizedMeta);
  inMemoryStaging = null;

  // Clean up obsolete superseded caches ONLY AFTER promotion succeeds.
  await cleanupSupersededCaches(nextShell, nextDeck).catch(() => {});

  return {
    shellCacheName: nextShell,
    deckCacheName: nextDeck,
  };
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const meta = await readOfflineMeta();
      const activeShell = getActiveShellCacheName(meta);
      const activeDeck = getActiveDeckCacheName(meta);
      const protectedCaches = inMemoryStaging
        ? [inMemoryStaging.shellCacheName, inMemoryStaging.deckCacheName]
        : [];
      await cleanupSupersededCaches(activeShell, activeDeck, protectedCaches);
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  const port = event.ports && event.ports[0];

  const reply = (payload) => {
    if (port) port.postMessage(payload);
  };

  if (data.type === 'SET_STAGING_TARGET') {
    event.waitUntil(
      (async () => {
        if (!data.staging) {
          inMemoryStaging = null;
          reply({ok: true});
          return;
        }
        const meta = await readOfflineMeta();
        const activeShell = getActiveShellCacheName(meta);
        const activeDeck = getActiveDeckCacheName(meta);
        const stageShell = data.staging.shellCacheName;
        const stageDeck = data.staging.deckCacheName;
        if (
          typeof stageShell === 'string' &&
          stageShell.startsWith(SHELL_STAGING_CACHE_PREFIX) &&
          stageShell !== activeShell &&
          typeof stageDeck === 'string' &&
          stageDeck.startsWith(DECK_STAGING_CACHE_PREFIX) &&
          stageDeck !== activeDeck
        ) {
          inMemoryStaging = {
            version: data.staging.version || null,
            shellCacheName: stageShell,
            deckCacheName: stageDeck,
          };
        }
        reply({ok: true});
      })().catch((err) => reply({ok: false, error: String(err)}))
    );
  } else if (data.type === 'CLEANUP_STAGING_CACHE') {
    event.waitUntil(
      (async () => {
        const meta = await readOfflineMeta();
        const activeShell = getActiveShellCacheName(meta);
        const activeDeck = getActiveDeckCacheName(meta);
        const targets = [data.shellCacheName, data.deckCacheName];
        if (
          inMemoryStaging &&
          (inMemoryStaging.shellCacheName === data.shellCacheName ||
            inMemoryStaging.deckCacheName === data.deckCacheName)
        ) {
          inMemoryStaging = null;
        }
        await Promise.all(
          targets
            .filter(
              (name) =>
                typeof name === 'string' &&
                name !== activeShell &&
                name !== activeDeck &&
                (name.startsWith(SHELL_STAGING_CACHE_PREFIX) ||
                  name.startsWith(DECK_STAGING_CACHE_PREFIX))
            )
            .map((name) => caches.delete(name))
        );
        reply({ok: true});
      })().catch((err) => reply({ok: false, error: String(err)}))
    );
  } else if (data.type === 'PROMOTE_OFFLINE_INSTALL' || data.type === 'SET_OFFLINE_META') {
    event.waitUntil(
      promoteOfflineInstall(data.meta)
        .then((promoted) => reply({ok: true, ...promoted}))
        .catch((err) => reply({ok: false, error: String(err)}))
    );
  } else if (data.type === 'CLEAR_OFFLINE_CACHES') {
    event.waitUntil(
      clearAllOfflineCaches()
        .then(() => reply({ok: true}))
        .catch((err) => reply({ok: false, error: String(err)}))
    );
  } else if (data.type === 'PING') {
    reply({ok: true});
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/offline-manifest.json')) return;
  if (url.pathname.startsWith('/api/')) return;

  // Explicit staging downloads always bypass active caches so upgrades fetch fresh candidate assets
  if (request.headers.get(STAGE_REQUEST_HEADER) === '1') {
    event.respondWith(
      fetch(request.url, {
        cache: 'no-store',
        credentials: 'same-origin',
      })
    );
    return;
  }

  event.respondWith(
    (async () => {
      const meta = await readOfflineMeta();
      const shellCacheName = getActiveShellCacheName(meta);
      const deckCacheName = getActiveDeckCacheName(meta);
      if (!meta || !meta.optedIn || !shellCacheName || !deckCacheName) {
        return fetch(request);
      }

      const urlNoSearch = `${url.origin}${url.pathname}`;

      // 1. Navigation requests: network-first when online, active promoted shell cache when offline.
      //    NEVER overwrite the active promoted shell cache with incoming HTML from a newer release.
      //    If an in-flight versioned staging shell cache is registered, stage incoming HTML there.
      const isOffline = typeof self.navigator !== 'undefined' && self.navigator.onLine === false;
      if (request.mode === 'navigate') {
        if (!isOffline) {
          try {
            const networkResp = await fetch(request);
            if (networkResp && networkResp.ok) {
              if (
                inMemoryStaging &&
                typeof inMemoryStaging.shellCacheName === 'string' &&
                inMemoryStaging.shellCacheName.startsWith(SHELL_STAGING_CACHE_PREFIX) &&
                inMemoryStaging.shellCacheName !== shellCacheName
              ) {
                const stagingShellCache = await caches.open(inMemoryStaging.shellCacheName);
                await stagingShellCache.put(
                  new URL('./index.html', self.registration.scope).href,
                  networkResp.clone()
                );
              }
            }
            return networkResp;
          } catch {
            // Fall through to active promoted shell cache
          }
        }
        const shellCache = await caches.open(shellCacheName);
        const indexUrl = new URL('./index.html', self.registration.scope).href;
        const rootUrl = new URL('./', self.registration.scope).href;
        const cached =
          (await shellCache.match(request, {ignoreVary: true})) ||
          (await shellCache.match(indexUrl, {ignoreVary: true})) ||
          (await shellCache.match(rootUrl, {ignoreVary: true}));
        if (cached) return cached;
        return new Response('Offline — open Riffleroller when reconnected.', {
          status: 503,
          headers: {'Content-Type': 'text/plain; charset=utf-8'},
        });
      }

      // 2. Deck artwork plates & table LODs:
      //    - Explicit `/table-lod/` requests: CacheFirst from active promoted deck cache.
      //    - Full-resolution requests: serve exact cached full-res match if downloaded
      //      (e.g. Full Inspector Folio or shared vector), otherwise fetch full-res from
      //      network while online. NEVER substitute a table-resolution derivative while
      //      online and NEVER cache a table-LOD under a full-resolution original URL.
      //      Fall back to a cached table-LOD ONLY when genuinely offline or when the
      //      network fetch fails.
      if (isDeckPlatePath(url, meta)) {
        const deckCache = await caches.open(deckCacheName);
        const isExplicitTableLod = url.pathname.includes('/table-lod/');

        const directMatch =
          (await deckCache.match(request, {ignoreVary: true})) ||
          (await deckCache.match(urlNoSearch, {ignoreVary: true}));
        if (directMatch) return directMatch;

        if (!isOffline) {
          try {
            // Online: always fetch and return the requested resolution directly;
            // never passively cache un-downloaded decks or substitute table-LOD while online.
            return await fetch(request);
          } catch {
            // Genuine network failure — fall through to offline LOD fallback below
          }
        }

        if (!isExplicitTableLod) {
          const lodAliasUrl = resolveLodAliasUrl(urlNoSearch, meta);
          if (lodAliasUrl) {
            const lodMatch = await deckCache.match(lodAliasUrl, {ignoreVary: true});
            if (lodMatch) return lodMatch;
          }
        }

        return new Response('', {
          status: 503,
          statusText: 'Not downloaded for offline play',
        });
      }

      // 3. Static fonts, bundled /assets/*, icons, felt & monogram core graphics:
      //    CacheFirst from active promoted shell cache; network misses when online are
      //    returned directly without mutating the active promoted shell cache.
      const shellCache = await caches.open(shellCacheName);
      const isStaticCoreAsset =
        url.pathname.endsWith('.woff2') ||
        url.pathname.startsWith('/assets/') ||
        url.pathname.includes('/assets/') ||
        isCoreGraphicPath(url.pathname);

      if (isStaticCoreAsset) {
        const cached =
          (await shellCache.match(request, {ignoreVary: true})) ||
          (await shellCache.match(urlNoSearch, {ignoreVary: true}));
        if (cached) return cached;
        if (!isOffline) {
          try {
            return await fetch(request);
          } catch {
            // Fall through to 503
          }
        }
        return new Response('', {status: 503, statusText: 'Offline asset unavailable'});
      }

      // 4. Dev modules & other same-origin shell resources:
      //    NetworkFirst online (without mutating active promoted shell cache),
      //    instant cached fallback from active promoted shell cache when offline.
      if (url.searchParams.has('token')) {
        return fetch(request);
      }
      if (!isOffline) {
        try {
          return await fetch(request);
        } catch {
          // Fall through to active promoted shell cache
        }
      }
      const cached =
        (await shellCache.match(request, {ignoreVary: true})) ||
        (await shellCache.match(urlNoSearch, {ignoreVary: true})) ||
        (await shellCache.match(request, {ignoreSearch: true, ignoreVary: true}));
      if (cached) return cached;
      return new Response('', {status: 503, statusText: 'Offline shell resource unavailable'});
    })()
  );
});
