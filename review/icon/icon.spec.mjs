// TEMPORARY, taken off again: see mock.mjs.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { byText, pageOf, tooWide } from '../../tests/lib/app.mjs';
import { lay, wear } from './mock.mjs';
mkdirSync('review/out', { recursive: true });
const V = ['', 'A', 'B', 'C', 'D', 'E'], fonts = page => page.evaluate(() => document.fonts.ready.then(() => 1));
test.beforeEach(({}, info) => { test.skip(info.project.name !== 'phone'); test.setTimeout(120000); });
const lines = (page, s) => page.evaluate(s => { const r = document.createRange(); r.selectNodeContents(document.querySelector(s)); return new Set([...r.getClientRects()].map(x => Math.round(x.top))).size; }, s);
for (const look of ['light', 'dark']) test(`pencil ${look}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: look }); await page.setViewportSize({ width: 384, height: 800 }); await page.goto(pageOf('vi')); await fonts(page); await lay(page);
  for (const v of V) { await wear(page, v); await page.screenshot({ path: `review/out/P-first-${look}-${v || 'today'}.png`, animations: 'disabled' }); }
  await wear(page); await page.locator('#go-rand').click(); const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${q.answer}"]`).click();
  await page.locator('nav.tabs button[data-v="home"]').click(); await page.locator('#toast-x').click();
  for (const v of [...V, 'A2', 'C2']) { await wear(page, v); await page.screenshot({ path: `review/out/P-resume-${look}-${v || 'today'}.png`, animations: 'disabled' }); }
});
for (const lang of ['vi', 'en', 'es']) test(`room ${lang}`, async ({ page }) => {
  const out = []; await page.goto(pageOf(lang)); await fonts(page); await lay(page);
  for (const width of [320, 360, 375, 384, 412]) { await page.setViewportSize({ width, height: 800 }); for (const v of V) { await wear(page, v); out.push(JSON.stringify({ lang, width, v: v || 'today', lines: await lines(page, '#go-rand b'), h: await page.locator('#go-rand').evaluate(e => e.offsetHeight), wide: await tooWide(page) })); if (width === 320) await page.locator('#go-rand').screenshot({ path: `review/out/P-320-${lang}-${v || 'today'}.png` }); } }
  await wear(page, 'T'); let from = 0; for (let width = 400; width <= 520; width++) { await page.setViewportSize({ width, height: 800 }); const ok = (await lines(page, 'header h1')) === 1 && (await lines(page, '#subtitle')) === 1; if (!ok) from = 0; else from ||= width; }
  out.push(JSON.stringify({ lang, iconFrom: from })); writeFileSync(`review/out/P-room-${lang}.txt`, out.join('\n') + '\n');
});
