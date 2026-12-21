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
  await page.locator('#q-quit').click();
  await shot(page, 'F03-stop-confirm');
  await page.locator('#quit-no').click();
  await page.locator('nav.tabs button[data-v="home"]').click();
  await shot(page, 'F04-home-test-in-progress');              // resume row laid out like the main button
  await page.locator('#go-weak').click();
  await shot(page, 'F05-busy-confirm');
  await page.locator('#busy-yes').click();
  await shot(page, 'F06-weak-few');                           // 1 weak question: 10/20/50 greyed out
  await page.locator('#weak-no').click();
  await page.locator('#go-custom').click(); await page.locator('#busy-yes').click();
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
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  await shot(page, 'F07-thi-thu-36-dots');                   // 36 questions: dots in 2 rows
  await page.locator('nav.tabs button[data-v="nums"]').click();
  await shot(page, 'F12-so-can-nho');
  await page.locator('nav.tabs button[data-v="home"]').click(); // back to the unfinished test
  await page.locator('nav.tabs button[data-v="home"]').click(); // then to Luyện thi
  await page.locator('#go-info2').click();
  await shot(page, 'F13-settings');
  await page.locator('#go-theme').click();
  await page.locator('nav.tabs button[data-v="home"]').click(); // back to the unfinished test
  await page.locator('nav.tabs button[data-v="home"]').click(); // then to Luyện thi
  await shot(page, 'F14-dark-home');
  await page.locator('#go-numsP').click();
  if (await page.locator('#busy-ask[open]').count()) await page.locator('#busy-yes').click();
  await right(page);
  await page.evaluate(() => window.scrollTo(0, 260));
  await page.waitForTimeout(300);
  await shot(page, 'F15b-dark-scrolled-top-stays');
  await page.locator('nav.tabs button[data-v="home"]').click();
  await page.locator('#go-custom').click();
  if (await page.locator('#busy-ask[open]').count()) { await page.locator('#busy-yes').click(); }
  await page.locator('#o-topics button[data-t="Bảo hiểm & va chạm"]').click();
  await shot(page, 'F08f-tu-tao-de-dark');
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

// Desktop bottom-tab options (mockup only: styles added here, the page itself is unchanged).
const TABOPT = {
  A: `nav.tabs .wrap{max-width:692px!important;padding:0!important;margin:2px auto 16px!important;display:flex!important;gap:4px!important;border-bottom:1px solid var(--line)}
nav.tabs button{font-size:1rem!important;min-height:48px!important;padding:0 16px!important;border-radius:0!important;background:none!important}
nav.tabs button[aria-current=page]::before{top:auto!important;bottom:-1px!important;left:10px!important;right:10px!important;height:3px!important;border-radius:3px 3px 0 0!important}`,
  B: `header .wrap{flex-wrap:nowrap!important}nav.tabs{margin-left:auto}nav.tabs .wrap{max-width:none!important;padding:0!important;margin:0!important;display:flex!important;gap:2px!important}
nav.tabs button{font-size:1rem!important;min-height:44px!important;padding:0 14px!important;border-radius:10px!important;background:none!important}
nav.tabs button[aria-current=page]{background:color-mix(in srgb,var(--sign) 12%,transparent)!important}nav.tabs button[aria-current=page]::before{display:none}#go-theme{margin-left:8px!important}`,
  C: `nav.tabs .wrap{width:fit-content!important;max-width:none!important;margin:6px auto 16px!important;display:flex!important;gap:4px!important;padding:4px!important;background:var(--surface);border:1px solid var(--line);border-radius:14px}
nav.tabs button{font-size:1rem!important;min-height:44px!important;padding:0 20px!important;border-radius:10px!important;background:none!important}
nav.tabs button[aria-current=page]{background:var(--sign)!important;color:#fff!important}nav.tabs button[aria-current=page]::before{display:none}`,
};
test('desktop tab options', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'desktop only');
  for (const v of ['home', 'bank']) {
    await page.goto(PAGE);
    if (v !== 'home') await page.locator(`nav.tabs button[data-v="${v}"]`).click();
    await shot(page, `T0-now-${v}`);
    for (const k of Object.keys(TABOPT)) {
      await page.goto(PAGE);
      if (k === 'B') await page.evaluate(() => { const h = document.querySelector('header .wrap'); h.insertBefore(document.querySelector('nav.tabs'), document.getElementById('go-theme')); });
      await page.addStyleTag({ content: TABOPT[k] });
      if (v !== 'home') await page.locator(`nav.tabs button[data-v="${v}"]`).click();
      await shot(page, `T${k}-${v}`);
    }
  }
});
