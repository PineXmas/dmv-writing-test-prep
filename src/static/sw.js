// Offline support for the GitHub Pages copy: one worker for the main page and every language page (docs/BEHAVIOR.md,
// Loading). The build fills in the version, the languages and the files to save.
const CACHE = 'vndmv-__VERSION__';
const LANGUAGES = [/*LANGUAGES*/];
const FILES = [/*FILES*/];
const WAIT = 5000;
const at = path => new URL(path, self.registration.scope).href;

self.addEventListener('install', e => {
  // fresh files for each release, not the browser's old ones
  const fresh = FILES.map(f => new Request(at(f), { cache: 'reload' }));
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(fresh))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', e => {
  // Only this app's older copies: other sites under the same github.io address keep theirs (Pine, Dec 28).
  const old = k => k.startsWith('vndmv-') && k !== CACHE;
  e.waitUntil(
    caches
      .keys()
      .then(all => Promise.all(all.filter(old).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const saved = async address => (await caches.open(CACHE)).match(address, { ignoreSearch: true });
const save = async (address, answer) => (await caches.open(CACHE)).put(address, answer);

// The page an address belongs to: 'vi' for /vi/, /vi and /vi/index.html, '' for the main page, null for no page.
const pageAt = url => {
  const [address] = url.split(/[?#]/),
    scope = at('');
  if (!address.startsWith(scope)) return null;
  const name = address
    .slice(scope.length)
    .replace(/(^|\/)index\.html$/, '')
    .replace(/\/$/, '');
  return name === '' || LANGUAGES.includes(name) ? name : null;
};

/* A language page. Each has its own fingerprint, download and choice on the slow screen. */
const choices = {}; // 'saved' or 'wait', chosen on the slow screen
const downloads = {}; // the page still loading
self.addEventListener('message', e => {
  if (e.data !== 'saved' && e.data !== 'wait') return;
  choices[pageAt(e.source.url)] = e.data;
  e.ports[0]?.postMessage('ok');
});

// Asks for the page past the copy the browser itself may keep (GitHub Pages allows 10 minutes). A server error counts as
// a failed download, and the page as arrived only once all of it is read: one that trickles in is slow, not here.
const download = (lang, e) => {
  const page = fetch(at(`${lang}/`), { cache: 'no-cache' }).then(async res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return new Response(await res.arrayBuffer(), { headers: res.headers });
  });
  // saved for the next open either way
  page.stored = page
    .then(res => save(at(`${lang}/`), res.clone()))
    .then(
      () => true,
      () => false,
    );
  e.waitUntil(page.stored);
  downloads[lang] = page;
  page.stored.then(() => {
    if (downloads[lang] === page) delete downloads[lang];
  });
  return page;
};
const use = page => page.then(res => res.clone()); // two tabs may wait for the same download: each gets its own copy

// The page's fingerprint, as scripts/build.mjs writes it into version.json: the first 16 hex digits of its SHA-256.
const fingerprint = async res => {
  const hash = await crypto.subtle.digest('SHA-256', await res.clone().arrayBuffer());
  return [...new Uint8Array(hash)]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16);
};
// Whether the site has another page than the saved one: 'same', 'new', 'offline' or 'unknown'.
const compare = async (lang, mine) => {
  try {
    const res = await fetch(at(`version.json?t=${Date.now()}`), { cache: 'no-store' });
    const now = res.ok && (await res.json())?.pages?.[lang];
    if (typeof now !== 'string') return 'unknown';
    return now === (await mine) ? 'same' : 'new';
  } catch (err) {
    return err instanceof TypeError ? 'offline' : 'unknown';
  }
};
const slowScreen = async lang => {
  const screen = await saved(at(`${lang}/slow.html`));
  return new Response(screen.body, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
};
// The saved page is now the newest: this language's slow screens open it.
const tellSlowScreens = async lang => {
  for (const c of await self.clients.matchAll({ type: 'window' })) if (pageAt(c.url) === lang) c.postMessage('fresh');
};

// Six rules (Pine, Dec 24), one 5 s clock from the open: same version = saved page at once; new and downloaded within
// 5 s = it opens; new and not finished at 5 s = the slow screen; no internet = saved page at once; no answer about the
// version at 5 s = saved page, no screen (a late "new" still downloads in the background for the next open);
// version.json missing or broken = the page downloads as usual and the browser handles it (saved page if it fails).
const languagePage = async (lang, e) => {
  const choice = choices[lang];
  delete choices[lang];
  const mine = await saved(at(`${lang}/`));
  // nothing saved yet: the browser shows what the site answers
  if (!mine) return use(download(lang, e)).catch(() => fetch(e.request));
  if (choice === 'saved') return mine;
  // the download under way, or again if the worker restarted
  if (choice === 'wait') return use(downloads[lang] || download(lang, e)).catch(() => mine);

  const end = Date.now() + WAIT;
  const late = () => new Promise(done => setTimeout(done, Math.max(0, end - Date.now()), 'late'));
  const check = compare(lang, fingerprint(mine)); // read now: the saved page may be handed over before the answer
  const version = await Promise.race([check, late()]);
  if (version === 'same' || version === 'offline') return mine;
  if (version === 'unknown') return use(download(lang, e)).catch(() => mine);
  if (version === 'late') {
    e.waitUntil(check.then(v => (v === 'new' ? download(lang, e).stored : null)));
    return mine;
  }
  const newest = download(lang, e);
  try {
    const res = await Promise.race([use(newest), late()]);
    if (res !== 'late') return res;
  } catch (err) {
    return mine; // broke off
  }
  e.waitUntil(newest.stored.then(ok => ok && tellSlowScreens(lang)));
  return slowScreen(lang);
};

// The main page, fonts, icon and manifests: this version's saved copy at once, because each release saves its own on
// install; the network only for what isn't saved.
const file = async e => {
  const mine = await saved(e.request.url);
  if (mine) return mine;
  const res = await fetch(e.request);
  if (res.ok) e.waitUntil(save(e.request, res.clone()));
  return res;
};

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode !== 'navigate') return e.respondWith(file(e));
  const page = pageAt(r.url);
  if (page === null) return; // no page of the app: the browser shows what the site answers
  if (page === '') return e.respondWith(saved(at('')).then(mine => mine || fetch(r)));
  // /vi goes on to /vi/, also offline
  if (r.url.split(/[?#]/)[0].endsWith(`/${page}`))
    return e.respondWith(Response.redirect(at(`${page}/${new URL(r.url).search}`), 302));
  e.respondWith(languagePage(page, e));
});
