// Drives two builds side by side and compares them: every element, word and attribute, the saved data, and every pixel.
import { test as base, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { BASE } from './base.mjs';

const page = d => pathToFileURL(resolve(d, 'index.html')).href;
export const OLD = page(BASE), NEW = page(process.env.CONTROL ? BASE : 'dist/vi'); // CONTROL=1: 1.28.2 beside itself, to see what the browser alone does

// Runs in the page: all that a person or a screen reader could notice, one line per element or text.
// What 1.30.0 adds on purpose, left out on both sides: the globe with its list, and Ngôn ngữ in Cài đặt.
// What it moves on purpose, moved on both sides: the dots in the folded Ghi chú, to the middle of their line.
const MOVED = '.gprev .dot{margin:0!important}';
const ADDED = ['go-lang', 'lang-list', 'lang-set'], ADDED_KEY = 'vndmv.lang';
const read = ([ADDED, ADDED_KEY]) => {
  const out = [];
  // The height of the header matters on the test page only; elsewhere it depends on when the browser says "resize".
  const testing = document.body.classList.contains('testing');
  // An empty class is no class: a late scroll event can leave one behind.
  const walk = (e, d) => {
    if (e.nodeType === 3) { if (e.data.trim()) out.push(' '.repeat(d) + JSON.stringify(e.data)); return; }
    if (e.nodeType !== 1 || /^(HEAD|SCRIPT|STYLE)$/.test(e.tagName) || ADDED.includes(e.id) || (e.tagName === 'symbol' && e.id === 'i-globe')) return; // files.mjs compares these
    const a = [...e.attributes].filter(x => x.name !== 'class' || x.value).filter(x => testing || e !== document.documentElement || x.name !== 'style').map(x => `${x.name}=${JSON.stringify(x.value)}`).sort().join(' ');
    const live = /^(INPUT|SELECT)$/.test(e.tagName) ? ` value=${JSON.stringify(e.value)} checked=${!!e.checked}` : '';
    out.push(`${' '.repeat(d)}<${e.tagName.toLowerCase()} ${a}>${live}${e.disabled ? ' off' : ''}${e === document.activeElement ? ' focus' : ''}`);
    for (const c of e.childNodes) walk(c, d + 1);
  };
  walk(document.documentElement, 0);
  const saved = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k !== ADDED_KEY) saved[k] = localStorage.getItem(k); }
  return { screen: out, place: { title: document.title, hash: location.hash, steps: history.length, y: Math.round(scrollY) }, saved };
};

const firstDiff = (a, b) => { let i = 0; while (a[i] === b[i]) i++; return `line ${i}\n  1.28.2: ${a.slice(Math.max(0, i - 2), i + 2).join('\n          ')}\n  new:    ${b.slice(Math.max(0, i - 2), i + 2).join('\n          ')}`; };

const parsed = text => { try { return JSON.parse(text); } catch { return text; } };

export class Both {
  constructor(sides) { this.sides = sides; }
  // The same step on both, at the same time.
  do(step) { return Promise.all(this.sides.map(s => step(s.page, s))); }
  async first(step) { return step(this.sides[0].page); }
  compareState([a, b]) {
    if (a.screen.join('\n') !== b.screen.join('\n')) return `the page differs at ${firstDiff(a.screen, b.screen)}`;
    if (JSON.stringify(a.place) !== JSON.stringify(b.place)) return `the place differs: ${JSON.stringify(a.place)} / ${JSON.stringify(b.place)}`;
    const keys = [...new Set([...Object.keys(a.saved), ...Object.keys(b.saved)])];
    for (const k of keys) if (!isDeepStrictEqual(parsed(a.saved[k]), parsed(b.saved[k]))) return `the saved data differs in ${k}:\n  1.28.2: ${a.saved[k]}\n  new:    ${b.saved[k]}`;
    const [x, y] = this.sides.map(s => s.errors.join()); if (x || y) return `script errors: 1.28.2 "${x}", new "${y}"`;
  }
  // A few tries, because a timer or a scroll event can reach one page a moment later.
  async retry(what, check) { let bad; for (let k = 0; k < 8; k++) { bad = await check(); if (!bad) return; await new Promise(r => setTimeout(r, 150)); } throw new Error(`${what}: ${bad}`); }
  // saved: false leaves the saved data out; scroll: false when Playwright itself scrolled to reach something, which can end a few pixels apart
  same(what, { scroll = true, saved = true } = {}) {
    return this.retry(what, async () => {
      const got = await this.do(p => p.evaluate(read, [ADDED, ADDED_KEY]));
      if (!scroll) for (const s of got) { s.place.y = 0; s.screen = s.screen.map(l => l.startsWith(' <body') ? l.replace(/ ?\bscrolled\b/, '').replace('class=""', '') : l); }
      if (!saved) for (const s of got) s.saved = {};
      return this.compareState(got);
    });
  }
  // Where two pictures differ, and what is scrolled inside each page: a hint for the log.
  async where(pics) {
    const box = await this.first(p => p.evaluate(async list => {
      const [a, b] = await Promise.all(list.map(async x => { const i = new Image(); i.src = `data:image/png;base64,${x}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); }));
      if (a.width !== b.width || a.height !== b.height) return `${a.width}x${a.height} and ${b.width}x${b.height}`;
      let n = 0, most = 0, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
      for (let i = 0; i < a.data.length; i += 4) { const d = Math.max(...[0, 1, 2].map(k => Math.abs(a.data[i + k] - b.data[i + k]))); if (!d) continue; const x = i / 4 % a.width, y = Math.floor(i / 4 / a.width); n++; most = Math.max(most, d); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const spot = (d, x, y) => [...d.data.slice((y * a.width + x) * 4, (y * a.width + x) * 4 + 3)].join(',');
      const e = document.elementFromPoint(x0 / devicePixelRatio, y0 / devicePixelRatio);
      return `${n} pixels, by ${most} of 255 at most, in x ${x0}-${x1}, y ${y0}-${y1} of ${a.width}x${a.height}, first in ${e?.tagName}#${e?.id}.${e?.className}, row ${y0}: ${[a, b].map(d => Array.from({ length: Math.min(5, x1 - x0 + 1) }, (_, k) => spot(d, x0 + k, y0)).join(' ')).join(' | ')}`;
    }, pics.map(x => x.toString('base64'))));
    const inside = await this.do(p => p.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.scrollTop || e.scrollLeft).map(e => `${e.tagName}#${e.id} ${e.scrollLeft},${e.scrollTop}`).join(' ')));
    return `${box}; scrolled: ${inside.join(' | ')}`;
  }
  async shot(what, opt = {}) {
    await this.do(p => p.mouse.move(0, 0)); // a pointer left over a button lights it up on one side only, at the browser's own pace
    await this.same(what);
    // Chrome scrolls a very long page by itself while it takes a picture of all of it, not always to the same place; not from the top.
    if (opt.full) await this.do(p => p.evaluate(() => scrollTo(0, 0)));
    let pics;
    try { await this.retry(what, async () => { pics = await this.do(p => (opt.at ? p.locator(opt.at).first() : p).screenshot({ animations: 'disabled', ...(opt.at ? {} : { fullPage: !!opt.full }) })); return pics[0].equals(pics[1]) ? null : `the pixels differ: ${await this.where(pics)}`; }); }
    catch (e) { for (const [i, n] of ['1.28.2', 'new'].entries()) await base.info().attach(`${what} ${n}.png`, { body: pics[i], contentType: 'image/png' }); throw e; }
  }
}

const random = s => { let x = s >>> 0; Math.random = () => { x = (x * 1103515245 + 12345) >>> 0; return x / 2 ** 32; }; };

export async function openBoth(browser, urls, { scheme = 'light', seed = 20261228, noteStays = false } = {}) {
  const sides = await Promise.all(urls.map(async url => {
    const context = await browser.newContext({ colorScheme: scheme }), errors = [];
    await context.clock.setFixedTime(new Date('2026-12-28T20:00:00Z'));
    await context.addInitScript(random, seed);
    await context.addInitScript(([ADDED, MOVED]) => addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = `${ADDED.map(id => '#' + id).join()}{display:none!important}#go-theme{margin-left:auto!important}${MOVED}`; document.head.append(s); }), [ADDED, MOVED]);
    if (noteStays) await context.addInitScript(() => { const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => later(f, ms === 4000 ? 1e9 : ms, ...a); }); // the 4 s note closes only on a tap
    const watch = p => { p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); return p; };
    const page = watch(await context.newPage());
    await page.goto(url); await page.evaluate(() => document.fonts.ready.then(() => true));
    return { url, context, page, errors, tab: async () => { const p = watch(await context.newPage()); await p.addInitScript(random, seed + 1); await p.goto(url); return p; } /* other numbers, so it gets its own key to the test */ };
  }));
  return new Both(sides);
}

export const test = base.extend({
  open: async ({ browser, viewport }, use) => {
    const all = [];
    await use(async (opt, urls = [OLD, NEW]) => { const b = await openBoth(browser, urls, opt); all.push(b); expect(b.sides[0].page.viewportSize()).toEqual(viewport); return b; });
    for (const b of all) for (const s of b.sides) await s.context.close();
  },
});
export { expect };
