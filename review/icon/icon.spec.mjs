// TEMPORARY, taken off again: the play sign that is also a pencil, laid over the app's own page.
import { test } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { byText, pageOf } from '../../tests/lib/app.mjs';
const { S, O, T } = JSON.parse(readFileSync('review/icon/signs.json', 'utf8')), W = { 1: 28, 2: 28, 3: 29, 4: 32 }, X = { 1: 1, 2: 1, 3: 0, 4: 0 };
mkdirSync('review/out', { recursive: true });
// colour: a list of buttons that get the colour sign n; line: which of the four places get the outline one
const wear = (page, n, colour = [], line = []) => page.evaluate(({ svg, w, x, colour, line, O, T }) => {
  for (const [sel, inside] of [...['#go-resume .go', '#go-rand .go', '#go-nums .go', '[data-v=home]'].map(s => [s, line.includes(s) ? O : T])]) { const i = document.querySelector(sel + ' .ico'); i.innerHTML = inside; i.setAttribute('viewBox', '0 0 24 24'); }
  let s = document.querySelector('#mock'); if (!s) { s = document.createElement('style'); s.id = 'mock'; document.head.append(s); }
  s.textContent = colour.map(c => `${c} .ico{visibility:hidden}${c}{position:relative}${c}::after{content:"";position:absolute;inset:0;margin:auto;width:${w}px;height:${w}px;transform:translateX(${x}px);background:url("data:image/svg+xml,${encodeURIComponent(svg)}") center/contain no-repeat}`).join('') + '[data-v=home]::after{top:-20px!important}';
}, { svg: S[n] || '', w: W[n], x: X[n], colour, line, O, T });
const R = '#go-resume .go', M = '#go-rand .go', N = '#go-nums .go', TAB = '[data-v=home]';
for (const look of ['light', 'dark']) test(`sign ${look}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'phone'); await page.emulateMedia({ colorScheme: look }); await page.setViewportSize({ width: 384, height: 800 }); await page.goto(pageOf('vi')); await page.evaluate(() => document.fonts.ready.then(() => 1));
  const pic = n => page.screenshot({ path: `review/out/Q-${look}-${n}.png`, animations: 'disabled' }), tab = v => page.locator(`nav.tabs button[data-v="${v}"]`).click();
  await page.locator('#go-rand').click(); const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${q.answer}"]`).click(); await tab('home'); await page.locator('#toast-x').click();
  await wear(page); await pic('today'); for (const n of [1, 2, 3, 4]) { await wear(page, n, [M]); await pic('v' + n); } await wear(page, 0, [], [M]); await pic('v5');
  await wear(page, 2, [M, N], [R, TAB]); await pic('pick'); await tab('nums'); await pic('pick-nums'); await wear(page); await pic('today-nums'); await tab('home');
  await wear(page, 2, [M, N, R, TAB]); await pic('loud'); await wear(page, 0, [], [M, N, R, TAB]); await pic('calm');
});
