// TEMPORARY, taken off again: see mock.mjs.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pageOf, tooWide, wordsOf } from '../../tests/lib/app.mjs';
import { chip, css, filter, TEXT, twoRows } from './mock.mjs';
mkdirSync('review/out', { recursive: true });
const fonts = p => p.evaluate(() => document.fonts.ready.then(() => 1));
const stats = lang => Object.fromEntries(wordsOf(lang).BANK.questions.slice(0, 60).map((q, i) => [q.id, i < 32 ? { s: 3, w: 2, l: 0, k: 0, t: 1 } : { s: 2, w: 0, l: 1, k: 2, t: 1 }]));
// what a test could measure: the action buttons' widths and edges, and the space above them
const MEASURE = () => { const d = document.querySelector('dialog[open]'); if (!d) return null; const row = d.querySelector(':scope>.row'), b = [...row.children].filter(x => x.checkVisibility()), r = b.map(x => x.getBoundingClientRect()), R = document.createRange();
  const need = b.map(x => { R.selectNodeContents(x); return Math.round(R.getBoundingClientRect().width); }), prev = [...d.querySelectorAll(':scope>*')].filter(x => x !== row && x.checkVisibility() && x.getBoundingClientRect().height).pop().getBoundingClientRect();
  return { box: Math.round(d.getBoundingClientRect().width), high: d.scrollHeight, shown: d.clientHeight, room: Math.round(row.clientWidth), widths: r.map(x => Math.round(x.width)), stacked: r.length > 1 && r[0].top !== r[1].top, above: Math.round(Math.min(...r.map(x => x.top)) - prev.bottom), words: b.map((x, i) => `${x.textContent} ${need[i]}`) }; };
const JOBS = [['vi', 384], ['vi', 320], ['vi', 360], ['es', 384], ['es', 320], ['es', 360], ['en', 384], ['en', 320], ['vi', 384, 'dark'], ['vi', 1280]];
for (const [lang, w, look = 'light'] of JOBS) for (const part of ['small', 'custom', 'bank', 'other']) test(`${lang} ${w} ${look} ${part}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'phone'); test.setTimeout(120000);
  const { ui } = wordsOf(lang), X = TEXT[lang], out = [], h = w > 500 ? 800 : 720, note = async (what) => out.push(JSON.stringify({ lang, w, what, ...(await page.evaluate(MEASURE)), wide: await tooWide(page) }));
  const pic = async name => { await page.waitForTimeout(60); await page.screenshot({ path: `review/out/${lang}-${w}-${look}-${name}.png`, animations: 'disabled' }); await note(name); };
  const fresh = async s => { await page.goto(pageOf(lang)); await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('vndmv.stats.v2', JSON.stringify(s)); }, s); await page.reload(); await fonts(page); };
  await page.emulateMedia({ colorScheme: look }); await page.setViewportSize({ width: w, height: h });
  const looks = async (name, change) => { await css(page); await pic(`${name}-today`); if (change) await change(); for (const v of ['A', 'AL', 'AP']) { await css(page, ...v, ...(name === 'custom' && v !== 'AL' ? ['S'] : [])); await pic(`${name}-${v}`); } };
  if (part === 'small') {
    await fresh(stats(lang)); await page.locator('#go-adult').click(); await looks('exam');
    await fresh(stats(lang)); await page.locator('#go-weak').click(); await looks('weak', () => twoRows(page));
    await page.locator('#weak-seg button').last().click(); await css(page, 'A'); await pic('weakown-A');
    await fresh(null); await page.locator('#go-weak').click(); await css(page); await pic('noweak-today'); await css(page, 'A'); await pic('noweak-A');
    await fresh(null); await page.locator('#go-rand').click(); for (let i = 0; i < 7; i++) { await page.locator('#qopts .opt').first().click(); await page.locator('#q-next').click(); }
    await page.locator('#q-quit').click(); await looks('quit'); await page.locator('#quit-no').click();
    await page.evaluate(() => document.querySelector('nav.tabs button[data-v="home"]').click()); await page.locator('#toast-x').click({ timeout: 1500 }).catch(() => {}); await page.locator('#go-rand').click(); await looks('busy'); await page.locator('#busy-no').click();
    await page.evaluate(() => document.getElementById('lock-ask').showModal()); await looks('lock');
  }
  if (part === 'custom') {
    await fresh(stats(lang)); await chip(page, X.nums); await page.locator('#go-custom').click(); await css(page); await pic('custom-today');
    const end = () => page.evaluate(() => { const d = document.querySelector('#custom-ask'); d.scrollTop = 9999; }), top = () => page.evaluate(() => { document.querySelector('#custom-ask').scrollTop = 0; });
    await end(); await pic('customend-today'); await top();
    for (const [st, on, x] of [['default', [], {}], ['two', ['hot', 'nums'], {}], ['none', ['img', 'nums'], { none: X.none || ui('custom.noMatch'), start: ui('common.start') }], ['gray', [], { gray: X.gray }]]) {
      await filter(page, on, x);
      for (const v of st === 'default' || st === 'two' ? ['A', 'AS', 'ASP'] : ['ASP', 'AS']) { await css(page, ...v); await top(); await pic(`custom-${st}-${v}`); await end(); await pic(`customend-${st}-${v}`); }
      await page.setViewportSize({ width: w, height: 1300 }); for (const v of ['AS', 'ASP']) { await css(page, ...v); await pic(`customfull-${st}-${v}`); } await page.setViewportSize({ width: w, height: h });
    }
  }
  if (part === 'bank') {
    await fresh(stats(lang)); await page.evaluate(() => document.querySelector('nav.tabs button[data-v="bank"]').click()); await page.locator('#b-ftoggle').click(); await css(page); await pic('bank-today'); await chip(page, X.nums); await pic('bank-new');
    await page.locator('[data-f="hot"]').click(); await page.evaluate(() => document.querySelector('[data-f="nums"]').setAttribute('aria-pressed', 'true')); await pic('bank-two'); await css(page, 'P'); await pic('bank-two-P');
  }
  if (part === 'other') { // the other places with two buttons side by side
    await fresh(stats(lang)); await page.locator('#go-rand').click(); for (let i = 0; i < 7; i++) { await page.locator('#qopts .opt').first().click(); await page.locator('#q-next').click(); } await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); await pic('result');
    await page.evaluate(() => document.querySelector('nav.tabs button[data-v="home"]').click()); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click(); await page.locator('#s-reset').click(); await page.locator('#s-confirm').scrollIntoViewIfNeeded(); await pic('statsclear');
    await page.evaluate(() => document.querySelector('nav.tabs button[data-v="home"]').click()); await page.locator('#go-info2').click(); await pic('settings-today'); await css(page, 'P'); await pic('settings-P');
  }
  writeFileSync(`review/out/room-${lang}-${w}-${look}-${part}.txt`, out.join('\n') + '\n');
});
