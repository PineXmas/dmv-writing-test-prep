// TEMPORARY: the same screens in 1.34.1 (live) and in this build, side by side for Pine.
import { test } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
import { wordsOf } from '../tests/lib/app.mjs';
const V = { before: '.compare/live/dist', after: 'dist' };
const stats = lang => Object.fromEntries(wordsOf(lang).BANK.questions.slice(0, 60).map((q, i) => [q.id, i < 32 ? { s: 3, w: 2, l: 0, k: 0, t: 1 } : i < 40 ? { s: 4, w: 1, l: 1, k: 1, t: 1 } : { s: 2, w: 0, l: 1, k: 2, t: 1 }]));
for (const [v, dist] of Object.entries(V)) for (const [lang, w, look] of [['vi', 384, 'light'], ['vi', 384, 'dark'], ['es', 320, 'light'], ['en', 384, 'light'], ['vi', 1280, 'light'], ['es', 1280, 'light']]) test(`${v} ${lang} ${w} ${look}`, async ({ page }, info) => {
  test.skip((info.project.name === 'phone') !== w < 760); test.setTimeout(120000); mkdirSync('review/out', { recursive: true }); if (!existsSync(dist)) throw new Error('no ' + dist);
  await page.addInitScript(() => { let s = 20261221; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; });
  const { byText } = wordsOf(lang), url = p => pathToFileURL(resolve(dist, p)).href, tap = s => page.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.checkVisibility()); if (!e) throw new Error('not there: ' + s); e.click(); }, s);
  const shot = async n => { await page.mouse.move(0, 0); await page.evaluate(() => document.activeElement?.blur()); await page.waitForTimeout(60); await page.screenshot({ path: `review/out/BA-${v}-${lang}-${w}-${look}-${n}.png`, animations: 'disabled' }); }, close = () => page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())), tab = x => tap(`nav.tabs button[data-v="${x}"]`);
  await page.emulateMedia({ colorScheme: look, reducedMotion: 'reduce' }); await page.setViewportSize({ width: w, height: w > 760 ? 800 : 720 });
  await page.goto(url(join(lang, 'index.html'))); await page.evaluate(s => { localStorage.clear(); localStorage.setItem('vndmv.stats.v2', JSON.stringify(s)); }, stats(lang)); await page.reload(); await page.evaluate(() => document.fonts.ready.then(() => 1));
  if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await shot('home');
  await tap('#go-adult'); await shot('exam'); await close(); await tap('#go-weak'); await shot('weak'); await close();
  await tap('#go-custom'); await shot('custom');
  if (v === 'after') { await tap('#o-kinds [data-f="common"]'); await tap('#o-kinds [data-f="situation"]'); await shot('custom-chosen'); await page.evaluate(() => { const d = document.getElementById('custom-ask'); d.scrollTop = d.scrollHeight; }); await shot('custom-end'); await tap('#o-kinds [data-f="situation"]'); await tap('#o-kinds [data-f="common"]'); await tap('#o-kinds [data-f="img"]'); await tap('#o-kinds [data-f="nums"]'); await shot('custom-nothing'); }
  else { await page.evaluate(() => { const d = document.getElementById('custom-ask'); d.scrollTop = d.scrollHeight; }); await shot('custom-end'); } await close();
  await tap('#go-rand'); for (let i = 0; i < 7; i++) { const q = byText.get(await page.locator('#qtext').textContent()); await tap(`#qopts .opt[data-oi="${i % 3 ? q.answer : (q.answer + 1) % 3}"]`); await tap('#q-next'); }
  await tap('#q-quit'); await shot('stop'); await close(); await tab('home'); await tap('#toast-x'); await tap('#go-rand'); await shot('busy'); await close(); await page.evaluate(() => document.getElementById('lock-ask').showModal()); await shot('lock'); await close();
  await tap('#go-resume'); await tap('#q-quit'); await tap('#quit-yes'); await page.evaluate(() => scrollTo(0, 0)); await shot('result');
  await tab('bank'); await tap('#b-gfold > summary'); await tap('#b-openall'); await shot('list'); await tap('#b-gfold > summary'); await tap('#b-closeall'); await tap('#b-ftoggle'); await tap(v === 'after' ? '#b-kinds [data-f="common"]' : '[data-f="hot"]'); await tap(v === 'after' ? '#b-kinds [data-f="situation"]' : '[data-f="scene"]'); await shot('filtered'); await tap('#b-closeall'); await page.evaluate(() => document.getElementById('b-cbar').scrollIntoView({ block: 'start' })); await page.evaluate(() => scrollBy(0, -90)); await shot('folded');
  await tab('home'); await tap('#go-stats'); await tap('#s-reset'); await page.evaluate(() => scrollTo(0, 1e6)); await shot('clear');
  await tab('home'); await tap('#go-info2'); await shot('settings');
  await page.goto(url(join(lang, 'slow.html'))); await shot('slow');
});
for (const [v, dist] of Object.entries(V)) test(`${v} picker`, async ({ browser }, info) => {
  test.skip(info.project.name !== 'phone'); const c = await browser.newContext({ ...info.project.use, viewport: { width: 384, height: 720 }, locale: 'vi-VN' }), page = await c.newPage(); await page.goto(pathToFileURL(resolve(dist, 'index.html')).href); await page.locator('#go').waitFor(); await page.waitForTimeout(300); await page.screenshot({ path: `review/out/BA-${v}-picker.png` }); await c.close();
});
