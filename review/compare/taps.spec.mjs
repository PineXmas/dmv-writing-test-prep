// The random-tap runs of tests/monkey.spec.mjs on both builds; after every tap the page and the saved data must match.
import { FIND } from '../../tests/lib/app.mjs';
import { markTappable } from '../../tests/lib/taps.mjs';
import { test } from './both.mjs';

const KEYS = ['Tab', 'Enter', 'Escape', '1', '2', '3', 'ArrowDown', 'Space'];

for (const seed of [11, 2026, 90210]) test(`random taps, seed ${seed}`, async ({ open }) => {
  const b = await open({ seed, noteStays: true }), log = [];
  let s = seed; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }, pick = a => a[Math.floor(r() * a.length)];
  for (let step = 0; step < 220; step++) {
    const roll = r();
    if (roll < 0.04) { log.push('reload'); await b.do(p => p.reload()); }
    else if (roll < 0.08) { log.push('back'); await b.do(async (p, x) => { await p.goBack().catch(() => {}); if (!p.url().startsWith('file:')) await p.goto(x.url); }); }
    else if (roll < 0.14) { const k = pick(KEYS); log.push('key ' + k); await b.do(p => p.keyboard.press(k)); }
    else {
      let n; await b.retry(`things to tap at step ${step}`, async () => { const [x, y] = await b.do(p => p.evaluate(markTappable)); n = x; return x === y ? null : `${x} in 1.27.3, ${y} in the new one`; });
      const sel = `[data-monkey="${Math.floor(r() * n)}"]`, el = p => p.locator(sel);
      const what = await b.first(p => el(p).evaluate(e => ({ tag: e.tagName, type: e.type, name: `${e.tagName.toLowerCase()}#${e.id} "${(e.textContent || '').trim().slice(0, 40)}"`, values: e.tagName === 'SELECT' ? [...e.options].filter(o => !o.disabled).map(o => o.value) : [] })));
      log.push('tap ' + what.name);
      if (what.tag === 'SELECT') { const v = pick(what.values); await b.do(p => el(p).selectOption(v)); }
      else if (what.tag === 'INPUT' && /^(search|text)$/.test(what.type)) { const w = pick(FIND.taps); await b.do(p => el(p).fill(w)); }
      else await b.do(p => el(p).click({ timeout: 6000 }));
    }
    await b.same(`step ${step}\n${log.slice(-12).join('\n')}\n`, { scroll: false });
  }
});
