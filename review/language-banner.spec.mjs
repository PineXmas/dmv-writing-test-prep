// TEMPORARY, taken off the branch when the mockup is done: checks and pictures of the language banner mockup.
import { expect, test as base } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pageOf } from '../tests/lib/app.mjs';
const FILE = 'file://' + resolve('review/language-banner/index.html');
mkdirSync('review/out', { recursive: true });
const save = (name, o) => writeFileSync(`review/out/${name}.json`, JSON.stringify(o, null, 1));
// A failure is written down, so the pictures still come out.
const test = Object.assign((name, fn) => base(name, name === 'reduced motion from the device' || name === 'pictures' ? async ({ browser }) => guard(name, () => fn({ browser })) : async ({ page }) => guard(name, () => fn({ page }))), {});
const guard = async (name, run) => { base.setTimeout(240000); try { await run(); save(`ok-${name.replaceAll(' ', '-')}`, 1); } catch (e) { save(`fail-${name.replaceAll(' ', '-')}`, e.message); } };
const open = async (page, more = true) => { await page.goto(FILE); await page.evaluate(() => document.fonts.ready.then(() => 1)); if (more) await page.evaluate(() => { document.getElementById('more').open = true; }); };
const put = (page, o) => page.evaluate(o => { for (const [k, v] of Object.entries(o)) set(k, v); }, o);
// Everything inside one frame, measured at its real size (zoom 1).
const measure = page => page.evaluate(() => mocks.filter(f => f.figure.checkVisibility()).map(f => {
  f.host.style.zoom = 1;
  const v = f.view, q = s => v.querySelector(s), box = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; }, F = box(f.host);
  const h1 = q('header h1'), ed = q('.edition'), lines = e => e.checkVisibility() ? Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)) : 0;
  const bad = [], tw = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  const parts = [...q('header .wrap').children].filter(e => e.checkVisibility() && e.id !== 'lang-list');
  parts.forEach((a, i) => { const A = box(a); if (A.l < F.l - .5 || A.r > F.r + .5) bad.push('header part leaves the frame: ' + (a.id || a.className)); const B = parts[i + 1] && box(parts[i + 1]); if (B && A.r > B.l + .5) bad.push(`overlap ${a.id || a.className} / ${parts[i + 1].id || parts[i + 1].className}`); });
  for (const e of v.querySelectorAll('header *, .offer *, .langs *, nav *, main *')) {
    if (!e.checkVisibility({ visibilityProperty: true }) || e.closest('#lang-list, svg') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const r = tw(e), p = (e.closest('.slot, button, .offer, header') || f.host).getBoundingClientRect();
    if (r.left < F.l - .5 || r.right > F.r + .5) bad.push('text leaves the frame: ' + e.textContent);
    if (r.left < p.left - 1 || r.right > p.right + 1) bad.push('text leaves its box: ' + e.textContent);
  }
  const s = q('.slot'); if (s) for (const n of s.children) if (tw(n).width > box(s).w + .5) bad.push('name cut: ' + n.textContent);
  const body = q('.body'); if (body.scrollWidth > body.clientWidth) bad.push('sideways ' + body.scrollWidth);
  const taps = [...v.querySelectorAll('header button, .langs button, .offer button')].filter(e => e.checkVisibility()).map(e => { const b = box(e); return [e.id || e.textContent.trim() || e.className, Math.round(b.w), Math.round(b.h)]; });
  taps.forEach(([n, w, h]) => { if (w < 44 || h < 44 && !/hback|‹/.test(n)) bad.push(`small tap ${n} ${w}x${h}`); });
  const go = q('#go-lang'), th = q('#go-theme');
  return { idea: f.idea, wide: f.wide, title: lines(h1), edition: lines(ed), room: Math.round(box(q('.brand')).w), titleWidth: Math.round(tw(h1).width), header: Math.round(box(q('header')).h), start: q('.start') ? Math.round(box(q('.start')).t - F.t) : 0, over: body.scrollHeight - body.clientHeight, slot: s ? Math.round(box(s).w) : 0, globe: Math.round(box(go).w), icons: [go, th].map(e => Math.round(box(e.querySelector('svg')).t - F.t)), bad };
}));

test('fits', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); await open(page); const all = [];
  for (const look of ['light', 'dark']) for (const screen of ['home', 'test']) for (const width of ['320', '360', '375', '384', '412']) for (const lang of ['vi', 'en', 'es']) for (const device of lang === 'vi' ? ['en', 'es'] : [lang === 'en' ? 'es' : 'vi']) {
    await put(page, { look, screen, width, lang, device });
    for (const m of await measure(page)) if (look === 'light' || m.bad.length) all.push({ look, screen, width, lang, device, ...m });
  }
  save('fits', all.map(x => JSON.stringify(x)));
  save('bad', all.filter(x => x.bad.length).map(x => JSON.stringify(x)));
});
// The app itself today, to compare with: the header of the built page at the same widths.
test('app today', async ({ page }) => {
  const all = [];
  for (const lang of ['vi', 'en', 'es']) for (const width of [320, 360, 375, 384, 390, 412, 1280]) {
    await page.setViewportSize({ width, height: 740 }); await page.goto(pageOf(lang === 'es' ? 'en' : lang)); await page.evaluate(() => document.fonts.ready.then(() => 1));
    all.push(await page.evaluate(([lang, width]) => {
      const h = document.querySelector('header h1'), e = document.querySelector('.edition');
      if (lang === 'es') { h.textContent = 'Práctica del examen DMV'; e.textContent = 'Clase C, español. Manual del DMV 2025'; }
      const n = x => Math.round(x.getBoundingClientRect().height / parseFloat(getComputedStyle(x).lineHeight)), r = document.createRange(); r.selectNodeContents(h);
      return JSON.stringify({ lang, width, title: n(h), edition: n(e), room: Math.round(h.parentElement.getBoundingClientRect().width), titleWidth: Math.round(r.getBoundingClientRect().width), header: Math.round(document.querySelector('header').getBoundingClientRect().height), start: Math.round(document.querySelector('.start').getBoundingClientRect().top), globe: Math.round(document.querySelector('#go-lang').getBoundingClientRect().left) });
    }, [lang, width]));
  }
  save('app-today', all);
});
test('page itself', async ({ page }) => {
  const all = [];
  for (const width of [320, 360, 384, 412, 760, 1000, 1280]) { await page.setViewportSize({ width, height: 800 }); await open(page); for (const w of ['320', '360', '384', '412']) { await put(page, { width: w }); all.push(await page.evaluate(([width, w]) => ({ width, w, over: document.documentElement.scrollWidth - width, zoom: mocks.slice(0, 2).map(f => f.host.style.zoom) }), [width, w])); } }
  save('page', all.map(x => JSON.stringify(x))); expect(all.filter(x => x.over > 0)).toEqual([]);
});
const on = (page, i) => page.evaluate(i => { const s = mocks[i].view.querySelector('.slot'); return { name: [...s.children].filter(x => x.classList.contains('on')).map(x => x.textContent), running: s.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length }; }, i);
test('moves', async ({ page }) => {
  await open(page); const log = [], t0 = Date.now();
  await page.locator('#B').scrollIntoViewIfNeeded();
  const b0 = Date.now(); while (Date.now() - b0 < 9000) { log.push({ t: Date.now() - b0, a: await on(page, 0), b: await on(page, 2) }); await page.waitForTimeout(120); }
  save('moves', log.map(x => JSON.stringify(x)));
  const last = Math.max(...log.filter(x => x.b.running).map(x => x.t)); expect(last).toBeLessThan(5000);
  expect(new Set(log.flatMap(x => x.b.name)).size).toBe(3); expect(log.at(-1).b.name).toEqual(['Tiếng Việt']);
  expect(new Set(log.filter(x => x.t > 5000).flatMap(x => x.a.name)).size).toBeGreaterThan(1);
  // a tap on A opens the list and stops it for good
  await page.locator('#A .phone #go-lang').click(); await expect(page.locator('#A .phone #lang-list')).toBeVisible(); await page.waitForTimeout(700);
  await page.screenshot({ path: 'review/out/A-list-open.png' });
  await page.keyboard.press('Escape'); const after = []; for (let i = 0; i < 25; i++) { after.push(await on(page, 0)); await page.waitForTimeout(150); }
  expect(after.every(x => x.running === 0 && x.name.join() === 'Tiếng Việt')).toBe(true);
  // the list switches; D's bar goes after a tap; reduced motion stops everything
  await page.locator('#C .phone .langs button[data-lang=es]').click(); await expect(page.locator('#A .phone header h1')).toHaveText('Práctica del examen DMV');
  await expect(page.locator('#D .phone .offer')).toBeVisible(); await page.locator('#D .phone .offer .btn').click(); await expect(page.locator('#D .phone .offer')).toHaveCount(0);
  await expect(page.locator('#A .phone header h1')).toHaveText('DMV Written Test Practice');
  await page.locator('#still').check(); const still = []; for (let i = 0; i < 25; i++) { still.push(await on(page, 0), await on(page, 2)); await page.waitForTimeout(120); } expect(still.every(x => x.running === 0 && x.name.join() === 'English')).toBe(true);
});
test('reduced motion from the device', async ({ browser }) => {
  const c = await browser.newContext({ reducedMotion: 'reduce', colorScheme: 'dark' }), page = await c.newPage(); await open(page);
  await expect(page.locator('#still')).toBeChecked(); expect(await page.evaluate(() => document.documentElement.dataset.look)).toBe('dark'); await page.waitForTimeout(4000); expect((await on(page, 0)).running).toBe(0); await c.close();
});
test('pictures', async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1.5 }), page = await c.newPage(); await open(page);
  for (const id of ['A', 'B', 'C', 'D']) await page.locator('#' + id).screenshot({ path: `review/out/idea-${id}.png` });
  await put(page, { look: 'dark', lang: 'es', device: 'en', width: '320' }); await page.waitForTimeout(300); await page.screenshot({ path: 'review/out/dark-es-320.png', fullPage: true });
  await put(page, { look: 'light', lang: 'en', device: 'es', width: '412' }); await page.waitForTimeout(300); await page.screenshot({ path: 'review/out/light-en-412.png', fullPage: true });
  await put(page, { screen: 'test', lang: 'vi', width: '360' }); await page.locator('#A').screenshot({ path: 'review/out/test-screen.png' });
  const p = await browser.newContext({ viewport: { width: 384, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), m = await p.newPage(); await open(m, false); await m.screenshot({ path: 'review/out/phone-page.png' });
  for (const id of ['B', 'D']) { await m.locator('#' + id).scrollIntoViewIfNeeded(); await m.evaluate(id => document.getElementById(id).scrollIntoView(), id); await m.waitForTimeout(id === 'B' ? 1300 : 200); await m.screenshot({ path: `review/out/phone-page-${id}.png` }); }
  // A in mid-slide, enlarged
  await put(page, { screen: 'home' }); const t = page.locator('#A .phone header'); await page.waitForTimeout(1720); await t.screenshot({ path: 'review/out/A-mid-slide.png' });
});
