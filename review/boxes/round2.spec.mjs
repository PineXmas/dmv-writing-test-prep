// TEMPORARY, taken off again: what changes against the first pictures.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { pageOf, wordsOf } from '../../tests/lib/app.mjs';
import { both, chip, chip5, css, filter, oneIcon, TEXT } from './mock.mjs';
mkdirSync('review/out', { recursive: true });
const stats = lang => Object.fromEntries(wordsOf(lang).BANK.questions.slice(0, 60).map((q, i) => [q.id, i < 32 ? { s: 3, w: 2, l: 0, k: 0, t: 1 } : { s: 2, w: 0, l: 1, k: 2, t: 1 }]));
const JOBS = [['vi', 384], ['vi', 320], ['vi', 360], ['es', 320], ['es', 384], ['en', 384], ['vi', 384, 'dark'], ['vi', 1280], ['en', 1280], ['es', 1280]];
for (const [lang, w, look = 'light'] of JOBS) for (const part of ['custom', 'bank', 'list', 'other']) test(`${lang} ${w} ${look} ${part}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'phone'); test.setTimeout(90000); const { ui } = wordsOf(lang), X = TEXT[lang], h = w > 500 ? 800 : 900, base = `review/out/${lang}-${w}-${look}-`;
  const pic = async (name, target) => { await page.waitForTimeout(60); await (target ? page.locator(target) : page).screenshot({ path: `${base}${name}.png`, animations: 'disabled' }); };
  const tap = s => page.evaluate(s => [...document.querySelectorAll(s)].find(x => x.checkVisibility()).click(), s);
  const fresh = async s => { await page.goto(pageOf(lang)); await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('vndmv.stats.v2', JSON.stringify(s)); }, s); await page.reload(); await page.evaluate(() => document.fonts.ready.then(() => 1)); };
  await page.emulateMedia({ colorScheme: look }); await page.setViewportSize({ width: w, height: h });
  if (part === 'custom') for (const [v, put] of [['old', chip5], ['new', chip]]) {
    await fresh(stats(lang)); await put(page, X); await page.locator('#go-custom').click(); await page.setViewportSize({ width: w, height: 1800 }); await css(page, 'A', 'S', 'P', ...(v === 'new' ? ['C'] : []));
    for (const [st, on] of [['default', []], ['two', ['hot', 'nums']]]) { await filter(page, on, { start: ui('common.start') }); await pic(`full-${st}-${v}`, '#custom-ask'); }
    await page.setViewportSize({ width: w, height: h });
  }
  if (part === 'bank') for (const [v, put] of [['old', chip5], ['new', chip]]) {
    await fresh(stats(lang)); await tap('nav.tabs button[data-v="bank"]'); await tap('#b-ftoggle'); await put(page, X); if (v === 'new') await oneIcon(page, X); await css(page, 'A', 'P', ...(v === 'new' ? ['G', 'C'] : []));
    await tap('[data-f="hot"]'); await both(page, ui('common.ofQuestions', { i: 10, n: 205 })); await pic(`bank-${v}`);
  }
  if (part === 'list') {
    for (const v of ['old', 'new']) {
      await fresh(stats(lang)); await tap('nav.tabs button[data-v="bank"]'); await tap('#b-gfold > summary'); await css(page, 'A', 'P', ...(v === 'new' ? ['G'] : [])); await page.locator('#b-list .tgt').nth(2).click(); if (v === 'new') await oneIcon(page, X); await page.locator('#b-legend').scrollIntoViewIfNeeded(); await pic(`list-${v}`);
      await page.locator('#b-q').fill('#37'); await tap('#b-list details.ritem > summary'); if (v === 'new') await page.evaluate(() => document.querySelectorAll('#b-list .qmeta use, #b-list figcaption use').forEach(u => u.setAttribute('href', '#i-img'))); await pic(`question-${v}`);
    }
    await fresh(stats(lang)); await tap('nav.tabs button[data-v="bank"]'); await css(page, 'A', 'P', 'G'); await oneIcon(page, X); await page.locator('#b-ftoggle').click(); await tap('[data-f="hot"]'); await page.locator('#b-ftoggle').click(); await page.locator('#b-closeall').click(); await page.evaluate(() => document.querySelectorAll('#b-list .qmeta use').forEach(u => u.setAttribute('href', '#i-img'))); await pic('fold-old'); await page.evaluate(() => document.querySelectorAll('#b-list .tblk').forEach(b => { b.classList.add('shut'); b.querySelector('.tgt').setAttribute('aria-expanded', 'false'); })); await pic('fold-new');
  }
  if (part === 'other') {
    await fresh(stats(lang)); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await css(page); await pic('home-old'); await css(page, 'R'); await pic('home-new'); await tap('#go-stats'); await css(page, 'A', 'P', 'O'); await pic('stats-old'); await tap('#s-reset'); await page.locator('#s-confirm').scrollIntoViewIfNeeded(); await page.evaluate(() => scrollTo(0, 99999)); await css(page); await page.evaluate(() => scrollTo(0, 99999)); await pic('clear-today'); await css(page, 'A', 'O'); await page.evaluate(() => scrollTo(0, 99999)); await pic('clear-old'); const gap = [await page.evaluate(() => { const b = document.querySelector('#s-confirm').getBoundingClientRect(), p = document.querySelector('#s-each > p').getBoundingClientRect(); return b.top - p.bottom; })]; await css(page, 'A', 'R'); await page.evaluate(() => scrollTo(0, 99999)); await pic('clear-new'); gap.push(await page.evaluate(() => { const b = document.querySelector('#s-confirm').getBoundingClientRect(), p = document.querySelector('#s-each > p').getBoundingClientRect(); return b.top - p.bottom; }));
    writeFileSync(`${base}gap.txt`, gap.join(' -> ') + '\n'); await fresh(null); await tap('#go-rand'); await css(page); await pic('test-old'); await css(page, 'R'); await pic('test-new'); for (let i = 0; i < 7; i++) { await tap('#qopts .opt'); await tap('#q-next'); } await tap('#q-quit'); await tap('#quit-yes'); await css(page); await pic('result-today'); await css(page, 'A', 'O'); await pic('result-old'); await css(page, 'A', 'R'); await pic('result-new');
    await page.goto('about:blank'); await page.goto(pathToFileURL(resolve('dist/index.html')).href); await page.evaluate(() => localStorage.clear()); await page.goto(pathToFileURL(resolve('dist/index.html')).href); await page.waitForTimeout(300); await css(page); await pic('picker-old'); await css(page, 'K'); await pic('picker-new');
    await page.goto(pathToFileURL(resolve('dist', lang, 'slow.html')).href); await page.evaluate(() => document.fonts.ready.then(() => 1)); await pic('slow-old'); await css(page, 'W'); await pic('slow-new');
  }
});
