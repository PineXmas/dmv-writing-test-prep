// TEMPORARY, taken off the branch when the mockup is done: checks and pictures of the language button mockup, round 6.
import { expect, test as base } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pageOf } from '../tests/lib/app.mjs';
base.describe.configure({ mode: 'parallel' });
const FILE = 'file://' + resolve('review/language-banner/round6.html');
mkdirSync('review/out', { recursive: true });
const save = (name, o) => writeFileSync(`review/out/${name}.json`, JSON.stringify(o, null, 1)), rows = a => a.map(x => JSON.stringify(x));
const test = (name, fn) => base(name, async ({ browser }) => { base.setTimeout(240000); const f = name.replaceAll(' ', '-'); try { await fn(browser); save('ok-' + f, 1); } catch (e) { save('fail-' + f, e.message); } });
const open = async (browser, o = {}) => { const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...o }), page = await c.newPage(); await page.goto(FILE); await page.evaluate(() => document.fonts.ready.then(() => 1)); return page; };
const put = (page, o) => page.evaluate(o => { for (const [k, v] of Object.entries(o)) set(k, v); }, o);
const measure = page => page.evaluate(() => mocks.filter(m => m.host.checkVisibility()).map(m => {
  m.host.style.zoom = 1;
  const q = s => m.view.querySelector(s), box = e => e.getBoundingClientRect(), F = box(m.host), bad = [], tw = e => { const r = document.createRange(); r.selectNodeContents(e); return r; }, mid = r => (r.top + r.bottom) / 2, first = e => tw(e).getClientRects()[0], right = e => Math.max(...[...tw(e).getClientRects()].map(r => r.right));
  const b = q('.body'); if (b.scrollWidth > b.clientWidth) bad.push('sideways ' + b.scrollWidth);
  const out = { at: m.glance ? m.layout : m.wide ? 'desk' : 'phone', w: state.width, bad }; if (q('.picker')) return out;
  const h1 = q('header h1'), ed = q('.edition'), lines = e => Math.round(box(e).height / parseFloat(getComputedStyle(e).lineHeight)), stack = !!q('.stack');
  const go = box(q('#go-lang')), th = box(q('#go-theme')), face = box(q('.face')), svg = box(q('#go-theme svg')), start = q('.start') && box(q('.start')), head = box(q('header'));
  if (go.height < 44 || th.height < 44 || go.width < 48 || th.width < 48) bad.push(`tap ${go.width}x${go.height} ${th.width}x${th.height}`);
  const S = !!q('.S'); if (S && go.top < box(h1).bottom - .6) bad.push('tap area over the title');
  const ox = Math.round(Math.min(go.right, th.right) - Math.max(go.left, th.left)), oy = Math.round(Math.min(go.bottom, th.bottom) - Math.max(go.top, th.top)); if (ox > 0 && oy > 0) out.shared = `${ox}x${oy}`;
  // whatever shows of a button answers for that button, point by point
  for (const [r, sel] of [[face, '#go-lang'], [svg, '#go-theme']]) for (let x = r.left + 1; x < r.right; x += 2) for (let y = r.top + 1; y < r.bottom; y += 2) if (x > 0 && y > 0 && y < innerHeight) { const e = m.view.elementFromPoint(x, y); if (e && !e.closest(sel)) { bad.push(`${sel} covered at ${Math.round(x - r.left)},${Math.round(y - r.top)}`); x = 1e9; break; } }
  if (Math.hypot(Math.max(0, svg.left + 2 - face.right), Math.max(0, face.top - svg.bottom + 3)) < 3) bad.push('button and icon touch');
  if (th.right > F.right + .5 || go.right > F.right) bad.push('leaves the frame');
  if (start && Math.max(go.bottom, th.bottom) > start.top) bad.push('tap area over the page');
  if (!h1.checkVisibility()) return out;
  const draw = [...q('#go-theme use').getRootNode().querySelectorAll('symbol')].length, ink = state.look === 'dark' ? 22.5 : 21, edge = svg.left + ink * svg.width / 24, rows = { title: mid(first(h1)) - 2.2, /* its capitals sit that much above the middle of the line */ line: ed.getClientRects().length && mid(first(ed)), lineBlock: mid(box(ed)), lang: mid(face), theme: mid(svg) };
  const layout = m.layout || state.layout, near = (a, b, what) => { if (Math.abs(rows[a] - rows[b]) > 1.6) bad.push(`${what}: ${(rows[a] - rows[b]).toFixed(1)}`); };
  if (stack) { near('title', 'lang', 'title/lang'); near('line', 'theme', 'line/theme'); }
  if (S) { near('title', 'theme', 'title/theme'); const words = [...ed.children].filter(e => e.id !== 'go-lang').map(e => mid(first(e))), n = mid(first(q('.slot > .on'))); words.forEach(w => { if (Math.abs(w - n) > .9) bad.push('name off the line by ' + (w - n).toFixed(1)); }); if (ed.scrollWidth > ed.clientWidth + .5) bad.push(`line too long: ${ed.scrollWidth}/${ed.clientWidth}`);
    const at = () => [...ed.children].filter(e => e.id !== 'go-lang').map(e => box(e).left.toFixed(2)).join(), a = at(), cls = [...q('.slot').children]; cls.forEach(c => { const was = q('.slot > .on'); was.classList.remove('on'); c.classList.add('on'); if (at() !== a) bad.push('words shift'); }); q('.slot > .on').classList.remove('on'); cls[LANGS.indexOf(state.lang)].classList.add('on'); }
  if ((stack || S) && !m.wide) { const card = F.right - 14; if (Math.abs(edge - card) > 1.6) bad.push('right edge ' + (edge - card).toFixed(1)); }
  for (const e of S ? [h1] : [h1, ed]) for (const t of [face, { left: svg.left + 2, right: svg.right, top: svg.top, bottom: svg.bottom }]) for (const r of tw(e).getClientRects()) if (r.right > t.left - 3 && r.bottom > t.top + 1 && r.top < t.bottom - 1) bad.push('text touches a button: ' + e.className);
  return { ...out, stack, title: lines(h1), line: S ? 1 : lines(ed), shared: out.shared, lineW: S ? Math.round([...ed.children].at(-1).getBoundingClientRect().right - box(ed).left) : Math.round(tw(ed).getBoundingClientRect().width), size: getComputedStyle(h1).fontSize, head: Math.round(head.height), start: start && Math.round(start.top - F.top - 1), effective: start && Math.round(start.top - F.top - 1 - 16), tap: [go, th].map(r => `${Math.round(r.width)}x${Math.round(r.height)}`).join(' '), gap: Math.round(Math.min(face.left, svg.left) - Math.max(right(h1), right(ed))) };
}));
test('fits', async browser => {
  const page = await open(browser), all = [];
  for (const look of ['light', 'dark']) for (const lang of ['vi', 'en', 'es']) for (const width of ['320', '360', '375', '384', '399', '412']) { await put(page, { look, lang, width, screen: 'home' }); for (const x of await measure(page)) if (x.at !== 'phone') all.push({ look, lang, ...x }); for (const screen of ['test', 'first']) { await put(page, { screen }); for (const x of await measure(page)) if (x.bad.length) all.push({ look, lang, screen, ...x }); } }
  save('fits', rows(all.filter(x => x.look === 'light' && x.at !== 'desk'))); save('bad', rows(all.filter(x => x.bad.length)));
});
test('today', async browser => { const c = await browser.newContext(), page = await c.newPage(), all = []; for (const lang of ['vi', 'en']) for (const width of [320, 360, 384, 412]) { await page.setViewportSize({ width, height: 740 }); await page.goto(pageOf(lang)); await page.evaluate(() => document.fonts.ready.then(() => 1)); all.push(await page.evaluate(() => [innerWidth, document.title.slice(0, 12), document.querySelector('header').offsetHeight, ...['#go-lang', '#go-theme'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return `${r.width}x${r.height}`; })].join(' '))); } await page.evaluate(() => document.querySelector('#go-rand').click()); all.push('test ' + await page.evaluate(() => document.querySelector('header').offsetHeight)); save('today', all); });
test('page itself', async browser => { const page = await open(browser), all = []; for (const width of [320, 360, 384, 412, 760, 1000, 1280]) for (const screen of ['home', 'first']) { await page.setViewportSize({ width, height: 800 }); await page.reload(); await put(page, { width: '384', screen }); all.push([width, await page.evaluate(w => document.documentElement.scrollWidth - w, width)]); } save('page', all); expect(all.filter(x => x[1] > 0)).toEqual([]); });
const on = (page, i) => page.evaluate(i => { const s = mocks[i].view.querySelector('.slot'); return { name: [...s.children].filter(x => x.classList.contains('on')).map(x => x.textContent).join('+'), run: s.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length }; }, i);
const watch = async (page, i, ms) => { const t0 = Date.now(), log = []; while (Date.now() - t0 < ms) { log.push({ t: Date.now() - t0, ...(await on(page, i)) }); await page.waitForTimeout(100); } return log; };
test('moves', async browser => {
  const page = await open(browser);
  await put(page, { still: true });
  for (const [i, n] of ['E1', 'E2'].entries()) { await page.locator('#' + n).evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(200);
    // each button answers all over its area, up to the edges
    for (const sel of ['#go-lang', '#go-theme']) { const r = await page.locator(`#${n} ${sel}`).boundingBox(); for (const [x, y] of [[5, 5], [5, r.height - 5], [r.width - 5, 5], [r.width / 2, r.height - 2]]) expect(await page.evaluate(([i, x, y, sel]) => !!mocks[i].view.elementFromPoint(x, y)?.closest(sel), [i, r.x + x, r.y + y, sel]), `${n} ${sel} ${x} ${y}`).toBe(true); }
    await page.locator(`#${n} #go-lang`).click(); await expect(page.locator(`#${n} #lang-list`)).toBeVisible(); await page.locator(`#${n}`).screenshot({ path: `review/out/list-${n}.png` }); await page.keyboard.press('Escape');
    await page.locator(`#${n} .link`).click(); await expect(page.locator('#full-name')).toHaveText('Full page: ' + n); }
  await page.locator('#E2').evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.locator('#E2 #go-lang').click(); await page.locator('#E2 #lang-list [data-lang=en]').click(); await expect(page.locator('#E1 h1')).toHaveText('DMV Written Test Practice');
});
test('keeps going', async browser => {
  const page = await open(browser), log = await watch(page, 0, 24000), stands = log.filter(x => !x.run), runs = []; for (const x of stands) { const l = runs.at(-1); if (l?.name === x.name) l.to = x.t; else runs.push({ name: x.name, from: x.t, to: x.t }); }
  save('stands', runs.map(x => `${x.name} ${((x.to - x.from) / 1000).toFixed(1)}`)); expect(runs.length).toBeGreaterThan(4); for (const x of runs.slice(1, -1)) { expect(x.to - x.from).toBeGreaterThan(3500); expect(x.to - x.from).toBeLessThan(4500); }
  await page.locator('#E1 #go-lang').click(); await page.waitForTimeout(1200); const after = await watch(page, 0, 7000); expect(after.filter(x => x.run).length).toBe(0); expect(after.at(-1).name).toBe('Tiếng Việt');
});
test('rests after one round', async browser => { const page = await open(browser); await put(page, { after: 'rest' }); const log = await watch(page, 0, 18000); expect(log.at(-1).name).toBe('Tiếng Việt'); expect(log.filter(x => x.run).at(-1).t).toBeLessThan(13500); });
test('stands still', async browser => { for (const [o, s] of [[{ reducedMotion: 'reduce' }, {}], [{}, { screen: 'test' }], [{}, { screen: 'first' }]]) { const page = await open(browser, o); await put(page, s); await page.locator('#phone').scrollIntoViewIfNeeded(); const log = await watch(page, 2, 7000); expect(log.filter(x => x.run).length, JSON.stringify([o, s])).toBe(0); } });
test('pictures', async browser => {
  const page = await open(browser, { deviceScaleFactor: 2 }); await put(page, { still: true });
  for (const [name, o] of Object.entries({ 'vi-360': {}, 'en-360': { lang: 'en' }, 'es-360-dark': { lang: 'es', look: 'dark' }, 'vi-320': { lang: 'vi', look: 'light', width: '320' }, 'en-320': { lang: 'en' }, 'vi-384': { lang: 'vi', width: '384' } })) { await put(page, o); await page.locator('#cards').screenshot({ path: `review/out/cards-${name}.png` }); }
  for (const look of ['light', 'dark']) { await put(page, { lang: 'vi', width: '360', look }); for (const layout of ['E1', 'E2']) for (const screen of ['home', 'test', 'first']) { await put(page, { layout, screen }); await page.locator('#phone').screenshot({ path: `review/out/${screen}-${layout}-${look}.png` }); if (screen === 'home') await page.locator('#desk').screenshot({ path: `review/out/desk-${layout}-${look}.png` }); } }
  const z = await open(browser, { deviceScaleFactor: 3 }); await put(z, { still: true }); for (const [lang, width] of [['vi', '360'], ['en', '320']]) for (const n of ['E1', 'E2']) { await put(z, { lang, width }); const b = await z.locator(`#${n} .frame`).boundingBox(); await z.screenshot({ path: `review/out/zoom-${n}-${lang}.png`, clip: { x: b.x, y: b.y, width: +width + 2, height: 90 }, fullPage: true }); }
  const p = await open(browser, { viewport: { width: 384, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await p.screenshot({ path: 'review/out/phone-top.png', fullPage: true });
});
