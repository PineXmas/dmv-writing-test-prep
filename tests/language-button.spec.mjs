// The language button: where it stands, and how the names roll through it (docs/BEHAVIOR.md, Languages). Its list and the
// switch are in language.spec.mjs.
import { test, expect } from '@playwright/test';
import { BUILT, LANG, PAGE, byText, tooWide, ui, wordsOf } from './lib/app.mjs';
import { openSite } from './lib/site.mjs';
import { LANGUAGES } from '../scripts/lib/bank.mjs';

const NAMES = BUILT.map(l => LANGUAGES[l].name), OWN = BUILT.indexOf(LANG), name = steps => NAMES[(OWN + steps) % NAMES.length];
const FIRST = 1500, STANDS = 6000, TAKES = 900;

let errors;
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const button = page => page.locator('#go-lang');
const shows = (page, ...names) => expect(button(page).locator('.on')).toHaveText(names);
const answer = async page => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${q.answer}"]`).click(); };
const tab = v => page => page.locator(`nav.tabs button[data-v="${v}"]`).click();
const toResult = async page => { await page.locator('#go-rand').click(); await answer(page); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); };
// Every page with the title, then the two without it. From Luyện thi.
const TITLED = { home: tab('home'), bank: tab('bank'), nums: tab('nums'), stats: async page => { await tab('home')(page); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click(); }, about: async page => { await tab('home')(page); await page.locator('#go-info2').click(); } };
const OTHERS = { quiz: page => page.locator('#go-rand').click(), result: async page => { await answer(page); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); } };

/* Its place */
const measure = page => page.evaluate(() => {
  const box = s => { const { left, right, top, bottom, width, height } = document.querySelector(s).getBoundingClientRect(); return { left, right, top, bottom, width, height, middle: (top + bottom) / 2 }; };
  const lines = s => { const r = document.createRange(); r.selectNodeContents(document.querySelector(s)); return new Set([...r.getClientRects()].map(x => Math.round(x.top))).size; };
  const words = s => { const r = document.createRange(); r.selectNodeContents(document.querySelector(s)); return r.getBoundingClientRect().right; };
  const go = document.getElementById('go-lang'), g = go.getBoundingClientRect(), shown = !!document.querySelector('header h1').checkVisibility();
  // What answers a tap at the four corners and the edges of the button's tap area.
  const covered = [[5, 5], [g.width - 5, 5], [5, g.height - 5], [g.width - 5, g.height - 5], [g.width / 2, 2], [g.width / 2, g.height - 2]].filter(([x, y]) => !go.contains(document.elementFromPoint(g.left + x, g.top + y)));
  return { face: box('#go-lang .names'), go: box('#go-lang'), theme: box('#go-theme'), header: box('header'), covered, ...(shown && { title: { ...box('header h1'), lines: lines('header h1'), words: words('header h1') }, small: { ...box('#subtitle'), lines: lines('#subtitle') } }) };
});
const WIDTHS = { phone: [320, 360, 384, 399, 400, 412], desktop: [760, 1280] };
test('its place: under 400 px a line of its own under the title, everywhere else left of the sun/moon', async ({ page }, info) => {
  test.setTimeout(90000); await page.emulateMedia({ reducedMotion: 'reduce' });
  const own = page.viewportSize(), fit = async (width, what, third) => {
    const m = await measure(page), at = `${what}, ${width} px: ${JSON.stringify(m)}`;
    for (const b of [m.go, m.theme]) { expect(b.width, at).toBeGreaterThanOrEqual(44); expect(b.height, at).toBeGreaterThanOrEqual(44); }
    expect(m.covered, at).toEqual([]); expect(m.go.right <= m.theme.left + 1 || m.go.top >= m.theme.bottom - 1, `tap areas apart, ${at}`).toBe(true);
    expect(m.theme.right, at).toBeLessThanOrEqual(width); if (width >= 360) expect(await tooWide(page), at).toEqual([]); // 360 is the narrowest phone that every page is made for (page.spec.mjs)
    if (m.title) { expect(m.title.lines, at).toBe(1); expect(m.small.lines, at).toBe(1); expect(m.small.top, at).toBeGreaterThanOrEqual(m.title.bottom - 1); }
    if (third) {
      expect(m.face.top, at).toBeGreaterThanOrEqual(m.small.bottom + 4); expect(Math.abs(m.face.left - m.title.left), at).toBeLessThan(1);
      expect(Math.abs(m.theme.middle - m.title.middle), at).toBeLessThan(3); expect(m.title.words, at).toBeLessThan(m.theme.left + 12); expect(m.header.height, at).toBeLessThanOrEqual(91); expect(m.face.bottom, at).toBeLessThan(m.header.bottom);
    } else {
      expect(Math.abs(m.face.middle - m.theme.middle), at).toBeLessThan(1); expect(m.theme.left - m.go.right, at).toBeLessThanOrEqual(5); expect(m.theme.left, at).toBeGreaterThanOrEqual(m.go.right - 1);
      if (m.title) { expect(m.title.words, at).toBeLessThanOrEqual(m.go.left - 3); expect(m.header.height, at).toBeLessThanOrEqual(63); }
    }
  };
  await page.goto(PAGE); await page.evaluate(() => document.fonts.ready.then(() => 1)); await toResult(page); await tab('home')(page);
  for (const width of WIDTHS[info.project.name]) {
    await page.setViewportSize({ width, height: own.height });
    for (const [what, go] of Object.entries(TITLED)) {
      await go(page); await fit(width, what, width < 400);
      if (what !== 'home') continue;
      await button(page).click(); const [list, face] = await Promise.all(['#lang-list', '#go-lang .names'].map(s => page.locator(s).boundingBox())); // the list opens under the button
      expect(list.y).toBeGreaterThanOrEqual(face.y + face.height); expect(list.y - face.y - face.height).toBeLessThan(16); expect(await tooWide(page)).toEqual([]);
      if (width < 400) expect(Math.abs(list.x - face.x)).toBeLessThan(1); else expect(list.x + list.width).toBeGreaterThanOrEqual(face.x + face.width);
      await page.keyboard.press('Escape');
    }
    await tab('home')(page); for (const [what, go] of Object.entries(OTHERS)) { await go(page); await fit(width, what, false); }
    await tab('home')(page);
  }
});

test('Luyện thi with room to spare: the settings line stays above the tab bar, also with the button on its own line', async ({ page }) => {
  test.skip(page.viewportSize().width > 760); await page.goto(PAGE); await page.evaluate(() => document.fonts.ready.then(() => 1));
  for (const width of [360, 384, 412]) { await page.setViewportSize({ width, height: 844 }); const [line, bar] = await Promise.all(['.footset', 'nav.tabs'].map(s => page.locator(s).boundingBox())); expect(line.y + line.height, `${width} px`).toBeLessThanOrEqual(bar.y); }
});

test('the small line: the license, then the state after a comma, and no handbook year to keep up to date', async ({ page }) => {
  await page.goto(PAGE); const line = page.locator('#subtitle');
  await expect(line).toHaveText(ui('nav.subtitle')); await expect(line).toHaveText(/ C\b[^,]*, [^,]*\bCalifornia$/); await expect(line).not.toHaveText(/\d/);
});

test('very large text: the title takes more lines, and both buttons stay whole', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(PAGE); await page.addStyleTag({ content: 'html{font-size:26px}' });
  for (const width of page.viewportSize().width > 760 ? [760] : [320, 412]) { await page.setViewportSize({ width, height: 844 }); const m = await measure(page); expect(m.covered).toEqual([]); expect(m.theme.right).toBeLessThanOrEqual(width); expect(m.go.right <= m.theme.left + 1 || m.go.top >= m.theme.bottom - 1).toBe(true); }
});

test('its look: every language\'s own name, this page\'s one showing; clear in light and dark; the small line no longer names the language', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(PAGE);
  await expect(button(page).locator('.names > *')).toHaveText(NAMES); await shows(page, name(0)); await expect(button(page).locator('svg')).toHaveCount(0); await expect(page.locator('#i-globe')).toHaveCount(0);
  await expect(page.locator('#subtitle')).not.toContainText(new RegExp(NAMES.join('|'), 'i'));
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    expect(await button(page).locator('.names').evaluate(e => {
      const c = getComputedStyle(e), light = rgb => { const [r, g, b] = rgb.match(/[\d.]+/g).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05; }, [a, b] = [light(c.color), light(c.backgroundColor)]; return Math.max(a, b) / Math.min(a, b);
    }), colorScheme).toBeGreaterThanOrEqual(4.5);
  }
});

/* The rolling. The clock stands, and only runFor() moves it; the roll itself is an animation, which runs in real time. */
const openAt = async (page, place = '') => { await page.clock.install({ time: '2026-12-30T12:00:00Z' }); await page.clock.pauseAt('2026-12-30T12:00:01Z'); await page.goto(PAGE + place); await seen(page); };
// The browser has told the page whether the button is in view.
const seen = page => page.evaluate(() => new Promise(done => { new IntersectionObserver((_, o) => { o.disconnect(); done(); }).observe(document.getElementById('go-lang')); }));
const rolls = page => button(page).evaluate(b => b.getAnimations({ subtree: true }).map(a => a.effect.getTiming().duration));
const isStill = async (page, steps, ms = 20000) => { await page.clock.runFor(ms); expect(await rolls(page)).toEqual([]); await shows(page, name(steps)); };
const isNext = async (page, steps, ms) => { await page.clock.runFor(ms - 1); expect(await rolls(page), `not before ${ms} ms`).toEqual([]); await shows(page, name(steps - 1)); await page.clock.runFor(1); expect(await rolls(page)).toEqual([TAKES, TAKES]); await shows(page, name(steps)); };
const hide = (page, hidden) => page.evaluate(hidden => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);

test('it rolls: the first change after 1.5 s, then each name stands 6 s; in the order of the list, round and round', async ({ page }) => {
  await openAt(page); await shows(page, name(0));
  await isNext(page, 1, FIRST); for (let i = 2; i <= NAMES.length + 1; i++) await isNext(page, i, STANDS);
});

test('it rolls on every page, and changing pages doesn\'t start it again', async ({ page }) => {
  await openAt(page); await toResult(page); let i = 0; // a result, so that Thống kê can be opened
  for (const go of [...Object.values(TITLED), tab('home'), ...Object.values(OTHERS)]) { await go(page); await seen(page); await isNext(page, ++i, i > 1 ? STANDS : FIRST); }
  await tab('bank')(page); await seen(page); await page.clock.runFor(STANDS - 2000); await tab('nums')(page); await seen(page); await isNext(page, ++i, 2000);
});

test('while a name rolls, nothing else moves: on a test and with the title', async ({ page }) => {
  const rest = () => page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => !e.closest('.names > *, svg')).map(e => { const { x, y, width, height } = e.getBoundingClientRect(); return `${e.tagName}#${e.id} ${[x, y, width, height].map(n => n.toFixed(2))}`; }));
  await openAt(page); await page.evaluate(() => document.fonts.ready.then(() => 1));
  for (const [i, go] of [tab('home'), OTHERS.quiz].entries()) {
    await go(page); await seen(page); await page.clock.runFor(100); const before = await rest(); // 100 ms: the test page places its top part in the next frame
    await page.clock.runFor(i ? STANDS : FIRST); await button(page).evaluate(b => b.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = 400; }));
    await expect(button(page).locator('.on')).toHaveCount(2); expect(await rest()).toEqual(before); expect(await tooWide(page)).toEqual([]);
    await button(page).evaluate(b => b.getAnimations({ subtree: true }).forEach(a => a.finish())); await shows(page, name(i + 1)); expect(await rest()).toEqual(before);
  }
});

test('a tap opens the list and stops it on this page\'s language, until the app is opened again', async ({ page }) => {
  await openAt(page); await isNext(page, 1, FIRST);
  await button(page).click(); await expect(page.locator('#lang-list')).toBeVisible(); await shows(page, name(0)); await isStill(page, 0);
  await page.keyboard.press('Escape'); await tab('bank')(page); await seen(page); await isStill(page, 0); await tab('home')(page);
  await page.locator('#go-rand').click(); await isStill(page, 0);
  await page.reload(); await seen(page); await isNext(page, 1, FIRST);
});

test('a tap in the middle of a roll: it ends, then goes back to this page\'s language', async ({ page }) => {
  await openAt(page); await page.clock.runFor(FIRST); await button(page).click(); await shows(page, name(0)); await isStill(page, 0);
});

test('from the keyboard: Enter opens the list and stops it too', async ({ page }) => {
  await openAt(page); await button(page).focus(); await page.keyboard.press('Enter'); await expect(page.locator('#lang-list')).toBeVisible(); await isStill(page, 0);
});

test('in the background, or scrolled away, it waits; back in view the same name stands its 6 s', async ({ page }) => {
  await openAt(page, '#bank'); await isNext(page, 1, FIRST);
  await page.clock.runFor(STANDS - 1000); await hide(page, true); await isStill(page, 1); await hide(page, false); await isNext(page, 2, STANDS);
  await page.locator('#b-openall').click(); await page.evaluate(() => scrollTo(0, 5000)); await expect(button(page)).not.toBeInViewport(); await seen(page); await isStill(page, 2);
  await page.evaluate(() => scrollTo(0, 0)); await expect(button(page)).toBeInViewport(); await seen(page); await isNext(page, 3, STANDS);
});

test('opened in the background: the 1.5 s start when it is looked at', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }));
  await openAt(page); await isStill(page, 0); await hide(page, false); await isNext(page, 1, FIRST);
});

test('with "reduce motion" on, it stands still everywhere; also when it\'s turned on later', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await openAt(page); await isStill(page, 0); await page.locator('#go-rand').click(); await isStill(page, 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await seen(page); await isNext(page, 1, FIRST);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await seen(page); await shows(page, name(0)); await isStill(page, 0);
});

test('a screen reader hears what it does and this page\'s language, once; never the names that roll', async ({ page }) => {
  await openAt(page); const says = `${ui('nav.language')}: ${name(0)}`, hears = async () => { await expect(button(page)).toHaveAccessibleName(says); await expect(button(page)).toHaveAccessibleDescription(''); await expect(button(page).locator('.names')).toHaveAttribute('aria-hidden', 'true'); };
  await hears(); await isNext(page, 1, FIRST); await hears();
});

// A switch opens another page, so these run on a real site and a real clock.
test('after a switch it stands still, from any page; a reload, or opening the app again, starts it', async ({ page }) => {
  test.setTimeout(60000); const site = await openSite(), other = wordsOf(LANG === 'en' ? 'vi' : 'en'), own = lang => LANGUAGES[lang].name, stays = async lang => { await expect(page.locator('html')).toHaveAttribute('lang', lang); await page.waitForTimeout(FIRST + TAKES + 600); await shows(page, own(lang)); }, starts = lang => expect(button(page).locator('.on').last()).not.toHaveText(own(lang), { timeout: 4000 });
  const to = async lang => { await button(page).click(); await page.locator(`#lang-list [data-lang="${lang}"]`).click(); };
  try {
    await page.goto(site.url + LANG + '/'); await starts(LANG);
    await to(other.lang); await stays(other.lang); await page.locator('#go-rand').click(); await to(LANG); await stays(LANG);
    await page.reload(); await starts(LANG);
    await page.goto('about:blank'); await page.goto(site.url); await starts(LANG); // through the main address
    await tab('home')(page); await page.locator('#go-info2').click(); await page.locator(`#lang-set [data-lang="${other.lang}"]`).click(); await stays(other.lang); // the setting is a switch too
  } finally { await page.goto('about:blank'); site.close(); }
});
