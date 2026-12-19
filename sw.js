const CACHE = 'accessmate-hk-v5';
const TILE_CACHE = 'accessmate-tiles-v1';
const TILE_LIMIT = 150; /* bounded: only recently viewed areas, no offline bulk download */
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'version.json', 'assets/icon-192.png', 'assets/icon-512.png', 'data/fares.json', 'data/mtr.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== CACHE && k !== TILE_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
async function trimTiles(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - TILE_LIMIT; i++) await cache.delete(keys[i]);
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  /* OSM tiles: stale-while-revalidate, bounded cache. Honours tile policy:
     no bulk/offline prefetch, only tiles the user actually viewed. */
  if (url.hostname === 'tile.openstreetmap.org') {
    e.respondWith(caches.open(TILE_CACHE).then(async cache => {
      const hit = await cache.match(e.request);
      const network = fetch(e.request).then(res => {
        if (res.ok) { cache.put(e.request, res.clone()).then(() => trimTiles(cache)); }
        return res;
      }).catch(() => hit);
      return hit || network;
    }));
    return;
  }
  /* Live transport data and version checks: network only, never serve stale as live. */
  if (url.origin !== location.origin || url.pathname.endsWith('version.json')) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match('index.html'))));
});
