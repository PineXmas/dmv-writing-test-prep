// A phone with an earlier release and its offline copy gets the new version, then the earlier one again: the test and the
// stats stay.
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BANK, LANG, ui } from '../../tests/lib/app.mjs';
import { RELEASED, WAS } from './base.mjs';
import { test as base, expect } from './both.mjs';

const { version } = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
// Going back is a release too: then a language that the older version doesn't have keeps this small page, so no link
// breaks. It waits for the older offline worker first, because the newer one would send the main address straight back.
const BACK = `<!DOCTYPE html><title>DMV</title><script>
const go = () => location.replace('../' + location.search + location.hash), sw = navigator.serviceWorker;
if (sw && sw.controller) { sw.oncontrollerchange = go; sw.register('../sw.js').then(r => r.update()).then(r => { if (!r.installing && !r.waiting) go(); }).catch(go); } else go();
</script>`;

const test = base.extend({
  // The site as a phone sees it: dir = which version is online, down = no internet, slow = the pages take that long.
  site: async ({ page }, use) => {
    const site = { dir: '', down: false, slow: 0, errors: [] }, server = createServer((req, res) => {
      if (site.down) return req.socket.destroy();
      let f = req.url.split('?')[0].replace(/^\/app\//, ''), body;
      if (!f || f.endsWith('/')) f += 'index.html';
      try { body = /^[a-z]{2}\/index/.test(f) && !existsSync(resolve(site.dir, f)) ? BACK : readFileSync(resolve(site.dir, f)); } catch { res.writeHead(404); return res.end(); }
      setTimeout(() => { res.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); res.end(body); }, f.endsWith('index.html') ? site.slow : 0);
    });
    await new Promise(r => server.listen(0, 'localhost', r));
    page.on('pageerror', e => site.errors.push(e.message));
    site.url = `http://localhost:${server.address().port}/app/`;
    await use(site);
    server.closeAllConnections(); server.close();
  },
});
const byId = new Map(BANK.questions.map(q => [q.id, q])); // by id, because an older release may word a question differently
const answer = async (p, ok) => { const q = byId.get(await p.evaluate(() => { const { ids, i } = JSON.parse(localStorage.getItem('vndmv.quiz.v2')); return ids[i]; })); await p.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % q.options.length}"]`).click(); };
const saved = p => p.evaluate(() => ({ quiz: JSON.parse(localStorage.getItem('vndmv.quiz.v2')), stats: JSON.parse(localStorage.getItem('vndmv.stats.v2')) }));
// The test page: every word beside the release the comparison is about, and without the words that later ones changed for older ones.
const onScreen = (p, old) => p.evaluate(words => words
  ? ['#tname', '#qpos', '#qtext', '#qopts', '#qfb', '#qdots'].map(s => document.querySelector(s).innerHTML)
  : ['#tname', '#qpos', '#qdots'].map(s => document.querySelector(s).innerHTML).concat([...document.querySelectorAll('#qopts .opt, #qfb .v')].map(e => `${e.dataset.oi} ${e.className} ${e.disabled}`)), old === WAS);
const isVersion = (p, v) => expect(p.locator('#version')).toHaveText(ui('nav.version', { v }), { timeout: 15000 });
const copyOf = (p, v) => expect.poll(() => p.evaluate(() => caches.keys()).catch(() => []), { timeout: 15000 }).toEqual([`vndmv-${v}`]); // the offline copy kept on the phone
// The older version with its offline copy, at question 4 of a test, which is answered.
const halfway = async (page, site, OLD) => {
  site.dir = RELEASED[OLD];
  await page.goto(existsSync(resolve(site.dir, LANG)) ? `${site.url}${LANG}/` : site.url); await isVersion(page, OLD); await copyOf(page, OLD);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.locator('#go-rand').click();
  for (const ok of [true, false, true]) { await answer(page, ok); await page.locator('#q-next').click(); }
  await answer(page, false);
};

const HAD = Object.keys(RELEASED).filter(v => existsSync(resolve(RELEASED[v], LANG)) || LANG === 'vi'); // the releases that had this language
for (const OLD of HAD) {
  test(`${OLD} to the new version, offline, and back to ${OLD}`, async ({ page, site }) => {
    expect(version).not.toBe(OLD);
    await halfway(page, site, OLD);
    const screen = await onScreen(page, OLD), before = await saved(page);

    site.dir = 'dist'; await page.reload(); await isVersion(page, version); expect(page.url()).toBe(`${site.url}${LANG}/#quiz`); await copyOf(page, version);
    expect(await onScreen(page, OLD)).toEqual(screen); expect(await saved(page)).toEqual(before); // reading never writes
    await page.locator('#q-next').click(); await answer(page, true);
    const after = await saved(page);
    expect(after.quiz.picks.slice(0, 4)).toEqual(before.quiz.picks.slice(0, 4)); expect(Object.keys(after.stats).length).toBe(6); // 5 questions and the format

    site.down = true; await page.reload(); await isVersion(page, version); expect((await saved(page)).quiz.i).toBe(4); await expect(page.locator('#v-quiz')).toBeVisible();
    await page.goto('about:blank'); await page.goto(site.url); await isVersion(page, version); expect(page.url()).toBe(`${site.url}${LANG}/`); site.down = false; // the main address too
    await page.locator('#go-resume').click();

    const last = await onScreen(page, OLD);
    site.dir = RELEASED[OLD]; await page.reload().catch(() => {}); await isVersion(page, OLD); await copyOf(page, OLD);
    expect(await onScreen(page, OLD)).toEqual(last);
    await page.locator('#q-next').click(); await answer(page, false);
    const back = await saved(page); expect(Object.keys(back.stats).length).toBe(7); expect(back.quiz.picks.slice(0, 5)).toEqual(after.quiz.picks.slice(0, 5));

    site.dir = 'dist'; await page.goto('about:blank'); await page.goto(site.url); await isVersion(page, version);
    await page.locator('#go-resume').click(); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
    await expect(page.locator('#r-head .big')).toHaveText('3'); // right: 1, 3 and 5 of 6
    expect(site.errors).toEqual([]);
  });

  test(`the update while offline: ${OLD} opens as before, and the new version at the next visit online`, async ({ page, site }) => {
    await halfway(page, site, OLD);
    const screen = await onScreen(page, OLD);
    site.dir = 'dist'; site.down = true; await page.reload(); await isVersion(page, OLD); expect(await onScreen(page, OLD)).toEqual(screen);
    site.down = false; await page.reload(); await isVersion(page, version); expect(await onScreen(page, OLD)).toEqual(screen);
    expect(site.errors).toEqual([]);
  });

  test(`the update on a slow network: the slow screen of ${OLD}, then the app`, async ({ page, site }) => {
    test.setTimeout(120_000);
    await halfway(page, site, OLD);
    const screen = await onScreen(page, OLD);
    site.dir = 'dist'; site.slow = 7000; page.reload().catch(() => {});
    await expect(page.locator('#sw-slow')).toBeVisible({ timeout: 12000 });
    // The small main page comes first, then the app: "Tiếp tục chờ" on every slow screen until it opens.
    await expect.poll(async () => { if (await page.locator('#sw-wait').isVisible().catch(() => false)) await page.locator('#sw-wait').click().catch(() => {}); return page.locator('#version').textContent({ timeout: 500 }).catch(() => ''); }, { timeout: 40000 }).toBe(ui('nav.version', { v: version }));
    expect(page.url()).toBe(`${site.url}${LANG}/#quiz`); expect(await onScreen(page, OLD)).toEqual(screen);
    expect(site.errors).toEqual([]);
  });
}

// The newest language of each of these releases isn't in the one before it.
for (const [OLD, lang] of [['1.29.0', 'en'], ['1.30.1', 'es']]) test(`back from /${lang}/ to ${OLD}, which doesn't have it: the test goes on in Vietnamese`, async ({ page, site }) => {
  test.skip(LANG !== 'vi');
  await halfway(page, site, OLD);
  site.dir = 'dist'; await page.reload(); await isVersion(page, version); await copyOf(page, version);
  const before = await saved(page);
  await page.locator('#go-lang').click(); await page.locator(`#lang-list [data-lang="${lang}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang); await expect(page.locator('#v-quiz')).toBeVisible();
  site.dir = RELEASED[OLD]; await page.reload().catch(() => {}); await isVersion(page, OLD);
  expect(page.url()).toBe(`${site.url}vi/#quiz`); expect(await saved(page)).toEqual(before);
  await page.goto('about:blank'); await page.goto(`${site.url}${lang}/`).catch(() => {}); await isVersion(page, OLD); expect(page.url()).toBe(`${site.url}vi/`); // a link to it still leads somewhere
  expect(site.errors).toEqual([]);
});
