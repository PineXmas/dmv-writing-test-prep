// Thống kê, "Xem từng câu" (docs/specs/luyen-thi-and-stats.md): every question in four groups by level.
import { test, expect } from '@playwright/test';
import { BANK, PAGE, tooWide, ui } from './lib/app.mjs';

const Q = BANK.questions, N = Q.length;
let errors;
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const phone = () => test.info().project.name === 'phone';
const group = (page, l) => page.locator(`.sgrp[data-level="${l}"]`), rows = (page, l) => group(page, l).locator('.srow'), row = (page, i) => page.locator(`.srow[data-no="${Q[i].no}"]`);
const toStats = async page => { if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click(); };
// Saved stats, by the question's place in the bank: [tries, wrong, last right 1 or wrong 0 or not known null]. Then Thống kê.
const open = async (page, stats = {}) => {
  await page.goto(PAGE);
  await page.evaluate(S => localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)), Object.fromEntries(Object.entries(stats).map(([i, [s, w, l]]) => [Q[i].id, { s, w, l, k: l ? 1 : 0, t: 1 }])));
  await page.reload();
  if (Object.keys(stats).length) await toStats(page); else await page.goto(PAGE + '#stats');
};
const MIXED = { 0: [1, 1, 0], 1: [6, 5, 1], 2: [4, 4, 0], 3: [7, 4, 0], 4: [5, 1, 1], 5: [4, 1, 0], 6: [9, 1, 1], 7: [3, 0, 1], 8: [1, 0, 1], 9: [2, 2, null] };
const nos = (page, l) => rows(page, l).evaluateAll(b => b.map(x => +x.dataset.no)), of = (...i) => i.map(k => Q[k].no);

test('four groups with their names and counts, closed at first; every question is in one of them', async ({ page }) => {
  await open(page, MIXED);
  await expect(page.locator('.sgrp > summary b')).toHaveText(['weak', 'mixed', 'good', 'new'].map(k => ui('level.' + k)));
  await expect(page.locator('.sgrp > summary .mute')).toHaveText(['5', '2', '3', String(N - 10)]);
  await expect(page.locator('.sgrp[open]')).toHaveCount(0); await expect(page.locator('.srow')).toHaveCount(N);
  expect(new Set(await page.locator('.srow').evaluateAll(b => b.map(x => x.dataset.no))).size).toBe(N);
  await expect(page.locator('#v-stats select')).toHaveCount(0); await expect(page.locator('#s-reset')).toBeVisible();
});

test('in a group: most times wrong first, then the higher share, then the number', async ({ page }) => {
  await open(page, MIXED);
  expect(await nos(page, 'r')).toEqual(of(1, 2, 3, 9, 0)); // 5/6, 4/4, 4/7, 2/2, 1/1
  expect(await nos(page, 'y')).toEqual(of(5, 4)); // 1/4, 1/5
  expect(await nos(page, 'g')).toEqual([Q[6].no, ...of(7, 8).sort((a, b) => a - b)]); // 1/9, then never wrong
  const rest = await nos(page, ''); expect(rest).toEqual([...rest].sort((a, b) => a - b));
});

test('a row: number and full question, then the last time on the left and the score at the right edge', async ({ page }) => {
  await open(page, MIXED); for (const g of await page.locator('.sgrp > summary').all()) await g.click();
  await expect(row(page, 1).locator('.qt')).toHaveText(`#${Q[1].no}${Q[1].q}`);
  const line = i => row(page, i).locator('.sline > *');
  await expect(line(1)).toHaveText([ui('stats.lastRight'), ui('stats.score', { n: 6, i: 5 })]);
  await expect(line(2)).toHaveText([ui('stats.lastWrong'), ui('stats.score', { n: 4, i: 4 })]);
  for (const [i, n, w] of [[0, 1, 1], [8, 1, 0], [9, 2, 2]]) await expect(line(i)).toHaveText(['', ui('stats.score', { n, i: w })]); // one try, or an old save that doesn't know
  await expect(rows(page, '').locator('.sline')).toHaveCount(0);
  for (const width of phone() ? [320, 360, 384, 412] : [1280]) {
    await page.setViewportSize({ width, height: 800 }); expect(await tooWide(page), `${width}`).toEqual([]);
    for (const l of ['r', 'y', 'g']) for (const b of await rows(page, l).all()) {
      const [all, score, small] = await Promise.all([b, b.locator('.sline b'), b.locator('.sline')].map(x => x.boundingBox()));
      expect(Math.abs(all.x + all.width - score.x - score.width), `${width}: score at the edge`).toBeLessThan(1.5); expect(small.height, `${width}: one line`).toBeLessThan(26);
    }
  }
});

test('no stats: only the untried group, closed, also right after clearing', async ({ page }) => {
  await open(page); await expect(page.locator('.sgrp')).toHaveCount(1); await expect(group(page, '').locator('> summary .mute')).toHaveText(String(N)); await expect(group(page, '')).not.toHaveAttribute('open');
  await open(page, { 0: [2, 2, 0], 1: [3, 0, 1] }); await expect(page.locator('.sgrp')).toHaveCount(3); // no orange one
  await group(page, '').locator('> summary').click(); await page.locator('#s-reset').click(); await page.locator('#s-yes').click();
  await expect(page.locator('.sgrp')).toHaveCount(1); await expect(group(page, '')).not.toHaveAttribute('open');
});

test('Back from a question returns to the same place, with its group open, also after the question moved to another group', async ({ page }) => {
  await open(page, MIXED); await group(page, '').locator('> summary').click(); const far = rows(page, '').nth(80), no = +(await far.getAttribute('data-no'));
  await far.click(); await expect(page.locator('#v-bank')).toBeVisible(); expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack(); await expect(page.locator('#v-stats')).toBeVisible(); await expect(group(page, '')).toHaveAttribute('open', ''); await expect(page.locator(`.srow[data-no="${no}"]`)).toBeInViewport();
  // answered there: it is in another group now
  const after = await rows(page, '').nth(81).getAttribute('data-no'), y = await page.evaluate(() => scrollY); expect(y).toBeGreaterThan(1000);
  await page.locator(`.srow[data-no="${no}"]`).click(); await page.locator(`#b-list .opt[data-oi="${Q.find(q => q.no === no).answer}"]`).click();
  await page.goBack(); await expect(group(page, 'g').locator(`.srow[data-no="${no}"]`)).toHaveCount(1); await expect(page.locator(`.srow[data-no="${after}"]`)).toBeInViewport();
  // left and opened again the usual way: at the top, the groups as they were
  await page.locator('nav.tabs button[data-v="home"]').click(); await toStats(page); expect(await page.evaluate(() => scrollY)).toBe(0); await expect(group(page, '')).toHaveAttribute('open', '');
  await page.reload(); await expect(page.locator('.sgrp[open]')).toHaveCount(0);
});

test('with the keyboard: Enter opens a group, and a change in another tab keeps the focus', async ({ page, context }) => {
  await open(page, MIXED); const head = group(page, 'r').locator('> summary'); await head.focus(); await page.keyboard.press('Enter'); await expect(rows(page, 'r').first()).toBeVisible();
  const other = await context.newPage(); await other.goto(PAGE);
  const tryAgain = n => other.evaluate(([id, n]) => { const k = 'vndmv.stats.v2', S = JSON.parse(localStorage.getItem(k)); S[id] = { s: n, w: n, l: 0, k: 0, t: 2 }; localStorage.setItem(k, JSON.stringify(S)); }, [Q[2].id, n]);
  await tryAgain(8); await expect(rows(page, 'r').first()).toHaveAttribute('data-no', String(Q[2].no)); await expect(head).toBeFocused(); await expect(group(page, 'r')).toHaveAttribute('open', '');
  await row(page, 1).focus(); await tryAgain(9); await expect(rows(page, 'r').first()).toContainText(ui('stats.score', { n: 9, i: 9 })); await expect(row(page, 1)).toBeFocused();
});
