/* Riffleroller Opt-In Offline Parlor Service Worker */
const SHELL_CACHE_PREFIX = 'riffleroller-shell-';
const DECK_CACHE_PREFIX = 'riffleroller-decks-';
const META_CACHE_NAME = 'riffleroller-offline-meta-v1';
const META_REQUEST_URL = new URL('./__offline_parlor_meta__.json', self.registration.scope).href;

let inMemoryMeta = null;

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
  inMemoryMeta = nextMeta;
  const cache = await caches.open(META_CACHE_NAME);
  await cache.put(
    META_REQUEST_URL,
    new Response(JSON.stringify(nextMeta), {
      headers: {'Content-Type': 'application/json; charset=utf-8'},
    })
  );
}

async function clearAllOfflineCaches() {
  inMemoryMeta = null;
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

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const meta = await readOfflineMeta();
      const activeShell = meta?.version ? `${SHELL_CACHE_PREFIX}${meta.version}` : null;
      const activeDeck = meta?.version ? `${DECK_CACHE_PREFIX}${meta.version}` : null;
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => {
            if (k.startsWith(SHELL_CACHE_PREFIX) && k !== activeShell) return true;
            if (k.startsWith(DECK_CACHE_PREFIX) && k !== activeDeck) return true;
            return false;
          })
          .map((k) => caches.delete(k))
      );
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

  if (data.type === 'SET_OFFLINE_META') {
    event.waitUntil(
      writeOfflineMeta(data.meta)
        .then(async () => {
          const activeShell = data.meta?.version ? `${SHELL_CACHE_PREFIX}${data.meta.version}` : null;
          const activeDeck = data.meta?.version ? `${DECK_CACHE_PREFIX}${data.meta.version}` : null;
          const keys = await caches.keys();
          await Promise.all(
            keys
              .filter((k) => {
                if (k.startsWith(SHELL_CACHE_PREFIX) && k !== activeShell) return true;
                if (k.startsWith(DECK_CACHE_PREFIX) && k !== activeDeck) return true;
                return false;
              })
              .map((k) => caches.delete(k))
          );
          reply({ok: true});
        })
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

  event.respondWith(
    (async () => {
      const meta = await readOfflineMeta();
      if (!meta || !meta.optedIn || !meta.version) {
        return fetch(request);
      }

      const shellCacheName = `${SHELL_CACHE_PREFIX}${meta.version}`;
      const deckCacheName = `${DECK_CACHE_PREFIX}${meta.version}`;
      const urlNoSearch = `${url.origin}${url.pathname}`;

      // 1. Navigation requests: network-first when online, instant cached shell when offline
      const isOffline = typeof self.navigator !== 'undefined' && self.navigator.onLine === false;
      if (request.mode === 'navigate') {
        const shellCache = await caches.open(shellCacheName);
        if (!isOffline) {
          try {
            const networkResp = await fetch(request);
            if (networkResp && networkResp.ok) {
              shellCache.put(new URL('./index.html', self.registration.scope).href, networkResp.clone());
            }
            return networkResp;
          } catch {
            // Fall through to cached shell
          }
        }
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
      //    - Explicit `/table-lod/` requests: CacheFirst from opted-in deck cache.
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

      // 3. Static fonts, bundled /assets/*, icons, felt & monogram core graphics: CacheFirst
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
            const resp = await fetch(request);
            if (resp && resp.ok) {
              shellCache.put(urlNoSearch, resp.clone());
            }
            return resp;
          } catch {
            // Fall through to 503
          }
        }
        return new Response('', {status: 503, statusText: 'Offline asset unavailable'});
      }

      // 4. Dev modules & other same-origin shell resources: NetworkFirst online, instant cached fallback offline
      if (url.searchParams.has('token')) {
        return fetch(request);
      }
      if (!isOffline) {
        try {
          const resp = await fetch(request);
          if (resp && resp.ok && !url.pathname.endsWith('/sw.js')) {
            shellCache.put(request, resp.clone());
          }
          return resp;
        } catch {
          // Fall through to cached fallback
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
