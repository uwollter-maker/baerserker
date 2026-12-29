// Macht die App offline nutzbar. Mit Netz wird immer zuerst die neueste Fassung geladen.
const CACHE = 'baerserker-5c5068a5a9';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('baerserker-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return;
  const u = new URL(q.url), own = u.origin === location.origin, font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!own && !font) return;
  const keep = r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(q.mode === 'navigate' ? './' : q, c)); } return r; };
  e.respondWith(own ? fetch(q.url, {cache: 'no-cache'}).then(keep).catch(() => caches.match(q.mode === 'navigate' ? './' : q).then(r => r || Response.error()))
    : caches.match(q).then(r => r || fetch(q).then(keep)));
});
