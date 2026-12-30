// Switching the language: docs/BEHAVIOR.md, Languages. From the language of this run to another one and back, and through all.
import { test, expect } from '@playwright/test';
import { BUILT, LANG, tooWide, topicButton, wordsOf } from './lib/app.mjs';
import { openSite } from './lib/site.mjs';
import { LANGUAGES } from '../scripts/lib/bank.mjs';

const HERE = wordsOf(LANG), THERE = wordsOf(LANG === 'en' ? 'vi' : 'en');
const KEY = { stats: 'vndmv.stats.v2', quiz: 'vndmv.quiz.v2', result: 'vndmv.result.v1', lang: 'vndmv.lang' };

let site, errors;
test.beforeAll(async () => { site = await openSite(); });
test.afterAll(() => site.close());
const watch = page => { page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); };
test.beforeEach(({ page }) => { errors = []; watch(page); });
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const open = async (page, { lang } = HERE, place = '') => { await page.goto(`${site.url}${lang}/${place}`); await isIn(page, { lang }); };
const isIn = (page, { lang }) => expect(page.locator('html')).toHaveAttribute('lang', lang);
const isAt = (page, { lang }, place = '') => expect(page).toHaveURL(`${site.url}${lang}/${place}`);
const switchTo = async (page, words) => { await page.locator('#go-lang').click(); await page.locator(`#lang-list [data-lang="${words.lang}"]`).click(); await isIn(page, words); };
const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`);
const saved = (page, ...names) => page.evaluate(keys => keys.map(k => localStorage.getItem(k)), names.map(n => KEY[n]));
const answer = async (page, words, ok = true) => { const q = words.byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % q.options.length}"]`).click(); };
const next = page => page.locator('#q-next').click();
// The test page without its language: which question, the order of its choices, and all marks on them.
const testAt = (page, words) => page.evaluate(() => ({
  text: document.getElementById('qtext').textContent, pos: document.getElementById('qpos').textContent.match(/\d+/g),
  choices: [...document.querySelectorAll('#qopts .opt')].map(b => [b.dataset.oi, b.className, b.disabled]),
  dots: [...document.querySelectorAll('#qdots i')].map(i => i.className), next: document.getElementById('q-next').disabled, name: document.getElementById('tname').textContent,
})).then(({ text, name, ...rest }) => { const q = words.byText.get(text); expect(q, `"${text}" is a question in ${words.lang}`).toBeTruthy(); expect(name).toBeTruthy(); return { id: q.id, ...rest }; });
const weakStats = Object.fromEntries(HERE.BANK.questions.slice(0, 15).map(q => [q.id, { s: 2, w: 2, l: 0, k: 0, t: 1 }]));

const START = {
  rand: page => page.locator('#go-rand').click(),
  nums: page => page.locator('#go-numsP').click(),
  weak: async page => { await page.locator('#go-weak').click(); await page.locator('#weak-yes').click(); },
  custom: async page => { await page.locator('#go-custom').click(); await topicButton(page, '#o-topics', HERE.ui('topics.speed')).click(); await page.locator('#o-inst-n').click(); await page.locator('#custom-yes').click(); },
  adult: async page => { await page.locator('#go-adult').click(); await page.locator('#exam-yes').click(); },
  minor: async page => { await page.locator('#go-adult').click(); await page.locator('#age-seg [data-age="minor"]').click(); await page.locator('#exam-yes').click(); },
  wrong: async page => { await page.locator('#go-rand').click(); for (let i = 0; i < 6; i++) { await answer(page, HERE, false); await next(page); } await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); await page.locator('#r-wrong').click(); },
};
for (const [kind, start] of Object.entries(START)) test(`in a test (${kind}): the same question, choices and answers in the other language, and back`, async ({ page }) => {
  await open(page); await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY.stats, JSON.stringify({ format: 2, ...weakStats })]); await page.reload();
  await start(page);
  for (const ok of [true, false, true]) { await answer(page, HERE, ok); await next(page); }
  await answer(page, HERE, false);
  const before = await testAt(page, HERE), save = await saved(page, 'quiz', 'stats');
  await switchTo(page, THERE); await isAt(page, THERE, '#quiz');
  expect(await testAt(page, THERE)).toEqual(before); expect(await saved(page, 'quiz', 'stats')).toEqual(save);
  if (kind === 'custom') { await page.locator('#q-set').click(); await expect(page.locator('#q-setinfo .pills')).toHaveText(THERE.ui('topics.speed')); await page.keyboard.press('Escape'); }
  await next(page); await answer(page, THERE, true);
  const then = await testAt(page, THERE);
  await switchTo(page, HERE); await isAt(page, HERE, '#quiz'); expect(await testAt(page, HERE)).toEqual(then);
  await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
  await expect(page.locator('#r-head .big')).toHaveText('3'); // right: 1, 3 and 5
});

test('in a test: through every language in a row, and round again; the same question, choices and answers each time', async ({ page }) => {
  await open(page); await page.locator('#go-adult').click(); await page.locator('#exam-yes').click(); await answer(page, HERE); await next(page); await answer(page, HERE, false);
  const before = await testAt(page, HERE), save = await saved(page, 'quiz'), from = BUILT.indexOf(LANG), all = BUILT.map((_, i) => wordsOf(BUILT[(from + i + 1) % BUILT.length]));
  for (const words of [...all, ...all.slice().reverse(), HERE]) { if (await page.locator('html').getAttribute('lang') !== words.lang) await switchTo(page, words); expect(await testAt(page, words)).toEqual(before); expect(await saved(page, 'quiz', 'lang')).toEqual([...save, words.lang]); }
});

test('the globe opens a list: names in their own language, always in the same order, a ✓ at this one; it closes on a tap elsewhere, Esc or Back', async ({ page }) => {
  await open(page); await open(page, HERE, '#nums');
  const list = page.locator('#lang-list'), globe = page.locator('#go-lang');
  await expect(list).toBeHidden(); await expect(globe).toHaveAttribute('aria-label', HERE.ui('nav.language'));
  await globe.click(); await expect(list).toBeVisible(); await expect(globe).toHaveAttribute('aria-expanded', 'true');
  await expect(list.locator('button')).toHaveText(BUILT.map(l => LANGUAGES[l].name));
  await expect(list.locator('button:has(svg)')).toHaveText([LANGUAGES[LANG].name]); await expect(list.locator('[aria-pressed="true"]')).toHaveCount(1);
  for (const b of await list.locator('button').all()) { const r = await b.boundingBox(); expect(r.height).toBeGreaterThanOrEqual(44); expect(r.x + r.width).toBeLessThanOrEqual(page.viewportSize().width); }
  await page.locator('#nums-intro').click({ position: { x: 5, y: 5 } }); await expect(list).toBeHidden();
  await globe.click(); await page.keyboard.press('Escape'); await expect(list).toBeHidden(); await expect(globe).toBeFocused();
  await globe.click(); await list.locator(`[data-lang="${LANG}"]`).click(); await expect(list).toBeHidden(); await isAt(page, HERE, '#nums'); // this language: nothing happens
  await tab(page, 'bank').click(); await globe.click(); await page.goBack(); await expect(page.locator('#v-nums')).toBeVisible(); await expect(list).toBeHidden();
});

test('the globe and the sun/moon icon stay on one line beside the title, on every page', async ({ page }) => {
  await open(page); await page.locator('#go-rand').click(); await answer(page, HERE); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
  for (const go of [null, () => tab(page, 'home').click(), () => page.locator('#go-rand').click(), () => tab(page, 'bank').click()]) {
    if (go) await go();
    const [a, b, head] = await Promise.all(['#go-lang', '#go-theme', 'header .wrap'].map(s => page.locator(s).boundingBox()));
    expect(Math.abs(a.y - b.y)).toBeLessThan(1); expect(b.x).toBeGreaterThanOrEqual(a.x + a.width - 1); expect(head.height).toBeLessThan(80);
  }
  // the title is on one line, and on a narrow phone it may take two, but the icons stay beside it
  await tab(page, 'home').click();
  const lines = () => page.locator('header h1').evaluate(h => Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)));
  expect(await lines()).toBe(1);
  await page.setViewportSize({ width: 320, height: 640 }); expect(await lines()).toBeLessThanOrEqual(2);
  const [h, g] = await Promise.all(['header h1', '#go-lang'].map(q => page.locator(q).boundingBox())); expect(g.x).toBeGreaterThanOrEqual(h.x + h.width - 1); expect(g.y).toBeLessThan(h.y + h.height);
  expect(await tooWide(page)).toEqual([]);
});

test('Ngôn ngữ in Cài đặt: above Giao diện in the same box, and it switches in place', async ({ page }) => {
  await open(page); await page.locator('#go-info2').click();
  const set = page.locator('#lang-set');
  await expect(set.locator('h2')).toHaveText(HERE.ui('settings.language')); await expect(set.locator('button')).toHaveText(BUILT.map(l => LANGUAGES[l].name));
  await expect(set.locator('[aria-pressed="true"]')).toHaveText(LANGUAGES[LANG].name);
  await expect(page.locator('#v-about .panel').first().locator('h2')).toHaveText([HERE.ui('settings.language'), HERE.ui('settings.look')]);
  await set.locator(`[data-lang="${THERE.lang}"]`).click();
  await isIn(page, THERE); await isAt(page, THERE, '#about'); await expect(page.locator('#v-about')).toBeVisible(); expect(await saved(page, 'lang')).toEqual([THERE.lang]);
});

test('every tab and page opens the same one in the other language; Câu hỏi starts fresh', async ({ page }) => {
  await open(page); await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY.stats, JSON.stringify({ format: 2, ...weakStats })]); await page.reload();
  let [now, other] = [HERE, THERE];
  for (const v of ['nums', 'bank', 'stats', 'about', 'home']) {
    if (v === 'stats') { await tab(page, 'home').click(); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click(); }
    else if (v === 'about') { await tab(page, 'home').click(); await page.locator('#go-info2').click(); } else await tab(page, v).click();
    if (v === 'bank') { await page.locator('#b-q').fill('#5'); await page.locator('#b-list details summary').first().click(); }
    await switchTo(page, other); await isAt(page, other, v === 'home' ? '' : `#${v}`); await expect(page.locator(`#v-${v}`)).toBeVisible();
    if (v === 'bank') { await expect(page.locator('#b-q')).toHaveValue(''); await expect(page.locator('#b-list details[open]')).toHaveCount(0); await expect(page.locator('#b-cbar')).not.toHaveClass(/\bon\b/); }
    [now, other] = [other, now];
  }
  await expect(page.locator('#home-sum .snum')).toHaveText(now.ui('common.ofQuestions', { i: 15, n: now.BANK.questions.length })); // the stats came along
});

test('on the result page: the same result, and its two buttons go on in the new language', async ({ page }) => {
  await open(page); await page.locator('#go-numsP').click();
  for (const ok of [true, false, false]) { await answer(page, HERE, ok); await next(page); }
  await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
  const [save] = await saved(page, 'result');
  await switchTo(page, THERE); await isAt(page, THERE, '#result');
  await expect(page.locator('#r-head .big')).toHaveText('1'); await expect(page.locator('.rname')).toHaveText(THERE.ui('names.numbers')); expect(await saved(page, 'result')).toEqual([save]);
  await expect(page.locator('.rgrp.bad .ritem')).toHaveCount(2);
  await switchTo(page, HERE); await switchTo(page, THERE);
  await page.locator('#r-again').click(); await expect(page.locator('#qpos')).toHaveText(THERE.ui('test.position', { i: 1, n: 20 })); await expect(page.locator('#tname')).toHaveText(THERE.ui('names.numbers'));
});

test('on the result page, while another tab has a test going: as with a reload, the result closes', async ({ page, context }) => {
  await open(page); await page.locator('#go-rand').click(); await answer(page, HERE); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
  const two = await context.newPage(); watch(two); await open(two); await two.locator('#h-back').click(); await two.locator('#go-rand').click(); await answer(two, HERE);
  await switchTo(page, THERE); await expect(page.locator('#v-home')).toBeVisible(); await expect(page.locator('#go-resume')).toBeVisible();
});

test('Back and Forward after a switch stay in the new language, and Back still skips a left test', async ({ page }) => {
  await page.goto('about:blank'); await open(page);
  await page.locator('#go-rand').click(); await answer(page, HERE); await switchTo(page, THERE);
  await page.goBack(); await isAt(page, THERE); await expect(page.locator('#v-home')).toBeVisible(); await expect(page.locator('#go-resume')).toBeVisible();
  await tab(page, 'nums').click(); await page.locator('#h-back').isHidden(); await tab(page, 'home').click(); await page.locator('#go-resume').click();
  await tab(page, 'bank').click(); await switchTo(page, HERE); await isAt(page, HERE, '#bank');
  await page.goBack(); await isIn(page, HERE); await expect(page.locator('#v-home')).toBeVisible(); // over the test page, which only "Làm tiếp bài dang dở" opens
  await page.goForward(); await isIn(page, HERE);
});

test('whose language: a link opens in its own and becomes that of someone new; for others the saved one stays until they switch', async ({ page }) => {
  const fresh = async keep => { await page.evaluate(keep => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of keep) localStorage.setItem(k, v); }, keep); await page.goto('about:blank'); };
  await open(page, THERE); expect(await saved(page, 'lang')).toEqual([THERE.lang]); // someone new
  await fresh([['vndmv.theme', '']]); await open(page, wordsOf('en')); expect(await saved(page, 'lang')).toEqual(['vi']); // used the app before it had languages: Vietnamese stays theirs
  await fresh([[KEY.lang, HERE.lang]]); await open(page, THERE); expect(await saved(page, 'lang')).toEqual([HERE.lang]);
  await tab(page, 'nums').click(); await page.goBack(); await isIn(page, THERE); await page.reload(); await isIn(page, THERE); // and the page itself stays as it was opened
  await switchTo(page, HERE); await switchTo(page, THERE); expect(await saved(page, 'lang')).toEqual([THERE.lang]);
  await fresh([[KEY.lang, 'xx']]); await open(page, THERE); expect(await saved(page, 'lang')).toEqual([THERE.lang]); // a language that isn't live counts as none
});

test('two tabs in two languages: the note about the test is in each tab\'s own language, and stats count together', async ({ page, context }) => {
  await open(page); await page.locator('#go-rand').click(); await answer(page, HERE);
  const two = await context.newPage(); watch(two); await open(two, THERE); await two.locator('#go-resume').click();
  await expect(page.locator('#lock-h')).toHaveText(HERE.ui('lock.title')); await expect(page.locator('#lock-ask')).toBeVisible();
  await next(two); await answer(two, THERE); await page.locator('#lock-here').click();
  await expect(two.locator('#lock-ask')).toBeVisible(); await expect(two.locator('#lock-h')).toHaveText(THERE.ui('lock.title'));
  await expect(page.locator('#qpos')).toHaveText(HERE.ui('test.position', { i: 2, n: 20 }));
  await tab(page, 'home').click(); await expect(page.locator('#home-sum .snum')).toHaveText(HERE.ui('common.ofQuestions', { i: 2, n: HERE.BANK.questions.length }));
});

test('offline: switching works, also in a test', async ({ page, context }) => {
  await open(page); await page.evaluate(() => navigator.serviceWorker.ready.then(() => true)); await page.reload(); await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.locator('#go-rand').click(); await answer(page, HERE); await next(page); await answer(page, HERE, false); const before = await testAt(page, HERE);
  await switchTo(page, THERE); expect(await testAt(page, THERE)).toEqual(before);
  await tab(page, 'home').click(); await switchTo(page, HERE); await expect(page.locator('#go-resume')).toBeVisible();
  await context.setOffline(false);
});

test('offline before the phone has saved the other language: it stays, and a short note says why', async ({ browser }, info) => {
  const context = await browser.newContext({ ...info.project.use, serviceWorkers: 'block' }), page = await context.newPage(); watch(page); // nothing is saved yet
  await open(page); await page.locator('#go-rand').click(); await answer(page, HERE); const before = await testAt(page, HERE);
  await context.setOffline(true);
  await page.locator('#go-lang').click(); await page.locator(`#lang-list [data-lang="${THERE.lang}"]`).click();
  await expect(page.locator('#toast-t')).toHaveText(HERE.ui('nav.languageFailed', { name: LANGUAGES[THERE.lang].name }));
  await isAt(page, HERE, '#quiz'); expect(await testAt(page, HERE)).toEqual(before); expect(await saved(page, 'lang')).toEqual([LANG]);
  await context.setOffline(false); await switchTo(page, THERE); expect(await testAt(page, THERE)).toEqual(before);
  errors = errors.filter(e => !/ERR_INTERNET_DISCONNECTED|ERR_FAILED/.test(e)); await context.close(); // the browser's own lines about it
});

for (const how of ['full', 'blocked']) test(`a phone that can save nothing (${how}): a switch keeps the test, its settings and the stats; a reload doesn't`, async ({ page }) => {
  await page.addInitScript(how => {
    if (how === 'full') Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); };
    else for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new Error('SecurityError'); } });
  }, how);
  await open(page); await page.locator('#go-numsP').click();
  for (const ok of [true, false]) { await answer(page, HERE, ok); await next(page); } await answer(page, HERE);
  const before = await testAt(page, HERE);
  await switchTo(page, THERE); await isAt(page, THERE, '#quiz'); expect(await testAt(page, THERE)).toEqual(before); expect(await page.evaluate(() => window.name)).toBe('');
  await switchTo(page, HERE); expect(await testAt(page, HERE)).toEqual(before);
  await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); await switchTo(page, THERE); await expect(page.locator('#r-head .big')).toHaveText('2');
  await page.locator('#r-again').click(); await expect(page.locator('#tname')).toHaveText(THERE.ui('names.numbers'));
  await tab(page, 'home').click(); await expect(page.locator('#home-sum .snum')).toHaveText(THERE.ui('common.ofQuestions', { i: 3, n: THERE.BANK.questions.length }));
  await page.reload(); await expect(page.locator('#home-sum')).toContainText(THERE.ui('home.noHistory')); await expect(page.locator('#go-resume')).toBeHidden();
});

test('with a box open, the globe waits behind it like the sun/moon icon', async ({ page }) => {
  await open(page); await page.locator('#go-custom').click();
  await expect(page.locator('#go-lang').click({ timeout: 700 })).rejects.toThrow();
  await page.locator('#custom-no').click(); await switchTo(page, THERE);
});
