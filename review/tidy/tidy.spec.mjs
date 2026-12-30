// TEMPORARY, taken off again: see mock.mjs.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pageOf, tooWide, wordsOf } from '../../tests/lib/app.mjs';
import { HOME, wearHome, wearStats } from './mock.mjs';
mkdirSync('review/out', { recursive: true });
const fonts = page => page.evaluate(() => document.fonts.ready.then(() => 1));
const X = { vi: { wrong: 'Sai {i}/{n} lần', times: 'lần sai', lastRight: 'Lần cuối đúng', lastWrong: 'Lần cuối sai' }, en: { wrong: 'Missed {i} of {n}', times: 'missed', lastRight: 'Last time correct', lastWrong: 'Last time missed' }, es: { wrong: 'Errores: {i} de {n}', times: 'errores', lastRight: 'Última vez: correcta', lastWrong: 'Última vez: incorrecta' } };
// about 120 of the 205 questions tried, as after two weeks of practice
const data = lang => {
  const { BANK, ui } = wordsOf(lang); let r = 7; const rnd = n => (r = (r * 1103515245 + 12345) % 2147483648) % 1000 / 1000 * n | 0; const S = {};
  const rows = BANK.questions.map(q => { const pick = rnd(100); let s = 0, w = 0, l = null, k = 0; if (pick >= 42) { s = 1 + rnd(7); w = pick > 90 ? Math.ceil(s * .6) : pick > 80 ? Math.min(s, Math.round(s * .35)) : 0; l = w && rnd(2) ? 0 : 1; if (w === s) l = 0; k = l ? s - w : 0; S[q.id] = { s, w, l, k, t: 1 }; }
    const x = w / s, lv = !s ? '' : x >= .5 || (l === 0 && s < 3) ? 'r' : x >= .2 ? 'y' : 'g'; return { no: q.no, q: q.q, s, w, l, k, lv }; });
  return { S, rows, W: { ...X[lang], filters: ['seen', 'missed', 'all'].map(k => ui('stats.' + k)), sort: ui('stats.sort'), weak: ui('level.weak'), mixed: ui('level.mixed'), good: ui('level.good'), new: ui('level.new') } };
};
const save = (page, S) => page.addInitScript(S => localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)), S);
for (const lang of ['vi', 'en', 'es']) for (const look of lang === 'vi' ? ['light', 'dark'] : ['light']) test(`${lang} ${look}`, async ({ page }, info) => {
  test.setTimeout(240000); const phone = info.project.name === 'phone', d = data(lang), out = [], P = info.project.name; await page.emulateMedia({ colorScheme: look }); await save(page, d.S);
  await page.goto(pageOf(lang)); await fonts(page);
  for (const w of phone ? (look === 'dark' ? [384] : [384, 360, 320]) : [1280]) { await page.setViewportSize({ width: w, height: phone ? 800 : 800 });
    for (const v of Object.keys(HOME)) { await wearHome(page, v); await page.waitForTimeout(80); await page.screenshot({ path: `review/out/${P}-H-${lang}-${look}-${w}-${v}.png`, animations: 'disabled' });
      out.push(JSON.stringify({ home: v, lang, w, ...(await page.evaluate(() => { const L = e => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].filter(x => x.height > 10 && x.height < 26).map(x => Math.round(x.top))).size; }; return { grid: Math.round(document.querySelector('.split').getBoundingClientRect().height), lines: [...document.querySelectorAll('.split .choice b')].map(b => L(b.lastChild)), start: Math.round(document.getElementById('go-rand').getBoundingClientRect().height) }; })), wide: await tooWide(page) })); } }
  await wearHome(page, 'today');
  for (const w of phone ? (look === 'dark' ? [384] : [384, 320]) : [1280]) for (const v of ['today', 'A', 'B', 'C', 'C0', 'folded']) {
    await page.setViewportSize({ width: w, height: 800 }); await page.goto(pageOf(lang)); await page.reload(); await fonts(page); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click();
    if (v !== 'folded') await page.locator('#v-stats details.panel > summary').click();
    if (!['today', 'folded'].includes(v)) await wearStats(page, v[0], d.rows, d.W, v === 'C0' ? [] : ['r']);
    await page.waitForTimeout(80); const wide = await tooWide(page), H = await page.evaluate(() => document.documentElement.scrollHeight), top = await page.evaluate(() => { const e = [...document.querySelectorAll('#v-stats > .panel')].at(-1); return Math.round(e.getBoundingClientRect().top + scrollY); });
    out.push(JSON.stringify({ stats: v, lang, w, pageHeight: H, top, wide })); await page.addStyleTag({ content: 'nav.tabs{position:absolute!important;visibility:hidden}' });
    const y = phone ? Math.max(0, top - 60) : 0; await page.screenshot({ path: `review/out/${P}-S-${lang}-${look}-${w}-${v}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(H - y, phone ? 1000 : 1400) }, animations: 'disabled' });
    if (v === 'folded' && phone) await page.screenshot({ path: `review/out/${P}-S-${lang}-${look}-${w}-page.png`, fullPage: true, animations: 'disabled' });
  }
  writeFileSync(`review/out/room-${P}-${lang}-${look}.txt`, out.join('\n') + '\n' + JSON.stringify({ levels: ['r', 'y', 'g', ''].map(k => d.rows.filter(x => x.lv === k).length) }));
});
