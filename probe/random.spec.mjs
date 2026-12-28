import { test, expect } from '@playwright/test';
import { before, differ, read, rng, serve, settle, step, watch } from './lib.mjs';

let site; test.beforeAll(async () => { site = await serve(); }); test.afterAll(() => site.close());
const count = e => e.length; // the two builds word an error differently, so only their number is compared

for (const storage of ['works', 'full', 'blocked', 'fills up']) for (const seed of storage === 'works' ? [1, 2, 3, 4] : [5, 6]) test(`one tab, storage ${storage}, seed ${seed}`, async ({ browser }) => {
  const sides = await Promise.all(['old', 'new'].map(async v => { const c = await browser.newContext(); await c.addInitScript(before, { seed, storage }); const p = await c.newPage(), errors = watch(p); await p.goto(site.url(v) + '?utm=x'); return { p, errors }; }));
  const pages = sides.map(s => s.p), r = rng(seed), log = [];
  for (let k = 0; k < 260; k++) {
    log.push(await step(pages, r));
    const bad = await settle(async () => differ(...await Promise.all(pages.map(read)))); 
    if (bad) throw new Error(`step ${k}\n${log.slice(-12).join('\n')}\n${bad}`);
    expect(sides.map(s => count(s.errors)), `script errors ${JSON.stringify(sides.map(s => s.errors))} after ${log.slice(-6).join(' | ')}`).toEqual([0, 0]);
  }
});

// Two tabs of the same person. Both old beside both new; then one old and one new tab beside two old ones.
const PAIRS = { 'both new': ['new', 'new'], 'old tab first, new tab second': ['old', 'new'], 'new tab first, old tab second': ['new', 'old'] };
for (const [name, pair] of Object.entries(PAIRS)) for (const seed of [11, 12, 13]) test(`two tabs, ${name}, seed ${seed}`, async ({ browser }) => {
  const mixed = pair[0] !== pair[1];
  const sides = await Promise.all([['old', 'old'], pair].map(async vs => { const c = await browser.newContext(), tabs = []; for (const [i, v] of vs.entries()) { const p = await c.newPage(); await p.addInitScript(before, { seed: seed * 100 + i, storage: 'works' }); const errors = watch(p); await p.goto(site.url(v)); tabs.push({ p, errors }); } return tabs; }));
  const r = rng(seed), log = [];
  // Known gaps between an old and a new tab (spec): the (i) of Tự tạo đề, the name on a restored result, settings from chosen topics.
  const opt = mixed ? { mask: ['id=q-set|', 'id=q-setinfo', 'class=rname'], dropTopics: true } : {}, skip = mixed ? '#o-topics, #q-set' : null;
  for (let k = 0; k < 260; k++) {
    const t = r() < 0.5 ? 0 : 1; log.push(`tab ${t}: ` + await step(sides.map(s => s[t].p), r, { skip }));
    for (const i of [0, 1]) {
      const bad = await settle(async () => differ(...await Promise.all(sides.map(s => read(s[i].p))), opt));
      if (bad) throw new Error(`step ${k}, tab ${i}\n${log.slice(-14).join('\n')}\n${bad}`);
    }
    expect(sides.flat().map(s => count(s.errors)), `script errors ${JSON.stringify(sides.flat().map(s => s.errors))} after ${log.slice(-6).join(' | ')}`).toEqual([0, 0, 0, 0]);
  }
});
