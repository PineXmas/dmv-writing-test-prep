// TEMPORARY, taken off again: see mock.mjs.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { BANK, byText, pageOf, tooWide, ui } from '../../tests/lib/app.mjs';
import { lay, wear } from './mock.mjs';
mkdirSync('review/out', { recursive: true });
const SET = ['title', 'picker', 'strip', 'hills', 'result', 'pencil', 'lane'];
test.beforeEach(async ({ page }) => { await page.addInitScript(() => { let s = 20261221; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }); });
const fonts = page => page.evaluate(() => document.fonts.ready.then(() => 1));
const answer = async (page, ok) => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % q.options.length}"]`).click(); };
const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`).click();
const seen = (page, n) => page.addInitScript(ids => { const S = {}; ids.forEach((id, i) => (S[id] = { s: 2, w: i % 4 ? 0 : 2, l: i % 4 ? 1 : 0, k: 1, t: 1 })); if (!localStorage.getItem('vndmv.stats.v2')) localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, BANK.questions.slice(0, n).map(q => q.id));
for (const look of ['light', 'dark']) {
  const pics = (page, state) => async (...sets) => { await lay(page); for (const s of [[], ...sets]) { await wear(page, ...s); await page.waitForTimeout(150); await page.screenshot({ path: `review/out/${test.info().project.name}-${state}-${look}-${s.length > 1 ? 'set' : s[0] || 'today'}.png`, animations: 'disabled' }); } };
  test.describe(look, () => {
    test.beforeEach(async ({ page }, info) => { test.setTimeout(120000); await page.emulateMedia({ colorScheme: look }); if (info.project.name === 'phone') await page.setViewportSize({ width: 384, height: 800 }); });
    test('home, first visit', async ({ page }) => { await page.goto(pageOf('vi')); await fonts(page); await pics(page, 'first')(['title'], ['hills'], ['pencil'], SET); await tab(page, 'bank'); await pics(page, 'bank')(['title'], SET); });
    test('home, shorter screen', async ({ page }) => { await page.setViewportSize({ width: page.viewportSize().width, height: 700 }); await page.goto(pageOf('vi')); await fonts(page); await pics(page, 'short')(['hills'], SET); });
    test('home, history', async ({ page }) => { await seen(page, 118); await page.goto(pageOf('vi')); await fonts(page); await pics(page, 'history')(['hills'], SET); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await pics(page, 'progress')(['lane'], SET); });
    test('picker', async ({ browser, viewport }, info) => { const c = await browser.newContext({ ...info.project.use, viewport: info.project.name === 'phone' ? { width: 384, height: 800 } : viewport, locale: 'vi-VN', colorScheme: look }), p = await c.newPage(); await p.goto(pageOf('vi').replace('/vi/', '/')); await p.locator('#go').waitFor(); await fonts(p); await pics(p, 'picker')(['picker'], SET); await c.close(); });
    test('test and result', async ({ page }) => {
      await page.goto(pageOf('vi')); await fonts(page); await page.locator('#go-rand').click();
      for (let i = 0; i < 7; i++) { await answer(page, ![2, 5].includes(i)); await page.locator('#q-next').click(); }
      await pics(page, 'test')(['strip'], SET);
      await answer(page, true); await pics(page, 'answered')(['strip'], SET); await page.locator('#q-next').click();
      await wear(page); await tab(page, 'home'); await page.locator('#toast-x').click(); await pics(page, 'resume')(['hills'], SET); await wear(page); await page.locator('#go-resume').click();
      for (let i = 8; i < 20; i++) { await answer(page, i !== 11); await page.locator('#q-next').click(); }
      await pics(page, 'pass')(['result'], SET);
    });
    test('failed', async ({ page }) => { await page.goto(pageOf('vi')); await fonts(page); await page.locator('#go-rand').click(); for (let i = 0; i < 20; i++) { await answer(page, i % 2 === 0); await page.locator('#q-next').click(); } await pics(page, 'fail')(['result'], SET); });
    test('long and mock test', async ({ page }) => {
      await seen(page, 118); await page.goto(pageOf('vi')); await fonts(page); await page.locator('#go-custom').click(); await page.locator('#o-nseg [data-n="all"]').click(); await page.locator('#custom-yes').click();
      for (let i = 0; i < 70; i++) { await answer(page, i % 9 !== 4); await page.locator('#q-next').click(); } await pics(page, 'long')(['lane'], SET);
      await wear(page); await tab(page, 'home'); await page.locator('#go-adult').click(); await page.locator('#exam-yes').click(); await page.locator('#busy-yes').click();
      for (let i = 0; i < 14; i++) { await answer(page, true); await page.locator('#q-next').click(); } await pics(page, 'mock')(['strip'], SET);
    });
  });
}
for (const lang of ['vi', 'en', 'es']) test(`room ${lang}`, async ({ page }, info) => {
  const out = [], phone = info.project.name === 'phone'; await page.goto(pageOf(lang)); await fonts(page); await lay(page);
  for (const width of phone ? [320, 360, 375, 384, 390, 399, 400, 412, 430] : [760, 1280]) { await page.setViewportSize({ width, height: 800 });
    for (const t of [[], ['title']]) { await wear(page, ...t); const m = await page.evaluate(() => { const lines = s => { const r = document.createRange(); r.selectNodeContents(document.querySelector(s)); return new Set([...r.getClientRects()].map(x => Math.round(x.top))).size; }; return { title: lines('header h1'), sub: lines('#subtitle'), header: +document.querySelector('header').getBoundingClientRect().height.toFixed(1) }; });
      out.push(JSON.stringify({ lang, width, t: t[0] || 'today', ...m, wide: await tooWide(page) })); if (t[0] && [320, 360, 412, 1280].includes(width)) await page.screenshot({ path: `review/out/${info.project.name}-room-${width}-${lang}.png`, clip: { x: 0, y: 0, width, height: 200 } }); } }
  writeFileSync(`review/out/room-${info.project.name}-${lang}.txt`, out.join('\n'));
});
