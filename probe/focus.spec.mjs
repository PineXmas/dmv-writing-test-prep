// The one difference of the first run (WebKit, focus after "Cài đặt & Thông tin"): repeated, with 1.27.3 beside itself as control.
import { test } from '@playwright/test';
import { before, differ, read, rng, serve, settle, step } from './lib.mjs';
let site; test.beforeAll(async () => { site = await serve(); }); test.afterAll(() => site.close());
for (const [name, pair] of [['control: old beside old', ['old', 'old']], ['old beside new', ['old', 'new']], ['control: new beside new', ['new', 'new']]]) for (let half = 0; half < 2; half++) test(`${name}, ${half}`, async ({ browser }) => {
  let n = 0; const seen = [];
  for (let k = 0; k < 12; k++) {
    const cs = await Promise.all(pair.map(async v => { const c = await browser.newContext(); await c.addInitScript(before, { seed: 5, storage: 'fills up' }); const p = await c.newPage(); await p.goto(site.url(v) + '?utm=x'); return p; })), r = rng(5);
    for (let s = 0; s < 18; s++) { await step(cs, r); const bad = await settle(async () => differ(...await Promise.all(cs.map(read)))); if (bad) { n++; const f = await Promise.all(cs.map(p => p.evaluate(() => `${document.activeElement.tagName}#${document.activeElement.id}`))); seen.push(`step ${s}: ${f}`); break; } }
    for (const p of cs) await p.context().close();
  }
  console.log(`FOCUS ${name}: ${n} of 12 runs differ ${seen.join(' ; ')}`);
});
