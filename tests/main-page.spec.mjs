// The main address: the picker for someone new, and straight to the app for everyone else (docs/BEHAVIOR.md, Languages).
import { test, expect } from '@playwright/test';
import { BUILT, LANG, pageOf, tooWide, wordsOf } from './lib/app.mjs';
import { openSite } from './lib/site.mjs';
import { LANGUAGES } from '../scripts/lib/bank.mjs';

const LOCALE = { vi: 'vi-VN', en: 'en-US', es: 'es-MX' }, ORDER = BUILT.map(l => LANGUAGES[l].name), HERE = wordsOf(LANG), THERE = wordsOf(LANG === 'en' ? 'vi' : 'en');
let site, errors;
test.beforeAll(async () => { site = await openSite(); });
test.afterAll(() => site.close());
test.use({ locale: LOCALE[LANG] });
const watch = page => { page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); return page; };
test.beforeEach(({ page }) => { errors = []; watch(page); });
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const names = page => page.locator('#rows b').allTextContents(), chosen = page => page.locator('label:has(:checked) b');
const reads = async (page, { ui }) => { await expect(page.locator('#title')).toHaveText(new RegExp(`^${ui('picker.title')}`)); await expect(page.locator('#go')).toHaveText(ui('picker.go')); };
const set = (page, all) => page.evaluate(all => { localStorage.clear(); for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v); }, all);
const again = async (page, place = '') => { await page.goto('about:blank'); await page.goto(site.url + place); };
const app = async (page, lang, place = '') => { await expect(page).toHaveURL(`${site.url}${lang}/${place}`); await expect(page.locator('html')).toHaveAttribute('lang', lang); await expect(page.locator('main')).toBeVisible(); };

test('someone new: the languages always in the same order, the phone\'s own chosen; a tap on another chooses it and moves no rows; the button saves and opens it', async ({ page }) => {
  await page.goto(site.url); await expect(page.locator('#choose')).toBeVisible();
  expect(await names(page)).toEqual(ORDER); await expect(chosen(page)).toHaveText(LANGUAGES[LANG].name); await reads(page, HERE);
  for (const w of BUILT.map(wordsOf)) await expect(page.locator(`label[lang="${w.lang}"] small`)).toHaveText(w.ui('picker.about'));
  await page.locator(`label[lang="${THERE.lang}"]`).click();
  expect(await names(page)).toEqual(ORDER); await expect(chosen(page)).toHaveText(LANGUAGES[THERE.lang].name); await reads(page, THERE);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]); // saved on the button, not before
  await page.locator('#go').click(); await app(page, THERE.lang); expect(await page.evaluate(() => localStorage.getItem('vndmv.lang'))).toBe(THERE.lang);
  await page.goBack(); await expect(page).toHaveURL('about:blank'); // the picker isn't behind the app
  await again(page); await app(page, THERE.lang); // and doesn't come back
});

test('the picker holds the title, the languages and the button, and nothing else: no hint, no globe, no language button', async ({ page }) => {
  await page.goto(site.url); const words = await page.locator('#choose').innerText(), others = BUILT.filter(l => l !== LANG).map(l => wordsOf(l).ui('picker.title'));
  expect(words.split('\n').map(s => s.trim()).filter(Boolean).slice(-(2 * BUILT.length + 1))).toEqual([...BUILT.flatMap(l => [LANGUAGES[l].name, wordsOf(l).ui('picker.about')]), HERE.ui('picker.go')]);
  await expect(page.locator('#title')).toHaveText([HERE.ui('picker.title'), ...others].join('')); await expect(page.locator('#go-lang, #lang-list, #i-globe')).toHaveCount(0);
});

test('the picker fits every screen, can be used from the keyboard, and has room for a finger', async ({ page }) => {
  await page.goto(site.url);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 640 });
    expect(await tooWide(page)).toEqual([]);
    for (const b of await page.locator('#rows label, #go').all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  await page.setViewportSize({ width: 320, height: 568 }); const go = await page.locator('#go').boundingBox(); expect(go.y + go.height, 'the button is on the first screen of a small phone').toBeLessThanOrEqual(568);
  await page.keyboard.press('Tab'); // the arrow goes down the list, and from the last one to the first
  for (let i = 1; i <= BUILT.length + 1; i++) { await page.keyboard.press('ArrowDown'); await expect(chosen(page)).toHaveText(ORDER[(BUILT.indexOf(LANG) + i) % BUILT.length]); }
  await page.keyboard.press('Enter'); await app(page, BUILT[(BUILT.indexOf(LANG) + 1) % BUILT.length]);
});

test('a phone in a language the app doesn\'t have: all are offered in the same order, English chosen', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'zh-CN' }), page = watch(await context.newPage());
  await page.goto(site.url); await expect(chosen(page)).toHaveText('English'); expect(await names(page)).toEqual(ORDER);
  await context.close();
});

test('everyone else goes straight to the app: their language, or Vietnamese when they used it before it had languages; old links keep their page', async ({ page }) => {
  await page.goto(`${site.url}${LANG}/`);
  for (const l of BUILT) { await set(page, { 'vndmv.lang': l }); await again(page); await app(page, l); }
  for (const old of [{ 'vndmv.theme': '' }, { 'vndmv.stats.v2': '{}' }, { 'vndmv.stats.v1': '{}' }, { 'vndmv.theme': 'dark', 'vndmv.lang': 'xx' }]) { await set(page, old); await again(page); await app(page, 'vi'); }
  await set(page, { 'vndmv.theme': '' }); await again(page, '#bank'); await app(page, 'vi', '#bank'); await expect(page.locator('#v-bank')).toBeVisible();
  await set(page, { 'vndmv.lang': 'xx' }); await again(page); await expect(page.locator('#choose')).toBeVisible(); // a language that isn't live counts as none
  await set(page, { 'another-site': '1' }); await again(page, '?fbclid=abc#nums'); await page.locator('#go').click(); await app(page, LANG, '?fbclid=abc#nums');
});

test('a phone that can save nothing: the picker each time, and the app opens in the chosen language', async ({ page }) => {
  await page.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new Error('SecurityError'); } }); });
  for (let i = 0; i < 2; i++) { await again(page); await page.locator(`label[lang="${THERE.lang}"]`).click(); await page.locator('#go').click(); await app(page, THERE.lang); }
});

test('offline, and from disk', async ({ page, context }) => {
  await page.goto(`${site.url}${LANG}/`); await page.evaluate(() => navigator.serviceWorker.ready.then(() => true)); await page.reload(); await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true); await again(page, '#nums'); await app(page, LANG, '#nums');
  await set(page, {}); await again(page); await page.locator('#go').click(); await app(page, LANG); await context.setOffline(false);
  await page.goto(pageOf(LANG).replace(`/${LANG}/index.html`, '/index.html#bank'));
  if (await page.locator('#go').isVisible()) await page.locator('#go').click();
  await expect(page).toHaveURL(pageOf(LANG) + '#bank'); await expect(page.locator('#v-bank')).toBeVisible();
});
