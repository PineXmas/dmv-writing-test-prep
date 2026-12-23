// Colour-blind mockups (Dec 22, branch claude/mockups-dec22b only; never merge). CSS only on the live 1.22.0 page.
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const byId = new Map(BANK.questions.map(q => [q.id, q]));
test.use({ actionTimeout: 8000 });
const pickIt = async (page, ok) => { const s = await page.evaluate(() => JSON.parse(localStorage.getItem('vndmv.quiz.v2'))); const q = byId.get(s.ids[s.i]); const opts = await page.locator('#qopts .opt').evaluateAll(b => b.map(x => [x.dataset.oi, x.querySelector('.t').textContent])); const r = opts.find(([, t]) => t === q.options[q.answer]); const w = opts.find(([, t]) => t !== q.options[q.answer]); await page.locator(`#qopts .opt[data-oi="${(ok ? r : w)[0]}"]`).click(); };
// Stats with every level: 30 questions, a mix of right and wrong
const seed = ids => { const S = {}; ids.slice(0, 60).forEach((id, i) => S[id] = i % 4 === 0 ? { s: 2, w: 2, l: 0, k: 0, t: 1 } : i % 4 === 1 ? { s: 3, w: 1, l: 1, k: 0, t: 1 } : { s: 2, w: 0, l: 1, k: 2, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); };
test.beforeEach(async ({ page }) => {
  test.skip(test.info().project.name !== 'phone');
  await page.addInitScript(() => { let s = 20261222; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; });
});
const CSS = {
  // S1: a small mark inside each lit lamp: ✓ on green, ✕ on red (lamps a little bigger)
  S1: `#qdots:not(.bar){gap:4px}#qdots:not(.bar) i{width:12px;height:12px;display:grid;place-items:center}#qdots:not(.bar) i::after{font:900 9px/1 system-ui;color:#0b2a17}
    #qdots:not(.bar) i.ok::after{content:"✓"}#qdots:not(.bar) i.no::after{content:"✕";color:#3a0b0b}`,
  // S2: like a real signal, red sits high and green sits low: a wrong lamp moves up, a right lamp moves down
  S2: `#qdots:not(.bar){padding:8px 9px;align-items:center}#qdots:not(.bar) i.ok{transform:translateY(4px)}#qdots:not(.bar) i.no{transform:translateY(-4px)}`,
  // L: the lane bar over 40 the same way: wrong fills the top half, right the bottom half
  L: `.dots.bar{overflow:visible;margin-top:8px}.dots.bar i{position:relative}.dots.bar i.no::before{content:"";position:absolute;left:50%;top:-8px;width:8px;height:7px;margin-left:-4px;background:var(--bad);clip-path:polygon(0 0,100% 0,50% 100%)}`,
  // V: question levels get a shape too: circle = ít sai, triangle = sai đôi khi, square = hay sai, ring = chưa làm
  V: `.dot.y{border-radius:0;border:0;clip-path:polygon(50% 0,100% 100%,0 100%);width:11px;height:11px}.dot.r{border-radius:2px;width:10px;height:10px}`,
};
const shot = (page, name) => page.screenshot({ path: `review/out/phone-${name}.png`, animations: 'disabled' });
for (const scheme of ['light', 'dark']) test(`colour-blind ${scheme}`, async ({ page }) => {
  test.setTimeout(150000);
  await page.emulateMedia({ colorScheme: scheme });
  await page.addInitScript(seed, BANK.questions.map(q => q.id));
  for (const k of ['0', 'S1', 'S2']) {
    await page.goto(PAGE); await page.locator('#go-rand').click(); if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click();
    for (let n = 0; n < 7; n++) { await pickIt(page, ![2, 5].includes(n)); await page.locator('#q-next').click(); }
    if (k !== '0') await page.addStyleTag({ content: CSS[k] });
    await shot(page, `C-strip-${k}-${scheme}`);
  }
  for (const k of ['0', 'L']) {
    await page.goto(PAGE); await page.locator('#go-custom').click(); if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click();
    await page.locator('#o-nseg button', { hasText: 'Tất cả' }).click().catch(async () => { await page.locator('#n').fill('60'); });
    await page.locator('#custom-yes').click();
    for (let n = 0; n < 14; n++) { await pickIt(page, n % 3 !== 1); await page.locator('#q-next').click(); }
    if (k !== '0') await page.addStyleTag({ content: CSS[k] });
    await shot(page, `C-lane-${k}-${scheme}`);
  }
  for (const k of ['0', 'V']) {
    await page.goto(PAGE); if (k !== '0') await page.addStyleTag({ content: CSS[k] });
    await page.locator('nav.tabs button[data-v="bank"]').click(); await page.locator('#b-gfold summary').click();
    await shot(page, `C-levels-${k}-${scheme}`);
  }
});
// run 2
