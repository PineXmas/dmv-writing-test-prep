// Drives two builds side by side and compares them: every element, word and attribute, the saved data, and every pixel.
import { test as base, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { toNewest } from '../../src/js/save-formats.js';
import { ui } from '../../tests/lib/app.mjs';
import { BASE } from './base.mjs';

const page = d => pathToFileURL(resolve(d, 'index.html')).href;
export const OLD = page(BASE), NEW = page(process.env.CONTROL ? BASE : 'dist'); // CONTROL=1: 1.27.3 beside itself, to see what the browser alone does
const TOPICS = ['signs', 'lanes', 'rightOfWay', 'speed', 'scanning', 'freeway', 'parking', 'lights', 'weather', 'sharing', 'safety', 'license', 'alcohol', 'insurance'].map(k => [k, ui(`topics.${k}`)]);

// Runs in the page: all that a person or a screen reader could notice, one line per element or text.
// data-t and data-topic hold a topic's name in 1.27.3; a key counts as that name.
const read = topics => {
  const names = Object.fromEntries(topics), out = [], attr = (n, v) => (n === 'data-t' || n === 'data-topic' ? names[v] ?? v : v);
  // The height of the header matters on the test page only; elsewhere it depends on when the browser says "resize".
  const testing = document.body.classList.contains('testing');
  const walk = (e, d) => {
    if (e.nodeType === 3) { if (e.data.trim()) out.push(' '.repeat(d) + JSON.stringify(e.data)); return; }
    if (e.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(e.tagName)) return; // files.mjs compares the styles
    const a = [...e.attributes].filter(x => testing || e !== document.documentElement || x.name !== 'style').map(x => `${x.name}=${JSON.stringify(attr(x.name, x.value))}`).sort().join(' ');
    const live = /^(INPUT|SELECT)$/.test(e.tagName) ? ` value=${JSON.stringify(e.value)} checked=${!!e.checked}` : '';
    out.push(`${' '.repeat(d)}<${e.tagName.toLowerCase()} ${a}>${live}${e.disabled ? ' off' : ''}${e === document.activeElement ? ' focus' : ''}`);
    for (const c of e.childNodes) walk(c, d + 1);
  };
  walk(document.documentElement, 0);
  const saved = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); saved[k] = localStorage.getItem(k); }
  return { screen: out, place: { title: document.title, hash: location.hash, steps: history.length, y: Math.round(scrollY) }, saved };
};

const firstDiff = (a, b) => { let i = 0; while (a[i] === b[i]) i++; return `line ${i}\n  1.27.3: ${a.slice(Math.max(0, i - 2), i + 2).join('\n          ')}\n  new:    ${b.slice(Math.max(0, i - 2), i + 2).join('\n          ')}`; };

// Saved data counts as the same when 1.27.3's, run through the conversion, equals the new one.
const PARTS = { 'vndmv.stats.v2': 'stats', 'vndmv.quiz.v2': 'quiz', 'vndmv.setup.v1': 'setup', 'vndmv.result.v1': 'result' };
const newest = (key, text) => { if (!PARTS[key] || text == null) return text; try { return toNewest(PARTS[key], JSON.parse(text)) ?? text; } catch { return text; } };

// Chrome repaints only what changed, and where such patches meet, a few pixels can come out 1 or 2 of 255 lighter or
// darker, in one page and not in the other, also with the same code on both sides. So after a difference both pages are drawn
// from scratch before the next look, which still wants every pixel the same.
const frames = () => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok())));
const repaint = async p => {
  for (const layer of ['transform', '']) {
    await p.evaluate(layer => { for (const e of [document.body, ...document.querySelectorAll('dialog[open]')]) { e.style.willChange = layer; if (!e.getAttribute('style')) e.removeAttribute('style'); } }, layer);
    await p.evaluate(frames);
  }
};

export class Both {
  constructor(sides) { this.sides = sides; }
  // The same step on both, at the same time.
  do(step) { return Promise.all(this.sides.map(s => step(s.page, s))); }
  async first(step) { return step(this.sides[0].page); }
  compareState([a, b]) {
    if (a.screen.join('\n') !== b.screen.join('\n')) return `the page differs at ${firstDiff(a.screen, b.screen)}`;
    if (JSON.stringify(a.place) !== JSON.stringify(b.place)) return `the place differs: ${JSON.stringify(a.place)} / ${JSON.stringify(b.place)}`;
    const keys = [...new Set([...Object.keys(a.saved), ...Object.keys(b.saved)])];
    for (const k of keys) if (!isDeepStrictEqual(newest(k, a.saved[k]), newest(k, b.saved[k]))) return `the saved data differs in ${k}:\n  1.27.3: ${a.saved[k]}\n  new:    ${b.saved[k]}`;
    const [x, y] = this.sides.map(s => s.errors.join()); if (x || y) return `script errors: 1.27.3 "${x}", new "${y}"`;
  }
  // A few tries, because a timer or a scroll event can reach one page a moment later.
  async retry(what, check) { let bad; for (let k = 0; k < 8; k++) { bad = await check(); if (!bad) return; await new Promise(r => setTimeout(r, 150)); } throw new Error(`${what}: ${bad}`); }
  // saved: false leaves the saved data out; scroll: false when Playwright itself scrolled to reach something, which can end a few pixels apart
  same(what, { scroll = true, saved = true } = {}) {
    return this.retry(what, async () => {
      const got = await this.do(p => p.evaluate(read, TOPICS));
      if (!scroll) for (const s of got) { s.place.y = 0; s.screen = s.screen.map(l => l.startsWith(' <body') ? l.replace(/ ?\bscrolled\b/, '') : l); }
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
    let pics;
    try { await this.retry(what, async () => { pics = await this.do(p => (opt.at ? p.locator(opt.at).first() : p).screenshot({ animations: 'disabled', ...(opt.at ? {} : { fullPage: !!opt.full }) })); if (pics[0].equals(pics[1])) return null; const bad = `the pixels differ: ${await this.where(pics)}`; await this.do(repaint); return bad; }); }
    catch (e) { for (const [i, n] of ['1.27.3', 'new'].entries()) await base.info().attach(`${what} ${n}.png`, { body: pics[i], contentType: 'image/png' }); throw e; }
  }
}

const random = s => { let x = s >>> 0; Math.random = () => { x = (x * 1103515245 + 12345) >>> 0; return x / 2 ** 32; }; };

export async function openBoth(browser, urls, { scheme = 'light', seed = 20261228, noteStays = false } = {}) {
  const sides = await Promise.all(urls.map(async url => {
    const context = await browser.newContext({ colorScheme: scheme }), errors = [];
    await context.clock.setFixedTime(new Date('2026-12-28T20:00:00Z'));
    await context.addInitScript(random, seed);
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
