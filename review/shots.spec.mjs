// Screenshots for a human or AI look-over (not part of `npm run check`).
// Run: npx playwright test -c review/playwright.config.mjs  -> review/out/*.png
import { test } from '@playwright/test';
import { resolve } from 'node:path';
import { PAGE, BANK, BUILT, LANG, byText, pageOf, topicButton, ui, wordsOf } from '../tests/lib/app.mjs';
const shot = (page, name) => page.screenshot({ path: `review/out/${test.info().project.name}-${name}.png`, fullPage: false, animations: 'disabled' });
// Same random questions on every run, so two runs can be compared picture by picture (e.g. "a tidy-up changed nothing").
test.beforeEach(async ({ page }) => { await page.addInitScript(() => { let s = 20261221; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }); });

// Redesign flow (Dec 19 mockup). File names: F<step>-<what>; the step before says what triggers it.
const right = async page => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${q.answer}"]`).click(); };
const wrong = async page => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % q.options.length}"]`).click(); };

// The languages (milestones 3 and 4), L<step>-<what>: the picker, the language button's list, then a switch in a test and the main pages in each other language.
const openLangs = async (page, l) => { await page.locator('#go-lang').click(); if (l) { await page.locator(`#lang-list [data-lang="${l}"]`).click(); await page.waitForFunction(l => document.documentElement.lang === l && document.getElementById('foot-ver'), l); } };
const fonts = page => page.evaluate(() => document.fonts.ready.then(() => 1));
for (const [name, locale, scheme] of [['L01-picker', 'vi-VN', 'light'], ['L02-picker-dark', 'es-MX', 'dark'], ['L03-picker-phone-in-spanish', 'es-MX', 'light']]) test(name, async ({ browser, viewport }, info) => {
  const context = await browser.newContext({ ...info.project.use, viewport, locale, colorScheme: scheme }), page = await context.newPage();
  await page.goto(pageOf('vi').replace('/vi/', '/')); await page.locator('#go').waitFor(); await fonts(page); await shot(page, name);
  await context.close();
});
for (const l of BUILT.filter(l => l !== 'vi')) for (const scheme of ['light', 'dark']) test(`languages, ${l}, ${scheme}`, async ({ page }) => {
  test.setTimeout(90000); const { byText: there } = wordsOf(l);
  await page.emulateMedia({ colorScheme: scheme }); const pic = n => shot(page, `${n}-${l}-${scheme}`), tab = v => page.locator(`nav.tabs button[data-v="${v}"]`).click();
  await page.goto(pageOf(l)); await fonts(page); await pic('L04-home'); await openLangs(page); await pic('L05-list'); await page.keyboard.press('Escape');
  await page.locator('#go-custom').click(); await pic('L06-custom'); await page.keyboard.press('Escape');
  await page.goto(pageOf('vi')); await page.locator('#go-rand').click(); await right(page); await page.locator('#q-next').click(); await wrong(page); await openLangs(page, l); await fonts(page); await pic('L07-test');
  await tab('home'); await page.locator('#toast-x').click(); await pic('L08-home-unfinished');
  await page.locator('#go-resume').click(); for (let i = 0; i < 6; i++) { await page.locator('#q-next').click(); const q = there.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${i % 3 ? q.answer : (q.answer + 1) % 3}"]`).click(); }
  await page.locator('#q-quit').click(); await pic('L09-stop'); await page.locator('#quit-yes').click(); await pic('L10-result');
  await tab('home'); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await pic('L11-home-progress'); await page.locator('#go-stats').click(); await pic('L12-stats');
  await tab('bank'); await page.locator('#b-list .tgt').first().click(); await page.locator('#b-list details summary').first().click(); await pic('L13-questions'); await page.locator('#b-ftoggle').click(); await page.locator('#b-tdet summary').click(); await pic('L14-questions-topics');
  await tab('nums'); await pic('L15-numbers'); await tab('home'); await page.locator('#go-info2').click(); await pic('L16-settings');
  await tab('bank'); await page.locator('#b-reset').click({ timeout: 1000 }).catch(() => {}); await page.locator('#b-q').fill(`#${BANK.questions.find(q => q.img === 'park-no-curb').no}`); await page.locator('#b-list details summary').first().click(); await page.locator('#b-list figure.art').scrollIntoViewIfNeeded(); await pic('L17-dirt-shoulder');
});
// The language button (Dec 29), G<nn>-<what>-<width>: a line of its own on narrow phones, beside the sun/moon everywhere else.
for (const scheme of ['light', 'dark']) test(`language button, ${scheme}`, async ({ page }, info) => {
  test.setTimeout(120000); await page.emulateMedia({ colorScheme: scheme }); const { height } = page.viewportSize(), tab = v => page.locator(`nav.tabs button[data-v="${v}"]`).click();
  for (const width of info.project.name === 'phone' ? [384, 412] : [1280]) for (const l of BUILT) {
    await page.setViewportSize({ width, height }); await page.goto(pageOf(l)); await fonts(page); const pic = n => shot(page, `${n}-${width}-${l}-${scheme}`);
    await pic('G01-home'); await openLangs(page); await pic('G02-list'); await page.keyboard.press('Escape');
    await tab('bank'); await pic('G03-questions'); await tab('home'); await page.locator('#go-rand').click(); await pic('G04-test'); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
  }
});
// Every language: its list, the whole settings page, the open legend, a situation picture, a search without marks.
for (const l of BUILT) test(`wording ${l}`, async ({ page }) => {
  const bare = { vi: 'bung binh', en: 'roundabout', es: 'senal' }[l];
  await page.goto(pageOf(l)); await openLangs(page); await fonts(page); await shot(page, `W00-list-${l}`); await page.keyboard.press('Escape');
  await page.goto(`${pageOf(l)}#about`); await page.locator('#v-about details summary').click(); await page.screenshot({ path: `review/out/${test.info().project.name}-W01-settings-${l}.png`, fullPage: true, animations: 'disabled' });
  await page.locator('nav.tabs button[data-v="bank"]').click(); await page.locator('#b-gfold summary').click(); await page.locator('#b-ftoggle').click(); await shot(page, `W02-legend-${l}`);
  await page.locator('#b-q').fill(`#${BANK.questions.find(q => q.imgKind === 'scene').no}`); await page.locator('#b-list details summary').first().click(); await page.locator('#b-list figure.art').scrollIntoViewIfNeeded(); await shot(page, `W03-picture-${l}`);
  await page.goto(`${pageOf(l)}#bank`); await page.reload(); await page.locator('#b-q').fill(bare); await shot(page, `W04-search-${l}`);
});
// Luyện thi and the groups in Thống kê (Dec 30), S<nn>-<what>-<width>.
for (const l of BUILT) for (const scheme of ['light', 'dark']) test(`home and stats, ${l}, ${scheme}`, async ({ page }, info) => {
  test.setTimeout(90000); await page.emulateMedia({ colorScheme: scheme });
  await page.addInitScript(ids => { const S = {}; ids.forEach((id, i) => { if (i % 5 < 3) { const s = 1 + i * 7 % 8, w = i % 7 ? (i % 11 ? 0 : 1) : Math.ceil(s * .6); S[id] = { s, w, l: i % 3 && w < s ? 1 : 0, k: 1, t: 1 }; } }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, BANK.questions.map(q => q.id));
  for (const width of info.project.name === 'phone' ? [384, 320] : [1280]) {
    await page.setViewportSize({ width, height: info.project.name === 'phone' ? 720 : 800 }); await page.goto(pageOf(l)); await page.reload(); await fonts(page); const pic = n => shot(page, `${n}-${width}-${l}-${scheme}`), tab = v => page.locator(`nav.tabs button[data-v="${v}"]`).click();
    await pic('S01-home'); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await pic('S02-home-progress');
    await page.locator('#go-stats').click(); await page.locator('#s-each').scrollIntoViewIfNeeded(); await page.evaluate(() => document.getElementById('s-each').scrollIntoView()); await pic('S03-stats-closed');
    for (const [g, n] of [['r', 'S04-stats-weak'], ['', 'S05-stats-new']]) { await page.locator(`.sgrp[data-level="${g}"] > summary`).click(); await page.evaluate(g => document.querySelector(`.sgrp[data-level="${g}"]`).scrollIntoView(), g); await pic(n); }
    await page.locator('.sgrp[data-level=""] .srow').nth(20).click(); await page.goBack(); await pic('S06-stats-back'); await tab('bank'); await pic('S07-questions');
    await page.locator('#b-ftoggle').click(); await page.locator('#b-tdet summary').click(); await pic('S08-topics'); await tab('home');
    for (const [id, n] of [['#go-adult', 'S09-exam-box'], ['#go-weak', 'S10-weak-box'], ['#go-custom', 'S11-custom-box']]) { await page.locator(id).click(); await pic(n); await page.keyboard.press('Escape'); }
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
  await topicButton(page, '#o-topics', ui('topics.insurance')).click();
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
  await topicButton(page, '#o-topics', ui('topics.insurance')).click();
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
  await page.locator('#weak-seg button', { hasText: ui('weak.own') }).click();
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
  await page.locator('#weak-seg button', { hasText: ui('weak.own') }).click();
  await shot(page, 'F17b-weak-own-number');
  await page.locator('#weak-seg button', { hasText: ui('custom.allTopics') }).click();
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
      if (delay && file.endsWith('version.json')) body = JSON.stringify({ pages: { [LANG]: 'a-newer-one' } }); // a new version is online, its page is slow
      const send = () => { res.writeHead(200, { 'content-type': types[file.slice(file.lastIndexOf('.'))] || 'application/octet-stream' }); res.end(body); };
      if (delay && file.endsWith('index.html')) setTimeout(send, delay); else send();
    });
    await new Promise(r => server.listen(0, 'localhost', r));
    base = `http://localhost:${server.address().port}/app/${LANG}/`;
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

