/* Tarkov Map Atlas service worker: offline app shell, visited map tiles + icons, last game data.
   All paths are relative so it works under any folder (GitHub Pages /tarkov-map/, the dashboard's /tarkov/). */
const V = 'v15';  // 2026-12-19 guide redesign
const SHELL = 'tmap-shell-' + V, TILES = 'tmap-tiles', DATA = 'tmap-data';
const SHELL_FILES = ['./', 'index.html', 'data-json.js', 'app.js', 'style.css', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png',
  'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'vendor/supabase/supabase.js', 'guide.html', 'guide.webmanifest', 'guide.css', 'guide.js', 'guide-data.json'];
const MAX_TILES = 6000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => Promise.all(SHELL_FILES.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tmap-shell-') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// small stable hash for GraphQL bodies (POST requests can't be cache keys directly)
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); }

let trimT = 0;
async function trimTiles() {
  if (Date.now() - trimT < 60000) return; trimT = Date.now();
  const c = await caches.open(TILES), ks = await c.keys();
  for (let i = 0; i < ks.length - MAX_TILES; i++) await c.delete(ks[i]);
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // game data: network first, fall back to the last good answer (works while the API is down)
  if (r.method === 'POST' && u.hostname === 'api.tarkov.dev') {
    e.respondWith((async () => {
      const body = await r.clone().text(), key = new Request('https://api.tarkov.dev/__cache/' + hash(body));
      try {
        const res = await fetch(r);
        if (res.ok) { const j = await res.clone().json().catch(() => null); if (j && j.data) (await caches.open(DATA)).put(key, res.clone()); return res; }
        const old = await caches.match(key); return old || res;
      } catch (err) {
        const old = await caches.match(key); if (old) return old; throw err;
      }
    })());
    return;
  }
  if (r.method !== 'GET') return;
  // live focus JSON from the PC Dashboard (/api/tarkov/focus, 2026-12-16): never cached
  if (u.pathname.includes('/api/')) return;
  // map tiles, item icons, boss pictures: cache first
  if (u.hostname === 'assets.tarkov.dev') {
    e.respondWith((async () => {
      const c = await caches.open(TILES), hit = await c.match(r);
      if (hit) return hit;
      const res = await fetch(r);
      if (res.ok || res.type === 'opaque') { c.put(r, res.clone()); trimTiles(); }
      return res;
    })());
    return;
  }
  // map list (maps.json), tarkov.dev JSON API (2026-12-16) + our own files: network first, cache fallback (works offline / API down)
  if (u.origin === self.location.origin || u.hostname === 'raw.githubusercontent.com' || u.hostname === 'json.tarkov.dev') {
    e.respondWith((async () => {
      const store = u.origin === self.location.origin ? SHELL : DATA;
      try {
        const res = await fetch(r);
        if (res.ok) (await caches.open(store)).put(r, res.clone());
        return res;
      } catch (err) {
        const hit = await caches.match(r, { ignoreSearch: u.origin === self.location.origin }); if (hit) return hit;
        if (r.mode === 'navigate') { const idx = await caches.match('index.html'); if (idx) return idx; }
        throw err;
      }
    })());
  }
});
