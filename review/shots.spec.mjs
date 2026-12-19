// Screenshots for a human or AI look-over (not part of `npm run check`).
// Run: npx playwright test -c review/playwright.config.mjs  -> review/out/*.png
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const byText = new Map(BANK.questions.map(q => [q.q, q]));
const shot = (page, name) => page.screenshot({ path: `review/out/${test.info().project.name}-${name}.png`, fullPage: false });

// Redesign flow (Dec 19 mockup). File names: F<step>-<what>; the step before says what triggers it.
const right = async page => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${q.answer}"]`).click(); };
const wrong = async page => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % q.options.length}"]`).click(); };

test('tour', async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(PAGE);
  await shot(page, 'F01-first-visit');                       // empty storage: no resume row, empty progress box
  await page.locator('#go-rand').click();                     // tap "Làm 20 câu ngẫu nhiên": starts at once, no dialog
  await wrong(page);
  await shot(page, 'F02-test-page-answered');                 // Test page: name, dots, Stop, theme icon, question, Next
  await page.locator('#q-quit').click();
  await shot(page, 'F03-stop-confirm');                       // tap Stop
  await page.locator('#quit-no').click();
  await page.locator('nav.tabs button[data-v="home"]').click();
  await shot(page, 'F04-home-test-in-progress');              // tap Luyện thi tab during a test: resume row on top
  await page.locator('#go-weak').click();
  await shot(page, 'F05-busy-confirm');                       // tap any preset while a test is unfinished
  await page.locator('#busy-yes').click();
  await shot(page, 'F06-weak-few');                           // then that preset's own dialog (1 weak question here)
  await page.locator('#weak-no').click();
  await page.locator('#go-adult').click(); await page.locator('#busy-yes').click();
  await shot(page, 'F07-thi-thu');                            // Thi thử: age box as now
  await page.locator('#exam-no').click();
  await page.locator('#go-custom').click(); await page.locator('#busy-yes').click();
  await page.locator('#o-nums').check();
  await shot(page, 'F08-tu-tao-de');                          // Tự tạo đề with the new "Chỉ câu số cần nhớ" box ticked
  await page.locator('#custom-no').click();
  await page.locator('#go-resume').click();                   // tap the resume row: back where you left off
  await page.locator('#q-next').click();
  for (let i = 1; i < 20; i++) { await ([4, 9].includes(i) ? wrong(page) : right(page)); await page.locator('#q-next').click(); }
  await shot(page, 'F09-result');                             // after the last Next
  await page.locator('nav.tabs button[data-v="home"]').click();
  await shot(page, 'F10-home-with-history');                  // progress box + "Xem thống kê chi tiết"
  await page.locator('#go-stats').click();
  await shot(page, 'F11-stats');
  await page.locator('nav.tabs button[data-v="nums"]').click();
  await shot(page, 'F12-so-can-nho');
  await page.locator('#go-info').click();
  await shot(page, 'F13-info');                               // info icon: sources, theme, version
  await page.locator('#go-info').click();
  await page.locator('nav.tabs button[data-v="home"]').click();
  await page.locator('#go-theme').click();                    // theme icon: one tap to dark
  await shot(page, 'F14-dark-home');
  await page.locator('#go-numsP').click();
  await right(page);
  await shot(page, 'F15-dark-test-numbers');
});

test('weak dialog: none and many', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('#go-weak').click();
  await shot(page, 'F16-weak-none');                          // no history: nothing to review
});

test('weak dialog: many', async ({ page }) => {
  const ids = BANK.questions.map(q => q.id).slice(0, 45);
  await page.addInitScript(ids => { const S = {}; ids.forEach(id => S[id] = { s: 2, w: 2, l: 0, k: 0, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, ids);
  await page.goto(PAGE);
  await page.locator('#go-weak').click();
  await shot(page, 'F17-weak-many');                          // 45 weak: 10/20/40/Tất cả all open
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
