/* Neon Nest Service Worker — Versioned Offline Caching & Auth-Safe Routing */
const CACHE_VERSION = 'v1';
const STATIC_CACHE = `neon-nest-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `neon-nest-runtime-${CACHE_VERSION}`;

const ESSENTIAL_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/favicon.ico',
  '/icon.svg',
];

// External APIs, Firebase services, and authentication endpoints that MUST always bypass the cache.
const BYPASS_HOST_PATTERNS = [
  /firebaseio\.com$/i,
  /firebaseapp\.com$/i,
  /firestore\.googleapis\.com$/i,
  /identitytoolkit\.googleapis\.com$/i,
  /securetoken\.googleapis\.com$/i,
  /firebaseinstallations\.googleapis\.com$/i,
  /oauth2\.googleapis\.com$/i,
  /accounts\.google\.com$/i,
  /apis\.google\.com$/i,
  /googleusercontent\.com$/i,
  /googleapis\.com$/i,
];

const ALLOWED_FONT_HOSTS = [
  /^fonts\.googleapis\.com$/i,
  /^fonts\.gstatic\.com$/i,
];

function shouldBypassRequest(request, url) {
  // Never cache non-GET requests (POST, PUT, PATCH, DELETE, auth tokens, writes).
  if (request.method !== 'GET') return true;

  // Ignore browser extensions, data URLs, blob URLs, etc.
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;

  // Never interfere with Firebase Auth handler paths or API routes.
  if (url.pathname.startsWith('/__/auth') || url.pathname.startsWith('/api/')) {
    return true;
  }

  // Allow Google Fonts CSS/files to be cached separately; bypass all other external APIs.
  const isFontHost = ALLOWED_FONT_HOSTS.some((re) => re.test(url.hostname));
  if (isFontHost) return false;

  if (url.origin !== self.location.origin) {
    return true;
  }

  if (BYPASS_HOST_PATTERNS.some((re) => re.test(url.hostname))) {
    return true;
  }

  return false;
}

function isCacheableStaticAsset(request, url) {
  if (ALLOWED_FONT_HOSTS.some((re) => re.test(url.hostname))) return true;
  if (url.origin !== self.location.origin) return false;

  const destination = request.destination;
  if (['style', 'script', 'image', 'font', 'manifest'].includes(destination)) {
    return true;
  }

  return /\.(?:js|mjs|css|png|jpg|jpeg|webp|svg|ico|woff2?|json)$/i.test(url.pathname);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      await Promise.allSettled(
        ESSENTIAL_ASSETS.map((assetUrl) =>
          fetch(assetUrl, { cache: 'reload' }).then((response) => {
            if (response && response.ok) {
              return cache.put(assetUrl, response);
            }
            return undefined;
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([STATIC_CACHE, RUNTIME_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                (key.startsWith('neon-nest-') || key.startsWith('workbox-precache')) &&
                !validCaches.has(key)
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (shouldBypassRequest(request, url)) {
    return;
  }

  // Navigation requests (HTML pages): Network-first with cached app shell / offline.html fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedShell =
            (await caches.match(request)) ||
            (await caches.match('/index.html')) ||
            (await caches.match('/'));
          if (cachedShell) return cachedShell;
          const offlineFallback = await caches.match('/offline.html');
          return (
            offlineFallback ||
            new Response('Offline — please reconnect and try again.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
          );
        })
    );
    return;
  }

  // Static resources (JS, CSS, images, icons, fonts): Stale-while-revalidate / cache-first.
  if (isCacheableStaticAsset(request, url)) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && (response.ok || response.type === 'opaque')) {
              const copy = response.clone();
              caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cachedResponse);

        return cachedResponse || networkFetch;
      })
    );
  }
});
