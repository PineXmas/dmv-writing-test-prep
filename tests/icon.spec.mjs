// The app icon and its drawings inside the app (docs/specs/icon-in-app.md): where they show, that they never cost the text
// its room, and that every icon file is there.
import { test, expect } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { BUILT, LANG, PAGE, byText, pageOf, tooWide, ui } from './lib/app.mjs';

let errors;
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); await page.emulateMedia({ reducedMotion: 'reduce' }); });
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const phone = () => test.info().project.name === 'phone', fonts = page => page.evaluate(() => document.fonts.ready.then(() => 1));
const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`).click();
const answer = async (page, ok = true) => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % q.options.length}"]`).click(); };
const words = (page, s) => page.evaluate(s => { const r = document.createRange(); r.selectNodeContents(document.querySelector(s)); return { lines: new Set([...r.getClientRects()].map(x => Math.round(x.top))).size, left: r.getBoundingClientRect().left, right: r.getBoundingClientRect().right }; }, s);

test('the icon beside the title: from 460 px, and never at the cost of a second line', async ({ page }) => {
  test.setTimeout(60000); await page.goto(PAGE); await fonts(page);
  const icon = page.locator('.appicon');
  for (const width of phone() ? [320, 360, 384, 399, 400, 412, 430, 459, 460, 480, 520, 700] : [760, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const header = await page.locator('header').boundingBox();
    expect(header.height, `${width}`).toBeLessThanOrEqual(width < 400 ? 91 : 63); // as in 1.32.2
    if (width < 460) { await expect(icon, `${width}`).toBeHidden(); continue; }
    const box = await icon.boundingBox(), title = await words(page, 'header h1'), small = await words(page, '#subtitle');
    expect([box.width, box.height, title.lines, small.lines], `${width}`).toEqual([40, 40, 1, 1]);
    expect(box.x + box.width, `${width}`).toBeLessThan(title.left - 4); expect(await tooWide(page), `${width}`).toEqual([]);
    expect(await icon.evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true);
  }
  for (const v of ['bank', 'nums']) { await tab(page, v); await expect(icon).toBeVisible(); }
  await tab(page, 'home'); await page.locator('#go-rand').click(); await expect(icon).toBeHidden(); // a test stays calm
  await answer(page); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); await expect(icon).toBeHidden();
});

test('the big pencil: both green start buttons have it, no more lines of text than before, and it never touches them', async ({ page }) => {
  test.setTimeout(60000); await page.goto(PAGE); await fonts(page);
  const LINES = { vi: { 320: 2 }, en: { 320: 2, 360: 2 }, es: { 320: 2, 360: 2, 384: 2 } }[LANG]; // of "20 random questions" in 1.32.2, before the pencil; one everywhere else
  for (const width of phone() ? [320, 360, 375, 384, 412, 430] : [760, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const [v, id] of [['home', '#go-rand'], ['nums', '#go-nums']]) {
      await tab(page, v); const at = `${id}, ${width} px`, text = await words(page, `${id} b`), button = await page.locator(id).boundingBox(), pencil = await page.locator(`${id} .pencil use`).boundingBox();
      if (v === 'home' && width !== 375) expect(text.lines, at).toBe(LINES[width] || 1);
      expect(pencil.x, at).toBeGreaterThanOrEqual(text.right + 2); expect(await page.locator(id).evaluate(e => e.querySelectorAll('.ico').length), at).toBe(0);
      // The room for the text is what the play sign left it: 18 px on the left, 72 on the right.
      expect(await page.locator(id).evaluate(e => { const s = getComputedStyle(e); return e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); }), at).toBeCloseTo(button.width - 90, 0);
      if (width >= 360) expect(await tooWide(page), at).toEqual([]);
    }
  }
  await tab(page, 'home');
  await expect(page.locator('#go-custom use')).toHaveAttribute('href', '#i-sliders'); // one pencil on the page
});

test('hills and road: only in free space on a phone, over nothing, and the page never gets longer', async ({ page }) => {
  await page.goto(PAGE); await fonts(page); const hills = page.locator('.hills svg');
  if (!phone()) return expect(hills).toBeHidden();
  const seen = new Set(), check = async what => {
    const box = await page.locator('.hills').boundingBox(), tiles = await page.locator('.split').boundingBox(), shown = await hills.isVisible(); seen.add(shown);
    expect(shown, what).toBe(box.height >= 64); expect(box.y, what).toBeGreaterThanOrEqual(tiles.y + tiles.height);
    const long = () => page.evaluate(() => document.documentElement.scrollHeight), before = await long(), below = await page.locator('#home-sum').boundingBox();
    expect(below.y, what).toBeGreaterThanOrEqual(tiles.y + tiles.height + 15);
    await page.evaluate(() => { document.querySelector('.hills').style.visibility = 'hidden'; document.querySelector('.hills').style.flex = '0 0 12px'; }); expect(await long(), what).toBe(before);
    await page.evaluate(() => { document.querySelector('.hills').style = ''; });
  };
  for (const width of [320, 384, 412]) for (const height of [560, 640, 700, 800, 900]) { await page.setViewportSize({ width, height }); await check(`${width} x ${height}`); }
  expect([...seen].sort()).toEqual([false, true]);
  await page.setViewportSize({ width: 384, height: 800 }); await page.locator('#go-rand').click(); await answer(page); await tab(page, 'home'); await check('with an unfinished test');
  await page.locator('#home-sum summary').click(); await check('Tiến độ open');
});

test('the result: a traffic light shows the green lamp for a pass and the red one for a fail, beside the word', async ({ page }) => {
  for (const [wrong, key, on] of [[0, 'result.pass', 'go'], [20, 'result.fail', 'stop']]) {
    await page.goto(PAGE); await page.locator('#go-rand').click();
    for (let i = 0; i < 20; i++) { await answer(page, i >= wrong); await page.locator('#q-next').click(); }
    const res = page.locator('#r-head .rres'), light = res.locator('.light'); await expect(res).toHaveText(ui(key));
    expect(await light.evaluate(e => { const s = getComputedStyle(e); return [s.getPropertyValue('--go'), s.getPropertyValue('--stop')]; })).toEqual(on === 'go' ? ['1', '0'] : ['0', '1']);
    await expect(light).toHaveAttribute('aria-hidden', 'true'); expect(await tooWide(page)).toEqual([]);
    const [l, ring] = await Promise.all([res, page.locator('#r-head .ring')].map(x => x.boundingBox())); expect(l.x + l.width).toBeLessThanOrEqual(ring.x);
    await tab(page, 'home');
  }
});

test('the marks in the lamps read: white on the middle of each lamp is 3 to 1 or better', async ({ page }) => {
  await page.goto(PAGE);
  const ratios = await page.evaluate(() => ['--lit-ok', '--lit-no'].map(v => {
    const [a, b] = getComputedStyle(document.documentElement).getPropertyValue(v).match(/#\w{6}/g).map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    const [r, g, bl] = a.map((x, i) => { const c = (x + b[i]) / 510; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * bl + 0.05);
  }));
  for (const r of ratios) expect(r).toBeGreaterThanOrEqual(3);
});

test('the language page has the app icon on top', async ({ page }) => {
  await page.goto(pageOf('vi').replace('/vi/', '/')); const icon = page.locator('.bigicon'); await expect(icon).toBeVisible();
  expect(await icon.evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true); expect((await icon.boundingBox()).width).toBe(104); expect(await tooWide(page)).toEqual([]);
});

test('every icon a page, a home screen or the offline copy asks for is there', async ({ page }) => {
  const read = f => readFileSync(resolve('dist', f), 'utf8'), there = (from, href) => expect(existsSync(join(resolve('dist'), dirname(from), href)), `${from}: ${href}`).toBe(true);
  const pages = ['index.html', ...BUILT.map(l => `${l}/index.html`)];
  for (const f of pages) { const links = [...read(f).matchAll(/<(?:link rel="(?:icon|apple-touch-icon)" href|img class="\w+" src)="([^"]+)"/g)].map(m => m[1]); expect(links.length, f).toBe(3); links.forEach(href => there(f, href)); }
  for (const l of BUILT) {
    const { icons } = JSON.parse(read(`${l}/manifest.webmanifest`)); expect(icons.map(i => i.purpose)).toEqual(['any', 'maskable']); icons.forEach(i => there(`${l}/manifest.webmanifest`, i.src));
  }
  const saved = JSON.parse(/const FILES = (\[.*?\]);/.exec(read('sw.js'))[1]); for (const f of ['tab-icon.svg', 'app-icon.svg', 'app-icon-android.svg']) expect(saved).toContain(f);
  for (const f of saved.filter(f => !/^$|\/$/.test(f))) there('sw.js', f);
  const png = readFileSync(resolve('dist/apple-touch-icon.png')); expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([180, 180]);
  // Android cuts its icon to a shape of its own: the pencil and the light stay in the circle of 40% of the width that is never cut.
  await page.setContent(read('app-icon-android.svg'));
  const [far, room] = await page.evaluate(() => {
    const all = document.querySelector('svg'), { x, y, width } = all.viewBox.baseVal, middle = [x + width / 2, y + width / 2], to = all.getScreenCTM().inverse(); let far = 0;
    for (const e of all.querySelectorAll(':scope > g:last-of-type :is(path, rect, circle)')) { const m = to.multiply(e.getScreenCTM()), n = e.getTotalLength(); for (let i = 0; i <= 200; i++) { const p = e.getPointAtLength((n * i) / 200).matrixTransform(m); far = Math.max(far, Math.hypot(p.x - middle[0], p.y - middle[1])); } }
    return [far, width * 0.4];
  });
  expect(far).toBeGreaterThan(30); expect(far).toBeLessThanOrEqual(room);
});
