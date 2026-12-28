// A phone with 1.27.3 and its offline copy gets the new version, then 1.27.3 again: the test and the stats stay.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { byText, ui } from '../../tests/lib/app.mjs';
import { RELEASED } from './base.mjs';
import { test, expect } from './both.mjs';

const { version } = JSON.parse(readFileSync(resolve('package.json'), 'utf8')), OLD = '1.27.3';
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
const answer = async (p, ok) => { const q = byText.get(await p.locator('#qtext').textContent()); await p.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % q.options.length}"]`).click(); };
const saved = p => p.evaluate(() => ({ quiz: JSON.parse(localStorage.getItem('vndmv.quiz.v2')), stats: JSON.parse(localStorage.getItem('vndmv.stats.v2')) }));
const rows = ({ format, ...stats }) => stats;
const onScreen = p => p.evaluate(() => ['#tname', '#qpos', '#qtext', '#qopts', '#qfb', '#qdots'].map(s => document.querySelector(s).innerHTML));

test('1.27.3 to the new version, offline, and back to 1.27.3', async ({ page }) => {
  expect(version).not.toBe(OLD);
  const site = { dir: RELEASED, down: false }, server = createServer((req, res) => {
    if (site.down) return req.socket.destroy();
    const f = req.url.split('?')[0].replace(/^\/app\//, '') || 'index.html';
    try { const body = readFileSync(resolve(site.dir, f)); res.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(r => server.listen(0, 'localhost', r));
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const isVersion = v => expect(page.locator('#version')).toHaveText(ui('nav.version', { v }));
  const copyOf = v => expect.poll(() => page.evaluate(() => caches.keys()), { timeout: 15000 }).toEqual([`vndmv-${v}`]); // the offline copy kept on the phone
  try {
    await page.goto(`http://localhost:${server.address().port}/app/`); await isVersion(OLD); await copyOf(OLD);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.locator('#go-rand').click();
    for (const ok of [true, false, true]) { await answer(page, ok); await page.locator('#q-next').click(); }
    await answer(page, false);
    const screen = await onScreen(page), before = await saved(page);

    site.dir = 'dist'; await page.reload(); await isVersion(version); await copyOf(version);
    expect(await onScreen(page)).toEqual(screen); expect(await saved(page)).toEqual(before); // reading never writes
    await page.locator('#q-next').click(); await answer(page, true);
    const after = await saved(page);
    expect(after.quiz.format).toBe(2); expect(after.stats.format).toBe(2); expect(after.quiz.picks.slice(0, 4)).toEqual(before.quiz.picks.slice(0, 4)); expect(Object.keys(rows(after.stats)).length).toBe(5);

    site.down = true; await page.reload(); await isVersion(version); expect((await saved(page)).quiz.i).toBe(4); await expect(page.locator('#v-quiz')).toBeVisible(); site.down = false;

    const last = await onScreen(page);
    site.dir = RELEASED; await page.reload(); await isVersion(OLD); await copyOf(OLD);
    expect(await onScreen(page)).toEqual(last);
    await page.locator('#q-next').click(); await answer(page, false);
    const back = await saved(page); expect(Object.keys(back.stats).length).toBe(6); expect(back.quiz.picks.slice(0, 5)).toEqual(after.quiz.picks.slice(0, 5));

    site.dir = 'dist'; await page.reload(); await isVersion(version);
    await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); await expect(page.locator('#r-head .rneed').first()).toBeVisible();
    await expect(page.locator('#r-head .big')).toHaveText('3'); // right: 1, 3 and 5 of 6
    expect(errors).toEqual([]);
  } finally { server.closeAllConnections(); server.close(); }
});
