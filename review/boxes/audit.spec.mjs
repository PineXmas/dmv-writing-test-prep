// TEMPORARY: measures every page and box against the agreed rules, today and with the new layout.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { pageOf, tooWide, wordsOf } from '../../tests/lib/app.mjs';
import { chip, css, filter, oneIcon, TEXT, twoRows } from './mock.mjs';
mkdirSync('review/out', { recursive: true });
const MEASURE = () => {
  const out = { btns: [], pairs: [], green: [] }, root = document.querySelector('dialog[open]') || document.body, R = document.createRange();
  const name = e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${[...e.classList].map(c => '.' + c).join('')}${e.getAttribute('aria-pressed') === 'true' ? '[pressed]' : ''}`, seen = e => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().height > 0;
  const need = b => { R.selectNodeContents(b); return R.getBoundingClientRect().width; }, lines = b => { R.selectNodeContents(b); return new Set([...R.getClientRects()].filter(r => r.height > 12).map(r => Math.round(r.top / 8))).size; };
  const btns = [...root.querySelectorAll('.btn, .start, button.resume, #sw-slow button')].filter(seen);
  for (const b of btns) { const r = b.getBoundingClientRect(); out.btns.push([name(b), Math.round(r.width), Math.round(r.height * 10) / 10, lines(b)]); }
  for (const p of new Set(btns.map(b => b.parentElement))) {
    const kids = btns.filter(b => b.parentElement === p); if (kids.length < 2) continue;
    const r = kids.map(b => b.getBoundingClientRect()), s = getComputedStyle(p), room = p.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), rows = new Set(r.map(x => Math.round(x.top))).size, over = [...p.parentElement.children].filter(x => x !== p && seen(x) && x.getBoundingClientRect().bottom <= r[0].top + 40 && x.getBoundingClientRect().top < Math.min(...r.map(q => q.top))).map(x => x.getBoundingClientRect().bottom);
    out.pairs.push({ in: name(p), of: kids.map(name), w: r.map(x => Math.round(x.width)), room: Math.round(room), rows, need: kids.map(b => Math.round(need(b))), lines: kids.map(lines), above: over.length ? Math.round(Math.min(...r.map(x => x.top)) - Math.max(...over)) : null, top: name(kids[r.indexOf(r.reduce((a, b) => (b.top < a.top ? b : a)))]) });
  }
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = v => { c.clearRect(0, 0, 1, 1); c.fillStyle = v; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; };
  for (const e of root.querySelectorAll('*')) {
    if (e.closest('svg') || !seen(e)) continue; const s = getComputedStyle(e), b = rgb(s.backgroundColor); if (b[3] < 30) continue;
    const [r, g, bl] = b, sat = Math.max(r, g, bl) - Math.min(r, g, bl); if (!(g > r && g > bl && sat > 9 && g - r > 6)) continue;
    const edge = rgb(s.borderTopColor), hasEdge = parseFloat(s.borderTopWidth) > 0 && edge[1] - edge[0] > 30 || s.boxShadow.includes('inset');
    out.green.push(`${name(e)} | ${r},${g},${bl}${b[3] < 250 ? '/' + b[3] : ''} | ${hasEdge ? 'edge' : 'no edge'}`);
  }
  out.green = [...new Set(out.green)];
  return out;
};
const stats = lang => Object.fromEntries(wordsOf(lang).BANK.questions.slice(0, 60).map((q, i) => [q.id, i < 32 ? { s: 3, w: 2, l: 0, k: 0, t: 1 } : i < 40 ? { s: 4, w: 1, l: 1, k: 1, t: 1 } : { s: 2, w: 0, l: 1, k: 2, t: 1 }]));
for (const lang of ['vi', 'en', 'es']) for (const w of [320, 360, 384, 412, 1280]) for (const look of ['light', 'dark']) test(`audit ${lang} ${w} ${look}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'phone'); test.setTimeout(150000); const X = TEXT[lang], { ui } = wordsOf(lang), out = [];
  const tap = s => page.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.checkVisibility()); if (!e) throw new Error('not there: ' + s); e.click(); }, s), tab = v => tap(`nav.tabs button[data-v="${v}"]`), esc = () => page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
  const see = async (name, change) => { for (const v of ['today', 'new']) { await css(page, ...(v === 'new' ? ['A', 'S', 'P', 'G'] : [])); if (v === 'new' && change) await change(); await page.waitForTimeout(20); out.push(JSON.stringify({ lang, w, look, at: name, v, ...(await page.evaluate(MEASURE)), wide: await tooWide(page) })); } await css(page); };
  const fresh = async s => { await page.goto(pageOf(lang)); await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('vndmv.stats.v2', JSON.stringify(s)); }, s); await page.reload(); await page.evaluate(() => document.fonts.ready.then(() => 1)); };
  const answer = async n => { for (let i = 0; i < n; i++) { await tap('#qopts .opt'); await tap('#q-next'); } };
  await page.emulateMedia({ colorScheme: look }); await page.setViewportSize({ width: w, height: w > 500 ? 800 : 720 });
  await fresh(null); await see('Luyện thi, first visit'); await tap('#go-weak'); await see('Ôn câu yếu, none'); await esc(); await tap('#go-lang'); await see('language list'); await page.keyboard.press('Escape');
  await tap('#go-rand'); await see('test, no answer yet'); await tap('#q-quit'); await see('Dừng, no answers'); await esc(); await tap('#qopts .opt'); await tap('#q-info'); await see('test, answered, tags open');
  await tap('#q-next'); await answer(6); await tap('#q-quit'); await see('Dừng, with answers'); await esc(); await page.evaluate(() => document.querySelector('nav.tabs button[data-v="home"]').click()); await see('Luyện thi, unfinished test, note'); await tap('#go-rand'); await see('Bỏ bài đó'); await esc();
  await page.evaluate(() => document.getElementById('lock-ask').showModal()); await see('nhiều tab'); await esc(); await tap('#go-resume'); await tap('#q-quit'); await tap('#quit-yes'); await see('result');
  await fresh(stats(lang)); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await see('Luyện thi, Tiến độ open'); await tap('#go-adult'); await see('Thi thử'); await tap('#exam-yes'); await tap('#qopts .opt'); await see('Thi thử test, answers hidden'); await tap('#q-quit'); await tap('#quit-yes');
  await fresh(stats(lang)); await tap('#go-weak'); await see('Ôn câu yếu', () => twoRows(page)); await tap('#weak-seg > span:last-child button:last-child'); await see('Ôn câu yếu, own number'); await esc();
  await tap('#go-custom'); await see('Tự tạo đề, today'); await esc(); await chip(page, X); await tap('#go-custom'); await filter(page, ['hot', 'nums'], { start: ui('common.start') }); await see('Tự tạo đề, with the filter'); await filter(page, ['img', 'nums'], { none: X.none || ui('custom.noMatch'), start: ui('common.start') }); await see('Tự tạo đề, nothing fits'); await filter(page, [], { start: ui('common.start') }); await tap('#o-nseg [data-n="10"]'); await tap('#custom-yes'); await tap('#q-set'); await see('Đề tự chọn, (i) open');
  await fresh(stats(lang)); await tab('bank'); await see('Câu hỏi'); await tap('#b-ftoggle'); await tap('#b-gfold > summary'); await tap('#b-tdet > summary'); await tap('#b-topics button:nth-child(3)'); await tap('[data-f="hot"]'); await see('Câu hỏi, filters and topics chosen'); await tap('#b-list details.ritem > summary'); await tap('#b-list .opt'); await see('Câu hỏi, a question answered'); await page.locator('#b-q').fill('zzzz'); await see('Câu hỏi, no match'); await tap('#b-reset'); await tap('#m-learn'); await tap('#b-openall'); await tap('#b-list details.ritem > summary'); await see('Câu hỏi, Xem đáp án');
  await tab('home'); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await tap('#go-stats'); await see('Thống kê'); for (const s of await page.locator('#s-body summary').all()) await s.click(); await tap('#s-reset'); await see('Thống kê, groups open, clear asks'); await tab('nums'); await see('Số cần nhớ'); await tab('home'); await tap('#go-info2'); await see('Cài đặt');
  await page.goto(pathToFileURL(resolve('dist/index.html')).href); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(200); out.push(JSON.stringify({ lang, w, look, at: 'language picker', v: 'today', ...(await page.evaluate(MEASURE)), wide: [] }));
  await page.goto(pathToFileURL(resolve('dist', lang, 'slow.html')).href); await page.waitForTimeout(100); out.push(JSON.stringify({ lang, w, look, at: 'slow network', v: 'today', ...(await page.evaluate(MEASURE)), wide: [] })); if (w === 384 && look === 'light' || w === 1280 && look === 'light') await page.screenshot({ path: `review/out/${lang}-${w}-slow.png` });
  writeFileSync(`review/out/audit-${lang}-${w}-${look}.txt`, out.join('\n') + '\n');
});
// The bug: what "Mở tất cả" and "Thu gọn tất cả" do with and without a filter, and what a redraw does to a topic folded by hand.
for (const lang of ['vi', 'en', 'es']) test(`fold ${lang}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'phone'); const out = [], { BANK } = wordsOf(lang); await page.setViewportSize({ width: 384, height: 720 });
  const say = async what => out.push(`${lang} | ${what} | ${await page.evaluate(() => { const v = s => [...document.querySelectorAll(s)].filter(e => e.checkVisibility()).length; return `topics ${v('#b-list .tgt')}, open topics ${v('#b-list .tgt[aria-expanded="true"]')}, questions seen ${v('#b-list details.ritem')}, details open ${v('#b-list details.ritem[open]')}`; })}`);
  await page.goto(pageOf(lang)); await page.locator('nav.tabs button[data-v="bank"]').click(); await say('no filter, as it opens'); await page.locator('#b-openall').click(); await say('no filter, open all'); await page.locator('#b-list details.ritem > summary').first().click(); await say('one question opened'); await page.locator('#b-openall').click(); await say('open all again'); await page.locator('#b-closeall').click(); await say('no filter, close all');
  await page.locator('#b-ftoggle').click(); await page.locator('[data-f="hot"]').click(); await say('Thường gặp on'); await page.locator('#b-closeall').click(); await say('CLOSE ALL with Thường gặp'); await page.locator('#b-list .tgt').first().click(); await say('first topic tapped by hand'); await page.locator('#m-learn').click(); await say('then Xem đáp án (list drawn again)'); await page.locator('#b-openall').click(); await say('open all with Thường gặp'); await page.locator('#b-reset').click(); await say('Hiện toàn bộ câu hỏi');
  await page.locator('#b-q').fill(BANK.questions[0].q.slice(0, 3)); await page.locator('#b-closeall').click(); await say('CLOSE ALL with a search'); writeFileSync(`review/out/fold-${lang}.txt`, out.join('\n') + '\n');
});
