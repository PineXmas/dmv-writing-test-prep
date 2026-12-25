// Multi-step test flows (Pine, Dec 21): start a test from Luyện thi, finish it, retry the wrong ones,
// then start another, and check the count, the title and the saved settings at every step.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const byText = new Map(BANK.questions.map(q => [q.q, q]));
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
const title = page => page.locator('#tname');
const pos = page => page.locator('#qpos');

// Answers one question, right or wrong on purpose.
async function answer(page, correct) {
  const q = byText.get(await page.locator('#qtext').textContent());
  expect(q).toBeTruthy();
  await page.locator(`#qopts .opt[data-oi="${correct ? q.answer : (q.answer + 1) % q.options.length}"]`).click();
}
// Answers questions until the result page shows; the first `wrong` answers are wrong.
async function finish(page, wrong) {
  for (let k = 0; await page.locator('#v-quiz').isVisible(); k++) { await answer(page, k >= wrong); await page.locator('#q-next').click(); }
  await expect(page.locator('#v-result')).toBeVisible();
}
async function expectTest(page, name, n) {
  await expect(page.locator('#v-quiz')).toBeVisible();
  await expect(title(page)).toHaveText(name);
  await expect(pos(page)).toHaveText(`Câu 1/${n}`);
}
const wrongCount = page => page.locator('.rgrp.bad > summary b');

test("Pine's case: Thi thử, retry the wrong ones, then Làm đề khác is a full Thi thử again", async ({ page }) => {
  await page.locator('#go-adult').click();
  await page.locator('#exam-yes').click();
  await expectTest(page, 'Thi thử', ADULT.questions);
  await finish(page, 14);
  await expect(wrongCount(page)).toHaveText('14');
  await page.locator('#r-wrong').click();
  await expectTest(page, 'Làm câu sai', 14);
  await finish(page, 3);
  await expect(wrongCount(page)).toHaveText('3');
  // A second retry repeats only the last round's wrong ones.
  await page.locator('#r-wrong').click();
  await expectTest(page, 'Làm câu sai', 3);
  await finish(page, 0);
  await expect(page.locator('#r-wrong')).toBeDisabled();
  await page.locator('#r-again').click();
  await expectTest(page, 'Thi thử', ADULT.questions);
});

for (const [name, open, label, n] of [
  ['Làm 20 câu ngẫu nhiên', '#go-rand', '20 câu ngẫu nhiên', 20],
  ['Làm 20 câu số cần nhớ', '#go-numsP', '20 câu số cần nhớ', 20],
]) {
  test(`${name}: result, retry, Làm đề khác keeps ${n} questions and the title`, async ({ page }) => {
    await page.locator(open).click();
    await expectTest(page, label, n);
    await finish(page, 5);
    await page.locator('#r-wrong').click();
    await expectTest(page, 'Làm câu sai', 5);
    await finish(page, 2);
    await page.locator('#r-again').click();
    await expectTest(page, label, n);
  });
}

test('Tự tạo đề: the settings stay after a retry, after a reload mid-test, and after a cancelled dialog', async ({ page }) => {
  await page.locator('#go-custom').click();
  await page.locator('#o-nseg button[data-n="10"]').click();
  await page.locator('#custom-yes').click();
  await expectTest(page, 'Đề tự chọn', 10);
  // the (i) next to the name shows this test's settings
  await expect(page.locator('#q-setinfo')).toBeHidden();
  await page.locator('#q-set').click();
  await expect(page.locator('#q-setinfo .pills')).toHaveText('Tất cả');
  await page.locator('body').click({ position: { x: 4, y: 4 } }); // a tap anywhere else closes it (the popup may cover the question on phones)
  await expect(page.locator('#q-setinfo')).toBeHidden();
  await finish(page, 4);
  await page.locator('#r-wrong').click();
  await expectTest(page, 'Làm câu sai', 4);
  await finish(page, 1);
  await page.locator('#r-again').click();
  await expectTest(page, 'Đề tự chọn', 10);
  // Reload in the middle: the test comes back, and the settings are still there for Làm đề khác.
  await answer(page, true); await page.locator('#q-next').click();
  await page.reload();
  await page.waitForSelector('#v-quiz:not(.hide), #go-resume:not(.hide)');
  if (await page.locator('#go-resume').isVisible()) await page.locator('#go-resume').click();
  await expect(title(page)).toHaveText('Đề tự chọn');
  await expect(pos(page)).toHaveText('Câu 2/10');
  await finish(page, 0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('vndmv.setup.v1')).c.n)).toBe(10);
  // Leaving the result page ends the test: its settings go (Pine, Dec 22).
  await tab(page, 'home').click();
  expect(await page.evaluate(() => localStorage.getItem('vndmv.setup.v1'))).toBeNull();
});

test('Ôn câu yếu: Làm đề khác keeps the chosen count', async ({ page }) => {
  const ids = BANK.questions.slice(0, 30).map(q => q.id);
  await page.addInitScript(ids => { const S = {}; ids.forEach(id => S[id] = { s: 2, w: 2, l: 0, k: 0, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, ids);
  await page.reload();
  await page.locator('#go-weak').click();
  await page.locator('#weak-seg button', { hasText: /^10$/ }).click();
  await page.locator('#weak-yes').click();
  await expectTest(page, 'Ôn 10 câu yếu', 10);
  await finish(page, 6);
  await page.locator('#r-wrong').click();
  await expectTest(page, 'Làm câu sai', 6);
  await finish(page, 6);
  await page.locator('#r-again').click();
  await expectTest(page, 'Ôn 10 câu yếu', 10);
});

test('Ôn câu yếu: when no weak question is left, Làm đề khác says so instead of doing nothing', async ({ page }) => {
  const id = BANK.questions[0].id; // wrong 1 of 5 (weak); one more right answer makes it green
  await page.addInitScript(id => localStorage.setItem('vndmv.stats.v2', JSON.stringify({ [id]: { s: 5, w: 1, l: 1, k: 1, t: 1 } })), id);
  await page.reload();
  await page.locator('#go-weak').click();
  await page.locator('#weak-yes').click();
  await finish(page, 0);
  await page.locator('#r-again').click();
  await expect(page.locator('#weak-p')).toContainText('Chưa có câu yếu');
  await page.locator('#weak-no').click();
  await expect(page.locator('#v-result')).toBeVisible();
});

test('Dừng & chấm điểm: only answered questions are scored, then Làm đề khác is a full test again', async ({ page }) => {
  await page.locator('#go-rand').click();
  for (let k = 0; k < 3; k++) { await answer(page, k > 0); await page.locator('#q-next').click(); }
  await page.locator('#q-quit').click();
  await page.locator('#quit-yes').click();
  await expect(page.locator('#v-result')).toBeVisible();
  await expect(page.locator('.rgrp.bad > summary b')).toHaveText('1');
  await page.locator('#r-again').click();
  await expectTest(page, '20 câu ngẫu nhiên', 20);
});

test('leaving a test through the tabs keeps it; Làm tiếp brings it back where it was', async ({ page }) => {
  await page.locator('#go-numsP').click();
  await answer(page, true); await page.locator('#q-next').click();
  await answer(page, false);
  await tab(page, 'bank').click();
  await expect(page.locator('#v-bank')).toBeVisible();
  await tab(page, 'home').click(); // Luyện thi itself, not the test
  await expect(page.locator('#v-home')).toBeVisible();
  await expect(page.locator('#go-resume')).toBeVisible();
  await page.locator('#go-resume').click();
  await expect(title(page)).toHaveText('20 câu số cần nhớ');
  await expect(pos(page)).toHaveText('Câu 2/20');
});

test('starting another Luyện thi choice mid-test asks first, then replaces the settings', async ({ page }) => {
  await page.locator('#go-rand').click();
  await answer(page, true);
  await tab(page, 'home').click();
  await page.locator('#go-numsP').click();
  await expect(page.locator('#busy-ask')).toBeVisible();
  await page.locator('#busy-yes').click();
  await expectTest(page, '20 câu số cần nhớ', 20);
  await finish(page, 0);
  await page.locator('#r-again').click();
  await expectTest(page, '20 câu số cần nhớ', 20);
});

test('"‹ Luyện thi" on the test page keeps the test and says so; on the result page it ends the session', async ({ page }) => {
  await page.locator('#go-rand').click();
  await answer(page, true); await page.locator('#q-next').click();
  await page.locator('#h-back').click();
  await expect(page.locator('#v-home')).toBeVisible();
  await expect(page.locator('#toast')).toBeVisible();
  await expect(page.locator('#toast')).toHaveAttribute('role', 'status');
  await expect(page.locator('#toast-t')).toHaveText('Bài thi đã được lưu. Vào mục Luyện thi để làm tiếp.'); // same words on every page
  await page.locator('#toast-x').click();
  await expect(page.locator('#toast')).toBeHidden();
  await page.locator('#go-resume').click();
  await expect(pos(page)).toHaveText('Câu 2/20');
  // switching tab mid-test shows the note too, and it closes by itself
  await tab(page, 'nums').click();
  await expect(page.locator('#toast-t')).toHaveText('Bài thi đã được lưu. Vào mục Luyện thi để làm tiếp.');
  await expect(page.locator('#toast')).toBeHidden({ timeout: 8000 });
  await tab(page, 'home').click();
  await page.locator('#go-resume').click();
  await finish(page, 0);
  await expect(page.locator('#h-back')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('vndmv.setup.v1'))).not.toBeNull();
  await page.locator('#h-back').click();
  await expect(page.locator('#v-home')).toBeVisible();
  await expect(page.locator('#toast')).toBeHidden();
  await expect(page.locator('#go-resume')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('vndmv.setup.v1'))).toBeNull();
});

test('test, result and Cài đặt & Thông tin are pages of their own: no tab is lit there', async ({ page }) => {
  const lit = () => page.locator('nav.tabs button[aria-current="page"]');
  await page.locator('#go-rand').click();
  await expect(page.locator('#v-quiz')).toBeVisible();
  await expect(lit()).toHaveCount(0);
  await expect(page.locator('#q-set')).toBeHidden(); // only Đề tự chọn has the (i)
  await finish(page, 0);
  await expect(lit()).toHaveCount(0);
  await page.locator('#h-back').click();
  await expect(tab(page, 'home')).toHaveAttribute('aria-current', 'page');
  await page.locator('#go-info2').click();
  await expect(lit()).toHaveCount(0);
});

test('Luyện thi tab always opens Luyện thi, even with a test in progress (Pine bug, Dec 21)', async ({ page }) => {
  await page.locator('#go-rand').click();
  await answer(page, true); await page.locator('#q-next').click();
  for (const v of ['bank', 'nums']) {
    await tab(page, v).click();
    await expect(page.locator('#v-' + v)).toBeVisible();
    await tab(page, 'home').click();
    await expect(page.locator('#v-home')).toBeVisible();
    await expect(page.locator('#v-quiz')).toBeHidden();
    await expect(page.locator('#go-resume')).toBeVisible();
    await expect(tab(page, 'home')).toHaveAttribute('aria-current', 'page');
  }
  await page.locator('#go-resume').click();
  await expect(pos(page)).toHaveText('Câu 2/20');
  await finish(page, 0);
  await expect(page.locator('#v-result')).toBeVisible();
  await tab(page, 'home').click();
  await expect(page.locator('#v-home')).toBeVisible();
});
