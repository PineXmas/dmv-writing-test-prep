// Mockup shots for the design proposal (review/design-proposal.css over the branch build). Not part of `npm run check`.
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const CSS = readFileSync(resolve('review/design-proposal.css'), 'utf8');
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const byText = new Map(BANK.questions.map(q => [q.q, q]));

test('mockup', async ({ page }) => {
  await page.addInitScript(() => { let x = 7; Math.random = () => { x = (x * 1103515245 + 12345) >>> 0; return x / 2 ** 32; }; });
  await page.goto(PAGE);
  await page.addStyleTag({ content: CSS }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800);
  const shot = name => page.screenshot({ path: `review/out/mockup-${name}.png` });
  await shot('1-home');
  await page.locator('details.opts summary').click();
  await page.locator('#topic').selectOption({ index: 3 });
  await page.locator('#n').fill('30');
  await page.locator('label:has(#common)').click();
  await shot('2-home-custom');
  await page.locator('details.opts summary').click();
  await page.locator('#go-rand').click();
  await shot('3-test');
  const q = byText.get(await page.locator('#qtext').textContent());
  await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % q.options.length}"]`).click();
  await shot('4-test-answered');
  await page.locator('#q-quit').click(); await page.locator('#quit-ask .primary').click();
  await page.locator('nav.tabs button[data-v="bank"]').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot('5-questions-list');
  await page.evaluate(() => { const h = [...document.querySelectorAll('#b-list .tsep')][1]; window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 220); });
  await shot('6-questions-list-topic-break');
  await page.locator('#v-group').click();
  await page.locator('#b-list .tgt').first().click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot('7-questions-grouped');
});
