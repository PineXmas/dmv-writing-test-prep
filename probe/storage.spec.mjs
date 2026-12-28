// Is an unfinished test lost when the browser can't save? Asked of both versions.
import { test } from '@playwright/test';
import { before, serve } from './lib.mjs';
let site; test.beforeAll(async () => { site = await serve(); }); test.afterAll(() => site.close());
for (const v of ['old', 'new']) for (const storage of ['works', 'full', 'blocked']) test(`${v}: storage ${storage}: leave a test and come back`, async ({ browser }) => {
  const c = await browser.newContext(); await c.addInitScript(before, { seed: 3, storage }); const p = await c.newPage(); await p.goto(site.url(v));
  const click = s => p.evaluate(s => document.querySelector(s).click(), s), seen = () => p.evaluate(() => [...document.querySelectorAll('main > section')].filter(s => !s.classList.contains('hide')).map(s => s.id).join() + ' ' + document.querySelector('#qpos').textContent + ' resume card ' + !document.querySelector('#go-resume').classList.contains('hide'));
  await click('#go-rand'); await click('#qopts .opt'); await click('#q-next'); const a = await seen();
  await click('#h-back'); const b = await seen(); await click('#go-resume'); const d = await seen();
  console.log(`RESULT ${v} / storage ${storage}: test [${a}] -> ‹ Luyện thi [${b}] -> Làm tiếp [${d}]`);
});
