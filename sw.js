// Gør appen brugbar uden internet. Henter altid nyeste version når der er net.
const CACHE = 'ugeseddel-v1.3';
const FILES = ['./', 'index.html', 'app.js', 'style.css', 'manifest.webmanifest', 'paamindelse.ics',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

// The cache storage is shared with Opgaver, which is on the same domain: only delete and read our own.
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ugeseddel-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const fromCache = (req, opts) => caches.open(CACHE).then((c) => c.match(req, opts));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => fromCache(req, { ignoreSearch: true }).then((r) => r || fromCache('index.html'))),
  );
});
