// TEMPORARY, taken off the branch when the mockup is done: checks and pictures of the language button mockup, round 2.
import { expect, test as base } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const FILE = 'file://' + resolve('review/language-banner/round2.html');
mkdirSync('review/out', { recursive: true });
const save = (name, o) => writeFileSync(`review/out/${name}.json`, JSON.stringify(o, null, 1)), rows = a => a.map(x => JSON.stringify(x));
const test = (name, fn) => base(name, async ({ browser }) => { base.setTimeout(240000); const f = name.replaceAll(' ', '-'); try { await fn(browser); save('ok-' + f, 1); } catch (e) { save('fail-' + f, e.message); } });
const open = async (browser, o = {}) => { const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...o }), page = await c.newPage(); await page.goto(FILE); await page.evaluate(() => document.fonts.ready.then(() => 1)); return page; };
const put = (page, o) => page.evaluate(o => { for (const [k, v] of Object.entries(o)) set(k, v); }, o);
const measure = page => page.evaluate(() => mocks.filter(m => m.host.checkVisibility()).map(m => {
  m.host.style.zoom = 1;
  const q = s => m.view.querySelector(s), box = e => e.getBoundingClientRect(), F = box(m.host), bad = [], tw = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, mid = r => (r.top + r.bottom) / 2;
  const s = q('.slot'); for (const n of s.children) { if (tw(n).width > box(s).width + .5) bad.push('name cut: ' + n.textContent); }
  const out = { kind: m.kind || state.pick, at: m.glance ? 'glance' : m.wide ? 'desk' : 'phone', bad };
  const b = q('.body'); if (b.scrollWidth > b.clientWidth) bad.push('sideways ' + b.scrollWidth);
  if (q('.picker')) return { ...out, over: b.scrollHeight - b.clientHeight };
  const h1 = q('header h1'), ed = q('.edition'), lines = e => e.checkVisibility() ? Math.round(box(e).height / parseFloat(getComputedStyle(e).lineHeight)) : 0;
  const go = box(q('#go-lang')), th = box(q('#go-theme')), left = box(h1.checkVisibility() ? q('.brand') : q('.hback'));
  if (left.right > go.left + .5) bad.push('title over button'); if (go.right > th.left + .5) bad.push('button over moon'); if (th.right > F.right + .5) bad.push('moon leaves');
  if (go.height < th.height || go.width < 44 || th.width < 44) bad.push(`tap ${go.width}x${go.height} / ${th.width}x${th.height}`);
  const face = box(q('.face')), on = q('.slot > .on'), moon = box(q('#go-theme svg'));
  if (Math.abs(mid(face) - mid(moon)) > 1) bad.push(`middle ${(mid(face) - mid(moon)).toFixed(1)}`);
  if (face.left < go.left - .5 || face.right > go.right + .5) bad.push('face leaves its button');
  return { ...out, title: lines(h1), edition: lines(ed), head: Math.round(box(q('header')).height), tap: [go, th].map(r => `${Math.round(r.width)}x${Math.round(r.height)}`).join(' '), face: `${face.width.toFixed(1)}x${face.height.toFixed(1)}`, gap: Math.round(moon.left - face.right), room: Math.round(go.left - left.left) };
}));
test('fits', async browser => {
  const page = await open(browser), all = [];
  for (const look of ['light', 'dark']) for (const lang of ['vi', 'en', 'es']) for (const width of ['320', '360', '375', '384', '412']) {
    await put(page, { look, lang, width, screen: 'home', pick: 'B1' });
    for (const x of await measure(page)) if (x.at === 'glance' || x.bad.length) all.push({ look, lang, width, ...x });
    for (const pick of ['B1', 'B3', 'B5', 'B6', 'B7', 'B8']) for (const screen of ['home', 'test', 'first']) { await put(page, { pick, screen }); for (const x of await measure(page)) if (x.at !== 'glance' && (x.bad.length || x.over > 0 && screen === 'first')) all.push({ look, lang, width, screen, ...x }); }
  }
  save('fits', rows(all.filter(x => x.look === 'light'))); save('bad', rows(all.filter(x => x.bad.length)));
});
test('page itself', async browser => {
  const page = await open(browser), all = [];
  for (const width of [320, 360, 384, 412, 760, 1000, 1280]) for (const w of ['320', '412']) for (const screen of ['home', 'first']) { await page.setViewportSize({ width, height: 800 }); await page.reload(); await put(page, { width: w, screen }); all.push(await page.evaluate(([width, w]) => ({ width, w, over: document.documentElement.scrollWidth - width }), [width, w])); }
  save('page', rows(all)); expect(all.filter(x => x.over > 0)).toEqual([]);
});
const on = (page, i) => page.evaluate(i => { const s = mocks[i].view.querySelector('.slot'); return { name: [...s.children].filter(x => x.classList.contains('on')).map(x => x.textContent).join('+'), run: s.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length }; }, i);
const watch = async (page, i, ms) => { const t0 = Date.now(), log = []; while (Date.now() - t0 < ms) { log.push({ t: Date.now() - t0, ...(await on(page, i)) }); await page.waitForTimeout(100); } return log; };
test('moves', async browser => {
  const page = await open(browser, { viewport: { width: 1280, height: 1000 } }), all = {};
  for (const change of ['slide', 'fade', 'roll']) { await put(page, { pace: '2', change, after: 'rest' }); const log = await watch(page, 4, 11000), run = log.filter(x => x.run).map(x => x.t); all[change] = { first: run[0], last: run.at(-1), names: [...new Set(log.map(x => x.name))], end: log.at(-1).name }; expect(new Set(log.filter(x => !x.run).map(x => x.name)).size).toBe(3); expect(log.at(-1).name).toBe('Tiếng Việt'); expect(run.at(-1)).toBeLessThan(9500); }
  await put(page, { pace: '4', change: 'slide' }); const four = await watch(page, 4, 15000); all.four = four.filter(x => x.run).map(x => x.t).at(-1);
  await put(page, { pace: '2', after: 'go' }); const go = await watch(page, 4, 16000); all.go = go.filter(x => x.run).map(x => x.t).at(-1); expect(all.go).toBeGreaterThan(12000);
  await page.locator('#B5 #go-lang').click(); await expect(page.locator('#B5 #lang-list')).toBeVisible(); await page.waitForTimeout(1000); await page.screenshot({ path: 'review/out/list-open.png' }); await page.keyboard.press('Escape');
  const stopped = await watch(page, 4, 7000); expect(stopped.every(x => !x.run && x.name === 'Tiếng Việt')).toBe(true);
  await page.locator('#still').check(); const still = await watch(page, 4, 5000); expect(still.every(x => !x.run)).toBe(true); await page.locator('#still').uncheck();
  await page.locator('#B7 .link').click(); await expect(page.locator('#full-name')).toHaveText(/^B7/); await page.locator('#phone .start').click(); await expect(page.locator('#phone #qpos')).toBeVisible(); expect((await watch(page, 8, 5000)).every(x => !x.run)).toBe(true);
  await page.locator('[data-set=screen] [data-v=first]').click(); await page.locator('#phone label[lang=es]').click(); await expect(page.locator('#B1 h1')).toHaveText('Práctica del examen DMV'); await page.locator('#phone .picker .btn').click(); await expect(page.locator('#phone .start')).toBeVisible();
  save('moves', all);
});
test('pictures', async browser => {
  const page = await open(browser, { deviceScaleFactor: 2 }); await put(page, { pace: '6' });
  await page.locator('#cards').screenshot({ path: 'review/out/cards-vi-360.png' });
  await put(page, { lang: 'en', width: '384' }); await page.locator('#cards').screenshot({ path: 'review/out/cards-en-384.png' });
  await put(page, { lang: 'es', width: '320', look: 'dark' }); await page.locator('#cards').screenshot({ path: 'review/out/cards-es-320-dark.png' });
  await put(page, { lang: 'vi', width: '360', look: 'light' });
  for (const screen of ['home', 'test', 'first', 'name']) { await put(page, screen === 'name' ? { screen: 'first', pick: 'B5' } : { screen }); await page.locator('#full').screenshot({ path: `review/out/full-${screen}.png` }); }
  await put(page, { pick: 'B7', screen: 'home', pace: '2' });
  for (const change of ['slide', 'fade', 'roll']) { await put(page, { change }); await page.locator('#B7').scrollIntoViewIfNeeded(); await page.locator('#again').evaluate(b => b.click()); await page.waitForTimeout(1500); for (const n of [1, 2, 3]) { await page.waitForTimeout(110); await page.screenshot({ path: `review/out/mid-${change}-${n}.png`, clip: await page.locator('#B7 header').boundingBox() }); } }
  const z = await open(browser, { deviceScaleFactor: 4 }); await put(z, { pace: '6' });
  for (let i = 1; i < 9; i++) { const b = await z.locator(`#B${i} header`).boundingBox(); await z.screenshot({ path: `review/out/zoom-B${i}.png`, clip: { x: b.x + 215, y: b.y + (i > 6 ? 0 : 0), width: 146, height: 64 }, fullPage: true }); }
  const p = await open(browser, { viewport: { width: 384, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await p.screenshot({ path: 'review/out/phone-top.png' }); await put(p, { width: '384' }); await p.locator('#B5').evaluate(e => e.scrollIntoView()); await p.screenshot({ path: 'review/out/phone-cards.png' });
});
