// TEMPORARY, taken off the branch when the mockup is done: checks and pictures of the language button mockup, round 3.
import { expect, test as base } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pageOf } from '../tests/lib/app.mjs';
const FILE = 'file://' + resolve('review/language-banner/round3.html');
mkdirSync('review/out', { recursive: true });
const save = (name, o) => writeFileSync(`review/out/${name}.json`, JSON.stringify(o, null, 1)), rows = a => a.map(x => JSON.stringify(x));
const test = (name, fn) => base(name, async ({ browser }) => { base.setTimeout(240000); const f = name.replaceAll(' ', '-'); try { await fn(browser); save('ok-' + f, 1); } catch (e) { save('fail-' + f, e.message); } });
const open = async (browser, o = {}) => { const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...o }), page = await c.newPage(); await page.goto(FILE); await page.evaluate(() => document.fonts.ready.then(() => 1)); return page; };
const put = (page, o) => page.evaluate(o => { for (const [k, v] of Object.entries(o)) set(k, v); }, o);
const measure = page => page.evaluate(() => mocks.filter(m => m.host.checkVisibility()).map(m => {
  m.host.style.zoom = 1;
  const q = s => m.view.querySelector(s), box = e => e.getBoundingClientRect(), F = box(m.host), bad = [], tw = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, mid = r => (r.top + r.bottom) / 2;
  const b = q('.body'); if (b.scrollWidth > b.clientWidth) bad.push('sideways ' + b.scrollWidth);
  for (const n of q('.slot').children) if (tw(n).width > box(q('.slot')).width + .5) bad.push('name cut: ' + n.textContent);
  const out = { at: m.glance ? 'glance' : m.wide ? 'desk' : 'phone', w: m.width || state.width, bad };
  if (q('.picker')) return out;
  const h1 = q('header h1'), lines = e => e.checkVisibility() ? Math.round(box(e).height / parseFloat(getComputedStyle(e).lineHeight)) : 0;
  const go = box(q('#go-lang')), th = box(q('#go-theme')), face = box(q('.face')), moon = box(q('#go-theme svg')), stack = !!q('.stack'), left = h1.checkVisibility() ? tw(h1) : box(q('.hback')), ed = h1.checkVisibility() ? tw(q('.edition')) : left;
  if (go.height < 44 || th.height < 44 || go.width < 44 || th.width < 44) bad.push(`tap ${go.width}x${go.height} ${th.width}x${th.height}`);
  if (stack ? go.bottom > th.top + .5 : go.right > th.left + .5) bad.push('tap areas overlap');
  if (!stack && Math.abs(mid(face) - mid(moon)) > 1) bad.push('middle'); if (th.right > F.right + .5) bad.push('moon leaves');
  if (Math.max(left.right, ed.right) > face.left - 2) bad.push('title touches');
  const next = q('.start, .qhead'), head = box(q('header')); if (next && th.bottom > box(next).top + .5) bad.push('tap area over the page'); if (th.bottom > head.bottom + 8.5) bad.push(`tap area ${th.bottom - head.bottom} below header`);
  return { ...out, stack, title: lines(h1), edition: lines(q('.edition')), size: getComputedStyle(h1).fontSize, titleW: Math.round(left.width), gap: Math.round(face.left - Math.max(left.right, ed.right)), head: Math.round(head.height), tap: [go, th].map(r => `${Math.round(r.width)}x${Math.round(r.height)}`).join(' '), face: `${face.width.toFixed(1)}x${face.height.toFixed(1)}`, border: getComputedStyle(q('.face')).borderTopWidth, faceMid: +(mid(face) - F.top).toFixed(1), titleMid: +(mid(left) - F.top).toFixed(1), moonMid: +(mid(moon) - F.top).toFixed(1) };
}));
test('fits', async browser => {
  const page = await open(browser), all = [];
  for (const look of ['light', 'dark']) for (const lang of ['vi', 'en', 'es']) {
    await put(page, { look, lang, screen: 'home' }); for (const x of await measure(page)) if (x.at !== 'phone') all.push({ look, lang, ...x });
    for (const width of ['320', '360', '384', '412']) for (const screen of ['home', 'test', 'first']) { await put(page, { width, screen }); for (const x of await measure(page)) if (x.at === 'phone' && (screen === 'test' || x.bad.length)) all.push({ look, lang, screen, ...x }); }
    await put(page, { width: '360', screen: 'test', testStack: true }); for (const x of await measure(page)) if (x.at === 'phone') all.push({ look, lang, screen: 'test stacked', ...x }); await put(page, { testStack: false });
  }
  save('fits', rows(all.filter(x => x.look === 'light'))); save('bad', rows(all.filter(x => x.bad.length)));
});
// From which width each layout keeps the title on one line, pixel by pixel.
test('widths', async browser => {
  const page = await open(browser), all = {};
  for (const lang of ['vi', 'en', 'es']) { await put(page, { lang }); all[lang] = await page.evaluate(() => {
    const m = mocks[0], shell = () => m.view.querySelector('.shell'), one = () => { const h = m.view.querySelector('h1'), e = m.view.querySelector('.edition'), n = x => Math.round(x.offsetHeight / parseFloat(getComputedStyle(x).lineHeight)); return n(h) === 1 && n(e) === 1; }, from = (cls, size) => { shell().className = 'shell glance' + cls; m.view.querySelector('h1').style.fontSize = size || ''; for (let w = 300; w < 480; w++) { m.host.style.width = w + 'px'; if (one()) return w; } };
    m.host.style.zoom = 1; return { stack: from(' stack center'), stackSizeOfToday: from(' stack center', m.view.querySelector('h1').classList.contains('long') ? '1.28rem' : '1.5rem'), row: from('') };
  }); }
  save('widths', all);
});
test('today', async browser => { const c = await browser.newContext(), page = await c.newPage(), all = []; for (const lang of ['vi', 'en']) for (const width of [320, 360, 384, 412]) { await page.setViewportSize({ width, height: 740 }); await page.goto(pageOf(lang)); await page.evaluate(() => document.fonts.ready.then(() => 1)); all.push(await page.evaluate(() => [innerWidth, document.title.slice(0, 12), document.querySelector('header').offsetHeight, ...['#go-lang', '#go-theme'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return `${r.width}x${r.height}`; })].join(' '))); } await page.evaluate(() => document.querySelector('#go-rand').click()); all.push('test ' + await page.evaluate(() => document.querySelector('header').offsetHeight)); save('today', all); });
test('page itself', async browser => { const page = await open(browser), all = []; for (const width of [320, 360, 384, 412, 760, 1000, 1280]) for (const screen of ['home', 'first']) { await page.setViewportSize({ width, height: 800 }); await page.reload(); await put(page, { width: '412', screen }); all.push([width, await page.evaluate(w => document.documentElement.scrollWidth - w, width)]); } save('page', all); expect(all.filter(x => x[1] > 0)).toEqual([]); });
const on = (page, i) => page.evaluate(i => { const s = mocks[i].view.querySelector('.slot'); return { name: [...s.children].filter(x => x.classList.contains('on')).map(x => x.textContent).join('+'), run: s.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length }; }, i);
const watch = async (page, i, ms) => { const t0 = Date.now(), log = []; while (Date.now() - t0 < ms) { log.push({ t: Date.now() - t0, ...(await on(page, i)) }); await page.waitForTimeout(100); } return log; };
test('moves', async browser => {
  const page = await open(browser), rest = await watch(page, 1, 17000), last = rest.filter(x => x.run).at(-1).t; expect(rest.at(-1).name).toBe('Tiếng Việt'); expect(last).toBeLessThan(13500); expect(new Set(rest.filter(x => !x.run).map(x => x.name)).size).toBe(3);
  await put(page, { after: 'go' }); const go = await watch(page, 1, 22000); expect(go.filter(x => x.run).at(-1).t).toBeGreaterThan(16000);
  await page.locator('#w360 #go-lang').click(); await expect(page.locator('#w360 #lang-list')).toBeVisible(); await page.waitForTimeout(1000); await page.locator('#w360').screenshot({ path: 'review/out/list-open.png' }); await page.keyboard.press('Escape'); expect((await watch(page, 1, 7000)).every(x => !x.run)).toBe(true);
  // both buttons answer where they are drawn, at the very edge of their areas too
  for (const [sel, dy] of [['#go-lang', 2], ['#go-theme', 42]]) { const r = await page.locator(`#w360 ${sel}`).boundingBox(); expect(await page.evaluate(([x, y, sel]) => !!mocks[1].view.elementFromPoint(x, y)?.closest(sel), [r.x + r.width / 2, r.y + dy, sel])).toBe(true); }
  await page.locator('#w360 #go-theme').click(); await expect(page.locator('html')).toHaveAttribute('data-look', 'dark');
  await page.locator('#still').check(); expect((await watch(page, 0, 5000)).every(x => !x.run)).toBe(true); save('moves', { last });
});
test('pictures', async browser => {
  const page = await open(browser, { deviceScaleFactor: 2 });
  await put(page, { still: true });
  for (const side of ['center', 'end']) for (const lang of ['vi', 'en', 'es']) { await put(page, { side, lang }); if (side === 'center' || lang === 'vi') await page.locator('#cards').screenshot({ path: `review/out/cards-${lang}-${side}.png` }); }
  await put(page, { side: 'center', lang: 'es', look: 'dark' }); await page.locator('#cards').screenshot({ path: 'review/out/cards-es-dark.png' });
  await put(page, { lang: 'vi', look: 'light' }); for (const screen of ['home', 'test', 'first']) { await put(page, { screen }); await page.locator('#full').screenshot({ path: `review/out/full-${screen}.png` }); }
  await put(page, { screen: 'test', testStack: true }); await page.locator('#phone').screenshot({ path: 'review/out/test-stacked.png' });
  const z = await open(browser, { deviceScaleFactor: 4 }); await put(z, { still: true }); for (const w of ['360', '412']) { const b = await z.locator(`#w${w} header`).boundingBox(); await z.screenshot({ path: `review/out/zoom-${w}.png`, clip: { x: b.x + b.width - 150, y: b.y, width: 150, height: b.height + 8 }, fullPage: true }); }
  const p = await open(browser, { viewport: { width: 384, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await p.screenshot({ path: 'review/out/phone-top.png' });
});
