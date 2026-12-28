// Screenshots for a human or AI look-over (not part of `npm run check`).
// Run: npx playwright test -c review/playwright.config.mjs  -> review/out/*.png
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const byText = new Map(BANK.questions.map(q => [q.q, q]));
const shot = (page, name) => page.screenshot({ path: `review/out/${test.info().project.name}-${name}.png`, fullPage: false, animations: 'disabled' });
// Same random questions on every run, so two runs can be compared picture by picture (e.g. "a tidy-up changed nothing").
test.beforeEach(async ({ page }) => { await page.addInitScript(() => { let s = 20261221; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }); });

// Redesign flow (Dec 19 mockup). File names: F<step>-<what>; the step before says what triggers it.
const right = async page => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${q.answer}"]`).click(); };
const wrong = async page => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % q.options.length}"]`).click(); };

// Questions whose text the next release changes, opened in Câu hỏi with their reference: Pine sees these before the word to release.
const CHANGED = [7, 59, 64, 66, 74, 82, 110, 146, 193, 196];
test('changed questions', async ({ page }) => {
  test.skip(test.info().project.name !== 'phone');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(PAGE);
  await page.setViewportSize({ width: 390, height: 2400 }); // tall, so the menu at the bottom covers nothing
  await page.locator('nav.tabs button[data-v="bank"]').click();
  for (const n of CHANGED) {
    await page.locator('#b-q').fill(`#${n}`);
    await page.locator('#b-list .ritem').first().waitFor();
    await page.evaluate(() => { document.querySelector('#b-list details').open = true; });
    await page.locator(`#b-list .opt[data-oi="${BANK.questions.find(q => q.no === n).answer}"]`).click();
    await page.evaluate(() => { for (let i = 0; i < 3; i++) document.querySelectorAll('#b-list details').forEach(d => { d.open = true; }); });
    await page.waitForTimeout(200);
    await page.locator('#b-list').screenshot({ path: `review/out/phone-CHANGED-${String(n).padStart(3, '0')}.png`, animations: 'disabled' });
  }
});

test('tour', async ({ page }) => {
  test.setTimeout(150000);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(PAGE);
  await shot(page, 'F01-first-visit');                       // empty storage: no resume row, empty progress box
  await page.reload();
  await page.locator('#go-rand').click();                     // tap "Làm 20 câu ngẫu nhiên": starts at once, no dialog
  await wrong(page);
  await shot(page, 'F02-test-page-answered');                 // Test page: no tab highlighted
  await page.locator('#q-info').click();
  await shot(page, 'F02b-question-tags-open');                // (i) on the question shows its tags
  await page.evaluate(() => window.scrollTo(0, 260));
  await page.waitForTimeout(300);
  await shot(page, 'F02d-scrolled-top-stays');                 // top part stays put, soft edge under it
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => window.scrollTo(0, 9999));
  await shot(page, 'F02c-scrolled-floating-next');            // reference stays clear of the floating button
  await page.locator('#qfb details.more > summary').click();
  await page.evaluate(() => window.scrollTo(0, 9999));
  await shot(page, 'U05-reference-open');                     // only part, page, link and quote
  await page.locator('#q-quit').click();
  await shot(page, 'F03-stop-confirm');
  await page.locator('#quit-no').click();
  await page.locator('nav.tabs button[data-v="home"]').click();
  await shot(page, 'F04-home-test-in-progress');              // resume row laid out like the main button
  await page.locator('#go-weak').click();
  await shot(page, 'F06-weak-few');                           // 1 weak question: 10/20/50 greyed out
  await page.locator('#weak-yes').click();
  await shot(page, 'F05-busy-confirm');                       // asked once, after Bắt đầu
  await page.locator('#busy-no').click();
  await page.locator('#go-custom').click();
  await shot(page, 'F08-tu-tao-de-3-columns');
  await page.locator('#o-topics button[data-t="Bảo hiểm & va chạm"]').click();
  await shot(page, 'F08d-tu-tao-de-small-topic');             // 6 questions: 10/20/36 greyed out
  await page.locator('#o-reset').click();
  await page.locator('#o-nseg [data-n="all"]').click();
  await shot(page, 'F08e-tu-tao-de-all');                      // Tất cả chosen
  await page.locator('#o-reset').click();
  await page.locator('#custom-no').click();
  await page.locator('#go-resume').click();
  await page.locator('#q-next').click();
  for (let i = 1; i < 20; i++) { await ([4, 9].includes(i) ? wrong(page) : right(page)); await page.locator('#q-next').click(); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, 'F09-result');
  await page.locator('.rgrp.good > summary').click();
  await page.evaluate(() => document.querySelector('.rgrp.good').scrollIntoView());
  await shot(page, 'F09b-result-correct-opened');
  await page.locator('nav.tabs button[data-v="home"]').click();
  await shot(page, 'F10-home-with-history');
  if (test.info().project.name === 'phone') { await page.locator('#home-sum summary').click(); await shot(page, 'U01-tien-do-open'); await page.locator('#home-sum summary').click(); }
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  await shot(page, 'F07-thi-thu-36-dots');                   // 36 questions: dots in 2 rows
  await page.locator('nav.tabs button[data-v="nums"]').click();
  await shot(page, 'F12-so-can-nho');
  await page.locator('nav.tabs button[data-v="home"]').click();
  await page.locator('#go-info2').click();
  await shot(page, 'F13-settings');
  await page.locator('#go-theme').click();
  await page.locator('nav.tabs button[data-v="home"]').click();
  await shot(page, 'F14-dark-home');
  await page.locator('#go-numsP').click();
  if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click();
  await right(page);
  await page.evaluate(() => window.scrollTo(0, 260));
  await page.waitForTimeout(300);
  await shot(page, 'F15b-dark-scrolled-top-stays');
  await page.locator('nav.tabs button[data-v="home"]').click();
  await page.locator('#go-custom').click();
  await page.locator('#o-topics button[data-t="Bảo hiểm & va chạm"]').click();
  await shot(page, 'F08f-tu-tao-de-dark');
  if (test.info().project.name === 'phone') { // Thống kê with this tour's history
    await page.goto(PAGE); await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click(); await shot(page, 'F11-thong-ke');
  }
});

test('result: failed', async ({ page }) => {
  const ids = BANK.questions.map(q => q.id).slice(0, 30);
  await page.addInitScript(ids => { const S = {}; ids.forEach(id => S[id] = { s: 2, w: 2, l: 0, k: 0, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, ids);
  await page.goto(PAGE);
  await page.locator('#go-weak').click();
  await page.locator('#weak-seg button', { hasText: 'Tự chọn' }).click();
  await page.locator('#weak-n').fill('5');
  await page.locator('#weak-yes').click();
  for (let i = 0; i < 5; i++) { await ([1].includes(i) ? right(page) : wrong(page)); await page.locator('#q-next').click(); }
  await shot(page, 'F09c-result-fail');
});

test('weak dialog: none', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('#go-weak').click();
  await shot(page, 'F16-weak-none');
});

test('weak dialog: many, and a 120-question test', async ({ page }) => {
  test.setTimeout(60000);
  const ids = BANK.questions.map(q => q.id).slice(0, 120);
  await page.addInitScript(ids => { const S = {}; ids.forEach(id => S[id] = { s: 2, w: 2, l: 0, k: 0, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, ids);
  await page.goto(PAGE);
  await page.locator('#go-weak').click();
  await shot(page, 'F17-weak-many');
  await page.locator('#weak-seg button', { hasText: 'Tự chọn' }).click();
  await shot(page, 'F17b-weak-own-number');
  await page.locator('#weak-seg button', { hasText: 'Tất cả' }).click();
  await page.locator('#weak-yes').click();
  for (let i = 0; i < 6; i++) { await wrong(page); await page.locator('#q-next').click(); }
  await shot(page, 'F18-test-120-bar');                      // more than 40: thin segmented bar
});

// All self-drawn pictures on one sheet, so a reviewer can compare them with the handbook figures.
test('scenes sheet', async ({ page }) => {
  await page.goto(PAGE);
  await page.evaluate(() => {
    const keys = Object.keys(window.__ART).filter(k => k.startsWith('sc-') || k.startsWith('park-'));
    document.body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:8px;background:#fff">${keys.map(k => `<figure style="margin:0"><div style="width:100%">${window.__ART[k]}</div><figcaption style="font:12px sans-serif">${k}</figcaption></figure>`).join('')}</div>`;
  });
  await page.screenshot({ path: `review/out/${test.info().project.name}-08-scenes.png`, fullPage: true });
});

test('new sign questions (T-008)', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('nav [data-v="bank"]').click();
  for (const n of ['no-uturn', 'no-left', 'yield-uphill'].map(k => BANK.questions.find(q => q.img === k).no)) {
    await page.locator('#b-q').fill('#' + n);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `review/out/${test.info().project.name}-S${n}.png`, fullPage: true });
  }
  await page.evaluate(() => {
    document.body.innerHTML = `<div style="display:flex;gap:16px;padding:12px;background:#fff">${['no-uturn', 'no-left', 'yield-uphill'].map(k => `<div style="width:120px">${window.__ART[k]}</div>`).join('')}</div>`;
  });
  await page.screenshot({ path: `review/out/${test.info().project.name}-S-signs.png` });
});

test('Câu hỏi redesign and the saved-test note', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('nav.tabs button[data-v="bank"]').click();
  await shot(page, 'B01-bank');
  await page.locator('#b-ftoggle').click();
  await shot(page, 'B02-filters-no-history');
  await page.locator('#b-tdet summary').click();
  await page.locator('#b-topics button').nth(1).click();
  await page.locator('#b-topics button').nth(4).click();
  await page.locator('#b-tdet summary').click(); // close the list: the chosen topics show as chips
  await shot(page, 'B02b-topics-few');
  await page.locator('#b-tdet summary').click();
  for (const k of [2, 3, 5, 6, 7, 8, 9, 10, 11]) await page.locator('#b-topics button').nth(k).click();
  await page.locator('#b-tdet summary').click();
  await shot(page, 'B02c-topics-many');
  await page.locator('#b-tdet summary').click();
  await shot(page, 'B03-filters-topics-open');
  await page.locator('#b-topics button').first().click();
  await page.locator('#b-topics button').nth(1).click();
  await page.locator('#b-tdet summary').click();
  await page.locator('[data-f="img"]').click();
  await page.locator('#b-ftoggle').click();
  await shot(page, 'B04-filtered-bar-A');
  // the closest one-row layout: a short reset label instead of "Hiện toàn bộ câu hỏi"
  await page.evaluate(() => { const b = document.getElementById('b-reset'); b.textContent = 'Bỏ lọc'; b.style.flexBasis = 'auto'; b.style.margin = '0'; document.getElementById('b-fold').before(b); });
  await shot(page, 'B04b-one-row-short-label');
  await page.reload();
  await page.locator('nav.tabs button[data-v="bank"]').click();
  await page.locator('#b-ftoggle').click();
  await page.locator('[data-f="img"]').click();
  await page.locator('#b-ftoggle').click();
  await page.locator('#go-theme').click();
  await shot(page, 'B04c-filtered-dark');
  await page.locator('#go-theme').click();
  await page.goto(PAGE);
  await page.evaluate(id => localStorage.setItem('vndmv.stats.v2', JSON.stringify({ [id]: { s: 1, w: 0, l: 1, k: 1, t: 1 } })), BANK.questions[0].id);
  await page.reload();
  await page.locator('nav.tabs button[data-v="bank"]').click();
  await page.locator('#b-ftoggle').click();
  await shot(page, 'B06-filters-never-wrong');
  await page.locator('#b-sort').selectOption('freq');
  await page.locator('#b-ftoggle').click();
  await shot(page, 'B07-sorted-flat');
  await page.goto(PAGE);
  await page.locator('#go-rand').click();
  await page.locator('#qopts .opt').first().click();
  await shot(page, 'B08-test-page-back');
  await page.locator('#h-back').click();
  await page.waitForTimeout(400);
  await shot(page, 'B09-toast-on-luyen-thi');
  // Đề tự chọn with its (i) open
  await page.goto(PAGE);
  await page.locator('#go-custom').click();
  await page.locator('#o-topics button').nth(1).click();
  await page.locator('#o-nseg button[data-n="10"]').click();
  await page.locator('#custom-yes').click();
  if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click();
  await page.locator('#q-set').click();
  await shot(page, 'B10-custom-test-info');
});

// Theme check (Dec 22): the main pages in light and dark, TH-<page>-<scheme>. Same seed, so before/after compare.
for (const scheme of ['light', 'dark']) test(`theme pages, ${scheme}`, async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(ids => { if (localStorage.getItem('vndmv.stats.v2')) return; const S = {}; ids.slice(0, 20).forEach((id, i) => S[id] = { s: 2, w: i % 6 === 0 ? 1 : 0, l: i % 6 === 0 ? 0 : 1, k: 1, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, BANK.questions.map(q => q.id));
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(PAGE);
  const tab = v => page.locator(`nav.tabs button[data-v="${v}"]`);
  await page.locator('#go-rand').click(); await wrong(page);
  await shot(page, `TH-test-${scheme}`);
  await tab('home').click(); await page.locator('#toast-x').click();
  await shot(page, `TH-home-${scheme}`);
  if (test.info().project.name === 'phone') { await page.locator('#home-sum summary').click(); await shot(page, `TH-home-tien-do-${scheme}`); await page.locator('#home-sum summary').click(); }
  await tab('bank').click(); await shot(page, `TH-bank-${scheme}`);
  await tab('nums').click(); await shot(page, `TH-nums-${scheme}`);
  await tab('home').click(); await page.locator('#go-info2').click(); await shot(page, `TH-settings-${scheme}`);
  await tab('home').click(); await page.locator('#go-resume').click();
  await page.locator('#q-next').click();
  for (let i = 1; i < 20; i++) { await ([3, 8].includes(i) ? wrong(page) : right(page)); await page.locator('#q-next').click(); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, `TH-result-${scheme}`);
});

// Signal strip (Pine picked D, Dec 22): 20 at question 8 with 2 wrong, Thi thử 36 at question 13, light and dark.
for (const scheme of ['light', 'dark']) test(`signal strip, ${scheme}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(PAGE);
  const top = async name => { const b = await page.locator('#qhead').boundingBox(); await page.screenshot({ path: `review/out/${test.info().project.name}-${name}.png`, clip: { x: 0, y: 0, width: page.viewportSize().width, height: Math.min(page.viewportSize().height, b.y + b.height + 140) }, animations: 'disabled' }); };
  await page.locator('#go-rand').click();
  for (let k = 0; k < 7; k++) { await ([2, 5].includes(k) ? wrong(page) : right(page)); await page.locator('#q-next').click(); }
  await top(`D20-signal-strip-${scheme}`);
  await page.locator('nav.tabs button[data-v="home"]').click();
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click(); if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click();
  for (let k = 0; k < 12; k++) { await (k % 4 === 1 ? wrong(page) : right(page)); await page.locator('#q-next').click(); }
  await top(`D36-signal-strip-${scheme}`);
  await page.locator('nav.tabs button[data-v="bank"]').click(); await page.locator('#b-gfold summary').click();
  await page.screenshot({ path: `review/out/${test.info().project.name}-V-levels-${scheme}.png`, animations: 'disabled' });
});


// Test locked to one tab (Pine, Dec 23): the note in the tab that lost the test, light and dark (LOCK-note-<scheme>).
for (const scheme of ['light', 'dark']) test(`test lock note, ${scheme}`, async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(PAGE);
  await page.locator('#go-rand').click(); await wrong(page);
  const b = await context.newPage(); await b.goto(PAGE); await b.locator('#go-resume').click();
  await page.locator('#lock-ask').waitFor();
  await shot(page, `LOCK-note-${scheme}`);
});

// Slow connection screen (Pine, Dec 24), SLOW-<scheme>: served over http so the offline worker runs; then a new version is online and its page takes 20 s.
test.describe('slow connection screen', () => {
  let server, base, delay = 0;
  test.beforeAll(async () => {
    const http = await import('node:http'); const { readFileSync } = await import('node:fs');
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
    server = http.createServer((req, res) => {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/app\//, '/'));
      const file = resolve('dist', '.' + (path.endsWith('/') ? path + 'index.html' : path));
      let body; try { body = readFileSync(file); } catch { res.writeHead(404); return res.end(); }
      if (delay && file.endsWith('version.json')) body = '{"fp":"a-newer-one"}'; // a new version is online, its page is slow
      const send = () => { res.writeHead(200, { 'content-type': types[file.slice(file.lastIndexOf('.'))] || 'application/octet-stream' }); res.end(body); };
      if (delay && file.endsWith('index.html')) setTimeout(send, delay); else send();
    });
    await new Promise(r => server.listen(0, 'localhost', r));
    base = `http://localhost:${server.address().port}/app/`;
  });
  test.afterAll(() => { server.closeAllConnections?.(); server.close(); });
  for (const scheme of ['light', 'dark']) test(`slow connection screen, ${scheme}`, async ({ page }) => {
    test.setTimeout(60000);
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(base); await page.evaluate(() => navigator.serviceWorker.ready.then(() => true)); await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    delay = 20000;
    page.reload().catch(() => {});
    await page.locator('#sw-slow').waitFor({ timeout: 12000 });
    await page.waitForTimeout(300);
    await shot(page, `SLOW-${scheme}`);
    delay = 0;
  });
});

