// TEMPORARY, taken off again: see mock.mjs.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pageOf, tooWide, wordsOf } from '../../tests/lib/app.mjs';
import { wearStats } from './mock.mjs';
mkdirSync('review/out', { recursive: true });
const X = { vi: { wrong: 'Sai {i}/{n} lần', times: '', lastRight: 'Lần cuối đúng', lastWrong: 'Lần cuối sai' }, en: { wrong: 'Missed {i} of {n}', times: '', lastRight: 'Last time correct', lastWrong: 'Last time missed' }, es: { wrong: 'Errores: {i} de {n}', times: '', lastRight: 'Última vez: correcta', lastWrong: 'Última vez: incorrecta' } };
const data = lang => {
  const { BANK, ui } = wordsOf(lang); let r = 7; const rnd = n => (r = (r * 1103515245 + 12345) % 2147483648) % 1000 / 1000 * n | 0; const S = {};
  const rows = BANK.questions.map(q => { const pick = rnd(100); let s = 0, w = 0, l = null; if (pick >= 40) { s = 2 + rnd(6); w = pick > 89 ? Math.ceil(s * (.5 + rnd(40) / 100)) : pick > 79 ? Math.max(1, Math.round(s * .3)) : pick > 70 && s > 5 ? 1 : 0; if (pick > 97) s = w = 1; l = w && rnd(2) ? 0 : 1; if (w === s) l = 0; S[q.id] = { s, w, l, k: l ? 1 : 0, t: 1 }; }
    const x = w / s, lv = !s ? '' : x >= .5 || (l === 0 && s < 3) ? 'r' : x >= .2 ? 'y' : 'g'; return { no: q.no, q: q.q, s, w, l, lv }; });
  return { S, rows, W: { ...X[lang], filters: [], sort: '', weak: ui('level.weak'), mixed: ui('level.mixed'), good: ui('level.good'), new: ui('level.new') } };
};
const V = ['E1', 'E2', 'E3'];
for (const [lang, look, w, open, vs] of [['vi', 'light', 384, 'r', V], ['vi', 'light', 384, '', V], ['vi', 'light', 384, 'g', V], ['vi', 'dark', 384, 'r', V], ['vi', 'light', 320, 'r', V], ['en', 'light', 320, 'r', V], ['es', 'light', 384, 'r', V], ['es', 'light', 320, 'r', V]]) test(`${lang} ${look} ${w} ${open}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'phone'); test.setTimeout(90000); const d = data(lang), out = [], name = `${lang}-${look}-${w}-${open || 'new'}`;
  await page.emulateMedia({ colorScheme: look }); await page.addInitScript(S => localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)), d.S); await page.setViewportSize({ width: w, height: 720 });
  for (const v of vs) {
    await page.goto(pageOf(lang)); await page.reload(); await page.evaluate(() => document.fonts.ready.then(() => 1)); await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click(); await page.locator('#v-stats details.panel > summary').click();
    await wearStats(page, v, d.rows, d.W, [open]); await page.addStyleTag({ content: 'nav.tabs{position:absolute!important;visibility:hidden}' });
    const m = await page.evaluate(() => { const e = [...document.querySelectorAll('#v-stats > .panel')].at(-1), on = document.querySelector('.ghead.on'); return { top: Math.round(on.getBoundingClientRect().top + scrollY), panel: Math.round(e.getBoundingClientRect().top + scrollY), H: document.documentElement.scrollHeight, twoLines: [...document.querySelectorAll('.ln')].filter(x => x.getBoundingClientRect().height > 26).length, rows: document.querySelectorAll('.ln').length, group: Math.round(document.querySelector('.gb').getBoundingClientRect().height), n: document.querySelectorAll('.gb .one').length }; });
    out.push(JSON.stringify({ name, v, ...m, wide: await tooWide(page) })); const y = (open === 'r' ? m.panel : m.top) - 12;
    await page.screenshot({ path: `review/out/phone-R-${name}-${v}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(m.H - y, 900) }, animations: 'disabled' });
  }
  writeFileSync(`review/out/room-${name}.txt`, out.join('\n') + '\n');
});
