// Saved data between versions (docs/BEHAVIOR.md, Save formats). tests/saves/ holds a sample of each older format;
// the comparison made for 1.28.0 proved that 1.27.3 really saves format 1 like this.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PAGE, BANK, byText, statsIn, ui } from './lib/app.mjs';

const OLD = JSON.parse(readFileSync(resolve('tests/saves/format-1.json'), 'utf8'));
const KEY = { stats: 'vndmv.stats.v2', quiz: 'vndmv.quiz.v2', setup: 'vndmv.setup.v1', result: 'vndmv.result.v1' };
const byId = new Map(BANK.questions.map(q => [q.id, q]));

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(PAGE);
});
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const plant = async (page, parts) => { await page.evaluate(all => { for (const [k, v] of all) localStorage.setItem(k, v); }, Object.entries(parts).map(([k, v]) => [KEY[k] || k, JSON.stringify(v)])); await page.goto('about:blank'); await page.goto(PAGE); };
const stored = (page, part) => page.evaluate(k => localStorage.getItem(k), KEY[part]);
const saved = async (page, part) => JSON.parse(await stored(page, part));
const shown = async page => [...await page.locator('#qopts .opt').evaluateAll(b => b.map(x => +x.dataset.oi))];

const NAME = { rand: ui('names.random'), nums: ui('names.numbers'), weak: ui('names.weak', { n: 2 }), minor: ui('names.exam'), custom: ui('names.custom'), customAll: ui('names.custom'), wrong: ui('names.wrong') };
const TOPICS = { custom: [ui('topics.speed'), ui('topics.freeway')], customAll: [ui('bank.allTopics')] };
for (const [kind, { quiz, setup }] of Object.entries(OLD.tests)) test(`format 1, unfinished test (${kind}): opens where it was, and is saved in the new form at the next answer, not before`, async ({ page }) => {
  await plant(page, { quiz, setup });
  await expect(page.locator('#resume-n')).toHaveText(`${NAME[kind]} · ${quiz.picks.filter(p => p != null).length}/${quiz.ids.length}`);
  await page.locator('#go-resume').click();
  await expect(page.locator('#tname')).toHaveText(NAME[kind]);
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: quiz.i + 1, n: quiz.ids.length }));
  await expect(page.locator('#qtext')).toHaveText(byId.get(quiz.ids[quiz.i]).q);
  expect(await shown(page)).toEqual(quiz.order[quiz.i]);
  await expect(page.locator('#qdots :is(.ok, .no, .done)')).toHaveCount(quiz.picks.filter(p => p != null).length);
  if (TOPICS[kind]) { await page.locator('#q-set').click(); expect((await page.locator('#q-setinfo .pills span').allTextContents()).sort()).toEqual([...TOPICS[kind]].sort()); await page.keyboard.press('Escape'); } else await expect(page.locator('#q-set')).toBeHidden();
  expect(await saved(page, 'quiz'), 'opening it changes nothing').toEqual(quiz);
  for (let i = quiz.i; quiz.picks[i] != null; i++) await page.locator('#q-next').click();
  await page.locator('#qopts .opt').first().click();
  const now = await saved(page, 'quiz');
  expect(now).toMatchObject({ format: 2, ids: quiz.ids, alts: quiz.alts, order: quiz.order, instant: quiz.instant, pass: quiz.pass, kind: quiz.kind });
  expect(Object.keys(now)).not.toContain('label'); expect(Object.keys(now)).not.toContain('info');
  expect(now.topics).toEqual({ custom: ['freeway', 'speed'], customAll: [] }[kind]);
});

test('format 1, result: a stopped Ôn câu yếu keeps its full count in the name', async ({ page }) => {
  await plant(page, OLD.results.weakStopped);
  await expect(page.locator('#v-result')).toBeVisible();
  await expect(page.locator('#r-head .rname')).toHaveText(ui('names.weak', { n: 20 }));
  await expect(page.locator('#r-head')).toContainText(ui('result.stoppedAfter', { i: 3, n: 20 }));
  expect(await saved(page, 'result')).toEqual(OLD.results.weakStopped.result);
});

test('format 1, result and settings from chosen topics: shown as before, and Làm đề khác takes the same topics', async ({ page }) => {
  await plant(page, OLD.results.custom);
  await expect(page.locator('#r-head .rname')).toHaveText(ui('names.custom'));
  await expect(page.locator('.rgrp.good > summary b')).toHaveText(String(OLD.results.custom.result.ids.filter((id, k) => OLD.results.custom.result.picks[k] === (byId.get(id).pool ? 0 : byId.get(id).answer)).length)); // a number question's right value comes first
  await page.locator('#r-again').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 4 }));
  const { ids, topics, format } = await saved(page, 'quiz');
  expect([format, topics]).toEqual([2, ['freeway', 'speed']]);
  for (const id of ids) expect([ui('topics.speed'), ui('topics.freeway')]).toContain(byId.get(id).topic);
});

test('format 1, stats, age group and theme: all there; the next answer adds to them and saves the number', async ({ page }) => {
  await page.evaluate(([age, theme]) => { localStorage.setItem('vndmv.age.v1', JSON.stringify(age)); localStorage.setItem('vndmv.theme', theme); }, [OLD.age, OLD.theme]);
  await plant(page, { stats: OLD.stats });
  await expect(page.locator('html')).toHaveAttribute('data-theme', OLD.theme);
  await page.locator('#go-adult').click(); await expect(page.locator(`#age-seg [data-age="${OLD.age}"]`)).toHaveAttribute('aria-pressed', 'true'); await page.locator('#exam-no').click();
  await expect(page.locator('#home-sum .stats3 b').first()).toHaveText(`4/${BANK.questions.length}`);
  expect(await saved(page, 'stats')).toEqual(OLD.stats);
  await page.locator('#go-rand').click();
  const q = byText.get(await page.locator('#qtext').textContent()), before = OLD.stats[q.id]?.s || 0;
  await page.locator('#qopts .opt').first().click();
  const all = await saved(page, 'stats'), rows = statsIn(JSON.stringify(all));
  expect(all.format).toBe(2); expect(rows[q.id].s).toBe(before + 1);
  for (const [id, row] of Object.entries(OLD.stats)) if (id !== q.id) expect(rows[id]).toEqual(row);
});

test('parts in two formats side by side: each is read by its own number', async ({ page }) => {
  await plant(page, { stats: { format: 2, ...OLD.stats }, quiz: OLD.tests.custom.quiz, setup: { format: 2, kind: 'custom', c: { ...OLD.tests.custom.setup.c, topics: ['speed'] } } });
  await expect(page.locator('#home-sum .stats3 b').first()).toHaveText(`4/${BANK.questions.length}`);
  await page.locator('#go-resume').click();
  await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
  await page.locator('#r-again').click();
  expect((await saved(page, 'quiz')).topics).toEqual(['speed']);
});

// As 1.34.1 saved it, with both checkboxes of Tự tạo đề on ("Chỉ câu thường gặp", "Chỉ câu số cần nhớ") and no other kind.
test('a result and settings from 1.34: Làm đề khác still takes only common number questions', async ({ page }) => {
  const both = BANK.questions.filter(q => q.hot && q.fact), old = OLD.results.custom.result;
  await plant(page, { result: { ids: old.ids, picks: old.picks, order: old.order, alts: old.alts, instant: true, kind: 'custom', topics: [], format: 2 }, setup: { format: 2, kind: 'custom', c: { topics: [], all: true, n: 20, instant: true, common: true, nums: true } } });
  await page.locator('#r-again').click();
  await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: both.length }));
  expect((await saved(page, 'quiz')).ids.sort()).toEqual(both.map(q => q.id).sort());
});

test('a newer format is left alone: not shown, changed or deleted; a new test replaces the test, stats count in memory only', async ({ page }) => {
  const newer = { stats: { format: 3, rows: { x: 1 } }, quiz: { format: 3, questions: ['?'] }, setup: { format: 3, what: 'ever' }, result: { format: 3, score: 1 } };
  await plant(page, newer);
  await expect(page.locator('#v-home')).toBeVisible();
  await expect(page.locator('#go-resume')).toBeHidden();
  await expect(page.locator('#home-sum')).toContainText(ui('home.noHistory'));
  for (const v of ['bank', 'nums', 'home']) await page.locator(`nav.tabs button[data-v="${v}"]`).click();
  await page.reload();
  for (const [part, value] of Object.entries(newer)) expect(await saved(page, part), part).toEqual(value);
  await page.locator('#go-rand').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.locator('#qopts .opt').first().click();
  expect((await saved(page, 'quiz')).format).toBe(2);
  expect(await saved(page, 'stats')).toEqual(newer.stats);
  await page.locator('nav.tabs button[data-v="home"]').click();
  await expect(page.locator('#home-sum .snum')).toHaveText(ui('common.ofQuestions', { i: 1, n: BANK.questions.length }));
});
