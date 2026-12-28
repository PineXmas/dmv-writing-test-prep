// Drives two builds side by side and compares them: every element, word and attribute, the saved data, and every pixel.
import { test as base, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ui } from '../../tests/lib/app.mjs';
import { BASE } from './base.mjs';

const page = d => pathToFileURL(resolve(d, 'index.html')).href;
export const OLD = page(BASE), NEW = page('dist');
const TOPICS = ['signs', 'lanes', 'rightOfWay', 'speed', 'scanning', 'freeway', 'parking', 'lights', 'weather', 'sharing', 'safety', 'license', 'alcohol', 'insurance'].map(k => [k, ui(`topics.${k}`)]);

// Runs in the page: all that a person or a screen reader could notice, one line per element or text.
// data-t and data-topic hold a topic's name in 1.27.3; a key counts as that name.
const read = topics => {
  const names = Object.fromEntries(topics), out = [], attr = (n, v) => (n === 'data-t' || n === 'data-topic' ? names[v] ?? v : v);
  const walk = (e, d) => {
    if (e.nodeType === 3) { if (e.data.trim()) out.push(' '.repeat(d) + JSON.stringify(e.data)); return; }
    if (e.nodeType !== 1 || e.tagName === 'SCRIPT') return;
    const a = [...e.attributes].map(x => `${x.name}=${JSON.stringify(attr(x.name, x.value))}`).sort().join(' ');
    const live = /^(INPUT|SELECT)$/.test(e.tagName) ? ` value=${JSON.stringify(e.value)} checked=${!!e.checked}` : '';
    out.push(`${' '.repeat(d)}<${e.tagName.toLowerCase()} ${a}>${live}${e.disabled ? ' off' : ''}${e === document.activeElement ? ' focus' : ''}`);
    for (const c of e.childNodes) walk(c, d + 1);
  };
  walk(document.documentElement, 0);
  const saved = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); saved[k] = localStorage.getItem(k); }
  return { screen: out, place: { title: document.title, hash: location.hash, steps: history.length, y: Math.round(scrollY) }, saved };
};

const firstDiff = (a, b) => { let i = 0; while (a[i] === b[i]) i++; return `line ${i}\n  1.27.3: ${a.slice(Math.max(0, i - 2), i + 2).join('\n          ')}\n  new:    ${b.slice(Math.max(0, i - 2), i + 2).join('\n          ')}`; };

export class Both {
  constructor(sides) { this.sides = sides; }
  // The same step on both, at the same time.
  do(step) { return Promise.all(this.sides.map(s => step(s.page, s))); }
  async first(step) { return step(this.sides[0].page); }
  compareState([a, b]) {
    if (a.screen.join('\n') !== b.screen.join('\n')) return `the page differs at ${firstDiff(a.screen, b.screen)}`;
    if (JSON.stringify(a.place) !== JSON.stringify(b.place)) return `the place differs: ${JSON.stringify(a.place)} / ${JSON.stringify(b.place)}`;
    const keys = [...new Set([...Object.keys(a.saved), ...Object.keys(b.saved)])];
    for (const k of keys) if (a.saved[k] !== b.saved[k]) return `the saved data differs in ${k}:\n  1.27.3: ${a.saved[k]}\n  new:    ${b.saved[k]}`;
    const [x, y] = this.sides.map(s => s.errors.join()); if (x || y) return `script errors: 1.27.3 "${x}", new "${y}"`;
  }
  // A few tries, because a timer or a scroll event can reach one page a moment later.
  async retry(what, check) { let bad; for (let k = 0; k < 8; k++) { bad = await check(); if (!bad) return; await new Promise(r => setTimeout(r, 150)); } throw new Error(`${what}: ${bad}`); }
  same(what) { return this.retry(what, async () => this.compareState(await this.do(p => p.evaluate(read, TOPICS)))); }
  async shot(what, opt = {}) {
    await this.same(what);
    let pics;
    try { await this.retry(what, async () => { pics = await this.do(p => (opt.at ? p.locator(opt.at).first() : p).screenshot({ animations: 'disabled', ...(opt.at ? {} : { fullPage: !!opt.full }) })); return pics[0].equals(pics[1]) ? null : 'the pixels differ'; }); }
    catch (e) { for (const [i, n] of ['1.27.3', 'new'].entries()) await base.info().attach(`${what} ${n}.png`, { body: pics[i], contentType: 'image/png' }); throw e; }
  }
}

export async function openBoth(browser, urls, { scheme = 'light', seed = 20261228 } = {}) {
  const sides = await Promise.all(urls.map(async url => {
    const context = await browser.newContext({ colorScheme: scheme }), errors = [];
    await context.clock.setFixedTime(new Date('2026-12-28T20:00:00Z'));
    await context.addInitScript(s => { let x = s >>> 0; Math.random = () => { x = (x * 1103515245 + 12345) >>> 0; return x / 2 ** 32; }; }, seed);
    const watch = p => { p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); return p; };
    const page = watch(await context.newPage());
    await page.goto(url); await page.evaluate(() => document.fonts.ready.then(() => true));
    return { url, context, page, errors, tab: async () => { const p = watch(await context.newPage()); await p.goto(url); return p; } };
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
