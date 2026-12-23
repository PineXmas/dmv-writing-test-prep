// Offline support for the GitHub Pages copy. Network first, so you always get the newest
// version when online; the saved copy is used when there is no connection or the network is slow.
const CACHE = 'vndmv-__VERSION__';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', /*FONTS*/];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// On a slow connection, wait at most WAIT ms for the network, then show the saved copy; the network answer
// still arrives in the background and is saved for next time (Pine, Dec 23).
const WAIT = 3000;
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  const net = fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r, copy))); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const saved = () => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html'));
  const late = new Promise(ok => setTimeout(ok, WAIT)).then(() => caches.match(r, { ignoreSearch: true })).then(m => m || net);
  e.respondWith(Promise.race([net, late]).catch(saved));
});
