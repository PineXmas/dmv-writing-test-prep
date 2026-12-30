// TEMPORARY, taken off the branch when the mockup is done: checks and pictures of the language button mockup, round 7.
import { expect, test as base } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pageOf } from '../tests/lib/app.mjs';
base.describe.configure({ mode: 'parallel' });
const FILE = 'file://' + resolve('review/language-banner/round7.html');
mkdirSync('review/out', { recursive: true });
const save = (name, o) => writeFileSync(`review/out/${name}.json`, JSON.stringify(o, null, 1)), rows = a => a.map(x => JSON.stringify(x));
const test = (name, fn) => base(name, async ({ browser }) => { base.setTimeout(240000); const f = name.replaceAll(' ', '-'); try { await fn(browser); save('ok-' + f, 1); } catch (e) { save('fail-' + f, e.message); } });
const open = async (browser, o = {}) => { const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...o }), page = await c.newPage(); await page.goto(FILE); await page.evaluate(() => document.fonts.ready.then(() => 1)); return page; };
const put = (page, o) => page.evaluate(o => { for (const [k, v] of Object.entries(o)) set(k, v); }, o);
const measure = page => page.evaluate(() => mocks.filter(m => m.host.checkVisibility()).map(m => {
  m.host.style.zoom = 1;
  const q = s => m.view.querySelector(s), box = e => e.getBoundingClientRect(), F = box(m.host), bad = [], tw = e => { const r = document.createRange(); r.selectNodeContents(e); return r; }, mid = r => (r.top + r.bottom) / 2, first = e => tw(e).getClientRects()[0], right = e => Math.max(...[...tw(e).getClientRects()].map(r => r.right));
  const b = q('.body'); if (b.scrollWidth > b.clientWidth) bad.push('sideways ' + b.scrollWidth);
  const out = { at: m.glance ? 'card' : m.wide ? 'desk' : 'phone', w: m.width || state.width, bad }; if (q('.picker')) return out;
  const h1 = q('header h1'), ed = q('.edition'), lines = e => Math.round(box(e).height / parseFloat(getComputedStyle(e).lineHeight)), stack = !!q('.stack');
  const go = box(q('#go-lang')), th = box(q('#go-theme')), face = box(q('.face')), svg = box(q('#go-theme svg')), start = q('.start')?.checkVisibility() && box(q('.start')), head = box(q('header'));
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
  const near = (a, b, what) => { if (Math.abs(rows[a] - rows[b]) > 1.6) bad.push(`${what}: ${(rows[a] - rows[b]).toFixed(1)}`); };
  if (stack) { near('title', 'lang', 'title/lang'); near('line', 'theme', 'line/theme'); }
  if (S) { near('title', 'theme', 'title/theme'); const words = [...ed.children].filter(e => e.id !== 'go-lang').map(e => mid(first(e))), n = mid(first(q('.slot > .on'))); if (!q('.T')) words.forEach(w => { if (Math.abs(w - n) > .9) bad.push('name off the line by ' + (w - n).toFixed(1)); }); if (ed.scrollWidth > ed.clientWidth + .5) bad.push(`line too long: ${ed.scrollWidth}/${ed.clientWidth}`);
    const at = () => [...ed.children].filter(e => e.id !== 'go-lang').map(e => box(e).left.toFixed(2)).join(), a = at(), cls = [...q('.slot').children]; cls.forEach(c => { const was = q('.slot > .on'); was.classList.remove('on'); c.classList.add('on'); if (at() !== a) bad.push('words shift'); }); q('.slot > .on').classList.remove('on'); cls[LANGS.indexOf(state.lang)].classList.add('on'); }
  if (q('.T')) { const span = ed.firstElementChild, l = first(span), ink = first(h1).left; out.left = [face.left - l.left, face.left - ink].map(x => x.toFixed(1)).join(); if (Math.abs(face.left - l.left) > .6 || Math.abs(face.left - ink) > .6) bad.push('left edge ' + out.left); if (tw(span).getClientRects().length > 1) bad.push('small line breaks'); if (face.top < l.bottom - 3) bad.push('button too close to the small line'); out.space = `${(face.top - l.bottom).toFixed(1)} above, ${start ? (start.top - face.bottom).toFixed(1) : '-'} below`; if (box(q('#go-lang')).left > face.left + .1) bad.push('tap starts late'); if (+(m.width || state.width) >= 400) bad.push('third line too early'); }
  else if (S && !m.wide && +(m.width || state.width) < 400) bad.push('no third line');
  if (S && out.shared) bad.push('tap areas share ' + out.shared);
  const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => x / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((a, b) => b - a); return ((x + .05) / (y + .05)).toFixed(2); }, st = getComputedStyle(q('.face')), pageColor = getComputedStyle(b).backgroundColor; out.contrast = `text ${ratio(st.color, st.backgroundColor)} fill ${ratio(st.backgroundColor, /rgba\(0, 0, 0, 0\)/.test(pageColor) ? getComputedStyle(b).getPropertyValue('--bg') : pageColor)} page ${pageColor}`; if (+ratio(st.color, st.backgroundColor) < 4.5) bad.push('text contrast');
  if ((stack || S) && !m.wide) { const card = F.right - 14; if (Math.abs(edge - card) > 1.6) bad.push('right edge ' + (edge - card).toFixed(1)); }
  for (const e of S ? [h1] : [h1, ed]) for (const t of [face, { left: svg.left + 2, right: svg.right, top: svg.top, bottom: svg.bottom }]) for (const r of tw(e).getClientRects()) if (r.right > t.left - 3 && r.bottom > t.top + 1 && r.top < t.bottom - 1) bad.push('text touches a button: ' + e.className);
  return { ...out, stack, title: lines(h1), line: S ? 1 : lines(ed), lineW: S ? Math.round([...ed.children].at(-1).getBoundingClientRect().right - box(ed).left) : Math.round(tw(ed).getBoundingClientRect().width), size: getComputedStyle(h1).fontSize, head: Math.round(head.height), start: start && Math.round(start.top - F.top - 1), effective: start && Math.round(start.top - F.top - 1 - 16), tap: [go, th].map(r => `${Math.round(r.width)}x${Math.round(r.height)}`).join(' '), gap: Math.round(Math.min(face.left, svg.left) - Math.max(right(h1), right(ed))) };
}));
test('fits', async browser => {
  const page = await open(browser), all = [];
  for (const look of ['light', 'dark']) for (const lang of ['vi', 'en', 'es']) for (const width of ['320', '360', '384', '412']) { await put(page, { look, lang, width, screen: 'home' }); for (const x of await measure(page)) if (x.at !== 'card' || width === '320') all.push({ look, lang, ...x }); for (const screen of ['test', 'first']) { await put(page, { screen }); for (const x of await measure(page)) if (x.bad.length) all.push({ look, lang, screen, ...x }); } }
  save('fits', rows(all.filter(x => x.look === 'light' && x.at !== 'desk'))); save('bad', rows(all.filter(x => x.bad.length)));
});
test('today', async browser => { const c = await browser.newContext(), page = await c.newPage(), all = []; for (const lang of ['vi', 'en', 'es']) for (const width of [320, 360, 384, 412]) { await page.setViewportSize({ width, height: 740 }); await page.goto(pageOf(lang)); await page.evaluate(() => document.fonts.ready.then(() => 1)); all.push(await page.evaluate(() => [innerWidth, document.documentElement.lang, Math.round(document.querySelector('header h1').offsetHeight / parseFloat(getComputedStyle(document.querySelector('header h1')).lineHeight)) + ' title lines', document.querySelector('.edition').offsetHeight + ' small line', document.querySelector('header').offsetHeight, ...['#go-lang', '#go-theme'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return `${r.width}x${r.height}`; })].join(' '))); } await page.evaluate(() => document.querySelector('#go-rand').click()); all.push('test ' + await page.evaluate(() => document.querySelector('header').offsetHeight)); save('today', all); });
test('every timer', async browser => { const page = await open(browser), all = []; for (const p of ['2', '4', '6', '8', '10', '15']) { await page.locator(`[data-set=pace] [data-v="${p}"]`).click(); all.push([p, await page.evaluate(() => [mocks[0].slot.stand, mocks[6].slot.stand, document.getElementById('pace-name').textContent])]); expect(all.at(-1)[1][0]).toBe(p * 1000); expect(all.at(-1)[1][1]).toBe(4000); } });
test('page itself', async browser => { const page = await open(browser), all = []; for (const width of [320, 360, 384, 412, 760, 1000, 1280]) for (const screen of ['home', 'first']) { await page.setViewportSize({ width, height: 800 }); await page.reload(); await put(page, { width: '384', screen }); all.push([width, await page.evaluate(w => document.documentElement.scrollWidth - w, width)]); } save('page', all); expect(all.filter(x => x[1] > 0)).toEqual([]); });
const on = (page, i) => page.evaluate(i => { const s = mocks[i].view.querySelector('.slot'); return { name: [...s.children].filter(x => x.classList.contains('on')).map(x => x.textContent).join('+'), run: s.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length }; }, i);
const watch = async (page, i, ms) => { const t0 = Date.now(), log = []; while (Date.now() - t0 < ms) { log.push({ t: Date.now() - t0, ...(await on(page, i)) }); await page.waitForTimeout(100); } return log; };
test('moves', async browser => {
  const page = await open(browser);
  await put(page, { still: true });
  for (const [i, n] of ['w320', 'w360', 'w384', 'w412'].entries()) { await page.locator('#' + n).evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(200);
    // each button answers all over its area, up to the edges
    for (const sel of ['#go-lang', '#go-theme']) { const r = await page.locator(`#${n} ${sel}`).boundingBox(); for (const [x, y] of [[5, 5], [5, r.height - 5], [r.width - 5, 5], [r.width / 2, r.height - 2]]) expect(await page.evaluate(([i, x, y, sel]) => !!mocks[i].view.elementFromPoint(x, y)?.closest(sel), [i, r.x + x, r.y + y, sel]), `${n} ${sel} ${x} ${y}`).toBe(true); }
    await page.locator(`#${n} #go-lang`).click(); await expect(page.locator(`#${n} #lang-list`)).toBeVisible(); await page.locator(`#${n}`).screenshot({ path: `review/out/list-${n}.png` }); await page.keyboard.press('Escape');
    await page.locator(`#${n} .link`).click(); await expect(page.locator('#full-name')).toHaveText(`Full page: ${n.slice(1)} px`); }
  await page.locator('#w360').evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.locator('#w360 #go-lang').click(); await page.locator('#w360 #lang-list [data-lang=en]').click(); await expect(page.locator('#w320 h1')).toHaveText('DMV Written Test Practice');
});
test('keeps the time', async browser => {
  const page = await open(browser, { viewport: { width: 1280, height: 1000 } }), log = []; const t0 = Date.now(); await page.evaluate(() => document.getElementById('again').click());
  while (Date.now() - t0 < 36000) { log.push({ t: Date.now() - t0, all: await page.evaluate(() => mocks.slice(6).map(m => { const s = m.view.querySelector('.slot'); return s.getAnimations({ subtree: true }).some(a => a.playState === 'running') ? '' : s.querySelector('.on').textContent; })) }); await page.waitForTimeout(80); }
  const out = [4, 6, 8, 10].map((p, i) => { const runs = []; for (const x of log) { const n = x.all[i], l = runs.at(-1); if (l?.n === n) l.to = x.t; else runs.push({ n, from: x.t, to: x.t }); } return { p, stands: runs.filter(x => x.n).slice(1, -1).map(x => (x.to - x.from) / 1000), rolls: runs.filter(x => !x.n).slice(0, -1).map(x => (x.to - x.from) / 1000), order: runs.filter(x => x.n).map(x => x.n).slice(0, 4).join() }; });
  save('stands', out.map(x => JSON.stringify(x))); for (const x of out) { expect(x.stands.length).toBeGreaterThan(1); for (const s of x.stands) expect(Math.abs(s - x.p), JSON.stringify(x)).toBeLessThan(.4); expect(x.order).toBe('Tiếng Việt,English,Español,Tiếng Việt'); }
});
const still = async (page, i, ms) => { const log = await watch(page, i, ms); expect(log.filter(x => x.run).length).toBe(0); expect(new Set(log.map(x => x.name)).size).toBe(1); return log[0].name; };
const moves = async (page, i, ms) => expect((await watch(page, i, ms)).filter(x => x.run).length).toBeGreaterThan(0);
test('tap stops it', async browser => {
  const page = await open(browser); await page.locator('[data-set=pace] [data-v="2"]').click(); await page.locator('#w360').evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await moves(page, 1, 4000);
  await page.locator('#w360 #go-lang').click(); await page.waitForTimeout(1100); expect(await still(page, 1, 5000)).toBe('Tiếng Việt'); await page.locator('h1').first().click(); await expect(page.locator('#w360 #lang-list')).toBeHidden(); await still(page, 1, 5000);
  await page.locator('#w360 #go-lang').click(); await page.locator('#w360 #lang-list [data-lang=en]').click(); expect(await still(page, 1, 5000)).toBe('English'); await page.locator('#again').click(); await page.locator('#w360').evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await moves(page, 1, 5000);
});
test('waits out of sight', async browser => {
  const page = await open(browser); await page.locator('[data-set=pace] [data-v="2"]').click(); await page.locator('#w360').evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await moves(page, 1, 4000);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await page.waitForTimeout(1100); await still(page, 1, 5000);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await moves(page, 1, 5000);
  await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' })); await page.waitForTimeout(1200); await still(page, 1, 5000); await page.locator('#w360').evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await moves(page, 1, 5000);
});
test('stands still', async browser => { for (const [o, s] of [[{ reducedMotion: 'reduce' }, {}], [{}, { screen: 'test' }], [{}, { screen: 'first' }]]) { const page = await open(browser, o); await put(page, s); await page.locator('#phone').scrollIntoViewIfNeeded(); const log = await watch(page, 4, 7000); expect(log.filter(x => x.run).length, JSON.stringify([o, s])).toBe(0); } });
test('pictures', async browser => {
  const page = await open(browser, { deviceScaleFactor: 2 }); await put(page, { still: true });
  for (const look of ['light', 'dark']) for (const lang of ['vi', 'en', 'es']) { await put(page, { look, lang }); await page.locator('#cards').screenshot({ path: `review/out/cards-${lang}-${look}.png` }); if (lang === 'vi') await page.locator('#side').screenshot({ path: `review/out/side-${look}.png` }); }
  for (const look of ['light', 'dark']) { await put(page, { lang: 'vi', width: '384', look }); for (const screen of ['home', 'test', 'first']) { await put(page, { screen }); await page.locator('#phone').screenshot({ path: `review/out/${screen}-${look}.png` }); if (screen === 'home') await page.locator('#desk').screenshot({ path: `review/out/desk-${look}.png` }); } }
  const z = await open(browser, { deviceScaleFactor: 3 }); await put(z, { still: true }); for (const look of ['light', 'dark']) for (const [lang, n, width] of [['vi', 'w384', 384], ['en', 'w360', 360], ['es', 'w320', 320], ['es', 'w412', 412]]) { await put(z, { lang, look }); const b = await z.locator(`#${n} .frame`).boundingBox(); await z.screenshot({ path: `review/out/zoom-${look}-${lang}-${width}.png`, clip: { x: b.x, y: b.y, width: width + 2, height: 118 }, fullPage: true }); }
  const p = await open(browser, { viewport: { width: 384, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await p.screenshot({ path: 'review/out/phone-top.png', fullPage: true });
});
