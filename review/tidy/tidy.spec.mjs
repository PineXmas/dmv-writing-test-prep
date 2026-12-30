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
const LINES = () => { const L = e => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].filter(x => x.height > 10 && x.height < 26).map(x => Math.round(x.top))).size; }; return { grid: Math.round(document.querySelector('.split').getBoundingClientRect().height), lines: [...document.querySelectorAll('.split .choice b')].map(b => L(b.lastChild)), page: document.documentElement.scrollHeight }; };
const JOBS = [['phone', 'vi', 'light', 384], ['phone', 'vi', 'dark', 384], ['phone', 'vi', 'light', 360], ['phone', 'vi', 'light', 320], ['phone', 'en', 'light', 384], ['phone', 'en', 'light', 360], ['phone', 'es', 'light', 384], ['phone', 'es', 'light', 360], ['phone', 'es', 'light', 320], ['desktop', 'vi', 'light', 1280]];
for (const [P, lang, look, w] of JOBS) for (const part of ['H', 'S']) test(`${P} ${lang} ${look} ${w} ${part}`, async ({ page }, info) => {
  test.skip(info.project.name !== P); test.setTimeout(120000); const phone = P === 'phone', d = data(lang), out = [], height = phone ? 720 : 800, name = `${P}-${part}-${lang}-${look}-${w}`;
  await page.emulateMedia({ colorScheme: look }); await save(page, d.S); await page.setViewportSize({ width: w, height }); await page.goto(pageOf(lang)); await fonts(page);
  if (part === 'H') {
    for (const st of ['plain', 'resume', 'open']) {
      if (st === 'resume') { await page.locator('#go-rand').click(); for (let i = 0; i < 7; i++) { await page.locator('#qopts .opt').first().click(); await page.locator('#q-next').click(); } await page.locator('nav.tabs button[data-v="home"]').click(); await page.locator('#toast-x').click({ timeout: 1500 }).catch(() => {}); }
      if (st === 'open' && phone) await page.locator('#home-sum summary').click();
      for (const v of Object.keys(HOME)) { await wearHome(page, v); await page.waitForTimeout(80); await page.screenshot({ path: `review/out/${name}-${st}-${v}.png`, animations: 'disabled' }); out.push(JSON.stringify({ home: v, st, lang, w, ...(await page.evaluate(LINES)), wide: (await tooWide(page)).length })); }
    }
  } else for (const v of lang === 'vi' && w === 384 && look === 'light' ? ['today', 'C', 'D', 'E', 'E0', 'folded'] : w === 360 ? ['E'] : ['today', 'E', 'E0']) {
    await page.goto(pageOf(lang)); await page.reload(); await fonts(page); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click();
    if (v !== 'folded') await page.locator('#v-stats details.panel > summary').click();
    if (!['today', 'folded'].includes(v)) await wearStats(page, v[0], d.rows, d.W, v === 'E0' ? [] : ['r']);
    await page.waitForTimeout(80); const wide = await tooWide(page), top = await page.evaluate(() => { const e = [...document.querySelectorAll('#v-stats > .panel')].at(-1); return Math.round(e.getBoundingClientRect().top + scrollY); });
    if (phone) await page.addStyleTag({ content: 'nav.tabs{position:absolute!important;visibility:hidden}' });
    const H = await page.evaluate(() => document.documentElement.scrollHeight); out.push(JSON.stringify({ stats: v, lang, w, pageHeight: H, top, wide }));
    const y = phone ? Math.max(0, top - 24) : 0; await page.screenshot({ path: `review/out/${name}-${v}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(H - y, phone ? 1000 : 1400) }, animations: 'disabled' });
  }
  writeFileSync(`review/out/room-${name}.txt`, out.join('\n') + '\n');
});
