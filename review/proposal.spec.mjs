// Before/after shots for the design proposal (review/design-proposal.css). Not part of `npm run check`.
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const CSS = readFileSync(resolve('review/design-proposal.css'), 'utf8');
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const byText = new Map(BANK.questions.map(q => [q.q, q]));

for (const look of ['before', 'after']) {
  test(look, async ({ page }) => {
    await page.addInitScript(() => { let x = 7; Math.random = () => { x = (x * 1103515245 + 12345) >>> 0; return x / 2 ** 32; }; });
    await page.goto(PAGE);
    if (look === 'after') { await page.addStyleTag({ content: CSS }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800); }
    const shot = name => page.screenshot({ path: `review/out/proposal-${name}-${look}.png` });
    await shot('1-home');
    await page.locator('#go-rand').click();
    const q = byText.get(await page.locator('#qtext').textContent());
    await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % q.options.length}"]`).click();
    await shot('2-test');
    await page.locator('nav.tabs button[data-v="bank"]').click();
    await page.locator('#b-list .tgt').first().click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await shot('3-questions');
  });
}
