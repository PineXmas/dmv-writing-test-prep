// Screenshots for a human or AI look-over (not part of `npm run check`).
// Run: npx playwright test -c review/playwright.config.mjs  -> review/out/*.png
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const byText = new Map(BANK.questions.map(q => [q.q, q]));
const shot = (page, name) => page.screenshot({ path: `review/out/${test.info().project.name}-${name}.png`, fullPage: false });

test('tour', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto(PAGE);
  await shot(page, '01-home');
  await page.locator('#go-rand').click();
  // answer wrong on purpose to see the red state
  const q = byText.get(await page.locator('#qtext').textContent());
  await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % q.options.length}"]`).click();
  await shot(page, '02-quiz-wrong');
  for (let i = 0; i < 20; i++) { const b = page.locator('#qopts .opt').first(); if (await b.isEnabled()) await b.click(); await page.locator('#q-next').click(); }
  await shot(page, '03-result');
  await page.locator('nav.tabs button[data-v="bank"]').click();
  await page.locator('#b-ftoggle').click();
  await page.locator('[data-f="scene"]').click();
  await page.locator('#b-list details summary').first().click();
  await shot(page, '04-bank-scene');
  await page.locator('nav.tabs button[data-v="stats"]').click();
  await page.locator('#v-stats details summary').click();
  await page.locator('#s-body').scrollIntoViewIfNeeded();
  await shot(page, '05-stats');
  await page.locator('#go-settings').click();
  await shot(page, '05b-settings');
  await page.locator('nav.tabs button[data-v="bank"]').click();
  await page.locator('[data-f="scene"]').click(); // filters are still open from step 04; turn scene filter off
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, '05c-bank-grouped');
  await page.locator('nav.tabs button[data-v="nums"]').click();
  await shot(page, '06-nums');
  await page.evaluate(() => window.scrollTo(0, 1400));
  await shot(page, '06b-nums-scrolled');
  await page.locator('#go-settings').click();
  await shot(page, '06c-settings');
  await page.locator('#go-about').click();
  await shot(page, '06d-about');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.locator('nav.tabs button[data-v="home"]').click();
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  await page.locator('#qopts .opt').first().click();
  await shot(page, '07-dark-realtest');
});

// All self-drawn pictures on one sheet, so a reviewer can compare them with the handbook figures.
test('scenes sheet', async ({ page }) => {
  await page.goto(PAGE);
  await page.evaluate(() => {
    const keys = Object.keys(window.__ART).filter(k => k.startsWith('sc-') || k.startsWith('park-'));
    document.body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:8px;background:#fff">${keys.map(k => `<figure style="margin:0"><div style="width:100%">${window.__ART[k]}</div><figcaption style="font:12px sans-serif">${k}</figcaption></figure>`).join('')}</div>`;
  });
  await page.screenshot({ path: `review/out/${test.info().project.name}-08-scenes.png`, fullPage: true });
});
