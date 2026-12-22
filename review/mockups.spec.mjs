// Mockups for Pine's review of the 10 UX items (Dec 22, branch claude/mockups-dec22b only; never merge).
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const N = BANK.questions.length;
const shot = (page, name) => page.screenshot({ path: `review/out/${test.info().project.name}-${name}.png`, animations: 'disabled' });
const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`);
test.use({ actionTimeout: 8000 });
test.beforeEach(async ({ page }) => {
  test.skip(test.info().project.name !== 'phone'); // phone first; desktop keeps the built layout
  await page.addInitScript(() => { let s = 20261222; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; });
  await page.addInitScript(ids => { const S = {}; ids.slice(0, 20).forEach((id, i) => S[id] = { s: 2, w: i % 6 === 0 ? 1 : 0, l: i % 6 === 0 ? 0 : 1, k: 1, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, BANK.questions.map(q => q.id));
});
const fresh = async page => { await page.goto(PAGE); await page.emulateMedia({ colorScheme: 'light' }); };


async function bankFiltered(page, on) {
  await tab(page, 'bank').click();
  if (on) { await page.locator('#b-ftoggle').click(); await page.locator('[data-f="img"]').click(); await page.locator('#b-ftoggle').click(); }
}
// Built on the work branch: items 1 (ring) and 7 (Ghi chú folded)
test('built 1 and 7', async ({ page }) => {
  await fresh(page);
  await shot(page, 'X1-tien-do-vong');
  await tab(page, 'bank').click();
  await shot(page, 'X7-ghi-chu-gap');
  await page.locator('#b-gfold summary').click();
  await shot(page, 'X7b-ghi-chu-mo');
});
// 2: one white box holds the button, the count and the fold buttons; no second box
test('M2 count bar, round 2', async ({ page }) => {
  const base = `#b-cbar.on{display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px;background:var(--surface);border-color:var(--line);padding:8px}
    #b-cbar.on .mgrp{display:grid;gap:8px}#b-cbar.on .mgrp #b-reset{width:100%;margin:0;order:0}#b-cbar.on #b-fold{grid-column:2;align-self:end}`;
  const V = {
    // D: the button is filled green, the count is green and bold with the filter icon: colour and weight tie them, no box
    'M2d-nut-dac-so-xanh': base + `#b-cbar.on .mgrp #b-reset{background:var(--sign);color:#fff;border-color:var(--sign)}#b-cbar.on #b-count{color:var(--ok);font-weight:800;padding-left:6px}`,
    // E: a green line on the left runs beside the button and the count, like a bracket
    'M2e-vach-trai': base + `#b-cbar.on .mgrp{border-left:4px solid var(--sign);padding-left:10px;border-radius:2px}#b-cbar.on .mgrp #b-reset{color:var(--sign);border-color:var(--sign)}#b-cbar.on #b-count{color:var(--ok);font-weight:800}`,
  };
  for (const [name, css] of Object.entries(V)) {
    await fresh(page); await page.addStyleTag({ content: css });
    await page.evaluate(() => { const g = document.createElement('div'); g.className = 'mgrp'; const c = document.getElementById('b-cbar'); g.append(document.getElementById('b-reset'), document.getElementById('b-count')); c.prepend(g); });
    await bankFiltered(page, true);
    await shot(page, name);
  }
});
// 4: "Chọn" on the title line, flat (green text and pencil, no frame), tap area still 44 px
test('M4 flat Chọn', async ({ page }) => {
  await fresh(page);
  await page.addStyleTag({ content: `.fgrp:has(#b-tdet){position:relative}#b-tdet summary.tpick .tedit{position:absolute;top:-12px;right:-6px;border:0;background:none;padding:0 6px;min-height:44px;margin:0;font-size:.92rem}#b-tdet summary.tpick{padding:10px 12px}` });
  await tab(page, 'bank').click(); await page.locator('#b-ftoggle').click();
  await page.locator('#b-tdet summary').click();
  for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) await page.locator('#b-topics button').nth(k).click();
  await page.locator('#b-tdet summary').click();
  await page.evaluate(() => document.getElementById('b-tdet').scrollIntoView({ block: 'center' }));
  await shot(page, 'M4b-chon-phang');
});
