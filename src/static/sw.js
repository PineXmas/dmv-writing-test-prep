// Offline support for the GitHub Pages copy (Pine, Dec 24). Each open first asks for the tiny version.json:
// the same fingerprint as the saved page opens the saved page at once; a new one downloads the page; no internet
// opens the saved page. If the check and download take over WAIT ms, a short screen offers the saved page
// ("Dùng bản đã lưu", taken by itself after a 5 s countdown) or "Tiếp tục chờ" (wait as if nothing were saved);
// if the new page arrives during the countdown, it opens at once. A missing or broken version.json acts as
// if there were no check: the page is downloaded as before.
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
const fetchPage = (r, e) => {
  // The page counts as arrived only once all of it is read, so a page that trickles in or breaks off halfway is slow, not here.
  const p = fetch(r).then(res => res.ok ? res.arrayBuffer().then(b => new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers })) : res);
  p.stored = p.then(res => save(r, res).then(() => res.ok), () => false); // the page is saved for next time either way
  e.waitUntil(p.stored);
  p.stored.then(() => { if (pending === p) pending = null; });
  return p;
};
// The page's fingerprint, as scripts/build.mjs writes it into version.json (first 16 hex of its SHA-256).
const fingerprint = res => res.clone().arrayBuffer().then(b => crypto.subtle.digest('SHA-256', b)).then(h => [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16));
const tell = () => self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage('fresh'))); // the saved page is now the newest: the slow screen opens it
const page = async e => {
  const r = e.request, choice = pick; pick = null;
  const saved = (await caches.match(r, { ignoreSearch: true })) || (await caches.match('./index.html'));
  if (saved && choice === 'saved') return saved;
  if (!saved || choice === 'wait') return (choice === 'wait' && pending) || (pending = fetchPage(r, e)); // first visit, or "Tiếp tục chờ": no saved page to fall back on
  // 'same' / 'new' / 'offline' / 'unknown' (version.json missing or broken: download the page as before)
  const check = fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
    .then(res => res.ok ? res.json() : null).then(v => v && typeof v.fp === 'string' ? fingerprint(saved).then(f => f === v.fp ? 'same' : 'new') : 'unknown', err => err instanceof TypeError ? 'offline' : 'unknown');
  let dl = null; // the page download, if the check calls for one
  const net = check.then(k => k === 'new' || k === 'unknown' ? (dl = pending = fetchPage(r, e)) : k);
  e.waitUntil(net.catch(() => {}));
  const slow = new Promise(ok => setTimeout(() => ok(null), WAIT));
  try {
    const res = await Promise.race([net, slow]);
    if (res === 'same' || res === 'offline') return saved;
    if (res) return res;
  } catch (err) { return saved; } // the page broke off or the connection dropped: the saved page at once
  // Over WAIT ms: the slow screen. Once the saved page is the newest (same, or the new page saved), it opens it.
  e.waitUntil(net.then(x => x === 'same' ? tell() : dl && dl.stored.then(ok => ok && tell()), () => {}));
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
