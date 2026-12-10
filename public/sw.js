// Bump CACHE_VERSION on major releases to purge stale /_next/static/ assets.
// Note: GitHub Pages caches sw.js at the CDN edge for ~10 minutes, so a kill-switch
// or version bump propagates after edge cache expiry.
const CACHE_VERSION = 'v1';
const CACHE_NAME = `bkn-cache-${CACHE_VERSION}`;
const SW_DISABLED = false; // Emergency kill switch: set true to unregister & wipe caches
const NETWORK_TIMEOUT_MS = 3000;

const BASE = new URL('./', self.location.href).pathname;
const PRECACHE_URLS = [
  BASE,
  `${BASE}manifest.webmanifest`,
  `${BASE}icon-192.png`,
  `${BASE}icon-512.png`,
  `${BASE}favicon.svg`,
];

self.addEventListener('install', (event) => {
  if (SW_DISABLED) {
    self.skipWaiting();
    return;
  }

  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (SW_DISABLED || (key.startsWith('bkn-cache-') && key !== CACHE_NAME)) {
            return caches.delete(key);
          }
          return Promise.resolve(false);
        })
      );

      if (SW_DISABLED) {
        await self.registration.unregister();
        const clients = await self.clients.matchAll({ type: 'window' });
        clients.forEach((client) => client.navigate(client.url));
        return;
      }

      await self.clients.claim();
    })()
  );
});

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response && response.ok) {
    cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => undefined);

  if (cached) {
    return cached;
  }

  const fresh = await networkPromise;
  return fresh || Response.error();
}

async function networkFirstWithCacheFallback(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const networkPromise = fetch(request).then((response) => {
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  });

  // First visit (no cached copy): never abort a slow network request.
  if (!cached) {
    return networkPromise;
  }

  // Repeat visit with cache: race network against 3s timeout without aborting networkPromise,
  // so a slow response still refreshes the cache when it finishes.
  let timer;
  const timeoutPromise = new Promise((resolve) => {
    timer = setTimeout(() => resolve(cached), NETWORK_TIMEOUT_MS);
  });

  return Promise.race([
    networkPromise
      .then((res) => {
        clearTimeout(timer);
        if (res && !res.ok && res.status >= 500) {
          return cached;
        }
        return res;
      })
      .catch(() => {
        clearTimeout(timer);
        return cached;
      }),
    timeoutPromise,
  ]);
}

self.addEventListener('fetch', (event) => {
  if (SW_DISABLED) return;

  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache Next.js App Router RSC payloads to prevent post-deploy skew.
  if (url.searchParams.has('_rsc')) return;

  if (
    url.pathname.includes('/_next/static/') ||
    /\.(?:png|svg|ico|webp|woff2?)$/i.test(url.pathname)
  ) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (
    url.pathname.endsWith('/manifest.webmanifest') ||
    url.pathname.includes('search-index')
  ) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstWithCacheFallback(request));
  }
});
