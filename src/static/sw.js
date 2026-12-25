// Offline support for the GitHub Pages copy. Each open first asks for the tiny version.json (the page's fingerprint,
// written by the build); the rules are above page() below. The slow screen offers "Dùng bản đã lưu" (taken by itself
// after a 5 s countdown) or "Tiếp tục chờ" (wait for the new page).
const CACHE = 'vndmv-__VERSION__';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', /*FONTS*/];
const WAIT = 5000;
let pick = null, pending = null; // the choice made on the slow screen, the page still loading
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))) /* fresh files for each release, not the browser's old ones */.then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'saved' || e.data === 'wait') { pick = e.data; if (e.ports[0]) e.ports[0].postMessage('ok'); } });
const save = (r, res) => { if (res.ok) { const copy = res.clone(); return caches.open(CACHE).then(c => c.put(r, copy)); } return Promise.resolve(); };
// The page is asked for by its address, past the copy the browser itself may keep (GitHub Pages allows 10 minutes), and
// saved without the "?..." a shared link may carry, so there is one saved page. A server error counts as a failed download.
const fetchPage = (r, e) => {
  const url = r.url.split(/[?#]/)[0];
  // The page counts as arrived only once all of it is read, so a page that trickles in or breaks off halfway is slow, not here.
  const p = fetch(r.url, { cache: 'no-cache' }).then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.arrayBuffer().then(b => new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers })); });
  p.stored = p.then(res => { const copy = res.clone(); return caches.open(CACHE).then(c => c.put(url, copy)); }).then(() => true, () => false); // saved for next time either way
  e.waitUntil(p.stored);
  p.stored.then(() => { if (pending === p) pending = null; });
  return p;
};
const use = p => p.then(res => res.clone()); // two tabs may wait for the same download: each gets its own copy
// The page's fingerprint, as scripts/build.mjs writes it into version.json (first 16 hex of its SHA-256).
const fingerprint = res => res.clone().arrayBuffer().then(b => crypto.subtle.digest('SHA-256', b)).then(h => [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16));
const tell = () => self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage('fresh'))); // the saved page is now the newest: the slow screen opens it
// Six rules (Pine, Dec 24), one 5 s clock from the open: same version = saved page at once; new and downloaded within
// 5 s = it opens; new and not finished at 5 s = the slow screen; no internet = saved page at once; no answer about the
// version at 5 s = saved page, no screen (a late "new" still downloads in the background for the next open);
// version.json missing or broken = the page downloads as usual and the browser handles it (saved page if it fails).
const page = async e => {
  const r = e.request, choice = pick; pick = null;
  const saved = (await caches.match(r, { ignoreSearch: true })) || (await caches.match('./index.html'));
  if (saved && choice === 'saved') return saved;
  if (!saved) return use(fetchPage(r, e)).catch(() => fetch(r)); // nothing saved yet: the browser shows what the site answers
  if (choice === 'wait') return use(pending || (pending = fetchPage(r, e))).catch(() => saved); // "Tiếp tục chờ": the new page's download under way (or again, if the worker restarted)
  const end = Date.now() + WAIT, late = () => new Promise(ok => setTimeout(() => ok('late'), Math.max(0, end - Date.now())));
  const savedFp = fingerprint(saved); // read now: the saved page may be handed to the browser before the version answers
  const check = fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
    .then(res => res.ok ? res.json() : null).then(v => v && typeof v.fp === 'string' ? savedFp.then(f => f === v.fp ? 'same' : 'new') : 'unknown', err => err instanceof TypeError ? 'offline' : 'unknown');
  const k = await Promise.race([check, late()]);
  if (k === 'same' || k === 'offline') return saved;
  if (k === 'late') { e.waitUntil(check.then(x => x === 'new' ? (pending = fetchPage(r, e)).stored : null)); return saved; }
  if (k === 'unknown') return use(pending = fetchPage(r, e)).catch(() => saved);
  const dl = pending = fetchPage(r, e); // a new version, for sure
  try { const res = await Promise.race([use(dl), late()]); if (res !== 'late') return res; } catch (err) { return saved; } // broke off: the saved page
  e.waitUntil(dl.stored.then(ok => ok && tell())); // finished during the countdown: the slow screen opens it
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
sw.addEventListener('message', function (e) { if (e.data === 'fresh') go('saved'); }); // the saved page is now the newest: open it
</script></body></html>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
