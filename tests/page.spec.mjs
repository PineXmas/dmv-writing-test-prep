// Browser tests that click through the page like a person would.
// Deterministic: no AI, no network. Run with `npm run check` (builds first).
import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';
import { LANGUAGES } from '../scripts/lib/bank.mjs';
import { PAGE, BANK, BUILT, FIND, LANG, byText, filtering, tooWide, topicButton, ui, uiStart } from './lib/app.mjs';

const ADULT = BANK.meta.testFormat.adult, MINOR = BANK.meta.testFormat.minor;
const N = BANK.questions.length;

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(PAGE);
});
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const bare = s => s.replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // without accent marks
const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`);
// Thống kê and Cài đặt & Thông tin are reached from Luyện thi.
async function openStats(page) { await tab(page, 'home').click(); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click(); }
async function openSettings(page) { await tab(page, 'home').click(); await page.locator('#go-info2').click(); }
const current = q => byText.get(q);
async function answer(page, { correct = true } = {}) {
  const text = await page.locator('#qtext').textContent();
  const q = current(text);
  expect(q, `question shown is in the bank: ${text}`).toBeTruthy();
  const oi = correct ? q.answer : (q.answer + 1) % q.options.length;
  await page.locator(`#qopts .opt[data-oi="${oi}"]`).click();
  return q;
}
async function next(page) { await page.locator('#q-next').click(); }

test('bottom tabs highlight the tab you are on, every time', async ({ page }) => {
  for (const v of ['bank', 'nums', 'home', 'bank', 'home']) {
    await tab(page, v).click();
    await expect(page.locator('nav.tabs button[aria-current="page"]')).toHaveCount(1);
    await expect(tab(page, v)).toHaveAttribute('aria-current', 'page');
    const [on, off] = await Promise.all([
      tab(page, v).evaluate(b => getComputedStyle(b).color),
      tab(page, v === 'nums' ? 'bank' : 'nums').evaluate(b => getComputedStyle(b).color),
    ]);
    expect(on, 'active tab looks different').not.toEqual(off);
  }
});

test('random 20: feedback after each question, score at the end', async ({ page }) => {
  await page.locator('#go-rand').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
  for (let i = 0; i < 20; i++) {
    await answer(page, { correct: i % 4 !== 0 });
    await expect(page.locator('#qfb .verdict')).toBeVisible();
    await expect(page.locator('#qopts .opt.right')).toHaveCount(1);
    await next(page);
  }
  await expect(page.locator('#v-result')).toBeVisible();
  await expect(page.locator('#r-head .ring .big')).toHaveText('15');
  await expect(page.locator('#r-head .rres')).toHaveText(ui('result.fail')); // 15 is under the 16 needed
  await expect(page.locator('#r-list .ritem')).toHaveCount(20);
  await expect(page.locator('nav.tabs button[aria-current="page"]')).toHaveCount(0); // the result page is its own page
  // retry the wrong ones
  await page.locator('#r-wrong').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 5 }));
});

test('real test: 36 questions, no answers shown until submit, 30 to pass', async ({ page }) => {
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: ADULT.questions }));
  for (let i = 0; i < ADULT.questions; i++) {
    await answer(page, { correct: i >= ADULT.questions - ADULT.passCorrect });
    await expect(page.locator('#qfb .verdict')).toHaveCount(0);
    await expect(page.locator('#qopts .opt.right')).toHaveCount(0);
    await expect(page.locator('#qopts .opt.sel')).toHaveCount(1);
    await next(page);
  }
  await expect(page.locator('#r-head .ring .big')).toHaveText(`${ADULT.passCorrect}`);
  await expect(page.locator('#r-head')).toContainText(ui('result.need', { i: ADULT.passCorrect, n: ADULT.questions }));
  await expect(page.locator('#r-head .rres')).toHaveText(ui('result.pass'));
  await expect(page.locator('#r-head .ring')).toHaveClass(/pass/);
});

test('stopping a real test early grades only what was answered', async ({ page }) => {
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  for (let i = 0; i < 5; i++) { await answer(page); await next(page); }
  // Dừng asks in a confirm dialog; "Làm tiếp" keeps the test going
  await page.locator('#q-quit').click();
  await expect(page.locator('#quit-ask')).toBeVisible();
  await expect(page.locator('#quit-p')).toHaveText(ui('test.stopSome', { i: 5, n: ADULT.questions }));
  await page.locator('#quit-no').click();
  await expect(page.locator('#quit-ask')).toBeHidden();
  await expect(page.locator('#v-quiz')).toBeVisible();
  await page.locator('#q-quit').click();
  await page.locator('#quit-yes').click();
  await expect(page.locator('#r-head .ring .big')).toHaveText('5');
  await expect(page.locator('#r-head')).toContainText(ui('result.stoppedAfter', { i: 5, n: ADULT.questions }));
  await expect(page.locator('#r-head')).not.toContainText(ui('result.need', { i: ADULT.passCorrect, n: '\0' }).split('\0')[0]);
});

test('stopping before answering anything asks first, then goes home and drops the test', async ({ page }) => {
  await page.locator('#go-rand').click();
  await page.locator('#q-quit').click();
  await expect(page.locator('#quit-ask')).toBeVisible();
  await expect(page.locator('#quit-p')).toHaveText(ui('test.stopNone'));
  await page.locator('#quit-no').click();
  await expect(page.locator('#v-quiz')).toBeVisible();
  await page.locator('#q-quit').click();
  await page.locator('#quit-yes').click();
  await expect(page.locator('#v-home')).toBeVisible();
  await expect(page.locator('#go-resume')).toBeHidden();
});

test('under-18 test is reachable and has the right length', async ({ page }) => {
  await page.locator('#go-adult').click();
  await page.locator('#age-seg [data-age="minor"]').click();
  await page.locator('#exam-yes').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: MINOR.questions }));
});

test('choices are shuffled, so the right answer is not always A', async ({ page }) => {
  await page.locator('#go-rand').click();
  const positions = new Set();
  for (let i = 0; i < 20; i++) {
    const q = current(await page.locator('#qtext').textContent());
    positions.add(await page.locator('#qopts .opt').evaluateAll((bs, a) => bs.findIndex(b => +b.dataset.oi === a), q.answer));
    await answer(page); await next(page);
  }
  expect(positions.size).toBeGreaterThan(1);
});

test('keyboard: 1/2/3 pick an answer, Enter goes on', async ({ page }) => {
  await page.locator('#go-rand').click();
  await page.keyboard.press('2');
  await expect(page.locator('#qfb .verdict')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 2, n: 20 }));
});

test('keyboard: Ctrl+C and Ctrl+A never answer a question', async ({ page }) => {
  await page.locator('#go-rand').click();
  await page.locator('#qtext').click();
  for (const k of ['Control+c', 'Control+a', 'Meta+c', 'Alt+1']) await page.keyboard.press(k);
  await expect(page.locator('#q-next')).toBeDisabled();
  await expect(page.locator('#qfb .verdict')).toHaveCount(0);
});

test('keyboard: Enter presses the button in focus, and an open box keeps the keys away from the test behind it', async ({ page }) => {
  await page.locator('#go-rand').click();
  await page.keyboard.press('1');
  await page.locator('#q-quit').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#quit-ask')).toBeVisible();
  await page.keyboard.press('Enter'); // on "Làm tiếp"
  await expect(page.locator('#quit-ask')).toBeHidden();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
  await page.locator('#q-next').click();
  await page.locator('#q-quit').click();
  await page.keyboard.press('2');
  await expect(page.locator('#q-next')).toBeDisabled(); // no answer picked behind the box
  await page.locator('#quit-yes').focus();
  await page.keyboard.press('Enter'); // on "Dừng và chấm điểm"
  await expect(page.locator('#v-result')).toBeVisible();
});

test('an unfinished test survives a reload and can be continued', async ({ page }) => {
  await page.locator('#go-rand').click();
  for (let i = 0; i < 3; i++) { await answer(page); await next(page); }
  // reload keeps you in the test
  await page.reload();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 4, n: 20 }));
  await expect(page.locator('#qdots i.ok')).toHaveCount(3);
  // opening the page fresh offers to continue
  await page.goto(PAGE);
  await expect(page.locator('#go-resume')).toContainText('3/20');
  await page.locator('#go-resume').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 4, n: 20 }));
  // finishing clears the saved test
  for (let i = 3; i < 20; i++) { await answer(page); await next(page); }
  await page.goto(PAGE);
  await expect(page.locator('#go-resume')).toBeHidden();
});

test('phone back button moves between tabs instead of leaving the page', async ({ page }) => {
  await tab(page, 'bank').click();
  await tab(page, 'nums').click();
  await page.goBack();
  await expect(page.locator('#v-bank')).toBeVisible();
  await expect(tab(page, 'bank')).toHaveAttribute('aria-current', 'page');
  await page.goBack();
  await expect(page.locator('#v-home')).toBeVisible();
  await expect(tab(page, 'home')).toHaveAttribute('aria-current', 'page');
});

test('question bank: self-check hides answers, learn mode shows them', async ({ page }) => {
  await tab(page, 'bank').click();
  await expect(page.locator('#b-count')).toHaveText(ui('common.questions', { n: N })); await page.locator('#b-openall').click(); // topics start folded (review item 13)
  const first = page.locator('#b-list details').first();
  await first.locator('summary').click();
  await expect(first.locator('.opt')).toHaveCount(3);
  await expect(first.locator('.opt.right')).toHaveCount(0);
  await first.locator('.opt').first().click();
  await expect(first.locator('.opt.right')).toHaveCount(1);
  await expect(first.locator('.verdict')).toBeVisible();

  await page.locator('#m-learn').click();
  const again = page.locator('#b-list details').first();
  await again.locator('summary').click();
  await expect(again.locator('.opt.right')).toHaveCount(1);
});

test('Câu hỏi: the hint in the search box is never cut off', async ({ page }) => {
  await tab(page, 'bank').click(); await page.evaluate(() => document.fonts.ready.then(() => true));
  const [text, room] = await page.locator('#b-q').evaluate(e => { const s = getComputedStyle(e), c = document.createElement('canvas').getContext('2d'); c.font = s.font; return [c.measureText(e.placeholder).width, e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)]; });
  expect(text).toBeLessThanOrEqual(room);
});

test('question bank filters and search', async ({ page }) => {
  await tab(page, 'bank').click();
  await page.locator('#b-ftoggle').click();
  await page.locator('#b-kinds [data-f="img"]').click();
  await expect(page.locator('#b-count')).toHaveText(filtering(BANK.questions.filter(q => q.img).length));
  await page.locator('#b-kinds [data-f="img"]').click();
  await page.locator('#b-kinds [data-f="situation"]').click();
  await expect(page.locator('#b-count')).toHaveText(filtering(BANK.questions.filter(q => q.situation).length));
  await page.locator('#b-kinds [data-f="situation"]').click();
  await page.locator('#b-q').fill(FIND.rare);
  const n = BANK.questions.filter(q => (q.q + ' ' + q.options.join(' ')).toLowerCase().includes(FIND.rare)).length;
  await expect(page.locator('#b-count')).toHaveText(filtering(n));
  await page.locator('#b-q').fill('zzzz');
  await expect(page.locator('#b-list')).toContainText(uiStart('bank.noMatch'));
});

test('every question with a picture draws it', async ({ page }) => {
  await tab(page, 'bank').click();
  await page.locator('#b-ftoggle').click();
  await page.locator('#b-kinds [data-f="img"]').click();
  const items = page.locator('#b-list details');
  const count = await items.count();
  expect(count).toBe(BANK.questions.filter(q => q.img).length);
  for (let i = 0; i < count; i++) {
    await items.nth(i).locator('summary').click();
    await expect(items.nth(i).locator('figure.art > svg')).toHaveCount(1);
    const box = await items.nth(i).locator('figure.art > svg').boundingBox();
    expect(box.width).toBeGreaterThan(40);
    expect(box.height).toBeGreaterThan(40);
  }
});

test('stats count what you did, survive reload, and can be cleared', async ({ page }) => {
  await page.locator('#go-rand').click();
  for (let i = 0; i < 20; i++) { await answer(page, { correct: i !== 0 }); await next(page); }
  await openStats(page);
  await expect(page.locator('#s-sum .stats3 b').first()).toHaveText(`20/${N}`);
  await expect(page.locator('#s-topics .tbar').first()).toBeVisible();
  await page.reload();
  await openStats(page);
  await expect(page.locator('#s-sum .stats3 b').first()).toHaveText(`20/${N}`);
  await page.locator('.sgrp[data-level="r"] > summary').click();
  const missed = page.locator('.sgrp[data-level="r"] .srow');
  await expect(missed).toHaveCount(1);
  const wid = await missed.getAttribute('data-no');
  await expect(missed.locator('.sline')).toHaveText(ui('stats.score', { n: 1, i: 1 }));
  await missed.click();
  await expect(page.locator('#v-bank')).toBeVisible();
  await expect(page.locator('#b-count')).toHaveText(filtering(1));
  await expect(page.locator('#b-list details').first()).toHaveAttribute('open', '');
  await expect(page.locator('#b-list details .qid').first()).toHaveText('#' + wid);
  await openStats(page);
  await expect(missed).toBeVisible(); // the group stays open
  await page.locator('#s-reset').click();
  await page.locator('#clear-yes').click();
  await expect(page.locator('#s-sum')).toContainText(ui('stats.empty'));
  await tab(page, 'home').click();
  await expect(page.locator('#home-sum')).toContainText(ui('home.noHistory'));
});

test('dark mode choice sticks after reload', async ({ page }) => {
  // one tap on the sun/moon icon switches; Cài đặt & Thông tin has the full choice
  await page.locator('#go-theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#go-theme use')).toHaveAttribute('href', '#i-sun');
  await page.locator('#go-theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await openSettings(page);
  await expect(page.locator('#v-about')).toBeVisible();
  await expect(page.locator('nav.tabs button[aria-current="page"]')).toHaveCount(0);
  await expect(page.locator('#h-back')).toBeVisible();
  await page.locator('[data-th="dark"]').click();
  await tab(page, 'home').click();
  await expect(page.locator('#v-home')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).not.toBe('rgb(232, 236, 231)');
});

test('source links open the real https pages in a new tab', async ({ page }) => {
  await openSettings(page);
  // Pine (Dec 19): no English handbook link here
  await expect(page.locator('#v-about')).not.toContainText('Sổ tay lái xe tiếng Anh');
  const links = page.locator('#v-about a[target="_blank"]');
  expect(await links.count()).toBeGreaterThan(5);
  for (const a of await links.all()) {
    expect(await a.getAttribute('href')).toMatch(/^https:\/\//);
    expect(await a.getAttribute('rel')).toContain('noopener');
  }
  await expect(page.locator('#version')).toHaveText(ui('nav.version', { v: JSON.parse(readFileSync(resolve('package.json'), 'utf8')).version }));
});

test('custom test: topic and count update the start button', async ({ page }) => {
  await page.locator('#go-custom').click();
  const topic = BANK.questions[0].topic;
  const inTopic = BANK.questions.filter(q => q.topic === topic).length;
  await topicButton(page, '#o-topics', topic).click();
  await page.locator('#n').fill('100');
  await expect(page.locator('#custom-yes')).toHaveText(ui('custom.startCount', { n: Math.min(100, inTopic) }));
  await page.locator('#custom-yes').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: Math.min(100, inTopic) }));
});

// Every page and every box, in the order a person meets them. The widths: this project's own, and a narrower phone.
for (const width of [0, 360, 320]) test(`nothing is wider than the screen: every page and box${width ? `, ${width} px` : ''}`, async ({ page }) => {
  test.setTimeout(90000);
  const { width: own, height } = page.viewportSize(), found = [], fits = async name => { const bad = await tooWide(page); if (bad.length) found.push(`${name}: ${bad.join('; ')}`); };
  test.skip(own > 760 && width > 0, 'only a phone is narrower');
  if (width) await page.setViewportSize({ width, height });
  const tap = s => page.locator(s).click(), box = async (open, name) => { await tap(open); await fits(name); await page.keyboard.press('Escape'); };
  await fits('Luyện thi, first visit');
  await box('#go-lang', 'languages'); await box('#go-weak', 'Ôn câu yếu, none'); await box('#go-adult', 'Thi thử');
  await tap('#go-custom'); await fits('Tự tạo đề'); await tap('#o-topics button >> nth=7'); await fits('Tự tạo đề, a topic'); await tap('#custom-yes');
  await answer(page); await fits('test'); await box('#q-set', 'settings of the test'); await box('#q-info', 'tags');
  await tap('#qfb details.more > summary'); await fits('Tài liệu tham khảo');
  await next(page); await answer(page, { correct: false }); await tap('#q-quit'); await fits('Dừng'); await tap('#quit-no');
  await tab(page, 'home').click(); await fits('the saved note'); await tap('#toast-x'); await fits('Luyện thi, unfinished test');
  await tap('#go-rand'); await fits('Bỏ bài đang làm?'); await tap('#busy-no');
  await tap('#go-resume'); await tap('#q-quit'); await tap('#quit-yes'); await tap('.rgrp.good > summary'); for (const s of await page.locator('.ritem:visible > summary').all()) await s.click(); await fits('result');
  await tab(page, 'home').click(); await tap('#go-weak'); await fits('Ôn câu yếu'); await tap('#weak-seg > span:last-child button:last-child'); await fits('Ôn câu yếu, own number'); await page.keyboard.press('Escape');
  await openStats(page); for (const g of await page.locator('.sgrp > summary').all()) await g.click(); await fits('Thống kê'); await box('#s-reset', 'Xóa thống kê');
  await tab(page, 'bank').click(); await tap('#b-gfold summary'); await tap('#b-ftoggle'); await fits('Câu hỏi, filters'); await tap('#b-tdet summary'); await fits('Câu hỏi, topics');
  for (const n of [2, 4, 7]) await tap(`#b-topics button >> nth=${n}`); await tap('#b-tdet summary'); await fits('Câu hỏi, filtered'); await tap('#b-reset');
  await tap('#b-openall'); await tap('#m-learn'); await page.evaluate(() => document.querySelectorAll('#b-list details.ritem').forEach(d => { d.open = true; })); await expect(page.locator('#b-list .options')).toHaveCount(N); await fits('all questions open');
  await tab(page, 'nums').click(); await fits('Số cần nhớ');
  await openSettings(page); await fits('Cài đặt & Thông tin');
  await tab(page, 'home').click(); await tap('#go-adult'); await tap('#exam-yes'); await fits('Thi thử, 36 questions');
  expect(found).toEqual([]);
});

test('the smallest phones, 320 px: Luyện thi with a history, Thống kê and the two answer buttons on Câu hỏi fit', async ({ page }) => {
  test.skip(page.viewportSize().width > 760, 'only on phones');
  await page.setViewportSize({ width: 320, height: 700 });
  await page.evaluate(ids => localStorage.setItem('vndmv.stats.v2', JSON.stringify(Object.fromEntries(ids.map(id => [id, { s: 12, w: 11, l: 0, k: 0, t: 1 }])))), BANK.questions.map(q => q.id)); await page.reload();
  expect(await tooWide(page), 'Luyện thi').toEqual([]);
  const right = async s => { const b = await page.locator(s).boundingBox(); return b.x + b.width; }, edge = await right('#go-rand');
  for (const s of ['#go-adult', '#go-custom', '#home-sum']) expect(Math.abs(await right(s) - edge), s).toBeLessThan(1); expect(await right('#home-sum summary .snum')).toBeLessThan(edge - 24); // and its arrow
  await openStats(page); expect(await tooWide(page), 'Thống kê').toEqual([]); await page.locator('.sgrp > summary').first().click(); expect(await tooWide(page), 'Thống kê, open').toEqual([]);
  await tab(page, 'bank').click(); for (const m of ['#m-test', '#m-learn']) { await page.locator(m).click(); expect(await tooWide(page), `Câu hỏi, ${m}`).toEqual([]); }
});

test('offline files for the GitHub Pages copy are built and versioned', async () => {
  const { version } = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
  const manifest = JSON.parse(readFileSync(resolve('dist', LANG, 'manifest.webmanifest'), 'utf8'));
  expect([manifest.start_url, manifest.scope, manifest.lang, manifest.name]).toEqual(['../', '../', LANG, ui('app.name')]); // a home-screen icon opens the main address, so the last chosen language
  expect(readFileSync(resolve('dist', LANG, 'slow.html'), 'utf8')).toContain(ui('offline.slow'));
  expect(JSON.parse(readFileSync(resolve('dist/version.json'), 'utf8')).pages[LANG]).toBe(createHash('sha256').update(readFileSync(resolve('dist', LANG, 'index.html'))).digest('hex').slice(0, 16));
  expect(readFileSync(resolve('dist/sw.js'), 'utf8')).toContain(`vndmv-${version}`);
  expect(readFileSync(resolve('dist', LANG, 'index.html'), 'utf8')).toContain(ui('nav.version', { v: version }));
});

test.describe('served over http like GitHub Pages', () => {
  let server, site, base, only = '', delay = 0, mark = '', stall = 0, cut = false, slowFiles = 0, pageDelay = 0, vmode = '', hits = 0, sent = 0, down = false, maxAge = 0; // only: the one language whose page is new or slow (every one when empty); down: the page answers 503; maxAge: browsers may keep files that many seconds, as GitHub Pages allows; pageDelay: only the page waits; vmode: missing / broken / stale (version.json new, page still old); hits: page downloads; stall: headers at once, rest of the page later; cut: the page breaks off halfway (after 0.5 s, or that many ms); slowFiles: everything but the page waits
  const ALL = BUILT, OTHER = LANG === 'en' ? 'vi' : 'en';
  test.beforeAll(async () => {
    const http = await import('node:http');
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
    const read = path => readFileSync(resolve('dist', '.' + path));
    server = http.createServer((req, res) => {
      if (maxAge) res.setHeader('cache-control', `max-age=${maxAge}`);
      let path = decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/app\//, '/'));
      if (ALL.includes(path.slice(1))) { res.writeHead(301, { location: `/app${path}/` }); return res.end(); } // as GitHub Pages does
      if (path.endsWith('/')) path += 'index.html';
      const lang = ALL.find(l => path === `/${l}/index.html`), page = !!lang && (!only || lang === only); // a language page; the main page counts as a file
      const marked = (b, l) => mark && (!only || l === only) ? Buffer.from(b.toString().replace('</body>', mark + '</body>')) : b;
      if (path === '/version.json') { // the build's version.json, but for the pages this server sends now
        const pages = Object.fromEntries(ALL.map(l => [l, createHash('sha256').update(marked(read(`/${l}/index.html`), l)).digest('hex').slice(0, 16)]));
        const send = () => { if (vmode === 'missing') { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': 'application/json' }); res.end(vmode === 'broken' ? '{not json' : JSON.stringify({ pages })); };
        return delay ? setTimeout(send, delay) : send();
      }
      try { let body = read(path); if (lang) { hits++; if (vmode !== 'stale') body = marked(body, lang); }
        const type = types[path.slice(path.lastIndexOf('.'))] || 'application/octet-stream';
        const head = () => res.writeHead(200, { 'content-type': type, 'content-length': body.length });
        if (page && down) { res.writeHead(503); return res.end('server error'); }
        if (page && (stall || cut)) { head(); res.write(body.subarray(0, body.length >> 1)); if (cut) return setTimeout(() => res.destroy(), cut === true ? 500 : cut); return setTimeout(() => res.end(body.subarray(body.length >> 1)), stall); }
        if (page && pageDelay) return setTimeout(() => { head(); res.end(body); }, pageDelay);
        if (!page && slowFiles && path !== '/sw.js') return setTimeout(() => { head(); res.end(body); }, slowFiles);
        if (delay) return setTimeout(() => { head(); res.end(body); if (page) sent++; }, delay);
        res.writeHead(200, { 'content-type': type }); res.end(body); }
      catch { res.writeHead(404); res.end('no such file'); }
    });
    await new Promise(r => server.listen(0, 'localhost', r));
    site = `http://localhost:${server.address().port}/app/`; base = `${site}${LANG}/`;
  });
  test.afterAll(() => server.close());

  test('rule 4: works offline after the first visit (no internet: the saved page at once)', async ({ page, context }) => {
    await page.goto(base);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.reload(); // now controlled by the service worker, which saves a fresh copy
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('#go-rand')).toBeVisible();
    await page.locator('#go-rand').click();
    await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
    await context.setOffline(false);
  });

  // Slow connection (Pine, Dec 24): 5 s, then a choice; the newest page still arrives in the background.
  const installed = async page => {
    await page.goto(base);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.reload();
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  };
  const slow = async (page, ms, run) => { delay = ms; mark = '<!--newer-copy-->'; try { await run(); } finally { delay = 0; mark = ''; stall = 0; cut = false; slowFiles = 0; pageDelay = 0; vmode = ''; down = false; maxAge = 0; only = ''; } };
  const newest = page => page.evaluate(() => document.documentElement.outerHTML.includes('newer-copy'));

  // The six rules (Pine, Dec 24): 1 same = saved at once; 2 new within 5 s = it opens; 3 new not finished at 5 s = the
  // slow screen; 4 no internet = saved at once; 5 no answer about the version at 5 s = saved, no screen; 6 version file
  // missing or broken = normal download, no screen.
  test('rule 3: a new version not finished at 5 s shows the choice; the countdown or a tap opens the saved page; a reload asks again', async ({ page }) => {
    test.setTimeout(90000);
    await installed(page);
    await slow(page, 0, async () => {
      pageDelay = 30000;
      const t0 = Date.now();
      page.reload().catch(() => {});
      await expect(page.locator('#sw-slow')).toBeVisible({ timeout: 10000 });
      const took = Date.now() - t0; expect(took).toBeGreaterThan(4000); expect(took).toBeLessThan(8000);
      await expect(page.locator('#sw-saved')).toContainText(uiStart('offline.useSaved'));
      await expect(page.locator('#go-rand')).toBeVisible({ timeout: 9000 }); // the countdown ran out: the saved copy
      expect(Date.now() - t0).toBeGreaterThan(9000);
      expect(await newest(page)).toBe(false);
      page.reload().catch(() => {});
      await expect(page.locator('#sw-slow')).toBeVisible({ timeout: 10000 }); // a reload starts over
      const t1 = Date.now();
      await page.locator('#sw-saved').click();
      await expect(page.locator('#go-rand')).toBeVisible({ timeout: 3000 });
      expect(Date.now() - t1).toBeLessThan(3000);
    });
  });

  test('rule 3: Tiếp tục chờ waits for the new page already downloading', async ({ page }) => {
    test.setTimeout(90000);
    await installed(page);
    await slow(page, 0, async () => {
      pageDelay = 9000; hits = 0;
      page.reload().catch(() => {});
      await expect(page.locator('#sw-slow')).toBeVisible({ timeout: 10000 });
      await page.locator('#sw-wait').click();
      await expect(page.locator('#go-rand')).toBeVisible({ timeout: 15000 });
      expect(await newest(page)).toBe(true);
      expect(hits).toBe(1); // the same download, not a second one
    });
  });

  test('rule 5: no answer about the version at 5 s opens the saved page with no screen; a late "new" downloads in the background for the next open', async ({ page }) => {
    test.setTimeout(90000);
    await installed(page);
    await slow(page, 8000, async () => { // everything waits 8 s, the version file too
      hits = 0; sent = 0; const t0 = Date.now();
      page.reload().catch(() => {});
      await expect(page.locator('#go-rand')).toBeVisible({ timeout: 8000 });
      const took = Date.now() - t0; expect(took).toBeGreaterThan(4000); expect(took).toBeLessThan(7500);
      await expect(page.locator('#sw-slow')).toHaveCount(0);
      expect(await newest(page)).toBe(false);
      await expect.poll(() => sent, { timeout: 25000 }).toBe(1); // the late "new" answer started the download, which finished
      delay = 0; await page.waitForTimeout(500); hits = 0;
      await page.reload(); await expect(page.locator('#go-rand')).toBeVisible();
      expect(await newest(page)).toBe(true); expect(hits).toBe(0); // next open: the new page, already saved
    });
  });

  test('rule 3: the 5 s cover the whole page (it arrives slowly after its first bytes); a page cut off halfway opens the saved copy', async ({ page }) => {
    test.setTimeout(90000);
    await installed(page);
    await slow(page, 0, async () => {
      stall = 30000; const t0 = Date.now();
      page.reload().catch(() => {});
      await expect(page.locator('#sw-slow')).toBeVisible({ timeout: 10000 }); // first bytes at once, the rest stalls: still the slow screen
      expect(Date.now() - t0).toBeLessThan(8000);
    });
    await slow(page, 0, async () => {
      cut = true; const t0 = Date.now();
      await page.goto(base);
      await expect(page.locator('#go-rand')).toBeVisible({ timeout: 5000 }); // broke off after half a second: the saved copy, no slow screen
      expect(Date.now() - t0).toBeLessThan(4500);
      await expect(page.locator('#sw-slow')).toHaveCount(0);
    });
  });

  test('rules 1 and 2: the same version opens the saved page with no page download; a new one downloads and opens', async ({ page }) => {
    await installed(page);
    hits = 0; const t0 = Date.now();
    await page.reload();
    await expect(page.locator('#go-rand')).toBeVisible();
    expect(hits).toBe(0); // same fingerprint: no page download
    expect(Date.now() - t0).toBeLessThan(3000);
    await slow(page, 0, async () => {
      await page.reload();
      await expect(page.locator('#go-rand')).toBeVisible();
      expect(hits).toBe(1); expect(await newest(page)).toBe(true); // a new fingerprint: the new page, downloaded once
      hits = 0; await page.reload(); await expect(page.locator('#go-rand')).toBeVisible();
      expect(hits).toBe(0); expect(await newest(page)).toBe(true); // and now it's the saved one
    });
  });

  test('rule 6: a missing or broken version file downloads the page as usual with no screen, even when slow; a new version file with the old page still behind it causes no loop', async ({ page }) => {
    test.setTimeout(60000);
    await installed(page);
    await slow(page, 0, async () => {
      vmode = 'missing'; pageDelay = 7000; const t0 = Date.now();
      page.reload().catch(() => {});
      await expect(page.locator('#go-rand')).toBeVisible({ timeout: 12000 });
      expect(Date.now() - t0).toBeGreaterThan(6500); // the browser waited for the page
      await expect(page.locator('#sw-slow')).toHaveCount(0); expect(await newest(page)).toBe(true);
    });
    for (const m of ['missing', 'broken']) await slow(page, 0, async () => {
      vmode = m; hits = 0;
      await page.reload();
      await expect(page.locator('#go-rand')).toBeVisible();
      expect(hits).toBe(1); expect(await newest(page)).toBe(true);
    });
    await slow(page, 0, async () => {
      mark = '<!--another-copy-->'; vmode = 'stale'; hits = 0; // version.json already new, the page still the old one
      await page.reload(); await expect(page.locator('#go-rand')).toBeVisible();
      await page.reload(); await expect(page.locator('#go-rand')).toBeVisible();
      expect(hits).toBe(2); // one download per open, no reload loop
      expect(await page.evaluate(() => document.documentElement.outerHTML.includes('another-copy'))).toBe(false);
    });
  });

  test('slow connection: fonts, icon and app info come from the saved copy without waiting on the network', async ({ page }) => {
    test.setTimeout(60000);
    await installed(page);
    await slow(page, 0, async () => {
      slowFiles = 20000;
      const ms = await page.evaluate(async () => { const t = performance.now(); await Promise.all(['manifest.webmanifest', '../tab-icon.svg', '../app-icon.svg'].map(f => fetch(f).then(r => r.text()))); return performance.now() - t; });
      expect(ms).toBeLessThan(2000);
      await page.reload();
      await expect.poll(() => page.evaluate(() => document.fonts.check('16px "Be Vietnam Pro"') && document.fonts.status === 'loaded'), { timeout: 3000 }).toBe(true);
    });
  });

  test('rule 3: the new page arriving during the countdown opens at once', async ({ page }) => {
    test.setTimeout(90000);
    await installed(page);
    await slow(page, 0, async () => {
      pageDelay = 7000;
      const t0 = Date.now();
      page.reload().catch(() => {});
      await expect(page.locator('#sw-slow')).toBeVisible({ timeout: 10000 });
      await expect.poll(() => newest(page).catch(() => false), { timeout: 8000 }).toBe(true); // opened before the countdown ran out
      await expect(page.locator('#go-rand')).toBeVisible();
      expect(Date.now() - t0).toBeLessThan(10000);
    });
  });

  test('rule 3: Tiếp tục chờ, then the download breaks off: the saved page opens', async ({ page }) => {
    test.setTimeout(90000);
    await installed(page);
    await slow(page, 0, async () => {
      cut = 8000;
      page.reload().catch(() => {});
      await page.locator('#sw-wait').click({ timeout: 10000 });
      await expect(page.locator('#go-rand')).toBeVisible({ timeout: 12000 });
      expect(await newest(page)).toBe(false);
    });
  });

  test('rule 3: two tabs that both wait each get the new page', async ({ page, context }) => {
    test.setTimeout(90000);
    await installed(page);
    const two = await context.newPage(); await two.goto(base);
    await slow(page, 0, async () => {
      pageDelay = 12000;
      for (const p of [page, two]) p.reload().catch(() => {});
      for (const p of [page, two]) await p.locator('#sw-wait').click({ timeout: 25000 }); // a tap may count as done only once the new page is here
      for (const p of [page, two]) { await expect(p.locator('#go-rand')).toBeVisible({ timeout: 20000 }); expect(await newest(p)).toBe(true); }
    });
    await two.close();
  });

  test('rules 3 and 6: the site answers with a server error: the saved page opens, not the error', async ({ page }) => {
    await installed(page);
    for (const m of ['', 'missing']) await slow(page, 0, async () => {
      down = true; vmode = m;
      await page.goto(base);
      await expect(page.locator('#go-rand')).toBeVisible({ timeout: 5000 });
      expect(await newest(page)).toBe(false);
    });
  });

  test('rule 2: a new version opens even when the browser still keeps its own copy of the old page', async ({ page }) => {
    maxAge = 600; // GitHub Pages lets browsers keep a page for 10 minutes
    try {
      await installed(page);
      mark = '<!--newer-copy-->';
      await page.goto('about:blank'); await page.goto(base);
      await expect(page.locator('#go-rand')).toBeVisible();
      expect(await newest(page)).toBe(true);
    } finally { maxAge = 0; mark = ''; }
  });

  test('rules 1 and 3: a shared link with extra parts (?fbclid=…) uses the same saved page', async ({ page }) => {
    test.setTimeout(60000);
    await installed(page);
    await slow(page, 0, async () => {
      await page.goto(base + '?fbclid=abc'); expect(await newest(page)).toBe(true);
      hits = 0; await page.goto(base + '?fbclid=def'); await expect(page.locator('#go-rand')).toBeVisible();
      expect(hits).toBe(0); expect(await newest(page)).toBe(true); // already saved: no second download
      mark = '<!--newer-copy--><!--third-copy-->'; pageDelay = 7000;
      page.goto(base + '?fbclid=ghi').catch(() => {});
      await expect(page.locator('#sw-slow')).toBeVisible({ timeout: 10000 });
      await expect(page.locator('#go-rand')).toBeVisible({ timeout: 9000 }); // it arrived during the countdown
      expect(await page.evaluate(() => document.documentElement.outerHTML.includes('third-copy'))).toBe(true);
    });
  });

  // One worker for all pages (milestone 3): each language by itself, and the main page always from the saved copy.
  const start = page => page.locator('#go-rand');
  const shows = async (page, lang) => { await expect(start(page)).toBeVisible(); expect(await page.locator('html').getAttribute('lang')).toBe(lang); };
  test('offline: every language, the main address with its #page, and /en without the last slash', async ({ page, context }) => {
    await installed(page);
    await context.setOffline(true);
    for (const l of ALL) for (const end of ['/', '', '/index.html', '/?fbclid=abc']) { await page.goto(`${site}${l}${end}`); await shows(page, l); expect(new URL(page.url()).pathname).toBe(`/app/${l}${end === '/index.html' ? end : '/'}`); }
    await page.goto('about:blank'); await page.goto(`${site}#bank`);
    await expect(page.locator('#v-bank')).toBeVisible(); expect(page.url()).toBe(`${base}#bank`);
    await context.setOffline(false);
  });

  test('a new version of one language: the other opens its saved page with no download, and is never handed the wrong page', async ({ page }) => {
    await installed(page);
    await slow(page, 0, async () => {
      only = OTHER; hits = 0;
      await page.reload(); await shows(page, LANG); expect(hits).toBe(0); expect(await newest(page)).toBe(false);
      await page.goto(`${site}${OTHER}/`); await shows(page, OTHER); expect(hits).toBe(1); expect(await newest(page)).toBe(true);
      await page.goto(base); await shows(page, LANG); expect(hits).toBe(1); expect(await newest(page)).toBe(false);
    });
  });

  test('slow network in two languages: each slow screen is in its own language, and a choice counts only for its own page', async ({ page, context }) => {
    test.setTimeout(90000);
    await installed(page);
    const two = await context.newPage(); await two.goto(`${site}${OTHER}/`); await shows(two, OTHER);
    await slow(page, 0, async () => {
      pageDelay = 12000;
      for (const p of [page, two]) p.reload().catch(() => {});
      for (const p of [page, two]) await expect(p.locator('#sw-slow')).toBeVisible({ timeout: 10000 });
      expect([await page.locator('html').getAttribute('lang'), await two.locator('html').getAttribute('lang')]).toEqual([LANG, OTHER]);
      await expect(page.locator('#sw-h')).toHaveText(ui('offline.slow'));
      await page.locator('#sw-wait').click(); await two.locator('#sw-saved').click();
      await shows(two, OTHER); expect(await newest(two)).toBe(false);
      await expect(start(page)).toBeVisible({ timeout: 20000 }); await shows(page, LANG); expect(await newest(page)).toBe(true); // it waited for its own new page
    });
    await two.close();
  });

  test('main address: opens at once from the saved copy, also on a slow network', async ({ page }) => {
    test.setTimeout(60000);
    await installed(page);
    await slow(page, 0, async () => {
      mark = ''; slowFiles = 20000; // the pages are the same, everything else crawls
      const t = Date.now(); await page.goto(site); await shows(page, LANG); expect(Date.now() - t).toBeLessThan(4000);
    });
  });

  test("the worker removes this app's older copies and no other site's", async ({ page }) => {
    await page.goto(base); await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); for (const k of ['vndmv-1.28.2', 'another-site-1']) await caches.open(k); });
    await page.goto('about:blank'); await page.goto(base);
    const { version } = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
    await expect.poll(() => page.evaluate(() => caches.keys().then(k => k.sort())), { timeout: 10000 }).toEqual(['another-site-1', `vndmv-${version}`]);
  });

  test('an address that is no page of the app shows what the site answers', async ({ page }) => {
    await installed(page);
    const answer = await page.goto(`${site}fr/`);
    expect(answer.status()).toBe(404); await expect(page.locator('body')).toHaveText('no such file');
    errors = errors.filter(e => !/404/.test(e)); // the browser's own line about it
  });
});

/* ---- UI/UX standards (docs/UI-UX.md) turned into checks ---- */
test('bank groups by topic, shows a fixed number per question, and the dot legend without opening filters', async ({ page }) => {
  await tab(page, 'bank').click();
  const topics = [...new Set(BANK.questions.map(q => q.topic))];
  await expect(page.locator('#b-list h3.tsep')).toHaveCount(topics.length);
  await expect(page.locator('#b-list h3.tsep').first()).toContainText(topics[0]);
  await expect(page.locator('#b-list h3.tsep .ttl').first()).toBeVisible(); // the topic name shows, not only its count
  await page.locator('#b-gfold summary').click(); // Ghi chú folds, its dots show in the folded line (Pine, Dec 22)
  await expect(page.locator('#b-legend')).toBeVisible();
  await expect(page.locator('#b-legend')).toContainText(ui('level.new'));
  await expect(page.locator('#b-legend')).toContainText(ui('level.weak'));
  await expect(page.locator('#b-list .qid').first()).toHaveText('#' + BANK.questions[0].no);
  await page.locator('#b-q').fill('59');
  await expect(page.locator('#b-count')).toHaveText(filtering(1));
  await expect(page.locator('#b-list .qid')).toHaveText('#59');
});

test('settings shows the release version from package.json', async ({ page }) => {
  const { version } = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
  // footer line at the bottom of Luyện thi (Pine picked it, Dec 19)
  await expect(page.locator('#foot-ver')).toHaveText(ui('nav.version', { v: version }));
  await expect(page.locator('#go-info2')).toHaveText(ui('home.settings'));
  await page.locator('#go-info2').click();
  await expect(page.locator('#version')).toHaveText(ui('nav.version', { v: version }));
  expect(readFileSync(resolve('dist', LANG, 'index.html'), 'utf8')).not.toContain('__VERSION__');
});

test('question numbers never show during a test', async ({ page }) => {
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  await expect(page.locator('#v-quiz .qid')).toHaveCount(0);
  const t = await page.locator('#qtext').textContent();
  expect(t).not.toMatch(/^#?\d+[ .:]/);
});

test('reference link is labelled plainly and names the handbook year', async ({ page }) => {
  await page.locator('#go-rand').click();
  await answer(page, { correct: false });
  const more = page.locator('#qfb details.more');
  await expect(more.locator('summary')).toHaveText(ui('reference.title'));
  await more.locator('summary').click();
  const year = BANK.meta.handbook.edition.match(/\d{4}/)[0];
  await expect(more.locator('.ropen')).toHaveText(`${ui('reference.open')} ${ui('reference.handbook', { year })}`); // Pine's format, Dec 22
  await expect(page.locator('body')).not.toContainText('như thật');
});

test('long question text stays readable on every list (no word-per-line squeeze)', async ({ page }) => {
  await page.locator('#go-rand').click();
  for (let i = 0; i < 20; i++) { await answer(page, { correct: i % 3 !== 0 }); await next(page); }
  const check = async sel => {
    // The text column must get most of the row, so long questions wrap in a few lines, not one word per line.
    const boxes = await page.locator(sel).evaluateAll(els => els.filter(e => e.offsetParent).map(e => e.getBoundingClientRect().width));
    expect(boxes.length).toBeGreaterThan(0);
    const vw = page.viewportSize().width;
    for (const w of boxes) expect(w, 'text column width').toBeGreaterThan(Math.min(vw, 720) * 0.55);
  };
  await check('#r-list .ritem > summary > div');
  await openStats(page);
  for (const g of await page.locator('.sgrp > summary').all()) await g.click();
  await check('#s-body .srow .qt');
  await tab(page, 'bank').click(); await page.locator('#b-openall').click(); // topics start folded (review item 13)
  await check('#b-list .ritem > summary > div');
});

test('"Bạn" labels in drawn pictures never overlap a car', async ({ page }) => {
  await page.goto(PAGE);
  const hits = await page.evaluate(you => {
    const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;width:400px'; document.body.append(box);
    const out = [];
    for (const [key, svg] of Object.entries(window.__ART)) {
      box.innerHTML = svg; const s = box.querySelector('svg'); s.setAttribute('width', '400');
      const cars = [...s.querySelectorAll('g > rect:first-child')].map(r => r.getBoundingClientRect());
      for (const t of s.querySelectorAll('text')) {
        if (t.textContent !== you) continue;
        const b = t.getBoundingClientRect();
        if (cars.some(c => b.left < c.right - 1 && b.right > c.left + 1 && b.top < c.bottom - 1 && b.bottom > c.top + 1)) out.push(key);
      }
    }
    box.remove(); return out;
  }, ui('art.words.you'));
  expect(hits).toEqual([]);
});

test('text in drawn pictures stays inside the picture', async ({ page }) => {
  await page.goto(PAGE);
  const cut = await page.evaluate(() => {
    const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;width:400px'; document.body.append(box);
    const out = [];
    for (const [key, svg] of Object.entries(window.__ART)) {
      box.innerHTML = svg; const s = box.querySelector('svg'); s.setAttribute('width', '400');
      const f = s.getBoundingClientRect();
      for (const t of s.querySelectorAll('text')) {
        const b = t.getBoundingClientRect();
        if (b.left < f.left - 0.5 || b.right > f.right + 0.5 || b.top < f.top - 0.5 || b.bottom > f.bottom + 0.5) out.push(key + ': ' + t.textContent);
      }
    }
    box.remove(); return out;
  });
  expect(cut).toEqual([]);
});

test('opened questions in the bank read as separate cards', async ({ page }) => {
  await page.goto(PAGE);
  await tab(page, 'bank').click(); await page.locator('#b-openall').click(); // topics start folded (review item 13)
  const items = page.locator('#b-list details.ritem');
  await items.nth(0).locator('summary').click();
  await items.nth(1).locator('summary').click();
  const look = await page.evaluate(() => {
    const [a, b] = [...document.querySelectorAll('#b-list details.ritem[open]')];
    const cs = getComputedStyle(a), hs = getComputedStyle(a.querySelector('summary'));
    return { gap: b.getBoundingClientRect().top - a.getBoundingClientRect().bottom, edge: parseFloat(cs.borderLeftWidth), sticky: hs.position, head: hs.backgroundColor, card: cs.backgroundColor };
  });
  expect(look.gap).toBeGreaterThanOrEqual(12);
  expect(look.edge).toBeGreaterThanOrEqual(4);
  expect(look.sticky).toBe('sticky');
  expect(look.head).not.toBe(look.card);
});

// The redrawn pictures follow the handbook figures (one-way turn figure; Parking on a Hill).
test('one-way and hill-parking pictures show what the handbook figures show', async ({ page }) => {
  await page.goto(PAGE);
  const art = await page.evaluate(() => window.__ART);
  expect((art['sc-oneway'].match(/data-part="oneway-sign"/g) || []).length).toBe(4);
  expect(art['park-down-curb']).toContain('data-part="curb"');
  expect(art['park-up-curb']).toContain('data-part="curb"');
  expect(art['park-no-curb']).not.toContain('data-part="curb"');
  // the hill pictures must not show the answer: all four wheels are drawn straight (no rotated wheel)
  for (const k of ['park-down-curb', 'park-up-curb', 'park-no-curb']) expect(art[k]).not.toMatch(/<rect[^>]*rotate/);
});

// #46: a divided highway with two lanes each way, as the handbook rule says; the median is drawn and named.
test('divided-highway school bus picture shows a named median and two lanes each way', async ({ page }) => {
  await page.goto(PAGE);
  const s = await page.evaluate(() => window.__ART['sc-school-bus-divided']);
  expect(s).toContain('data-part="median"');
  expect(s).toContain(`>${ui('art.words.median')}<`);
  expect(s).toMatch(/data-part="lane-line" d="M0 \d+H220M0 \d+H220"/); // one dashed lane line on each side
  expect(s).toContain('data-part="edge-yellow"');
  expect(s).toContain('data-part="plants"'); // bushes and trees on the median (Pine's pick)
  expect((s.match(/class="blink"/g) || []).length).toBe(4); // bus red lights flash
});

// Pine (Dec 16): the question must read differently from its choices, and topics must look like headed groups.
test('bank: question text stands apart from the choices, and each topic is a headed group', async ({ page }) => {
  await tab(page, 'bank').click(); await page.locator('#b-openall').click(); // topics start folded (review item 13)
  const first = page.locator('#b-list details.ritem').first();
  await first.locator('summary').click();
  await expect(first.locator('.optcap')).toHaveText(ui('bank.chooseOne'));
  const look = await first.evaluate(d => {
    const q = getComputedStyle(d.querySelector('summary > div')), o = getComputedStyle(d.querySelector('.opt'));
    return { qw: +q.fontWeight, ow: +o.fontWeight };
  });
  expect(look.qw).toBeGreaterThanOrEqual(600);
  expect(look.qw).toBeGreaterThan(look.ow);
  const topics = [...new Set(BANK.questions.map(q => q.topic))];
  await expect(page.locator('#b-list > section.tblk')).toHaveCount(topics.length);
  const g = await page.locator('#b-list > section.tblk').first().evaluate(s => {
    const h = getComputedStyle(s.querySelector('h3.tsep')), body = getComputedStyle(document.body);
    return { hSize: parseFloat(h.fontSize), bodySize: parseFloat(body.fontSize), items: s.querySelectorAll(':scope > details.ritem').length };
  });
  expect(g.hSize).toBeGreaterThan(g.bodySize);
  expect(g.items).toBe(BANK.questions.filter(q => q.topic === topics[0]).length);
});

// Pine (Dec 21): one list grouped by topic; every topic opens and closes with one tap, plus Mở tất cả / Thu gọn tất cả.
// Dec 23 (review item 13, Pine's OK): topics start folded.
test('bank topics start folded, open and close with one tap, and Mở tất cả / Thu gọn tất cả work', async ({ page }) => {
  await tab(page, 'bank').click();
  const topics = [...new Set(BANK.questions.map(q => q.topic))];
  const heads = page.locator('#b-list .tgt');
  await expect(heads).toHaveCount(topics.length);
  await expect(page.locator('#b-list details.ritem:visible')).toHaveCount(0);
  await expect(heads.first()).toHaveAttribute('aria-expanded', 'false');
  await page.locator('#b-openall').click();
  await expect(page.locator('#b-list details.ritem:visible')).toHaveCount(N);
  const h1 = heads.nth(1), n1 = BANK.questions.filter(q => q.topic === topics[1]).length;
  await expect(h1).toHaveAttribute('aria-expanded', 'true');
  await expect(h1).toContainText(ui('common.questions', { n: n1 }));
  expect((await h1.boundingBox()).height).toBeGreaterThanOrEqual(44); // easy tap target on a phone
  await h1.click();
  await expect(h1).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#b-list details.ritem:visible')).toHaveCount(N - n1);
  await page.locator('#b-closeall').click();
  await expect(page.locator('#b-list details.ritem:visible')).toHaveCount(0);
  // a search opens the topics that have matches
  await page.locator('#b-q').fill(FIND.rare);
  const n = BANK.questions.filter(q => (q.q + ' ' + q.options.join(' ')).toLowerCase().includes(FIND.rare)).length;
  await expect(page.locator('#b-list details.ritem:visible')).toHaveCount(n);
  await page.locator('#b-q').fill('');
  await page.locator('#b-openall').click();
  await expect(page.locator('#b-list details.ritem:visible')).toHaveCount(N);
});

// Pine (Dec 28): with "Theo máy", the icon follows the phone while the page is open; a chosen theme stays.
test('sun/moon icon follows the phone when the theme is "Theo máy", and only then', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' }); await page.goto(PAGE);
  const phone = colorScheme => page.emulateMedia({ colorScheme });
  const icon = name => expect(page.locator('#go-theme use')).toHaveAttribute('href', `#i-${name}`);
  const saved = () => page.evaluate(() => localStorage.getItem('vndmv.theme'));
  await icon('moon');
  await phone('dark'); await icon('sun');
  await phone('light'); await icon('moon');
  expect(await saved()).toBe('');
  for (const [theme, name] of [['light', 'moon'], ['dark', 'sun']]) {
    await page.evaluate(t => document.querySelector(`[data-th="${t}"]`).click(), theme); await icon(name);
    for (const scheme of ['dark', 'light']) { await phone(scheme); await page.waitForTimeout(100); await icon(name); expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(theme); }
    expect(await saved()).toBe(theme);
  }
  await page.evaluate(() => document.querySelector('[data-th=""]').click()); await icon('moon'); // back to "Theo máy"
  await phone('dark'); await icon('sun');
});

// Pine (Dec 16): basic on-page SEO so search engines and link previews describe the page well.
test('search and link-preview basics are in place', async ({ page }) => {
  const { homepage } = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
  expect(homepage).toMatch(/^https:\/\/.+\/$/);
  await page.goto(PAGE);
  expect(await page.locator('html').getAttribute('lang')).toBe(LANG);
  const title = await page.title();
  expect(title).toBe(ui('head.title')); expect(title).toContain('DMV'); expect(title).toContain('California');
  expect(title.length).toBeLessThanOrEqual(70);
  const meta = sel => page.locator(sel).getAttribute('content');
  const desc = await meta('meta[name="description"]');
  expect(desc.length).toBeGreaterThan(80); expect(desc.length).toBeLessThanOrEqual(220);
  expect(desc).toBe(ui('head.description', { n: BANK.questions.length, exam: BANK.meta.testFormat.adult.questions })); // both counts come from the bank, never stale
  const mine = `${homepage}${LANG}/`;
  expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(mine);
  expect(await meta('meta[property="og:url"]')).toBe(mine);
  expect(await meta('meta[property="og:image"]')).toBe(mine + 'og.png');
  expect(await meta('meta[property="og:title"]')).toBeTruthy();
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(ld['@type']).toBe('WebApplication'); expect(ld.inLanguage).toBe(LANG); expect(ld.url).toBe(mine); expect(ld.isAccessibleForFree).toBe(true);
  // files at the site root
  for (const f of ['og.png', `${LANG}/og.png`]) {
    const png = readFileSync(resolve('dist', f));
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], f).toEqual([1200, 630]);
  }
  expect(readFileSync(resolve('dist/robots.txt'), 'utf8')).toContain(`Sitemap: ${homepage}sitemap.xml`);
  // the main address and every language: in the sitemap, and each page names them all as translations of one another
  const langs = BUILT, html = f => readFileSync(resolve('dist', f, 'index.html'), 'utf8');
  expect([...readFileSync(resolve('dist/sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])).toEqual([homepage, ...langs.map(l => `${homepage}${l}/`)]);
  for (const f of ['.', ...langs]) expect(Object.fromEntries([...html(f).matchAll(/<link rel="alternate" hreflang="(.*?)" href="(.*?)">/g)].map(m => [m[1], m[2]])), f).toEqual({ ...Object.fromEntries(langs.map(l => [l, `${homepage}${l}/`])), 'x-default': homepage });
  expect(html('.')).toContain(`<link rel="canonical" href="${homepage}">`); expect(html('.')).toContain(`<meta property="og:image" content="${homepage}og.png">`);
  // Pine's words, Dec 28: the English name, with the other languages behind it. Within Google's limits for both.
  const [names, texts] = langs.includes('es') ? ['Tiếng Việt, Español', 'Luyện thi viết bằng lái xe California, Práctica del examen escrito del DMV de California'] : ['Tiếng Việt', 'Luyện thi viết bằng lái xe California'];
  for (const [text, max, tag] of [[`California DMV Written Test Practice (${names})`, 70, t => `<title>${t}</title>`], [`California DMV written test practice (${texts})`, 220, t => `<meta name="description" content="${t}">`]]) { expect(html('.')).toContain(tag(text)); expect(text.length).toBeLessThanOrEqual(max); }
  for (const f of ['.', LANG]) expect(readFileSync(resolve('dist', f, 'index.html'), 'utf8')).not.toMatch(/__(VERSION|SITE|COUNT)__/);
});

test('search: letters without marks also find those with them; a mark that is typed counts', async ({ page }) => {
  await tab(page, 'bank').click();
  const search = page.locator('#b-q'), count = n => expect(page.locator('#b-count')).toHaveText(filtering(n));
  const texts = BANK.questions.map(q => [q.q, ...q.options].join(' ').toLowerCase());
  for (const [typed, word] of Object.entries(FIND.bare)) {
    const some = texts.filter(s => s.includes(word)).length, all = texts.filter(s => bare(s).includes(typed.toLowerCase())).length;
    expect(some).toBeGreaterThan(0); expect(all).toBeGreaterThanOrEqual(some);
    await search.fill(typed); await count(all);
    for (const w of [word, word.toUpperCase(), word.normalize('NFD'), ` ${word} `]) { await search.fill('zzzz'); await search.fill(w); await count(some); } // capitals, and letters and marks sent apart, as some keyboards do
  }
});

// Code review, Jan 1, 2027 (4): phones may type ’ for ' and “ ” for ".
test('search: curly and straight apostrophes and quotation marks find the same questions', async ({ page }) => {
  await tab(page, 'bank').click(); const search = page.locator('#b-q'), count = page.locator('#b-count'), texts = BANK.questions.map(q => [q.q, ...q.options].join(' ').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"'));
  for (const [straight, curly] of [["'", '’'], ["'", '‘'], ['"', '“'], ['"', '”']]) {
    const word = texts.join(' ').match(new RegExp(`\\p{L}*${straight}\\p{L}*`, 'u'))[0], n = texts.filter(s => (bare(word) === word ? bare(s) : s).includes(word)).length; expect(n).toBeGreaterThan(0); // without marks, any marks match
    for (const w of [word, word.replaceAll(straight, curly)]) { await search.fill('zzzz'); await search.fill(w); await expect(count, w).toHaveText(filtering(n)); }
  }
});

// Code review, Jan 1, 2027 (7): a slow phone draws the page before the program runs, so the theme comes first.
for (const theme of ['dark', 'light', '']) test(`the chosen theme is set before anything is drawn: "${theme}"`, async ({ page }) => {
  await page.goto(PAGE); await page.evaluate(t => localStorage.setItem('vndmv.theme', t), theme);
  await page.addInitScript(() => new MutationObserver((_, o) => { if (document.body) { window.atFirst = document.documentElement.dataset.theme || ''; o.disconnect(); } }).observe(document, { childList: true, subtree: true }));
  await page.reload(); expect(await page.evaluate(() => window.atFirst)).toBe(theme);
});

test('every picture the README shows is published with the site or in the repo', async () => {
  const readme = readFileSync(resolve('README.md'), 'utf8'), { homepage } = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
  const pictures = [...readme.matchAll(/<img [^>]*src="([^"]+)"/g)].map(m => m[1]), badges = pictures.filter(src => src.startsWith('https://img.shields.io/'));
  const ours = pictures.filter(src => !badges.includes(src));
  expect(badges.length).toBe(4); expect(ours.length).toBe(2 + 2 * BUILT.length); // icon and phones, then a button and a picture per language
  for (const src of ours) {
    if (!src.startsWith('https:')) { expect(readFileSync(resolve(src), 'utf8'), src).toContain('<svg'); continue; }
    expect(src.startsWith(`${homepage}readme/`), src).toBe(true); expect(readFileSync(resolve('dist', src.slice(homepage.length))).length, src).toBeGreaterThan(1000);
  }
});

test('the README has a start button and one closed part per language, with the right numbers', async () => {
  const readme = readFileSync(resolve('README.md'), 'utf8'), { homepage } = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
  const parts = readme.split('<details>').slice(1).map(s => s.split('</details>')[0]);
  expect(parts.length).toBe(BUILT.length); // <details open> would be one part less
  const part = parts[BUILT.indexOf(LANG)], name = LANGUAGES[LANG].name, all = (re, s) => [...s.matchAll(re)].map(m => m[1]);
  expect(part).toContain(`<summary><h2>${name}</h2></summary>`);
  expect(readme.replace(/alt="[^"]*"/g, '').split(name).length - 1, `${name} once on the page`).toBe(1);
  const [button] = all(new RegExp(`<a href="${homepage}${LANG}/">(.*?)</a>`, 'g'), readme), [words] = all(/alt="([^"]+)"/g, button);
  expect(readFileSync(resolve(all(/src="([^"]+)"/g, button)[0]), 'utf8')).toContain(`>${words}</text>`);
  expect(all(/readme\/(\w+)\.png/g, part)).toEqual([LANG]);
  const topics = new Set(BANK.questions.map(q => q.topic)).size, samples = BANK.questions.flatMap(q => q.sources).filter(s => /^DMV\d$/.test(s)).length; // the 4 sample tests share some questions
  const numbers = all(/^- (.*)$/gm, part).slice(0, 4).map(line => [...new Set(line.match(/\d+/g).map(Number))].filter(n => n !== 4).sort((a, b) => a - b)); // "4 đề mẫu" is a word in the others
  expect(numbers).toEqual([
    [topics, samples, N, 2025],
    [18, ADULT.passCorrect, ADULT.questions, MINOR.passCorrect, MINOR.questions],
    [20],
    [BANK.questions.filter(q => q.fact).length],
  ]);
});

test('the handbook is always named "Sổ tay hướng dẫn lái xe" or, where short, "sổ tay lái xe"', async () => {
  // Pine's rule (Dec 17 2026): the DMV's own Vietnamese name, never a bare "sổ tay".
  test.skip(LANG !== 'vi', 'a rule for the Vietnamese name');
  const { readFileSync } = await import('node:fs');
  const built = readFileSync(`dist/${LANG}/index.html`, 'utf8') + readFileSync('README.md', 'utf8');
  const bare = [...built.matchAll(/.{0,30}[Ss]ổ [Tt]ay(?! (hướng dẫn )?lái xe).{0,20}/g)].map(m => m[0]);
  expect(bare).toEqual([]);
});

test('"Hiện toàn bộ câu hỏi" shows only while the list is narrowed, and clears every filter', async ({ page }) => {
  await tab(page, 'bank').click();
  const reset = page.locator('#b-reset');
  await expect(reset).toBeHidden();
  await expect(page.locator('#b-cbar')).not.toHaveClass(/\bon\b/); // one count bar: plain when nothing is filtered...
  await page.locator('#b-q').fill(FIND.common);
  await expect(reset).toBeVisible();
  await expect(reset).toHaveText(ui('bank.reset'));
  await expect(page.locator('#b-cbar')).toHaveClass(/\bon\b/); // ...tinted, with the reset button, while filtering
  await expect(page.locator('#b-count')).toContainText(ui('bank.filtering'));
  await page.locator('#b-ftoggle').click();
  await page.locator('#b-kinds [data-f="img"]').click();
  await page.locator('#b-sort').selectOption('freq');
  await reset.click();
  await expect(reset).toBeHidden();
  await expect(page.locator('#b-q')).toHaveValue('');
  await expect(page.locator('#b-sort')).toHaveValue('id');
  await expect(page.locator('#b-kinds [data-f="img"]')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#b-count')).toHaveText(ui('common.questions', { n: N }));
  await page.locator('#b-tdet summary').click();
  await page.locator('#b-topics button').nth(1).click();
  await expect(reset).toBeVisible();
  expect(await reset.evaluate(e => e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
});

test('Luyện thi: the presets in Pine\'s order, no subtitles, quick ones start at once', async ({ page }) => {
  const rows = await page.locator('#v-home button:visible').evaluateAll(bs => bs.map(b => b.textContent.trim()));
  expect(rows.slice(0, 5)).toEqual([ui('home.random'), ui('home.numbers'), ui('names.exam'), ui('home.weak'), ui('home.custom')]);
  await expect(page.locator('#go-resume')).toBeHidden();
  await page.locator('#go-rand').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
  await expect(page.locator('#tname')).toHaveText(ui('names.random'));
  await expect(page.locator('nav.tabs [aria-current]')).toHaveCount(0); // the test page is its own page
});

test('home progress has an empty-state line before any test', async ({ page }) => {
  await expect(page.locator('#home-sum')).toContainText(ui('home.progress'));
  await expect(page.locator('#home-sum')).toContainText(ui('home.noHistory'));
});

test('in a test the green box holds only the question; its tags show under it on tap', async ({ page }) => {
  await page.locator('#go-rand').click();
  await expect(page.locator('.sign .chip')).toHaveCount(0);
  await expect(page.locator('#qchips')).toBeHidden();
  await page.locator('#q-info').click();
  await expect(page.locator('#qchips .chip').first()).toBeVisible();
  const [c, s] = await Promise.all([page.locator('#qchips').boundingBox(), page.locator('.sign').boundingBox()]);
  expect(c.y).toBeGreaterThanOrEqual(s.y + s.height - 1);
  // a new question starts with the tags folded again
  await answer(page); await next(page);
  await expect(page.locator('#qchips')).toBeHidden();
});

test('Câu hỏi: one list; Số câu keeps topic groups, other sorts drop them; filter groups have titles', async ({ page }) => {
  await tab(page, 'bank').click();
  await expect(page.locator('#v-flat, #v-group')).toHaveCount(0); // the view switch is gone (Pine, Dec 21)
  const nT = new Set(BANK.questions.map(q => q.topic)).size;
  await expect(page.locator('#b-list .tsep')).toHaveCount(nT);
  await expect(page.locator('#b-list details.ritem')).toHaveCount(BANK.questions.length);
  await expect(page.locator('#b-fold')).toBeVisible();
  await page.locator('#b-ftoggle').click();
  for (const t of [ui('bank.topic'), ui('bank.sort'), ui('bank.kind')]) await expect(page.locator('#b-filters .olab', { hasText: t })).toBeVisible();
  await expect(page.locator('#b-topics')).toBeHidden(); // Chủ đề starts folded
  await page.locator('#b-tdet summary').click();
  const box = await page.locator('#b-topics').evaluate(e => ({ h: e.clientHeight, sh: e.scrollHeight, row: e.querySelector('button').offsetHeight }));
  expect(box.h).toBeLessThanOrEqual(box.row * 3 + 14); // at most 3 rows show
  expect(box.sh).toBeGreaterThan(box.h); // the rest scrolls
  await page.locator('#b-topics button').nth(2).click();
  await expect(page.locator('#b-tsum')).toHaveText(BANK.questions.map(q => q.topic).filter((x, i, a) => a.indexOf(x) === i)[1]); // the chosen topic shows by name
  await page.locator('#b-topics button').first().click();
  await page.locator('#b-sort').selectOption('freq');
  await expect(page.locator('#b-list .tsep')).toHaveCount(0);
  await expect(page.locator('#b-count')).toHaveText(ui('common.questions', { n: BANK.questions.length })); // a sort hides nothing: plain bar, no reset
  await expect(page.locator('#b-reset')).toBeHidden();
  await expect(page.locator('#b-fold')).toBeHidden();
  await expect(page.locator('#b-list details.ritem')).toHaveCount(BANK.questions.length);
  await page.locator('#b-sort').selectOption('id');
  await expect(page.locator('#b-list .tsep')).toHaveCount(nT);
  // Ghi chú: one titled legend; questions with pictures show only the icon
  await expect(page.locator('#b-gfold .gsum')).toHaveText(ui('bank.legend'));
  await expect(page.locator('#b-list .qmeta').first()).toHaveText('');
});

test('Câu hỏi: Sai nhiều nhất and Hay sai are greyed with a fitting hint until there is a wrong answer', async ({ page }) => {
  await tab(page, 'bank').click();
  await page.locator('#b-ftoggle').click();
  await expect(page.locator('#b-sort option[value="hard"]')).toBeDisabled();
  await expect(page.locator('#b-kinds [data-f="weak"]')).toBeDisabled();
  await expect(page.locator('#b-nohist')).toBeVisible();
  await page.evaluate(id => localStorage.setItem('vndmv.stats.v2', JSON.stringify({ [id]: { s: 1, w: 0, l: 1, k: 1, t: 1 } })), BANK.questions[0].id);
  await page.reload(); await tab(page, 'bank').click(); await page.locator('#b-ftoggle').click();
  // history but never wrong: still greyed, with its own hint
  await expect(page.locator('#b-sort option[value="hard"]')).toBeDisabled();
  await expect(page.locator('#b-nohist')).toHaveText(ui('bank.needWrong'));
  await page.evaluate(id => localStorage.setItem('vndmv.stats.v2', JSON.stringify({ [id]: { s: 1, w: 1, l: 0, k: 0, t: 1 } })), BANK.questions[0].id);
  await page.reload(); await tab(page, 'bank').click(); await page.locator('#b-ftoggle').click();
  await expect(page.locator('#b-sort option[value="hard"]')).toBeEnabled();
  await expect(page.locator('#b-nohist')).toBeHidden();
  await page.locator('#b-kinds [data-f="weak"]').click();
  await expect(page.locator('#b-count')).toHaveText(filtering(1));
});

test('Tự tạo đề: default is 20 random from all topics; topics, count and answer timing work together', async ({ page }) => {
  const hot = BANK.questions.filter(q => q.hot);
  const T = [...new Set(BANK.questions.map(q => q.topic))];
  await page.locator('#go-custom').click();
  await expect(page.locator('#custom-ask')).toBeVisible();
  for (const id of ['o-tlab', 'o-nlab', 'o-ilab']) await expect(page.locator('#' + id)).toBeVisible();
  await expect(page.locator('#o-topics button[data-t=""]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#o-topics button')).toHaveCount(T.length + 1);
  await expect(page.locator('#o-nseg [data-n="20"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#o-tcount')).toHaveText(ui('custom.match', { n: BANK.questions.length }));
  await expect(page.locator('#o-count')).toHaveText(ui('custom.random', { i: 20, n: BANK.questions.length }));
  for (const [id, label] of [['o-tlab', ui('custom.topics')], ['o-nlab', ui('custom.count')], ['o-ilab', ui('custom.answers')]]) await expect(page.locator('#' + id)).toHaveText(label);
  await expect(page.locator('#o-reset')).toBeHidden();
  await topicButton(page, '#o-topics', T[0]).click();
  await topicButton(page, '#o-topics', T[1]).click();
  await expect(page.locator('#o-topics button[data-t=""]')).toHaveAttribute('aria-pressed', 'false');
  const Y = BANK.questions.filter(q => q.topic === T[0] || q.topic === T[1]).length;
  await expect(page.locator('#custom-yes')).toHaveText(ui('custom.startCount', { n: 20 }));
  await expect(page.locator('#o-tcount')).toHaveText(ui('custom.match', { n: Y }));
  await expect(page.locator('#o-count')).toHaveText(ui('custom.random', { i: 20, n: Y }));
  for (const n of [10, 20, 36]) await expect(page.locator(`#o-nseg [data-n="${n}"]`)).toBeEnabled({ enabled: n <= Y });
  await page.locator('#n').fill('150');
  await expect(page.locator('#o-count')).toHaveText(ui('custom.tooFew', { n: Y }));
  await expect(page.locator('#custom-yes')).toHaveText(ui('custom.startCount', { n: Y }));
  await page.locator('#o-nseg [data-n="all"]').click();
  await expect(page.locator('#custom-yes')).toHaveText(ui('custom.startCount', { n: Y }));
  await expect(page.locator('#o-count')).toHaveText(ui('custom.willHave', { n: Y }));
  await page.locator('#o-inst-n').click();
  await page.locator('#custom-yes').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: Y }));
  await expect(page.locator('#qfb')).toBeEmpty();
  await page.locator('#q-quit').click(); if (await page.locator('#quit-ask[open]').count()) await page.locator('#quit-yes').click();
  await tab(page, 'home').click();
  // the box is back on its defaults
  await page.locator('#go-custom').click();
  await expect(page.locator('#custom-yes')).toHaveText(ui('custom.startCount', { n: 20 }));
  await expect(page.locator('#o-reset')).toBeHidden();
  // nothing matches: start is off
  await topicButton(page, '#o-topics', T[0]).click();
  await page.locator('#o-kinds [data-f="common"]').click();
  if (!hot.some(q => q.topic === T[0])) { await expect(page.locator('#custom-yes')).toBeDisabled(); }
});

test('Thi thử opens a short check first: age group, remembered, nothing starts by accident', async ({ page }) => {
  const adult = BANK.meta.testFormat.adult, ask = page.locator('#exam-ask');
  // no age switch on the home screen itself
  await expect(page.locator('#v-home #age-seg')).toBeHidden();
  await page.locator('#go-adult').click();
  await expect(ask).toBeVisible();
  await expect(page.locator('#v-quiz')).toBeHidden();
  // default is 18 and over, worded in full
  await expect(page.locator('#age-seg [data-age="adult"]')).toHaveText(ui('exam.adult'));
  await expect(page.locator('#age-seg [data-age="adult"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#exam-fmt')).toHaveText(ui('exam.format', { n: adult.questions, i: adult.passCorrect }));
  // both choices fit on one line each
  for (const b of await page.locator('#age-seg button').all()) expect((await b.boundingBox()).height).toBeLessThan(48);
  // switching changes the format line only
  await page.locator('#age-seg [data-age="minor"]').click();
  await expect(ask).toBeVisible();
  await expect(page.locator('#exam-fmt')).toHaveText(ui('exam.format', { n: MINOR.questions, i: MINOR.passCorrect }));
  // Cancel ("Đóng") closes it and starts nothing; the choice is kept and shown on the home row
  await page.locator('#exam-no').click();
  await expect(ask).toBeHidden();
  await expect(page.locator('#v-home')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('vndmv.age.v1')))).toBe('minor');
  // Esc closes it too
  await page.locator('#go-adult').click(); await page.keyboard.press('Escape');
  await expect(ask).toBeHidden(); await expect(page.locator('#v-quiz')).toBeHidden();
  await page.reload();
  await page.locator('#go-adult').click();
  await expect(page.locator('#age-seg [data-age="minor"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#age-seg [data-age="adult"]').click();
  await page.locator('#exam-yes').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: adult.questions }));
});

test('fonts are stored in the site: nothing loads from other sites, headings use Overpass', async ({ page }) => {
  const outside = [];
  page.on('request', r => { if (!r.url().startsWith('file:')) outside.push(r.url()); });
  await page.reload(); await page.evaluate(() => document.fonts.ready);
  expect(outside).toEqual([]);
  const loaded = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')));
  expect(loaded).toContain('Overpass');
  expect(loaded).toContain('Be Vietnam Pro');
  const sw = readFileSync(resolve('dist/sw.js'), 'utf8');
  for (const f of readdirSync(resolve('dist/fonts')).filter(f => f.endsWith('.woff2'))) expect(sw).toContain(`"fonts/${f}"`);
});

test('Về mặc định sits in the Tự tạo đề header, only when something changed', async ({ page }) => {
  const reset = page.locator('#o-reset');
  await page.locator('#go-custom').click();
  await expect(reset).toBeHidden();
  await page.locator('#o-inst-n').click();
  await expect(reset).toBeVisible();
  const hb = await page.locator('#custom-h').boundingBox(), rb = await reset.boundingBox();
  expect(Math.abs((rb.y + rb.height / 2) - (hb.y + hb.height / 2))).toBeLessThan(8);
  expect(rb.x).toBeGreaterThan(hb.x + hb.width);
  expect(rb.height).toBeGreaterThanOrEqual(36);
  await reset.click();
  await expect(reset).toBeHidden();
  await expect(page.locator('#custom-ask')).toBeVisible();
});

test('test screen: progress dots are centered, with room between the top, the question and the choices', async ({ page }) => {
  await page.locator('#go-rand').click();
  const [d, first, last, s, o, top] = await Promise.all(['#qdots', '#qdots i:first-child', '#qdots i:last-child', '.sign', '#qopts', '.qtop'].map(x => page.locator(x).boundingBox()));
  expect(Math.abs((first.x - d.x) - (d.x + d.width - (last.x + last.width)))).toBeLessThanOrEqual(2);
  expect(s.y - (d.y + d.height)).toBeGreaterThanOrEqual(20);
  expect(o.y - (s.y + s.height)).toBeGreaterThanOrEqual(20);
  expect(d.y).toBeGreaterThan(top.y);
});

test('Câu hỏi tools: search (with icon) and Lọc on one line, mode switch full width under them, labels on one line', async ({ page }) => {
  await tab(page, 'bank').click();
  await expect(page.locator('.sbox svg')).toHaveCount(1);
  const [s, f, m, p] = await Promise.all(['.sbox', '#b-ftoggle', '#v-bank .seg.grow', '#v-bank > .panel'].map(x => page.locator(x).boundingBox()));
  expect(Math.abs(s.y - f.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(s.height - f.height)).toBeLessThanOrEqual(2);
  expect(m.y).toBeGreaterThan(s.y + s.height);
  expect(m.width).toBeGreaterThan(p.width * 0.8);
  for (const id of ['m-test', 'm-learn']) { const b = await page.locator('#' + id).evaluate(e => ({ h: e.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(e).lineHeight) || 24 })); expect(b.h).toBeLessThan(b.lh * 2 + 4); }
  await expect(page.locator('#m-learn')).toHaveText(ui('bank.showAnswers'));
});

test('tags sit on the right, in a test and in an opened question', async ({ page }) => {
  await page.locator('#go-rand').click();
  await page.locator('#q-info').click();
  for (const sel of ['#qchips']) {
    const [box, last] = await Promise.all([page.locator(sel).boundingBox(), page.locator(`${sel} .chip`).last().boundingBox()]);
    expect(box.x + box.width - (last.x + last.width)).toBeLessThanOrEqual(2);
  }
});

// Pine (Dec 19): references must point to the right handbook page (the crosswalk question is page 41).
test('reference box shows the printed handbook page', async ({ page }) => {
  const q = BANK.questions.find(x => x.id === 'q-a5f563');
  await tab(page, 'bank').click();
  await page.locator('#m-learn').click();
  await page.locator('#b-q').fill('#' + q.no);
  const item = page.locator('#b-list details.ritem').first();
  await item.locator('summary').first().click();
  await item.locator('details.more summary').click();
  await expect(item.locator('.refbox')).toContainText(ui('reference.page', { n: q.ref.page }));
  expect(q.ref.page).toBe(41);
});

test('Số cần nhớ lists every number question once and its preset uses only those', async ({ page }) => {
  const facts = BANK.questions.filter(q => q.fact);
  await tab(page, 'nums').click();
  await expect(page.locator('#nums-list .nrow')).toHaveCount(facts.length);
  for (const q of facts.slice(0, 5)) await expect(page.locator('#nums-list')).toContainText(q.fact.value);
  const byText = new Map(BANK.questions.map(q => [q.q, q]));
  await page.locator('#go-nums').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
  for (let i = 0; i < 20; i++) {
    expect(byText.get(await page.locator('#qtext').textContent()).fact).toBeTruthy();
    await page.locator('#qopts .opt').first().click(); await page.locator('#q-next').click();
  }
  await tab(page, 'home').click();
  await expect(page.locator('#go-numsP')).toBeVisible();
});

// Redesign 1.15.0 (Pine, Dec 19)
test('starting something while a test is unfinished asks first, and Đóng keeps the old test', async ({ page }) => {
  await page.locator('#go-rand').click();
  await answer(page); await next(page);
  await tab(page, 'home').click();
  await expect(page.locator('#go-resume')).toBeVisible();
  await expect(page.locator('#go-resume')).toContainText(ui('home.resume'));
  await page.locator('#go-numsP').click();
  await expect(page.locator('#busy-ask')).toBeVisible();
  await page.locator('#busy-no').click();
  await page.locator('#go-resume').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 2, n: 20 }));
  await tab(page, 'home').click();
  await page.locator('#go-adult').click();
  await expect(page.locator('#exam-ask')).toBeVisible(); // the preset's own box first
  await page.locator('#exam-yes').click();
  await page.locator('#busy-yes').click(); // then one question, at the start
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: ADULT.questions }));
});

test('Ôn câu yếu offers only the counts there are enough weak questions for', async ({ page }) => {
  await page.locator('#go-weak').click();
  await expect(page.locator('#weak-p')).toHaveText(ui('weak.none'));
  await expect(page.locator('#weak-yes')).toBeHidden();
  await page.locator('#weak-no').click();
  const ids = BANK.questions.slice(0, 25).map(q => q.id);
  await page.addInitScript(ids => { const S = {}; ids.forEach(id => S[id] = { s: 2, w: 2, l: 0, k: 0, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, ids);
  await page.reload();
  await page.locator('#go-weak').click();
  const seg = page.locator('#weak-seg button');
  await expect(seg).toHaveText(['10', '20', '50', ui('weak.all', { n: 25 }), ui('weak.own')]);
  await expect(seg.nth(2)).toBeDisabled();
  await expect(seg.nth(0)).toBeEnabled();
  await seg.nth(4).click();
  await page.locator('#weak-n').fill('7');
  await page.locator('#weak-yes').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 7 }));
});

test('result: wrong ones open, right ones folded, numbers shown, retry starts at once', async ({ page }) => {
  await page.locator('#go-rand').click();
  for (let i = 0; i < 20; i++) { await answer(page, { correct: i % 5 !== 0 }); await next(page); }
  await expect(page.locator('.rgrp.bad > summary')).toHaveText(`${ui('result.wrongGroup')}4`);
  await expect(page.locator('.rgrp.bad')).toHaveAttribute('open', '');
  await expect(page.locator('.rgrp.good')).not.toHaveAttribute('open', '');
  await expect(page.locator('.rgrp.bad .ritem .qid').first()).toHaveText(/^#\d+$/);
  await page.locator('#r-wrong').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 4 }));
});

test('Tự tạo đề greys out counts bigger than what the topics have', async ({ page }) => {
  const counts = {}; BANK.questions.forEach(q => counts[q.topic] = (counts[q.topic] || 0) + 1);
  const [small, k] = Object.entries(counts).sort((a, b) => a[1] - b[1])[0];
  await page.locator('#go-custom').click();
  await topicButton(page, '#o-topics', small).click();
  await expect(page.locator('#o-tcount')).toHaveText(ui('custom.match', { n: k }));
  for (const n of [10, 20, 36]) await expect(page.locator(`#o-nseg [data-n="${n}"]`)).toBeEnabled({ enabled: n <= k });
  await expect(page.locator('#custom-yes')).toHaveText(ui('custom.startCount', { n: Math.min(20, k) }));
});

test('long tests show a thin bar instead of dots', async ({ page }) => {
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  await expect(page.locator('#qdots')).not.toHaveClass(/bar/); // 36 dots
  await page.locator('#q-quit').click(); if (await page.locator('#quit-ask[open]').count()) await page.locator('#quit-yes').click();
  await tab(page, 'home').click();
  await page.locator('#go-custom').click();
  await page.locator('#o-nseg [data-n="all"]').click();
  await page.locator('#custom-yes').click();
  await expect(page.locator('#qdots')).toHaveClass(/bar/);
});

// Renumbering (1.18.0): progress is saved by the hidden id, so it follows a question whatever its shown number is.
test('saved progress follows the hidden id, not the shown number', async ({ page }) => {
  const q = BANK.questions[BANK.questions.length - 1];
  await page.addInitScript(id => { localStorage.setItem('vndmv.stats.v2', JSON.stringify({ [id]: { s: 2, w: 2, l: 0, k: 0, t: 1 } })); }, q.id);
  await page.goto(PAGE);
  await tab(page, 'bank').click();
  await page.locator('#b-q').fill('#' + q.no);
  await expect(page.locator('#b-list .qid')).toHaveText('#' + q.no);
  await expect(page.locator('#b-list i.dot')).toHaveClass(/\br\b/);
});

test('bank file lists questions by shown number', () => {
  const nos = BANK.questions.map(q => q.no);
  expect(nos).toEqual([...nos].sort((a, b) => a - b));
});
