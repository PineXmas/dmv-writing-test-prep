// Rules from docs/BEHAVIOR.md (the rulebook, Pine's answers of Dec 21) that other test files don't cover yet.
// When one fails, fix the code to match the rulebook; only Pine changes a rule.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const Q = BANK.questions, N = Q.length;
const byText = new Map(Q.map(q => [q.q, q]));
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
const stats = page => page.evaluate(() => JSON.parse(localStorage.getItem('vndmv.stats.v2') || '{}'));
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
  await tab(page, 'bank').click();
  const first = page.locator('#b-list details').first();
  await first.locator('summary').click();
  await first.locator('.opt').first().click();
  expect(answered(await stats(page))).toBe(1);
});

test('pass mark: 80% rounded up for every test but Thi thử', async ({ page }) => {
  await page.locator('#go-rand').click();
  for (let k = 0; k < 20; k++) { await answer(page, k >= 4); await next(page); } // 16/20 right
  await expect(page.locator('#r-head')).toContainText('Cần đúng 16/20 câu');
  await expect(page.locator('#r-head .rres')).toHaveText('Đạt');
  await page.locator('#r-again').click();
  for (let k = 0; k < 20; k++) { await answer(page, k >= 5); await next(page); } // 15/20 right
  await expect(page.locator('#r-head .rres')).toHaveText('Chưa đạt');
});

test('Thi thử uses its own pass mark; Làm lại câu sai after it shows the answer after each question', async ({ page }) => {
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  for (let k = 0; k < ADULT.questions; k++) { await answer(page, k >= 2); await next(page); }
  await expect(page.locator('#r-head')).toContainText(`Cần đúng ${ADULT.passCorrect}/${ADULT.questions} câu`);
  await page.locator('#r-wrong').click();
  await expect(page.locator('#tname')).toHaveText('Làm câu sai');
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
  await expect(page.locator('#home-sum .stats3 div').nth(2)).toContainText('câu yếu');
  await expect(page.locator('#home-sum .stats3 div').nth(2).locator('b')).toHaveText(String(WEAK));
  await page.locator('#go-weak').click();
  await expect(page.locator('#weak-p')).toHaveText(`Bạn có ${WEAK} câu yếu. Chọn số câu:`);
  await page.locator('#weak-no').click();
  await page.locator('#go-stats').click();
  await expect(page.locator('#s-sum .stats3 div').nth(3)).toContainText('câu đang yếu');
  await expect(page.locator('#s-sum .stats3 div').nth(3).locator('b')).toHaveText(String(WEAK));
  await tab(page, 'bank').click();
  await page.locator('#b-ftoggle').click();
  await page.locator('[data-f="weak"]').click();
  await expect(page.locator('#b-count')).toHaveText(`Đang lọc: ${WEAK}/${N} câu`);
});

test('question dots: red, orange, green and none follow the level rule', async ({ page }) => {
  await seed(page, [[Q[0].id, 3, 2, 1, 1], [Q[1].id, 4, 1, 1, 3], [Q[2].id, 10, 1, 1, 9], [Q[3].id, 1, 1, 0, 0]]);
  await page.locator('#go-stats').click();
  await page.locator('#v-stats details summary').click();
  await page.locator('#s-filter').selectOption('all');
  const dot = no => page.locator(`#s-body .srow[data-no="${no}"] i.dot`);
  await expect(dot(Q[0].no)).toHaveClass(/\br\b/);
  await expect(dot(Q[1].no)).toHaveClass(/\by\b/);
  await expect(dot(Q[2].no)).toHaveClass(/\bg\b/);
  await expect(dot(Q[3].no)).toHaveClass(/\br\b/);
  await expect(dot(Q[5].no)).toHaveClass(/^dot$/);
});

test('Ôn câu yếu: default count is 20, else 10, else Tất cả', async ({ page }) => {
  const rows = n => Q.slice(0, n).map(q => [q.id, 2, 2, 0, 0]);
  const pressed = () => page.locator('#weak-seg button[aria-pressed="true"]');
  for (const [n, want] of [[25, '20'], [12, '10'], [7, 'Tất cả (7)']]) {
    await seed(page, rows(n));
    await page.locator('#go-weak').click();
    await expect(pressed()).toHaveText(want);
    await page.locator('#weak-no').click();
    await page.evaluate(() => localStorage.clear());
  }
});
