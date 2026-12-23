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
  // D: one dark signal housing holding a lamp per question; lit green = right, lit red = wrong, warm white = answered (hidden)
  D: `#qdots{display:flex;width:max-content;max-width:100%;margin:0 auto 14px;gap:5px;padding:5px 9px;border-radius:14px;background:var(--road);box-shadow:inset 0 0 0 1px rgb(255 255 255 / .06)}
    #qdots i{width:10px;height:10px;border-radius:50%;background:#3a423e;box-shadow:inset 0 1px 2px rgb(0 0 0 / .6);outline:0}
    #qdots i.ok{background:radial-gradient(circle at 40% 35%,#b8ffd2,#2fd36d 60%);box-shadow:0 0 6px #2fd36d}
    #qdots i.no{background:radial-gradient(circle at 40% 35%,#ffc4c4,#ff3b3b 60%);box-shadow:0 0 6px #ff3b3b}
    #qdots i.done{background:radial-gradient(circle at 40% 35%,#fff,#d7dcd9 65%);box-shadow:0 0 4px rgb(255 255 255 / .5)}
    #qdots i.cur{background:radial-gradient(circle at 40% 35%,#fff3b0,#f6c300 60%);box-shadow:0 0 7px #f6c300;transform:scale(1.25)}`,
  // E: little sign plates with a white inner edge; green ✓ = right, red ✕ = wrong, grey = answered (hidden), yellow diamond = current
  E: `#qdots{gap:4px;margin-bottom:14px;align-items:center}#qdots i{width:14px;height:14px;border-radius:3px;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);outline:0;position:relative;display:grid;place-items:center}
    #qdots i.ok,#qdots i.no,#qdots i.done{box-shadow:inset 0 0 0 1.5px #fff,0 0 0 1px var(--c)}#qdots i.ok{--c:var(--sign);background:var(--sign)}#qdots i.no{--c:var(--bad);background:var(--bad)}#qdots i.done{--c:var(--mute);background:var(--mute)}
    #qdots i.ok::after{content:"✓";color:#fff;font:800 9px/1 system-ui}#qdots i.no::after{content:"✕";color:#fff;font:800 8px/1 system-ui}
    #qdots i.cur{background:var(--warn);box-shadow:inset 0 0 0 1.5px #1a1a1a;transform:rotate(45deg) scale(.86);border-radius:2px}`,
  // F: small rounded signals with two glowing lamps; the current one sits on a yellow backplate
  F: `#qdots{gap:4px;margin-bottom:14px}#qdots i{width:12px;height:22px;border-radius:6px;background:var(--road);position:relative;outline:0}
    #qdots i::before,#qdots i::after{content:"";position:absolute;left:3px;width:6px;height:6px;border-radius:50%;background:#434b47}#qdots i::before{top:3.5px}#qdots i::after{bottom:3.5px}
    #qdots i.no::before{background:radial-gradient(circle at 40% 35%,#ffc4c4,#ff3b3b 65%);box-shadow:0 0 5px 1px #ff3b3b}#qdots i.ok::after{background:radial-gradient(circle at 40% 35%,#b8ffd2,#2fd36d 65%);box-shadow:0 0 5px 1px #2fd36d}
    #qdots i.done::before,#qdots i.done::after{background:#e3e7e5}
    #qdots i.cur{box-shadow:0 0 0 2.5px var(--warn)}`,
};
async function twenty(page) { await page.goto(PAGE); await page.locator('#go-rand').click(); if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click(); for (let k = 0; k < 7; k++) { await pickIt(page, ![2, 5].includes(k)); await page.locator('#q-next').click(); } }
async function thithu(page) { await page.goto(PAGE); await page.locator('#go-adult').click(); if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click(); await page.locator('#exam-yes').click(); for (let k = 0; k < 12; k++) { await pickIt(page, k % 4 !== 1); await page.locator('#q-next').click(); } }
for (const project of ['phone', 'desktop']) test(`marks ${project}`, async ({ page }) => {
  test.skip(test.info().project.name !== project);
  test.setTimeout(120000);
  const top = async (name) => { const b = await page.locator('#qhead').boundingBox(); await page.screenshot({ path: `review/out/${project}-${name}.png`, clip: { x: 0, y: 0, width: page.viewportSize().width, height: Math.min(page.viewportSize().height, b.y + b.height + 130) }, animations: 'disabled' }); };
  const kinds = project === 'phone' ? ['0', 'D', 'E', 'F'] : ['0', 'D', 'E'];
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
