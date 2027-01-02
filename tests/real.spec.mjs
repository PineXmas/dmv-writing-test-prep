// Real-life cases (overnight run, Dec 22): damaged or old saved data, storage that can't save,
// fast double taps, a device with a long history. The page must keep working and never show a script error.
import { test, expect } from '@playwright/test';
import { PAGE, BANK, FIND, byText, statsIn, ui, uiStart } from './lib/app.mjs';

const Q = BANK.questions, N = Q.length;

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
});
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`);
async function answer(page, correct = true) {
  const q = byText.get(await page.locator('#qtext').textContent());
  await page.locator(`#qopts .opt[data-oi="${correct ? q.answer : (q.answer + 1) % q.options.length}"]`).click();
}
const next = page => page.locator('#q-next').click();
const openTabsWork = async page => {
  for (const v of ['bank', 'nums', 'home']) { await tab(page, v).click(); await expect(page.locator('#v-' + v)).toBeVisible(); }
  await page.locator('#go-rand').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
};

const KEYS = ['vndmv.stats.v2', 'vndmv.quiz.v2', 'vndmv.setup.v1', 'vndmv.result.v1', 'vndmv.age.v1'];
const BAD = {
  'not JSON': '{oops',
  'wrong shape': '[1,2,3]',
  'null': 'null',
  'empty object': '{}',
  'old or removed question ids': JSON.stringify({ ids: ['q-gone01', 'q-gone02'], order: [[0, 1, 2]], picks: [0], i: 5, kind: 'rand', topics: 'x', n: 'many', c: 5 }),
};
for (const [name, value] of Object.entries(BAD)) {
  test(`saved data that is ${name} never breaks the page`, async ({ page }) => {
    // plant the bad data once, then load the page on it (an init script could plant it again on the later reload)
    await page.goto(PAGE); await page.evaluate(([keys, v]) => keys.forEach(k => localStorage.setItem(k, v)), [KEYS, value]); await page.reload();
    await expect(page.locator('#v-home')).toBeVisible();
    await expect(page.locator('#go-resume')).toBeHidden();
    await openTabsWork(page);
    await answer(page); await next(page);
    await page.reload();
    await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 2, n: 20 }));
  });
}

test('stats with odd numbers in them still show sensible levels and counts', async ({ page }) => {
  await page.addInitScript(ids => { localStorage.setItem('vndmv.stats.v2', JSON.stringify({ [ids[0]]: { s: 3, w: 9 }, [ids[1]]: { s: 0, w: 0 }, [ids[2]]: { s: 'x' }, 'q-gone99': { s: 4, w: 4, l: 0, k: 0 } })); }, Q.map(q => q.id));
  await page.goto(PAGE);
  await expect(page.locator('#home-sum .stats3 b').first()).toHaveText(`1/${N}`); // only the one sane row counts
  await expect(page.locator('#home-sum .stats3 b').nth(1)).toHaveText('0%'); // wrong capped at seen: 3 of 3
  if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click();
  await expect(page.locator('#s-sum')).not.toContainText('NaN');
  await expect(page.locator('#v-stats')).toBeVisible();
  await tab(page, 'bank').click();
  await expect(page.locator('#b-count')).toHaveText(ui('common.questions', { n: N }));
});

test('a phone that can\'t save (private mode, full storage) still runs every page and test', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); }; });
  await page.goto(PAGE);
  await openTabsWork(page);
  for (let k = 0; k < 20; k++) { await answer(page, k > 2); await next(page); }
  await expect(page.locator('#v-result')).toBeVisible();
  await page.locator('#r-wrong').click();
  await expect(page.locator('#tname')).toHaveText(ui('names.wrong'));
  await page.locator('#go-theme').click();
  errors = errors.filter(e => !/QuotaExceeded/.test(e)); // the page itself must swallow it; only this test's stub may log
});

test('fast double taps: a preset starts one test, an answer counts once, Câu tiếp theo moves one step', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('#go-rand').dblclick();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  const q = byText.get(await page.locator('#qtext').textContent());
  await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % 3}"]`).dblclick();
  const s = statsIn(await page.evaluate(() => localStorage.getItem('vndmv.stats.v2')));
  expect(Object.values(s).reduce((a, x) => a + x.s, 0)).toBe(1);
  await page.locator('#q-next').dblclick();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 2, n: 20 }));
  await expect(page.locator('#qfb')).toBeEmpty(); // the second tap must not answer the new question
  for (let k = 1; k < 20; k++) { await answer(page); await next(page); }
  await page.locator('#r-again').dblclick();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('Esc closes a box and keeps the page', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('#go-custom').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#custom-ask')).toBeHidden();
  await expect(page.locator('#v-home')).toBeVisible();
  await page.locator('#go-rand').click(); await answer(page);
  await page.locator('#q-quit').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#quit-ask')).toBeHidden();
  await expect(page.locator('#v-quiz')).toBeVisible();
});

test('a long history (every question tried many times) keeps every page working', async ({ page }) => {
  await page.addInitScript(ids => { const S = {}; ids.forEach((id, i) => S[id] = { s: 30 + i, w: i % 7, l: i % 2, k: i % 4, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, Q.map(q => q.id));
  await page.goto(PAGE);
  await expect(page.locator('#home-sum .stats3 b').first()).toHaveText(`${N}/${N}`);
  if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click();
  await expect(page.locator('#s-body .srow')).toHaveCount(N);
  await tab(page, 'bank').click();
  await page.locator('#b-ftoggle').click();
  await page.locator('#b-sort').selectOption('hard');
  await expect(page.locator('#b-list details').first()).toBeVisible();
  await tab(page, 'home').click();
  await page.locator('#go-weak').click();
  await expect(page.locator('#weak-p')).toHaveText(ui('weak.none'));
});

test('under 18: the whole test runs to a result with its own pass mark', async ({ page }) => {
  const M = BANK.meta.testFormat.minor;
  await page.goto(PAGE);
  await page.locator('#go-adult').click();
  await page.locator('#age-seg [data-age="minor"]').click();
  await page.locator('#exam-yes').click();
  for (let k = 0; k < M.questions; k++) { await answer(page); await next(page); }
  await expect(page.locator('#r-head')).toContainText(ui('result.need', { i: M.passCorrect, n: M.questions }));
});

/* ---- The test is locked to one tab (Pine, Dec 23). Case numbers are the 11 cases agreed with Pine. ---- */
const tab2 = async context => { const b = await context.newPage(); b.on('pageerror', e => errors.push(e.message)); await b.goto(PAGE); return b; };
const saved = p => p.evaluate(() => [localStorage.getItem('vndmv.stats.v2'), localStorage.getItem('vndmv.quiz.v2')]);
const quitAndGrade = async p => { await p.locator('#q-quit').click(); await p.locator('#quit-yes').click(); await expect(p.locator('#v-result')).toBeVisible(); };

test('test lock, cases 1, 7, 10: Làm tiếp in a second tab moves the test there; the first tab saves nothing and shows the note', async ({ page, context }) => {
  await page.goto(PAGE);
  await page.locator('#go-rand').click(); await answer(page); await next(page); await answer(page, false); await next(page);
  await page.locator('#q-quit').click(); await expect(page.locator('#quit-ask')).toBeVisible(); // case 7: Dừng is open
  const b = await tab2(context);
  await b.locator('#go-resume').click(); // case 1
  await expect(b.locator('#qpos')).toHaveText(ui('test.position', { i: 3, n: 20 }));
  await expect(page.locator('#lock-ask')).toBeVisible();
  await expect(page.locator('#quit-ask')).toBeHidden(); // case 7: the note replaces Dừng
  const before = await saved(b);
  await page.evaluate(() => document.querySelector('#qopts .opt').click()); // a tap that slips past the note
  await page.evaluate(() => document.getElementById('quit-yes').click()); // and a Dừng: nothing graded or counted
  expect(await saved(b)).toEqual(before);
  await answer(b); // the key holder saves as usual
  await page.locator('#lock-here').click(); // "Tiếp tục ở tab này" takes the key and loads the latest save
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 3, n: 20 }));
  await expect(page.locator('#q-next')).toBeEnabled(); // b's answer to Câu 3 is there
  await expect(b.locator('#lock-ask')).toBeVisible(); // b no longer has the key: the note shows at once
  await b.reload(); // case 10: a reload on the test page carries on the saved test and takes the key
  await expect(b.locator('#qpos')).toHaveText(ui('test.position', { i: 3, n: 20 }));
  await expect(b.locator('#lock-ask')).toBeHidden();
  await expect(page.locator('#lock-ask')).toBeVisible(); // and the other tab shows the note
});

test('test lock, cases 2, 3, 6, 11: a new test in another tab asks first; closing the tab with the key locks no one out', async ({ page, context }) => {
  await page.goto(PAGE);
  await page.locator('#go-rand').click(); // tab A starts a test
  const b = await tab2(context);
  await b.locator('#go-numsP').click(); // case 3: B starts a new one too, so it asks about A's test
  await expect(b.locator('#busy-ask')).toBeVisible();
  await expect(b.locator('#busy-p')).toContainText(ui('names.random'));
  await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); // case 6: A drops its test while B's question is open
  await expect(page.locator('#v-home')).toBeVisible();
  await b.locator('#busy-yes').click();
  await expect(b.locator('#tname')).toHaveText(ui('names.numbers'));
  await answer(b);
  await page.locator('#go-rand').click(); // case 2: A asks about B's test
  await expect(page.locator('#busy-p')).toContainText(ui('names.numbers'));
  await page.locator('#busy-no').click(); // No changes nothing: B keeps going
  await b.locator('#q-next').click();
  await expect(b.locator('#qpos')).toHaveText(ui('test.position', { i: 2, n: 20 }));
  await expect(b.locator('#lock-ask')).toBeHidden();
  await page.locator('#go-rand').click(); await page.locator('#busy-yes').click(); // Yes: B's test goes, A's new one starts
  await expect(page.locator('#tname')).toHaveText(ui('names.random'));
  await expect(b.locator('#lock-ask')).toBeVisible();
  await answer(page); await next(page);
  await page.close(); // case 11: the tab with the key closes
  await b.locator('#lock-here').click();
  await expect(b.locator('#tname')).toHaveText(ui('names.random'));
  await expect(b.locator('#qpos')).toHaveText(ui('test.position', { i: 2, n: 20 }));
  await answer(b); await expect(b.locator('#lock-ask')).toBeHidden();
});

test('test lock, cases 4, 5, 8, 9: Luyện thi and results follow the saved test; another tab\'s settings are kept', async ({ page, context }) => {
  await page.goto(PAGE);
  const b = await tab2(context);
  await b.locator('#go-rand').click(); await answer(b);
  await expect(page.locator('#go-resume')).toBeVisible(); // case 4: the older Luyện thi shows Làm tiếp
  await page.locator('#go-resume').click(); await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
  await tab(page, 'bank').click(); // A leaves the test page
  await b.locator('#lock-here').click(); await quitAndGrade(b); // B finishes the test
  await tab(page, 'home').click();
  if (await page.locator('#go-resume').isVisible()) await page.locator('#go-resume').click(); // case 5: a tap on an ended test lands on Luyện thi
  await expect(page.locator('#v-home')).toBeVisible();
  await expect(page.locator('#go-resume')).toBeHidden();
  await page.locator('#go-numsP').click(); // case 8: A starts a new test while B shows its result
  await expect(page.locator('#tname')).toHaveText(ui('names.numbers'));
  const setupA = await page.evaluate(() => localStorage.getItem('vndmv.setup.v1'));
  await b.locator('#r-again').click(); // B's Làm đề khác counts as a new test: it asks first
  await expect(b.locator('#busy-ask')).toBeVisible();
  await b.locator('#busy-no').click();
  await tab(b, 'bank').click(); // B leaves its old result: A's settings stay
  expect(await page.evaluate(() => localStorage.getItem('vndmv.setup.v1'))).toBe(setupA);
  await answer(page); await quitAndGrade(page); // case 9: only the latest result is kept
  await b.reload(); // a saved result wins over the page it's on
  await expect(b.locator('#v-result')).toBeVisible();
  await expect(b.locator('#p-title')).toHaveText(ui('names.numbers'));
});

// Code review, Jan 1, 2027 (1): the settings move with the test, so Làm đề khác repeats the test that was just done.
for (const older of ['nothing', 'another unfinished test']) test(`a test started in tab B and finished in tab A, where there was ${older}: Làm đề khác repeats that test`, async ({ page, context }) => {
  await page.goto(PAGE);
  if (older !== 'nothing') { await page.locator('#go-rand').click(); await page.locator('#h-back').click(); }
  const b = await tab2(context); await b.locator('#go-numsP').click(); if (older !== 'nothing') await b.locator('#busy-yes').click(); await expect(b.locator('#v-quiz')).toBeVisible();
  await expect(page.locator('#resume-n')).toContainText(ui('names.numbers')); await page.locator('#go-resume').click();
  await answer(page); await quitAndGrade(page); await page.locator('#r-again').click();
  await expect(page.locator('#v-quiz')).toBeVisible(); await expect(page.locator('#tname')).toHaveText(ui('names.numbers')); await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
});
// (2): a result that was left no longer hides a test started elsewhere, whether that test starts after or before it is left.
test('Luyện thi shows Làm tiếp for a test of tab B, also after tab A finished one of its own', async ({ page, context }) => {
  await page.goto(PAGE); const b = await tab2(context), resume = page.locator('#go-resume');
  await page.locator('#go-rand').click(); await answer(page); await quitAndGrade(page); await page.locator('#h-back').click(); await expect(resume).toBeHidden();
  await b.locator('#go-numsP').click(); await expect(resume).toBeVisible(); await expect(page.locator('#resume-n')).toContainText(ui('names.numbers'));
  await b.locator('#q-quit').click(); await b.locator('#quit-yes').click(); await expect(resume).toBeHidden();
  await page.locator('#go-rand').click(); await answer(page); await quitAndGrade(page);
  await b.locator('#go-numsP').click(); await expect(b.locator('#v-quiz')).toBeVisible(); await page.locator('#h-back').click(); await expect(resume).toBeVisible();
});

/* ---- Stats between open tabs (Pine, Dec 25): every change adds to the stats as saved now; other tabs refresh their numbers and stay put. ---- */
const SKEY = 'vndmv.stats.v2', QKEY = 'vndmv.quiz.v2';
const no = n => Q.find(q => q.no === n);
const stats = async p => statsIn(await p.evaluate(k => localStorage.getItem(k), SKEY));
// Waits until tab p sees exactly these tries, so the next step in p never races the browser's own copy between tabs.
const tries = (p, want) => expect.poll(async () => Object.fromEntries(Object.entries(await stats(p)).map(([id, x]) => [Q.find(q => q.id === id).no, [x.s, x.w]]))).toEqual(want);
const plantTest = async (p, nos, instant) => {
  await p.evaluate(([k, t]) => localStorage.setItem(k, JSON.stringify(t)), [QKEY, { ids: nos.map(n => no(n).id), order: nos.map(() => [0, 1, 2]), picks: nos.map(() => null), i: 0, instant, label: '', kind: 'rand' }]);
  await p.reload(); await p.locator('#go-resume').click();
};
const row = (p, n) => p.locator('#b-list details.ritem', { has: p.locator('.qid', { hasText: new RegExp(`^#${n}$`) }) });
const openRow = async (p, n) => { await tab(p, 'bank').click(); await p.locator('#b-q').fill('#' + n); await row(p, n).locator('summary').first().click(); };
const bankPick = (p, n, ok) => row(p, n).locator(`.opt[data-oi="${ok ? no(n).answer : (no(n).answer + 1) % 3}"]`).click();
const bankAnswer = async (p, n, ok = true) => { await openRow(p, n); await bankPick(p, n, ok); };
const openStats = async p => { if (!(await p.locator('#go-stats').isVisible())) await p.locator('#home-sum summary').click(); await p.locator('#go-stats').click(); };
const clearStats = async p => { await tab(p, 'home').click(); await openStats(p); await p.locator('#s-reset').click(); await p.locator('#clear-yes').click(); };

test('stats, Pine\'s #55 case: answered in a test in tab A, then in Câu hỏi in tab B: both tries count and the test keeps its own pick', async ({ page, context }) => {
  await page.goto(PAGE); await plantTest(page, [55, 60, 61], true);
  await answer(page, false);
  const b = await tab2(context);
  await bankAnswer(b, 55, true);
  await tries(page, { 55: [2, 1] });
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 3 })); // A stays on its question, with its explanation and no pop-up
  await expect(page.locator('#qfb .v.no')).toBeVisible();
  await expect(page.locator('#lock-ask')).toBeHidden();
  await next(page); await answer(page, true);
  await tries(page, { 55: [2, 1], 60: [1, 0] });
  const picks = await page.evaluate(k => JSON.parse(localStorage.getItem(k)).picks, QKEY);
  expect(picks).toEqual([(no(55).answer + 1) % 3, no(60).answer, null]);
});

test('stats: a test graded at the end adds to what Câu hỏi saved in another tab, and the other way round', async ({ page, context }) => {
  await page.goto(PAGE); await plantTest(page, [55, 60], false);
  await answer(page, true); await next(page); await answer(page, false);
  const b = await tab2(context);
  await bankAnswer(b, 55, false); await bankAnswer(b, 61, true);
  await tries(page, { 55: [1, 1], 61: [1, 0] });
  await next(page); await expect(page.locator('#v-result')).toBeVisible();
  await tries(b, { 55: [2, 1], 60: [1, 1], 61: [1, 0] });
  await bankAnswer(b, 60, true);
  await tries(b, { 55: [2, 1], 60: [2, 1], 61: [1, 0] });
});

test('stats: Câu hỏi in two tabs counts every answer', async ({ page, context }) => {
  await page.goto(PAGE); const b = await tab2(context);
  await bankAnswer(page, 55, false); await tries(b, { 55: [1, 1] });
  await bankAnswer(b, 55, true); await tries(page, { 55: [2, 1] });
  await bankAnswer(page, 60, true); await tries(page, { 55: [2, 1], 60: [1, 0] });
});

test('stats: "Xóa thống kê" in one tab stays cleared; an older tab starts again from zero', async ({ page, context }) => {
  await page.goto(PAGE); await bankAnswer(page, 55, false); await bankAnswer(page, 60, true);
  const b = await tab2(context);
  await clearStats(b); await tries(page, {});
  await bankAnswer(page, 61, true);
  await tries(page, { 61: [1, 0] });
});

test('stats: a test moved between tabs that were already open keeps the answers of both', async ({ page, context }) => {
  await page.goto(PAGE); const b = await tab2(context);
  await plantTest(page, [55, 60, 61], true);
  await answer(page, false); await next(page); await tries(b, { 55: [1, 1] });
  await b.locator('#go-resume').click(); await answer(b, true); await b.locator('#q-next').click();
  await tries(page, { 55: [1, 1], 60: [1, 0] });
  await page.locator('#lock-here').click(); await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 3, n: 3 }));
  await answer(page, true);
  await tries(page, { 55: [1, 1], 60: [1, 0], 61: [1, 0] });
});

test('stats: Luyện thi and Thống kê in another tab refresh their numbers and keep everything else as it was', async ({ page, context }) => {
  await page.goto(PAGE); await bankAnswer(page, 55, true); await tab(page, 'home').click();
  const b = await tab2(context);
  // Luyện thi, with Tự tạo đề open and a number typed
  if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click();
  await page.locator('#go-custom').click(); await page.locator('#n').fill('7');
  await bankAnswer(b, 60, false);
  await expect(page.locator('#home-sum .stats3 b')).toHaveText([`2/${N}`, '50%', '1']);
  await expect(page.locator('#custom-ask')).toBeVisible(); await expect(page.locator('#n')).toHaveValue('7');
  await page.locator('#custom-no').click();
  await expect(page.locator('#go-stats')).toBeVisible(); // Tiến độ stays unfolded
  // Thống kê, with one group open, "Xóa thống kê" asking, scrolled down
  await page.locator('#go-stats').click(); const group = l => page.locator(`.sgrp[data-level="${l}"]`), has = (l, n) => group(l).locator(`.srow[data-no="${n}"]`);
  await group('').locator('> summary').click(); await expect(has('', 61)).toBeVisible();
  await page.locator('#s-reset').click();
  const y = await page.evaluate(() => { scrollTo(0, 600); return scrollY; }); expect(y).toBeGreaterThan(0);
  await bankAnswer(b, 61, true);
  await expect(page.locator('#s-sum .stats3 b')).toHaveText([`3/${N}`, '3', '67%', '1']);
  await expect(has('g', 61)).toContainText(ui('stats.score', { n: 1, i: 0 })); await expect(has('', 61)).toHaveCount(0); // it moved to the group it belongs to now
  await expect(group('')).toHaveAttribute('open', ''); for (const l of ['r', 'g']) await expect(group(l)).not.toHaveAttribute('open'); await expect(group('').locator('> summary .mute')).toHaveText(String(N - 3));
  await expect(page.locator('#clear-yes')).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await clearStats(b);
  await expect(page.locator('#s-sum')).toContainText(ui('stats.empty')); await expect(page.locator('.sgrp')).toHaveCount(1); await expect(group('')).toHaveAttribute('open', '');
});

test('stats: Câu hỏi in another tab refreshes its dots and counts; the shown answer, search, filters and scroll stay', async ({ page, context }) => {
  await page.goto(PAGE); await tab(page, 'bank').click();
  await page.locator('#b-ftoggle').click(); await expect(page.locator('#b-kinds [data-f="weak"]')).toBeDisabled();
  await page.locator('#b-q').fill(FIND.short);
  const [n1, n2] = (await page.locator('#b-list .qid').allTextContents()).slice(0, 2).map(t => +t.slice(1));
  await row(page, n1).locator('summary').first().click(); await bankPick(page, n1, false);
  const count = await page.locator('#b-count').textContent();
  const b = await tab2(context);
  await bankAnswer(b, n1, true); // the opened question gets its "Bạn đã làm" line while its answer is on screen
  await expect(row(page, n1)).toContainText(ui('bank.history', { n: 2, i: 1 }));
  const y = await page.evaluate(() => { scrollTo(0, 300); return scrollY; }); expect(y).toBeGreaterThan(0);
  await bankAnswer(b, n2, false);
  await expect(row(page, n2).locator('.dot').first()).toHaveClass('dot r');
  await expect(row(page, n1).locator('.verdict')).toBeVisible(); await expect(row(page, n1).locator('.opt.wrong')).toHaveCount(1);
  await expect(page.locator('#b-q')).toHaveValue(FIND.short); await expect(page.locator('#b-filters')).toBeVisible();
  await expect(page.locator('#b-count')).toHaveText(count);
  await expect(page.locator('#b-kinds [data-f="weak"]')).toBeEnabled(); // there is a wrong answer now
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await clearStats(b);
  await expect(row(page, n1)).not.toContainText(uiStart('bank.history'));
  await expect(row(page, n1).locator('.verdict')).toBeVisible();
});

// Code review, Jan 1, 2027 (3); Pine's OK the same day.
test('stats: an own answer on Câu hỏi updates the dot, the "Bạn đã làm" line and "Hay sai" at once; the list keeps its order and rows', async ({ page }) => {
  await page.goto(PAGE); await tab(page, 'bank').click(); await page.locator('#b-ftoggle').click(); await page.locator('#b-q').fill(FIND.short); await page.locator('#b-sort').selectOption('unseen');
  const weak = page.locator('#b-kinds [data-f="weak"]'), numbers = () => page.locator('#b-list .qid').allTextContents(), before = await numbers(), [n1, n2] = before.map(t => +t.slice(1)); await expect(weak).toBeDisabled();
  await row(page, n1).locator('summary').first().click(); await bankPick(page, n1, true);
  await expect(row(page, n1).locator('.dot').first()).toHaveClass('dot g'); await expect(row(page, n1).locator('.tried')).toHaveText(ui('bank.history', { n: 1, i: 0 })); await expect(weak).toBeDisabled();
  await row(page, n2).locator('summary').first().click(); await bankPick(page, n2, false);
  await expect(row(page, n2).locator('.dot').first()).toHaveClass('dot r'); await expect(row(page, n2).locator('.verdict')).toBeVisible(); await expect(row(page, n2).locator('.opt.wrong')).toHaveCount(1);
  await expect(weak).toBeEnabled(); await expect(page.locator('#b-nohist')).toBeHidden(); await expect(page.locator('#b-sort [value="hard"]')).toBeEnabled();
  expect(await numbers()).toEqual(before); await expect(page.locator('#b-list details.ritem[open]')).toHaveCount(2); await expect(page.locator('#b-sort')).toHaveValue('unseen');
  const [v, t] = await Promise.all(['.verdict', '.tried'].map(s => row(page, n2).locator(s).boundingBox())); expect(t.y).toBeGreaterThanOrEqual(v.y + v.height - 1); // under the explanation, as with Xem đáp án
  await weak.click(); expect(await numbers()).toEqual([`#${n2}`]);
});

test('stats: a tab that slept through the news still adds to the latest, and refreshes when it is looked at again', async ({ page, context }) => {
  await page.addInitScript(() => addEventListener('storage', e => e.stopImmediatePropagation(), true)); // a frozen phone tab hears nothing
  await page.goto(PAGE); const b = await tab2(context);
  await bankAnswer(b, 55, false); await tries(page, { 55: [1, 1] });
  await expect(page.locator('#home-sum')).toContainText(ui('home.noHistory'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.locator('#home-sum .snum')).toHaveText(ui('common.ofQuestions', { i: 1, n: N }));
  await bankAnswer(b, 60, true); await tries(page, { 55: [1, 1], 60: [1, 0] });
  await bankAnswer(page, 55, true);
  await tries(page, { 55: [2, 1], 60: [1, 0] });
});

test('stats: a phone that can\'t save still counts every answer of this visit', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); }; });
  await page.goto(PAGE);
  await bankAnswer(page, 55, false); await bankAnswer(page, 60, true);
  await tab(page, 'home').click();
  await expect(page.locator('#home-sum .snum')).toHaveText(ui('common.ofQuestions', { i: 2, n: N }));
});

/* ---- "Bỏ bài đang làm?" comes once, when the test starts, never when a box opens (Pine, Dec 25). ---- */
const slot = p => p.evaluate(k => localStorage.getItem(k), QKEY);
const setupOf = p => p.evaluate(() => localStorage.getItem('vndmv.setup.v1'));
const BOXES = {
  'Tự tạo đề': { go: '#go-custom', ask: '#custom-ask', yes: '#custom-yes', set: p => p.locator('#n').fill('7'), n: 7, label: ui('names.custom') },
  'Thi thử': { go: '#go-adult', ask: '#exam-ask', yes: '#exam-yes', set: p => p.locator('#age-seg [data-age="minor"]').click(), n: BANK.meta.testFormat.minor.questions, label: ui('names.exam') },
  'Ôn câu yếu': { go: '#go-weak', ask: '#weak-ask', yes: '#weak-yes', set: async p => { await p.locator('#weak-seg button').last().click(); await p.locator('#weak-n').fill('1'); }, n: 1, label: ui('names.weak', { n: 1 }) },
};
for (const [name, x] of Object.entries(BOXES)) test(`${name}: a test started in tab B while the box is open in tab A is asked about at Bắt đầu, once, and the chosen settings are kept`, async ({ page, context }) => {
  await page.goto(PAGE); await bankAnswer(page, 55, false); await bankAnswer(page, 60, false); await tab(page, 'home').click();
  await page.locator(x.go).click(); await x.set(page);
  const b = await tab2(context); await b.locator('#go-rand').click(); await answer(b);
  const test1 = await slot(b), setup1 = await setupOf(b);
  await expect.poll(() => slot(page)).toBe(test1);
  await expect(page.locator(x.ask)).toBeVisible(); // the box stays open meanwhile
  for (const leave of [ui('common.cancel'), 'Back']) { // both keep B's test and its settings, and land on Luyện thi
    await page.locator(x.yes).click();
    await expect(page.locator('#busy-p')).toHaveText(ui('busy.named', { name: ui('names.random'), i: 1, n: 20 }));
    if (leave === 'Back') await page.goBack(); else await page.locator('#busy-no').click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(page.locator('#v-home')).toBeVisible();
    expect([await slot(page), await setupOf(page)]).toEqual([test1, setup1]);
    await page.locator(x.go).click(); // opens at once, with the test still unfinished
    await expect(page.locator('#busy-ask')).toBeHidden(); await x.set(page);
  }
  await page.locator(x.yes).click(); await page.locator('#busy-yes').click();
  await expect(page.locator('#tname')).toHaveText(x.label);
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: x.n }));
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(b.locator('#lock-ask')).toBeVisible();
});

/* ---- When the phone can't save (Pine, Dec 28; docs/BEHAVIOR.md): the app goes on as usual until the page is closed. storage.spec.mjs has the same rules without a page. ---- */
// A phone whose storage each page can fill and empty (window.full), after a reload as it was first.
const canFill = (p, full = false) => p.addInitScript(full => {
  window.full = full; const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (...a) { if (window.full) throw new DOMException('full', 'QuotaExceededError'); return set.apply(this, a); };
}, full);
const setFull = (p, full) => p.evaluate(full => { window.full = full; }, full);
const onPhone = (p, key) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
const given = quiz => quiz.picks.filter(x => x != null).length;
const LKEY = 'vndmv.lock.v1', TRIED = i => ui('common.ofQuestions', { i, n: N });
const awayAndBack = async (p, name, i, n) => { // to Câu hỏi, to another app and back, then Làm tiếp
  await tab(p, 'bank').click(); await tab(p, 'home').click();
  await expect(p.locator('#resume-n')).toHaveText(`${name} · ${i}/${n}`);
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(p.locator('#resume-n')).toHaveText(`${name} · ${i}/${n}`);
  await p.locator('#go-resume').click(); await expect(p.locator('#v-quiz')).toBeVisible();
  await expect(p.locator('#lock-ask')).toBeHidden();
};
const quit = async p => { await p.locator('#q-quit').click(); await p.locator('#quit-yes').click(); };

const CANT = {
  'full': p => canFill(p, true),
  'blocked, also for reading': p => p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } })),
};
for (const [how, block] of Object.entries(CANT)) test(`can't save, ${how} from the start: the test, its settings, its result and the stats work until the page is closed`, async ({ page }) => {
  await block(page); await page.goto(PAGE);
  await page.locator('#go-rand').click(); await answer(page); await next(page); await answer(page, false);
  const q = await page.locator('#qtext').textContent();
  await awayAndBack(page, ui('names.random'), 2, 20);
  await expect(page.locator('#qtext')).toHaveText(q); await expect(page.locator('#qfb .v.no')).toBeVisible();
  await expect(page.locator('#qdots .ok')).toHaveCount(1); await expect(page.locator('#qdots .no')).toHaveCount(1);
  await tab(page, 'home').click(); await page.locator('#go-numsP').click(); // another test asks first, as on any phone
  await expect(page.locator('#busy-p')).toHaveText(ui('busy.named', { name: ui('names.random'), i: 2, n: 20 }));
  await page.locator('#busy-no').click(); await page.locator('#go-resume').click();
  await next(page); await answer(page); await quitAndGrade(page);
  await expect(page.locator('#r-head .big')).toHaveText('2');
  await page.locator('#r-again').click(); // the settings are known, and no finished test is in the way
  await expect(page.locator('#tname')).toHaveText(ui('names.random')); await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 20 }));
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await quit(page); await expect(page.locator('#v-home')).toBeVisible();
  await expect(page.locator('#go-resume')).toBeHidden();
  await expect(page.locator('#home-sum .snum')).toHaveText(TRIED(3));
  await page.reload();
  await expect(page.locator('#go-resume')).toBeHidden(); await expect(page.locator('#home-sum')).toContainText(ui('home.noHistory'));
});

test('can\'t save, full in the middle of a test: the older copy on the phone never comes back, also after the test ends', async ({ page }) => {
  await canFill(page); await page.goto(PAGE);
  await page.locator('#go-rand').click(); for (let k = 0; k < 2; k++) { await answer(page); await next(page); }
  await setFull(page, true); for (let k = 0; k < 3; k++) { await answer(page, false); await next(page); }
  expect(given(await onPhone(page, QKEY))).toBe(2);
  await awayAndBack(page, ui('names.random'), 5, 20);
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 6, n: 20 }));
  await quitAndGrade(page); await expect(page.locator('#r-head .big')).toHaveText('2');
  expect([await onPhone(page, QKEY), await onPhone(page, LKEY)]).toEqual([null, null]);
  await page.locator('#h-back').click();
  await expect(page.locator('#go-resume')).toBeHidden(); await expect(page.locator('#home-sum .snum')).toHaveText(TRIED(5));
});

test('can\'t save, then a reload: the page opens with what the phone saved last', async ({ page }) => {
  await canFill(page); await page.goto(PAGE);
  await page.locator('#go-rand').click(); for (let k = 0; k < 2; k++) { await answer(page); await next(page); }
  await setFull(page, true); for (let k = 0; k < 3; k++) { await answer(page); await next(page); }
  await page.reload();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 3, n: 20 }));
  await tab(page, 'home').click(); await expect(page.locator('#home-sum .snum')).toHaveText(TRIED(2));
});

test('can\'t save, then it can again: the next answer puts the whole test and all stats on the phone, and the note about two tabs works', async ({ page, context }) => {
  await canFill(page, true); await page.goto(PAGE);
  await page.locator('#go-rand').click(); for (let k = 0; k < 2; k++) { await answer(page); await next(page); }
  expect([await onPhone(page, QKEY), await onPhone(page, SKEY)]).toEqual([null, null]);
  await setFull(page, false); await answer(page);
  expect(given(await onPhone(page, QKEY))).toBe(3); expect(Object.keys(await stats(page)).length).toBe(3);
  const b = await tab2(context); await b.locator('#go-resume').click();
  await expect(b.locator('#qpos')).toHaveText(ui('test.position', { i: 3, n: 20 }));
  await expect(page.locator('#lock-ask')).toBeVisible(); // the key was only in this tab's memory; now the other tab's is on the phone
  const before = await saved(b); await page.evaluate(() => document.getElementById('q-next').click()); expect(await saved(b)).toEqual(before);
});

test('can\'t save, two tabs: each goes on with its own test, no note shows, and neither deletes the other\'s key', async ({ page, context }) => {
  await canFill(page); await page.goto(PAGE);
  await page.locator('#go-rand').click(); await answer(page); await next(page);
  const key = await onPhone(page, LKEY), b = await context.newPage(); b.on('pageerror', e => errors.push(e.message));
  await canFill(b); await b.goto(PAGE);
  await setFull(page, true); await setFull(b, true);
  await b.locator('#go-resume').click(); await answer(b); await next(b);
  await awayAndBack(b, ui('names.random'), 2, 20); await answer(page, false);
  await quitAndGrade(b); expect(await onPhone(b, LKEY)).toBe(key);
  await awayAndBack(page, ui('names.random'), 2, 20);
  await tab(b, 'bank').click(); await tab(b, 'home').click(); await expect(b.locator('#go-resume')).toBeHidden();
  await b.locator('#go-numsP').click(); await expect(b.locator('dialog[open]')).toHaveCount(0); await answer(b);
  await quitAndGrade(page); expect(await onPhone(page, LKEY)).toBe(null);
  await awayAndBack(b, ui('names.numbers'), 1, 20);
});

test('can\'t save, and another tab can: what it puts on the phone is the latest, and nothing of it is overwritten', async ({ page, context }) => {
  await canFill(page); await page.goto(PAGE); await setFull(page, true);
  await bankAnswer(page, 55, false); await tab(page, 'home').click(); await expect(page.locator('#home-sum .snum')).toHaveText(TRIED(1));
  const b = await tab2(context); await bankAnswer(b, 60, true); await bankAnswer(b, 61, true);
  await expect(page.locator('#home-sum .snum')).toHaveText(TRIED(2));
  await setFull(page, false); await bankAnswer(page, 62, true); await tries(b, { 60: [1, 0], 61: [1, 0], 62: [1, 0] });
  await setFull(page, true); await bankAnswer(page, 55, false); await clearStats(b); // cleared there is cleared here
  await tab(page, 'home').click(); await expect(page.locator('#home-sum')).toContainText(ui('home.noHistory'));
});

test('can\'t save, with a test and stats from a newer version on the phone: they stay as they are', async ({ page }) => {
  await canFill(page); await page.goto(PAGE);
  const newer = { [QKEY]: { format: 3, questions: ['?'] }, [SKEY]: { format: 3, rows: { x: 1 } } };
  await page.evaluate(all => { for (const [k, v] of Object.entries(all)) localStorage.setItem(k, JSON.stringify(v)); }, newer);
  await page.reload(); await setFull(page, true);
  await page.locator('#go-rand').click(); await expect(page.locator('dialog[open]')).toHaveCount(0); await answer(page);
  await awayAndBack(page, ui('names.random'), 1, 20);
  for (const [k, v] of Object.entries(newer)) expect(await onPhone(page, k)).toEqual(v);
  await tab(page, 'home').click(); await expect(page.locator('#home-sum .snum')).toHaveText(TRIED(1));
});

test('a really full phone: the browser itself refuses to save, and the test goes on', async ({ page }) => {
  await page.goto(PAGE);
  await page.evaluate(() => { let text = ''; for (let size = 1 << 22; size >= 1;) { try { localStorage.setItem('filler', text + 'x'.repeat(size)); text += 'x'.repeat(size); } catch (e) { size = Math.floor(size / 2); } } });
  await page.locator('#go-rand').click(); await answer(page); await next(page);
  expect(await onPhone(page, QKEY)).toBe(null);
  await awayAndBack(page, ui('names.random'), 1, 20);
  await page.evaluate(() => localStorage.removeItem('filler')); await answer(page);
  expect(given(await onPhone(page, QKEY))).toBe(2); expect(Object.keys(await stats(page)).length).toBe(2);
});
