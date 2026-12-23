// Real-life cases (overnight run, Dec 22): damaged or old saved data, storage that can't save,
// fast double taps, a device with a long history. The page must keep working and never show a script error.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const Q = BANK.questions, N = Q.length;
const byText = new Map(Q.map(q => [q.q, q]));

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
  await expect(page.locator('#qpos')).toHaveText('Câu 1/20');
};

const KEYS = ['vndmv.stats.v2', 'vndmv.quiz.v2', 'vndmv.setup.v1', 'vndmv.result.v1', 'vndmv.custom.v1', 'vndmv.age.v1'];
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
    await expect(page.locator('#qpos')).toHaveText('Câu 2/20');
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
  await expect(page.locator('#b-count')).toHaveText(`${N} câu`);
});

test('a phone that can\'t save (private mode, full storage) still runs every page and test', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); }; });
  await page.goto(PAGE);
  await openTabsWork(page);
  for (let k = 0; k < 20; k++) { await answer(page, k > 2); await next(page); }
  await expect(page.locator('#v-result')).toBeVisible();
  await page.locator('#r-wrong').click();
  await expect(page.locator('#tname')).toHaveText('Làm câu sai');
  await page.locator('#go-theme').click();
  errors = errors.filter(e => !/QuotaExceeded/.test(e)); // the page itself must swallow it; only this test's stub may log
});

test('fast double taps: a preset starts one test, an answer counts once, Câu tiếp theo moves one step', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('#go-rand').dblclick();
  await expect(page.locator('#qpos')).toHaveText('Câu 1/20');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  const q = byText.get(await page.locator('#qtext').textContent());
  await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % 3}"]`).dblclick();
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('vndmv.stats.v2')));
  expect(Object.values(s).reduce((a, x) => a + x.s, 0)).toBe(1);
  await page.locator('#q-next').dblclick();
  await expect(page.locator('#qpos')).toHaveText('Câu 2/20');
  await expect(page.locator('#qfb')).toBeEmpty(); // the second tap must not answer the new question
  for (let k = 1; k < 20; k++) { await answer(page); await next(page); }
  await page.locator('#r-again').dblclick();
  await expect(page.locator('#qpos')).toHaveText('Câu 1/20');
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
  await page.locator('#v-stats details summary').click();
  await page.locator('#s-filter').selectOption('all');
  await expect(page.locator('#s-body .srow')).toHaveCount(N);
  await tab(page, 'bank').click();
  await page.locator('#b-ftoggle').click();
  await page.locator('#b-sort').selectOption('hard');
  await expect(page.locator('#b-list details').first()).toBeVisible();
  await tab(page, 'home').click();
  await page.locator('#go-weak').click();
  await expect(page.locator('#weak-p')).toContainText('câu yếu');
});

test('under 18: the whole test runs to a result with its own pass mark', async ({ page }) => {
  const M = BANK.meta.testFormat.minor;
  await page.goto(PAGE);
  await page.locator('#go-adult').click();
  await page.locator('#age-seg [data-age="minor"]').click();
  await page.locator('#exam-yes').click();
  for (let k = 0; k < M.questions; k++) { await answer(page); await next(page); }
  await expect(page.locator('#r-head')).toContainText(`Cần đúng ${M.passCorrect}/${M.questions} câu`);
});

test('one active tab (Pine, Dec 23): the newest tab works, the older one pauses and never saves, and takes over with one tap', async ({ page, context }) => {
  await page.goto(PAGE);
  await page.locator('#go-rand').click();
  await answer(page); await next(page); await answer(page, false); await next(page);
  await expect(page.locator('#qpos')).toHaveText('Câu 3/20');
  const b = await context.newPage();
  b.on('pageerror', e => errors.push(e.message));
  await b.goto(PAGE);
  await expect(page.locator('#tab-ask')).toBeVisible();
  await expect(b.locator('#tab-ask')).toBeHidden();
  await page.keyboard.press('Escape'); await page.goBack().catch(() => {});
  await expect(page.locator('#tab-ask')).toBeVisible(); // Esc and Back don't close the note
  const saved = () => b.evaluate(() => [localStorage.getItem('vndmv.stats.v2'), localStorage.getItem('vndmv.quiz.v2')]);
  const before = await saved();
  await page.evaluate(() => document.querySelector('#qopts .opt').click()); // even a tap that slips through
  expect(await saved()).toEqual(before);
  await b.locator('#go-resume').click(); // the unfinished test carries over
  await expect(b.locator('#qpos')).toHaveText('Câu 3/20');
  await page.locator('#tab-here').click();
  await expect(page.locator('#tab-ask')).toBeHidden();
  await expect(b.locator('#tab-ask')).toBeVisible();
  await page.close(); // closing the active tab, then reloading the paused one, never leaves the note stuck
  await b.reload();
  await expect(b.locator('#tab-ask')).toBeHidden();
  await b.evaluate(() => { localStorage.setItem('vndmv.tab.v1', '"newer-tab"'); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(b.locator('#tab-ask')).toBeVisible(); // a tab that missed the news (phone kept it asleep) pauses when shown
});
