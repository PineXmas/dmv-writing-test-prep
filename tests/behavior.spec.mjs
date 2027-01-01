// Rules from docs/BEHAVIOR.md (the rulebook, Pine's answers of Dec 21) that other test files don't cover yet.
// When one fails, fix the code to match the rulebook; only Pine changes a rule.
import { test, expect } from '@playwright/test';
import { PAGE, BANK, byText, filtering, statsIn, topicButton, ui } from './lib/app.mjs';

const Q = BANK.questions, N = Q.length;
const ADULT = BANK.meta.testFormat.adult;

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(PAGE);
});
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`);
async function answer(page, correct) {
  const q = byText.get(await page.locator('#qtext').textContent());
  expect(q).toBeTruthy();
  await page.locator(`#qopts .opt[data-oi="${correct ? q.answer : (q.answer + 1) % q.options.length}"]`).click();
}
const next = page => page.locator('#q-next').click();
const stats = async page => statsIn(await page.evaluate(() => localStorage.getItem('vndmv.stats.v2')));
const answered = s => Object.values(s).reduce((a, x) => a + x.s, 0);
// Seeds stats before the page loads: per question [seen, wrong, last right? 1 : 0, right in a row].
const seed = async (page, rows) => {
  await page.addInitScript(rows => { const S = {}; for (const [id, s, w, l, k] of rows) S[id] = { s, w, l, k, t: 1 }; localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, rows);
  await page.reload();
};
async function dropForNew(page) {
  await tab(page, 'home').click();
  await page.locator('#go-numsP').click();
  await page.locator('#busy-yes').click();
}

test('stats follow answer visibility: shown answers count at once, even if the test is dropped', async ({ page }) => {
  await page.locator('#go-rand').click();
  for (let k = 0; k < 3; k++) { await answer(page, k > 0); await next(page); }
  expect(answered(await stats(page))).toBe(3);
  await dropForNew(page);
  const s = await stats(page);
  expect(answered(s)).toBe(3);
  expect(Object.values(s).reduce((a, x) => a + x.w, 0)).toBe(1);
});

test('stats follow answer visibility: hidden answers count nothing until graded, and nothing if dropped', async ({ page }) => {
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  for (let k = 0; k < 4; k++) { await answer(page, true); await next(page); }
  expect(answered(await stats(page))).toBe(0);
  await dropForNew(page);
  expect(answered(await stats(page))).toBe(0);
});

test('stats follow answer visibility: Dừng grades a hidden-answer test and counts only the answered ones', async ({ page }) => {
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  for (let k = 0; k < 4; k++) { await answer(page, k !== 1); await next(page); }
  await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
  await expect(page.locator('#v-result')).toBeVisible();
  const s = await stats(page);
  expect(answered(s)).toBe(4);
  expect(Object.values(s).reduce((a, x) => a + x.w, 0)).toBe(1);
});

test('Tự tạo đề with answers at the end follows the same rule as Thi thử', async ({ page }) => {
  await page.locator('#go-custom').click();
  await page.locator('#o-inst-n').click();
  await page.locator('#custom-yes').click();
  for (let k = 0; k < 2; k++) { await answer(page, true); await next(page); }
  expect(answered(await stats(page))).toBe(0);
});

test('answering in Câu hỏi (tự kiểm tra) counts in the stats', async ({ page }) => {
  await tab(page, 'bank').click(); await page.locator('#b-openall').click(); // topics start folded (review item 13)
  const first = page.locator('#b-list details').first();
  await first.locator('summary').click();
  await first.locator('.opt').first().click();
  expect(answered(await stats(page))).toBe(1);
});

test('pass mark: 80% rounded up for every test but Thi thử', async ({ page }) => {
  await page.locator('#go-rand').click();
  for (let k = 0; k < 20; k++) { await answer(page, k >= 4); await next(page); } // 16/20 right
  await expect(page.locator('#r-head')).toContainText(ui('result.need', { i: 16, n: 20 }));
  await expect(page.locator('#r-head .rres')).toHaveText(ui('result.pass'));
  await page.locator('#r-again').click();
  for (let k = 0; k < 20; k++) { await answer(page, k >= 5); await next(page); } // 15/20 right
  await expect(page.locator('#r-head .rres')).toHaveText(ui('result.fail'));
});

test('Thi thử uses its own pass mark; Làm lại câu sai after it shows the answer after each question', async ({ page }) => {
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  for (let k = 0; k < ADULT.questions; k++) { await answer(page, k >= 2); await next(page); }
  await expect(page.locator('#r-head')).toContainText(ui('result.need', { i: ADULT.passCorrect, n: ADULT.questions }));
  await page.locator('#r-wrong').click();
  await expect(page.locator('#tname')).toHaveText(ui('names.wrong'));
  await answer(page, false);
  await expect(page.locator('#qopts .opt.right')).toHaveCount(1); // the answer shows at once
  await expect(page.locator('#qfb')).not.toBeEmpty();
});

test('result: Câu đúng opens when nothing is wrong, and Làm lại câu sai is greyed', async ({ page }) => {
  await page.locator('#go-rand').click();
  for (let k = 0; k < 20; k++) { await answer(page, true); await next(page); }
  await expect(page.locator('.rgrp.bad')).toHaveCount(0);
  await expect(page.locator('.rgrp.good')).toHaveAttribute('open', '');
  await expect(page.locator('#r-wrong')).toBeDisabled();
});

test('one meaning of "câu yếu": the red/orange dots, the same count on every page', async ({ page }) => {
  // red: wrong 2 of 3; orange: wrong 1 of 4; green: wrong 1 of 10; red: wrong last time with 1 try; green: 5 right
  await seed(page, [[Q[0].id, 3, 2, 1, 1], [Q[1].id, 4, 1, 1, 3], [Q[2].id, 10, 1, 1, 9], [Q[3].id, 1, 1, 0, 0], [Q[4].id, 5, 0, 1, 5]]);
  const WEAK = 3;
  await expect(page.locator('#home-sum .stats3 div').nth(2)).toContainText(ui('home.weakCount'));
  await expect(page.locator('#home-sum .stats3 div').nth(2).locator('b')).toHaveText(String(WEAK));
  await page.locator('#go-weak').click();
  await expect(page.locator('#weak-p')).toHaveText(ui('weak.have', { n: WEAK }));
  await page.locator('#weak-no').click();
  if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click();
  await expect(page.locator('#s-sum .stats3 div').nth(3)).toContainText(ui('stats.boxWeak'));
  await expect(page.locator('#s-sum .stats3 div').nth(3).locator('b')).toHaveText(String(WEAK));
  await tab(page, 'bank').click();
  await page.locator('#b-ftoggle').click();
  await page.locator('#b-kinds [data-f="weak"]').click();
  await expect(page.locator('#b-count')).toHaveText(filtering(WEAK));
});

test('question dots: red, orange, green and none follow the level rule', async ({ page }) => {
  await seed(page, [[Q[0].id, 3, 2, 1, 1], [Q[1].id, 4, 1, 1, 3], [Q[2].id, 10, 1, 1, 9], [Q[3].id, 1, 1, 0, 0]]);
  if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click();
  const group = async no => page.locator('.sgrp', { has: page.locator(`.srow[data-no="${no}"]`) }).getAttribute('data-level');
  expect(await Promise.all([0, 1, 2, 3, 5].map(i => group(Q[i].no)))).toEqual(['r', 'y', 'g', 'r', '']);
  for (const l of ['r', 'y', 'g', '']) await expect(page.locator(`.sgrp[data-level="${l}"] > summary .dot`)).toHaveClass(l ? new RegExp(`\\b${l}\\b`) : /^dot ?$/);
  await tab(page, 'bank').click(); await page.locator('#b-openall').click();
  const dot = no => page.locator('#b-list details.ritem', { has: page.locator('.qid', { hasText: new RegExp(`^#${no}$`) }) }).locator('> summary > i');
  for (const [i, l] of [[0, 'dot r'], [1, 'dot y'], [2, 'dot g'], [3, 'dot r'], [5, 'dot']]) await expect(dot(Q[i].no)).toHaveClass(l);
});

test('Ôn câu yếu: default count is 20, else 10, else Tất cả', async ({ page }) => {
  const rows = n => Q.slice(0, n).map(q => [q.id, 2, 2, 0, 0]);
  const pressed = () => page.locator('#weak-seg button[aria-pressed="true"]');
  for (const [n, want] of [[25, '20'], [12, '10'], [7, ui('weak.all', { n: 7 })]]) {
    await seed(page, rows(n));
    await page.locator('#go-weak').click();
    await expect(pressed()).toHaveText(want);
    await page.locator('#weak-no').click();
    await page.evaluate(() => localStorage.clear());
  }
});

// Navigation (Pine, Dec 22): a tab always opens its own page, from every page and in every state;
// an unfinished test comes back only through "Làm tiếp bài dang dở".
const VIEWS = ['home', 'quiz', 'result', 'bank', 'stats', 'nums', 'about'];
async function expectOnly(page, v, { lit, resume }) {
  for (const x of VIEWS) await expect(page.locator('#v-' + x), `only ${v} shows`).toBeVisible({ visible: x === v });
  await expect(page.locator('nav.tabs button[aria-current="page"]')).toHaveCount(lit ? 1 : 0);
  if (lit) await expect(tab(page, lit)).toHaveAttribute('aria-current', 'page');
  if (v === 'home') await expect(page.locator('#go-resume')).toBeVisible({ visible: resume });
}
const LIT = { home: 'home', bank: 'bank', nums: 'nums', stats: 'home', quiz: '', result: '', about: '' };
async function goTo(page, from) {
  if (['home', 'bank', 'nums'].includes(from)) return tab(page, from).click();
  await tab(page, 'home').click();
  if (from === 'stats') { if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); return page.locator('#go-stats').click(); }
  if (from === 'about') return page.locator('#go-info2').click();
  if (from === 'quiz') return page.locator('#go-resume').click();
}
const STATES = {
  'no test': { from: ['home', 'bank', 'nums', 'about'], resume: false, setup: async () => {} },
  'answers shown, unfinished': { from: ['home', 'bank', 'nums', 'stats', 'about', 'quiz'], resume: true, setup: async page => { await page.locator('#go-rand').click(); await answer(page, false); await next(page); } },
  'answers hidden, unfinished': { from: ['home', 'bank', 'nums', 'about', 'quiz'], resume: true, setup: async page => { await page.locator('#go-adult').click(); await page.locator('#exam-yes').click(); await answer(page, true); await next(page); } },
  'Đề tự chọn with its (i) open': { from: ['quiz'], resume: true, setup: async page => { await page.locator('#go-custom').click(); await page.locator('#custom-yes').click(); await page.locator('#q-set').click(); } },
};
for (const [name, S] of Object.entries(STATES)) {
  test(`navigation, ${name}: every tab opens its own page from every page`, async ({ page }) => {
    test.setTimeout(60000);
    await S.setup(page);
    for (const from of S.from) for (const to of ['home', 'bank', 'nums']) {
      await goTo(page, from);
      await expectOnly(page, from, { lit: LIT[from], resume: S.resume });
      await tab(page, to).click();
      await expectOnly(page, to, { lit: to, resume: S.resume });
    }
    if (name.startsWith(ui('names.custom'))) { await goTo(page, 'quiz'); await expect(page.locator('#q-setinfo')).toBeHidden(); }
  });
}
test('navigation, result page: every tab opens its own page; the result page lights no tab', async ({ page }) => {
  for (const to of ['home', 'bank', 'nums']) {
    await tab(page, 'home').click();
    await page.locator('#go-rand').click();
    for (let k = 0; k < 20; k++) { await answer(page, k > 0); await next(page); }
    await expectOnly(page, 'result', { lit: '' });
    await tab(page, to).click();
    await expectOnly(page, to, { lit: to, resume: false });
  }
});
test('switching the theme mid-test keeps the test where it was', async ({ page }) => {
  await page.locator('#go-rand').click();
  await answer(page, true); await next(page);
  await page.locator('#go-theme').click();
  await expectOnly(page, 'quiz', { lit: '' });
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 2, n: 20 }));
  await expect(page.locator('#toast')).toBeHidden();
  await page.locator('#go-theme').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 2, n: 20 }));
});
test('reload on any page with an unfinished test keeps that page; the test waits behind Làm tiếp', async ({ page }) => {
  await page.locator('#go-rand').click();
  await answer(page, true); await next(page);
  for (const v of ['bank', 'nums', 'home']) {
    await tab(page, v).click();
    await page.reload();
    await expectOnly(page, v, { lit: v, resume: true });
  }
});

// Pine's decisions of Dec 22 (docs/BEHAVIOR.md, "Moving between pages"; ?1-?8 were the question numbers).
const SKEY = 'vndmv.setup.v1';
const saved = (page, k) => page.evaluate(k => localStorage.getItem(k), k);
async function finishRand(page) { await page.locator('#go-rand').click(); for (let k = 0; k < 20; k++) { await answer(page, k > 0); await next(page); } await expect(page.locator('#v-result')).toBeVisible(); }

test('?2 Back with a box open closes the box and stays on the page', async ({ page }) => {
  await tab(page, 'bank').click(); await tab(page, 'home').click();
  await page.locator('#go-adult').click();
  await expect(page.locator('#exam-ask')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#exam-ask')).toBeHidden();
  await expectOnly(page, 'home', { lit: 'home', resume: false });
  // a box closed by its own button leaves no extra step: the next Back goes to the page before
  await page.locator('#go-custom').click(); await page.locator('#custom-no').click();
  await page.goBack();
  await expectOnly(page, 'bank', { lit: 'bank' });
  // the same on the test page: Back closes the Dừng box, the test stays
  await tab(page, 'home').click();
  await page.locator('#go-rand').click(); await answer(page, true);
  await page.locator('#q-quit').click();
  await page.goBack();
  await expect(page.locator('#quit-ask')).toBeHidden();
  await expectOnly(page, 'quiz', { lit: '' });
});

test('?1 Back never reopens the test page; only Làm tiếp does', async ({ page }) => {
  await page.locator('#go-rand').click(); await answer(page, true); await next(page);
  await tab(page, 'bank').click();
  await page.goBack(); // skips the test page, lands on Luyện thi
  await expectOnly(page, 'home', { lit: 'home', resume: true });
  await page.locator('#go-resume').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 2, n: 20 }));
  await page.goBack(); // Back from the test page itself: the page before, test kept
  await expectOnly(page, 'home', { lit: 'home', resume: true });
});

test('?3 ?5 leaving the result any way ends the test: settings cleared, Back never brings it back', async ({ page }) => {
  await finishRand(page);
  expect(await saved(page, SKEY)).not.toBeNull();
  await tab(page, 'bank').click();
  expect(await saved(page, SKEY)).toBeNull();
  await page.goBack();
  await expectOnly(page, 'home', { lit: 'home', resume: false });
  // Làm đề khác and Làm lại câu sai keep the settings, however many times
  await finishRand(page);
  await page.locator('#r-wrong').click(); for (let k = 0; k < 1; k++) { await answer(page, true); await next(page); }
  await page.locator('#r-again').click();
  await expect(page.locator('#tname')).toHaveText(ui('names.random'));
  expect(JSON.parse(await saved(page, SKEY))).toEqual({ format: 2, kind: 'rand' });
});

test('?4 the result stays on a reload and on a new visit, until the result page is left', async ({ page }) => {
  await finishRand(page);
  const score = await page.locator('#r-head .ring .big').textContent();
  await page.reload();
  await expectOnly(page, 'result', { lit: '' });
  await expect(page.locator('#r-head .ring .big')).toHaveText(score);
  await page.goto(PAGE);
  await expectOnly(page, 'result', { lit: '' });
  await page.locator('#r-again').click(); // its own buttons still work after a reload
  await expect(page.locator('#tname')).toHaveText(ui('names.random'));
  await page.goto(PAGE); // the result was left: a new visit opens Luyện thi, with the new test waiting
  await expectOnly(page, 'home', { lit: 'home', resume: true });
});

test('Tự tạo đề opens on its defaults every time: after Đóng, after a started test and after a reload; nothing is saved', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('vndmv.custom.v1', JSON.stringify({ topics: [], all: true, n: 10, common: true, nums: true, instant: false }))); // left by an older version
  await page.reload();
  const T = [...new Set(Q.map(q => q.topic))];
  const change = async () => {
    await topicButton(page, '#o-topics', T[0]).click();
    for (const k of ['common', 'nums']) await page.locator(`#o-kinds [data-f="${k}"]`).click();
    await page.locator('#n').fill('7'); await page.locator('#o-inst-n').click();
  };
  const openOnDefaults = async () => {
    await page.locator('#go-custom').click();
    await expect(page.locator('#o-topics button[aria-pressed="true"]')).toHaveText([ui('custom.allTopics')]);
    await expect(page.locator('#o-kinds button')).toHaveCount(6); await expect(page.locator('#o-kinds button[aria-pressed="true"]')).toHaveCount(0);
    await expect(page.locator('#n')).toHaveValue('20');
    await expect(page.locator('#o-nseg button[aria-pressed="true"]')).toHaveText(['20']);
    await expect(page.locator('#o-inst-y')).toHaveAttribute('aria-pressed', 'true'); await expect(page.locator('#o-inst-n')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#custom-yes')).toHaveText(ui('custom.startCount', { n: 20 })); await expect(page.locator('#o-reset')).toBeHidden();
  };
  await openOnDefaults(); await change(); await page.locator('#custom-no').click(); // Đóng
  await openOnDefaults(); await page.locator('#n').fill('7'); await page.locator('#custom-yes').click(); // a started test
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 7 }));
  await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
  await openOnDefaults(); await change(); await page.reload();
  await openOnDefaults();
  expect(await saved(page, 'vndmv.custom.v1')).toBeNull();
});

test('Thi thử for 18+ never asks an under-18-only question (review item 10)', async ({ page }) => {
  const minorOnly = new Set(Q.filter(q => q.age === 'minor').map(q => q.id));
  expect(minorOnly.size).toBeGreaterThan(0);
  for (let run = 0; run < 6; run++) {
    await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
    const ids = await page.evaluate(() => JSON.parse(localStorage.getItem('vndmv.quiz.v2')).ids);
    expect(ids.length).toBe(ADULT.questions);
    expect(ids.filter(id => minorOnly.has(id))).toEqual([]);
    await page.evaluate(() => localStorage.removeItem('vndmv.quiz.v2')); await page.goto(PAGE);
  }
});
