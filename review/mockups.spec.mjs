// Overnight mockups (Dec 22, branch claude/mockups-dec22 only). M<n>-<what>.
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const byText = new Map(BANK.questions.map(q => [q.q, q]));
const shot = (page, name) => page.screenshot({ path: `review/out/${test.info().project.name}-${name}.png`, animations: 'disabled' });
const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`);
const answer = async (page, ok) => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % q.options.length}"]`).click(); };
test.use({ actionTimeout: 8000 });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { let s = 20261222; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; });
  await page.addInitScript(ids => { if (localStorage.getItem('vndmv.stats.v2')) return; const S = {}; ids.slice(0, 40).forEach((id, i) => S[id] = { s: 2, w: i % 5 === 0 ? 1 : 0, l: i % 5 === 0 ? 0 : 1, k: 1, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, BANK.questions.map(q => q.id));
});
test('mockups', async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(PAGE);
  await shot(page, 'M1-luyen-thi-grid');
  if (test.info().project.name === 'phone') { await page.locator('#home-sum summary').click(); await shot(page, 'M1b-tien-do-open'); }
  await page.emulateMedia({ colorScheme: 'dark' });
  await shot(page, 'M1c-luyen-thi-dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.locator('#go-custom').click();
  await page.locator('#o-topics button[data-t]').nth(0).click();
  await page.locator('#o-topics button[data-t]').nth(3).click();
  await page.locator('#custom-yes').click();
  await page.locator('#q-set').click();
  await shot(page, 'M3-de-tu-chon-info-pills');
  await page.keyboard.press('Escape');
  await answer(page, false);
  await page.locator('#qfb details summary').first().click().catch(() => {});
  await page.evaluate(() => window.scrollTo(0, 9999));
  await shot(page, 'M5-tai-lieu-tham-khao-quote-only');
  await tab(page, 'bank').click();
  await shot(page, 'M2-cau-hoi-bar-no-filter');
  await page.locator('#b-ftoggle').click();
  await page.locator('#b-tdet summary').click();
  for (const k of [1, 2, 4, 6, 8, 9, 11]) await page.locator('#b-topics button').nth(k).click();
  await page.locator('#b-tdet summary').click();
  await shot(page, 'M4-chu-de-chips');
  await page.locator('[data-f="img"]').click();
  await page.locator('#b-ftoggle').click();
  await shot(page, 'M2b-cau-hoi-bar-filtered');
  await tab(page, 'nums').click();
  await shot(page, 'M8-so-can-nho-button');
});
// run 1797926671

test('theme directions', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop');
  await page.setViewportSize({ width: 1240, height: 872 });
  for (const k of ['A', 'B', 'C']) for (const m of ['light', 'dark']) {
    await page.goto(pathToFileURL(resolve(`review/theme/${k}-${m}.html`)).href);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `review/out/T-${k}-${m}.png` });
  }
});
