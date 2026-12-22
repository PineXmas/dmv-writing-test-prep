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


async function bankFiltered(page) {
  await tab(page, 'bank').click();
  await page.locator('#b-ftoggle').click(); await page.locator('[data-f="img"]').click(); await page.locator('#b-ftoggle').click();
}
// M2d, round 3: one white box; "Hiện toàn bộ câu hỏi" spans the full width; ways to make it stand out
test('M2d variants', async ({ page }) => {
  const base = `#b-cbar.on{background:var(--surface);border-color:var(--line);padding:8px 8px 6px}#b-cbar.on #b-reset{width:100%;margin:0 0 6px;font-weight:700;min-height:48px;display:flex;align-items:center;justify-content:center;gap:8px}#b-cbar.on #b-reset .ico{width:18px;height:18px}#b-cbar.on #b-count{color:var(--ok);font-weight:800;padding-left:6px}`;
  const V = {
    'M2d1-nen-xanh': `#b-cbar.on #b-reset{background:var(--sign);border-color:var(--sign);color:#fff}`,
    'M2d2-nen-xanh-bieu-tuong': `#b-cbar.on #b-reset{background:var(--sign);border-color:var(--sign);color:#fff}`,
    'M2d3-nen-nhat-vien-dam': `#b-cbar.on #b-reset{background:var(--okbg);border:2px solid var(--sign);color:var(--sign)}`,
    'M2d4-nen-xanh-noi': `#b-cbar.on #b-reset{background:var(--sign);border-color:var(--sign);color:#fff;box-shadow:0 3px 0 color-mix(in srgb,var(--sign) 55%,#000)}`,
  };
  for (const [name, css] of Object.entries(V)) {
    await fresh(page); await page.addStyleTag({ content: base + css });
    if (name !== 'M2d1-nen-xanh') await page.evaluate(() => { const b = document.getElementById('b-reset'); b.insertAdjacentHTML('afterbegin', '<svg class="ico" aria-hidden="true"><use href="#i-reset"/></svg>'); });
    await bankFiltered(page);
    await shot(page, name);
    if (name === 'M2d2-nen-xanh-bieu-tuong') { await page.emulateMedia({ colorScheme: 'dark' }); await shot(page, name + '-toi'); }
  }
});
