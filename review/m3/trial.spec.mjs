// A trial for the spec, never for main: the new addresses, a small offline worker and the switch, around the real pages of
// today. It answers what the spec would otherwise assume. Results go to review/out/m3/trial.json; nothing fails here.
import { test, expect } from '@playwright/test';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

const OLD = 'dist', NEW = '.m3-trial', results = {};
const fp = b => createHash('sha256').update(b).digest('hex').slice(0, 16);
const FIRST = lang => `<script>
var LANG='${lang}';
(function(){
  var known=false,tab=null; try{ known=Object.keys(localStorage).some(function(k){return k.indexOf('vndmv.')===0}); if(!localStorage.getItem('vndmv.lang')) localStorage.setItem('vndmv.lang',known?'vi':LANG); }catch(e){}
  function arrived(){ try{tab=sessionStorage.getItem('vndmv.tab')}catch(e){} if(!tab||tab===LANG) return; if(location.hash==='#quiz') return history.back(); location.replace('../'+tab+'/'+location.hash); }
  var nav=performance.getEntriesByType('navigation')[0]; if(nav&&nav.type==='back_forward') arrived();
  addEventListener('popstate',arrived);
  addEventListener('pageshow',function(e){ if(e.persisted) arrived(); });
  window.switchTo=function(l){ try{localStorage.setItem('vndmv.lang',l);sessionStorage.setItem('vndmv.tab',l)}catch(e){} location.replace('../'+l+'/'+location.hash); };
})();</script>`;
const ROOT = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>picker</title><script>
(function(){ var l=null,known=false; try{ l=localStorage.getItem('vndmv.lang'); known=Object.keys(localStorage).some(function(k){return k.indexOf('vndmv.')===0&&k!=='vndmv.lang'}); }catch(e){}
if(l!=='vi'&&l!=='en') l=known?'vi':null; if(l) location.replace(l+'/'+location.search+location.hash); })();</script></head><body><p id="picker"><a href="vi/">Tiếng Việt</a> <a href="en/">English</a></p></body></html>`;
const SW = `const CACHE='vndmv-new',PAGES=['./','./vi/','./en/'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PAGES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vndmv-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.mode!=='navigate')return;const u=new URL(r.url);
 const slash=PAGES.map(p=>new URL(p,registration.scope).pathname).find(p=>p===u.pathname+'/');
 if(slash)return e.respondWith(Response.redirect(slash+u.search,302));
 e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true})).then(m=>m||fetch(r)));});`;

let server, base, serve = NEW, slowRoot = 0;
test.beforeAll(async () => {
  mkdirSync(`${NEW}/vi`, { recursive: true }); mkdirSync(`${NEW}/en`, { recursive: true });
  cpSync('dist/fonts', `${NEW}/fonts`, { recursive: true });
  for (const l of ['vi', 'en']) writeFileSync(`${NEW}/${l}/index.html`, readFileSync(`dist/mock-${l}.html`, 'utf8').replace('<head>', '<head>' + FIRST(l)).replaceAll('url(fonts/', 'url(../fonts/').replace("register(\"sw.js\")", 'register("../sw.js")'));
  writeFileSync(`${NEW}/index.html`, ROOT); writeFileSync(`${NEW}/sw.js`, SW);
  writeFileSync(`${NEW}/version.json`, JSON.stringify({ version: 'new', fp: fp(ROOT) }));
  results.registersRootWorker = readFileSync(`${NEW}/vi/index.html`, 'utf8').includes('register("../sw.js")');
  server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/app/, '');
    if (path === '/other-site/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<p>other</p>'); }
    if (['/vi', '/en'].includes(path)) { res.writeHead(301, { location: `/app${path}/` }); return res.end(); }
    try { const body = readFileSync(resolve(serve, '.' + (path.endsWith('/') ? path + 'index.html' : path)));
      const type = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml' }[path.endsWith('/') ? 'html' : path.split('.').pop()] || 'application/octet-stream';
      setTimeout(() => { res.writeHead(200, { 'content-type': type, 'cache-control': 'max-age=600' }); res.end(body); }, type.startsWith('text/html') ? slowRoot : 0);
    } catch { res.writeHead(404); res.end('404'); }
  });
  await new Promise(r => server.listen(0, 'localhost', r)); base = `http://localhost:${server.address().port}/app/`;
});
test.afterAll(() => { server.close(); mkdirSync('review/out/m3', { recursive: true }); writeFileSync('review/out/m3/trial.json', JSON.stringify(results, null, 1)); });
const trial = (name, run) => test(name, async ({ page, context }) => {
  test.setTimeout(60000); const errors = []; page.on('pageerror', e => errors.push(String(e))); page.setDefaultTimeout(8000); serve = NEW; slowRoot = 0;
  const r = {}; try { await run({ page, context, r }); } catch (e) { r.STOPPED = String(e).slice(0, 400); } if (errors.length) r.errors = errors; results[name] = r;
});
const where = page => page.url().replace(base, '/'), settle = page => page.waitForTimeout(700);
const test1 = page => page.evaluate(() => JSON.parse(localStorage.getItem('vndmv.quiz.v2')));
const newWorker = page => expect.poll(() => page.evaluate(() => caches.keys()), { timeout: 15000 }).toEqual(['vndmv-new']);

trial('main address', async ({ page, r }) => {
  await page.goto(base); await settle(page); r.newVisitor = [where(page), await page.locator('#picker').isVisible()];
  await page.evaluate(() => localStorage.setItem('vndmv.theme', '')); await page.goto('about:blank'); await page.goto(base + '#bank'); await settle(page); r.usedBefore = [where(page), await page.locator('#v-bank').isVisible()];
  await page.evaluate(() => localStorage.setItem('vndmv.lang', 'en')); await page.goto(base); await settle(page); r.savedEnglish = where(page);
  await page.goto('about:blank'); await page.goto(base); await settle(page); await page.goBack(); await settle(page); r.backFromMain = page.url();
});
trial('what a first visit of today leaves', async ({ page, r }) => { serve = OLD; await page.goto(base); await settle(page); r.keys = await page.evaluate(() => Object.keys(localStorage)); });
trial('direct link', async ({ page, r }) => {
  await page.goto(base + 'en/'); await settle(page); r.new = await page.evaluate(() => localStorage.getItem('vndmv.lang'));
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('vndmv.theme', ''); }); await page.goto(base + 'en/'); await settle(page);
  r.usedBefore = [where(page), await page.evaluate(() => localStorage.getItem('vndmv.lang'))];
});
trial('switch in the middle of a test, then Back', async ({ page, r }) => {
  await page.goto(base + 'vi/'); await page.locator('#go-rand').click(); await page.locator('#qopts .opt').first().click(); await page.locator('#q-next').click(); await page.locator('#qopts .opt').nth(1).click();
  const before = await test1(page), pos = await page.locator('#qpos').textContent();
  await page.evaluate(() => switchTo('en')); await settle(page);
  r.at = [where(page), pos, await page.locator('#qpos').textContent()]; r.sameSave = JSON.stringify(before) === JSON.stringify(await test1(page)); r.answerShown = await page.locator('#qfb .verdict').count();
  await page.locator('#q-next').click(); r.goesOn = await page.locator('#qpos').textContent();
  await page.goBack(); await settle(page); r.afterBack = [where(page), await page.locator('#v-home').isVisible(), await page.locator('#go-resume').isVisible()];
});
trial('test left, switch in Câu hỏi, Back', async ({ page, r }) => {
  await page.goto(base + 'vi/'); await page.locator('#go-rand').click(); await page.locator('#qopts .opt').first().click(); await page.locator('nav.tabs button[data-v="bank"]').click();
  await page.evaluate(() => switchTo('en')); await settle(page); r.at = where(page);
  await page.goBack(); await settle(page); await settle(page); r.afterBack = where(page);
  await page.goForward(); await settle(page); await settle(page); r.afterForward = where(page);
});
trial('there and back: vi, en, vi', async ({ page, r }) => {
  await page.goto(base + 'vi/#bank'); await page.evaluate(() => switchTo('en')); await settle(page); await page.evaluate(() => switchTo('vi')); await settle(page); r.at = where(page); r.history = await page.evaluate(() => history.length);
});
trial('result page', async ({ page, r }) => {
  await page.goto(base + 'vi/'); await page.locator('#go-rand').click(); await page.locator('#qopts .opt').first().click(); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
  await page.evaluate(() => switchTo('en')); await settle(page); r.at = [where(page), await page.locator('.rname').textContent()]; await page.locator('#r-again').click(); r.another = await page.locator('#qpos').textContent();
});
trial('Câu hỏi: what a switch loses', async ({ page, r }) => {
  await page.goto(base + 'vi/#bank'); await page.locator('#b-list .tgt').first().click(); await page.locator('#b-list details summary').first().click(); r.before = await page.locator('#b-list details[open]').count();
  await page.evaluate(() => switchTo('en')); await settle(page); r.after = await page.locator('#b-list details[open]').count();
});
trial('two tabs, two languages', async ({ page, context, r }) => {
  await page.goto(base + 'vi/'); await page.locator('#go-rand').click(); await page.locator('#qopts .opt').first().click();
  const two = await context.newPage(); await two.goto(base + 'en/'); await two.locator('#go-resume').click(); r.english = await two.locator('#qpos').textContent();
  await expect(page.locator('#lock-ask')).toBeVisible(); r.vietnameseTabSays = await page.locator('#lock-h').textContent(); await page.locator('#lock-here').click(); await settle(two); r.englishTabSays = await two.locator('#lock-h').textContent();
});
trial('a phone that can save nothing: does a hand-over in the tab name survive?', async ({ page, r }) => {
  await page.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new Error('blocked'); } }); });
  await page.goto(base); r.main = where(page); await page.goto(base + 'vi/'); await page.locator('#go-rand').click(); await page.locator('#qopts .opt').first().click();
  await page.evaluate(() => { window.name = 'vndmv:' + 'x'.repeat(20000); switchTo('en'); }); await settle(page);
  r.at = [where(page), await page.locator('#v-quiz').isVisible()]; r.nameKept = await page.evaluate(() => window.name.length);
});
trial('update from 1.28.2 in the middle of a test, then offline', async ({ page, context, r }) => {
  serve = OLD; await page.goto(base); await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); await page.reload(); await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  r.oldCaches = await page.evaluate(() => caches.keys()); await page.evaluate(() => caches.open('other-site-cache'));
  await page.locator('#go-rand').click(); await page.locator('#qopts .opt').first().click(); await page.locator('#q-next').click(); const pos = await page.locator('#qpos').textContent(), save = await test1(page);
  await context.setOffline(true); await page.reload(); await settle(page); r.offlineBeforeUpdate = [where(page), await page.locator('#qpos').textContent() === pos]; await context.setOffline(false);
  serve = NEW; await page.reload(); await settle(page); await settle(page);
  r.afterUpdate = [where(page), await page.locator('#qpos').textContent() === pos, JSON.stringify(save) === JSON.stringify(await test1(page))]; r.caches1 = await page.evaluate(() => caches.keys());
  await expect.poll(() => page.evaluate(() => caches.keys()), { timeout: 15000 }).not.toContain(r.oldCaches[0]); r.caches2 = await page.evaluate(() => caches.keys());
  await context.setOffline(true); await page.evaluate(() => switchTo('en')); await settle(page); r.offlineSwitch = [where(page), await page.locator('#qpos').textContent()];
  await page.goto(base); await settle(page); r.offlineMain = where(page); await page.goto(base + 'vi'); await settle(page); r.offlineNoSlash = [where(page), await page.evaluate(async () => { await document.fonts.ready; return document.title; })];
  r.fontsOffline = await page.evaluate(() => document.fonts.check('16px "Be Vietnam Pro"')); await context.setOffline(false);
});
trial('update on a slow connection: the old worker meets the new addresses', async ({ page, r }) => {
  serve = OLD; await page.goto(base); await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); await page.reload(); await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  serve = NEW; slowRoot = 7000; page.setDefaultTimeout(20000); const t = Date.now(); page.goto(base).catch(() => {}); await page.locator('#sw-slow').waitFor({ timeout: 12000 }).then(() => { r.slowScreenAfter = Date.now() - t; }, () => { r.slowScreen = 'none'; });
  await page.waitForTimeout(8000); r.then = [where(page), await page.locator('#go-rand').isVisible(), Date.now() - t];
  await page.waitForTimeout(15000); r.later = [where(page), await page.locator('#sw-slow').count(), await page.locator('#go-rand').isVisible(), await page.evaluate(() => caches.keys())];
});
trial('first visit, offline before the worker has saved: can the page tell?', async ({ page, context, r }) => {
  await page.route('**/sw.js', x => x.abort()); await page.goto(base + 'vi/'); await context.setOffline(true);
  r.fetchFails = await page.evaluate(() => fetch('../en/', { cache: 'no-store' }).then(() => 'answered', () => 'failed'));
});
