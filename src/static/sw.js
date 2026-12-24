// Offline support for the GitHub Pages copy. Network first, so you always get the newest
// version when online; the saved copy is used when there is no connection.
// Slow connection (Pine, Dec 24): after WAIT ms without the page, a short screen offers the saved copy
// ("Dùng bản đã lưu", taken by itself after a 5 s countdown) or "Tiếp tục chờ" (wait as if nothing were saved).
// The newest page still arrives in the background; if it comes during the countdown, it opens at once.
const CACHE = 'vndmv-__VERSION__';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', /*FONTS*/];
const WAIT = 5000, FRESH = 30000;
let pick = null, pending = null, freshAt = 0; // the choice made on the slow screen, the page still loading, when the newest page arrived
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))) /* fresh files for each release, not the browser's old ones */.then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'saved' || e.data === 'wait') { pick = e.data; if (e.ports[0]) e.ports[0].postMessage('ok'); } });
const save = (r, res) => { if (res.ok) { const copy = res.clone(); return caches.open(CACHE).then(c => c.put(r, copy)); } return Promise.resolve(); };
const fetchPage = (r, e) => {
  // The page counts as arrived only once all of it is read, so a page that trickles in or breaks off halfway is slow, not here.
  const p = fetch(r).then(res => res.ok ? res.arrayBuffer().then(b => new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers })) : res);
  p.stored = p.then(res => save(r, res).then(() => res.ok), () => false); // the page is saved for next time either way
  e.waitUntil(p.stored);
  p.stored.then(() => { if (pending === p) pending = null; });
  return p;
};
const page = async e => {
  const r = e.request, choice = pick; pick = null;
  const saved = (await caches.match(r, { ignoreSearch: true })) || (await caches.match('./index.html'));
  if (saved && (choice === 'saved' || Date.now() - freshAt < FRESH)) return saved; // chosen, or the newest page came in the background after the slow screen
  const net = (choice === 'wait' && pending) || (pending = fetchPage(r, e));
  if (!saved || choice === 'wait') return net; // like having no saved copy: the browser shows its own error if it fails
  const slow = new Promise(ok => setTimeout(() => ok(null), WAIT));
  try { const res = await Promise.race([net, slow]); if (res) return res; } catch (err) { return saved; } // no connection: the saved copy at once
  e.waitUntil(net.stored.then(ok => { if (!ok) return; freshAt = Date.now(); return self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage('fresh'))); }));
  return slowScreen();
};
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(page(e)); return; }
  // Fonts, icon, manifest: this version's saved copy at once (each release saves its own on install); the network only for what isn't saved.
  e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true })).then(m => m || fetch(r).then(res => { e.waitUntil(save(r, res)); return res; })));
});
const FONTCSS = /*FONTCSS*/;
const slowScreen = () => new Response(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Luyện thi viết DMV</title><style>${FONTCSS}
:root{color-scheme:light dark;--bg:light-dark(#edf1ef,#121716);--surface:light-dark(#fff,#1b2320);--ink:light-dark(#13201a,#e7eeea);--line:light-dark(#d5ddd8,#2c3833);--sign:light-dark(#00653a,#0f7a49)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:16px/1.55 "Be Vietnam Pro",system-ui,sans-serif;padding:14px;box-sizing:border-box}
.box{width:min(100%,380px);box-sizing:border-box;border:1px solid var(--line);border-radius:14px;background:var(--surface);padding:18px}
h1{margin:0 0 16px;font-size:1.1rem}.row{display:flex;flex-direction:column-reverse;gap:10px}
button{min-height:48px;padding:10px 16px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:inherit;font:inherit;font-weight:600;cursor:pointer;width:100%}
button.primary{background:var(--sign);border-color:var(--sign);color:#fff}button:focus-visible{outline:3px solid light-dark(#1d5fd1,#7aa7ff);outline-offset:2px}
@media(min-width:760px){.box{width:460px}.row{flex-direction:row}button{flex:1 1 0;white-space:nowrap}}</style>
<script>try{var t=localStorage.getItem('vndmv.theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script></head><body>
<div class="box" id="sw-slow" role="alertdialog" aria-labelledby="sw-h"><h1 id="sw-h">Mạng chậm, chưa tải được bản mới nhất.</h1>
<div class="row"><button id="sw-wait">Tiếp tục chờ</button><button class="primary" id="sw-saved">Dùng bản đã lưu (<span id="sw-n">5</span>)</button></div></div>
<script>
var sw = navigator.serviceWorker, n = 5, done = false;
function go(what) { if (done) return; done = true; clearInterval(tick); var ch = new MessageChannel(); ch.port1.onmessage = function () { location.reload(); }; sw.controller.postMessage(what, [ch.port2]); }
var tick = setInterval(function () { n--; document.getElementById('sw-n').textContent = n; if (n <= 0) go('saved'); }, 1000);
document.getElementById('sw-saved').onclick = function () { go('saved'); };
document.getElementById('sw-wait').onclick = function () { go('wait'); };
sw.addEventListener('message', function (e) { if (e.data === 'fresh' && !done) { done = true; clearInterval(tick); location.reload(); } }); // the newest page arrived
</script></body></html>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
