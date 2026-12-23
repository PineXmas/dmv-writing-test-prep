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
  await page.addInitScript(() => { let s = 20261222; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; });
  await page.addInitScript(ids => { const S = {}; ids.slice(0, 20).forEach((id, i) => S[id] = { s: 2, w: i % 6 === 0 ? 1 : 0, l: i % 6 === 0 ? 0 : 1, k: 1, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, BANK.questions.map(q => q.id));
});
const fresh = async page => { await page.goto(PAGE); await page.emulateMedia({ colorScheme: 'light' }); };


const byText = new Map(BANK.questions.map(q => [q.q, q]));
const byId = new Map(BANK.questions.map(q => [q.id, q]));
const pickIt = async (page, ok) => { const s = await page.evaluate(() => JSON.parse(localStorage.getItem('vndmv.quiz.v2'))); const q = byId.get(s.ids[s.i]); await page.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % q.options.length}"]`).click(); };
// Road-theme marks for tests of 40 or fewer (Pine, Dec 22). CSS only: the same #qdots items, each drawn another way.
const CSS = {
  // A: a two-lamp traffic light per question; red lamp on top, green below, as on a real signal
  A: `#qdots{gap:5px;margin-bottom:14px}#qdots i{width:11px;height:20px;border-radius:3px;background:var(--road);position:relative;outline:0}
    #qdots i::before,#qdots i::after{content:"";position:absolute;left:2.5px;width:6px;height:6px;border-radius:50%;background:#5a625e}#qdots i::before{top:3px}#qdots i::after{bottom:3px}
    #qdots i.no::before{background:#ff4d4d;box-shadow:0 0 4px #ff4d4d}#qdots i.ok::after{background:#3ddc7a;box-shadow:0 0 4px #3ddc7a}
    #qdots i.done::before,#qdots i.done::after{background:#d9dfdb}
    #qdots i.cur{outline:2px solid var(--warn);outline-offset:2px}`,
  // B: sign shapes by class (generic shapes, no sign text): blank white rectangle = not answered, green guide rectangle = right,
  // red octagon = wrong, yellow diamond = the current question, grey square = answered while answers are hidden
  B: `#qdots{gap:5px;margin-bottom:14px;align-items:center}#qdots i{width:14px;height:14px;border-radius:2px;background:var(--surface);border:1.5px solid var(--mute);outline:0}
    #qdots i.ok{background:var(--ok);border-color:var(--ok);border-radius:3px}
    #qdots i.no{background:var(--bad);border:0;clip-path:polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)}
    #qdots i.done{background:var(--mute);border-color:var(--mute)}
    #qdots i.cur{background:var(--warn);border:1.5px solid #1a1a1a;transform:rotate(45deg) scale(.82);border-radius:2px}`,
  // C: one lane; each question a dash; right = green dash, wrong = red-and-white barricade, current = yellow
  C: `#qdots{flex-wrap:nowrap;gap:3px;align-items:center;height:18px;padding:0 6px;border-radius:5px;background:var(--road);margin-bottom:14px}
    #qdots i{flex:1;width:auto;height:3px;border-radius:1px;background:rgb(255 255 255 / .35);outline:0}
    #qdots i.ok{height:5px;background:#3ddc7a}#qdots i.done{height:5px;background:#e8e8e8}
    #qdots i.no{height:10px;background:repeating-linear-gradient(135deg,#ff4d4d 0 3px,#fff 3px 6px)}
    #qdots i.cur{height:10px;background:var(--warn)}`,
};
async function twenty(page) { await page.goto(PAGE); await page.locator('#go-rand').click(); if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click(); for (let k = 0; k < 7; k++) { await pickIt(page, ![2, 5].includes(k)); await page.locator('#q-next').click(); } }
async function thithu(page) { await page.goto(PAGE); await page.locator('#go-adult').click(); if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click(); await page.locator('#exam-yes').click(); for (let k = 0; k < 12; k++) { await pickIt(page, k % 4 !== 1); await page.locator('#q-next').click(); } }
for (const project of ['phone', 'desktop']) test(`marks ${project}`, async ({ page }) => {
  test.skip(test.info().project.name !== project);
  test.setTimeout(120000);
  const top = async (name) => { const b = await page.locator('#qhead').boundingBox(); await page.screenshot({ path: `review/out/${project}-${name}.png`, clip: { x: 0, y: 0, width: page.viewportSize().width, height: Math.min(page.viewportSize().height, b.y + b.height + 130) }, animations: 'disabled' }); };
  const kinds = project === 'phone' ? ['0', 'A', 'B', 'C'] : ['0', 'A'];
  for (const scheme of project === 'phone' ? ['light', 'dark'] : ['light']) for (const k of kinds) {
    if (scheme === 'dark' && k === '0') continue;
    await page.emulateMedia({ colorScheme: scheme });
    for (const [n, go] of [['20', twenty], ['36', thithu]]) {
      await go(page); if (k !== '0') await page.addStyleTag({ content: CSS[k] });
      await page.evaluate(() => window.scrollTo(0, 0));
      await top(`P${k}-${n}-${scheme}`);
    }
  }
});
