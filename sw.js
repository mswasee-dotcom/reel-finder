// Reel Finder service worker: offline app shell, cached posters, last-known TMDB data
const V = 'reel-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const IMG = 'reel-img-v1', API = 'reel-api-v1', FONT = 'reel-font-v1';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  const keep = [V, IMG, API, FONT];
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !keep.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(name, max) {
  const c = await caches.open(name), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);

  // App pages: network first, fall back to the cached shell
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put('./index.html', cp)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Posters, backdrops, logos: cache first
  if (u.hostname === 'image.tmdb.org') {
    e.respondWith(caches.open(IMG).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok || r.type === 'opaque') { c.put(req, r.clone()); trim(IMG, 600); }
      return r;
    }));
    return;
  }
  // TMDB data: network first, last copy when offline
  if (u.hostname === 'api.themoviedb.org') {
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(API).then(c => { c.put(req, cp); trim(API, 300); }); }
      return r;
    }).catch(() => caches.match(req).then(h => h || Promise.reject(new Error('offline')))));
    return;
  }
  // Fonts: stale while revalidate
  if (u.hostname.endsWith('fonts.googleapis.com') || u.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.open(FONT).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // Same-origin files: cache first
  if (u.origin === location.origin) {
    e.respondWith(caches.match(req).then(h => h || fetch(req)));
  }
});
