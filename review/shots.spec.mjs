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
  await page.evaluate(() => {
    const row = document.getElementById('go-info2');
    for (const [cap, ic] of [['1', '#i-gear'], ['2', '#i-sliders'], ['3', '#i-info'], ['4', '#i-dots'], ['5', '#i-menu'], ['6', '#i-wrench']]) {
      const c = row.cloneNode(true); c.removeAttribute('id'); c.querySelector('use').setAttribute('href', ic); c.prepend(cap + '. '); c.style.minHeight = '34px'; c.style.margin = '0'; row.before(c);
    }
    row.remove();
  });
  await shot(page, 'F01b-settings-icon-options');              // icon choices for "Cài đặt & Thông tin"
  await page.reload();
  await page.locator('#go-rand').click();                     // tap "Làm 20 câu ngẫu nhiên": starts at once, no dialog
  await wrong(page);
  await shot(page, 'F02-test-page-answered');                 // Test page: no tab highlighted
  await page.locator('#q-info').click();
  await shot(page, 'F02b-question-tags-open');                // (i) on the question shows its tags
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
  await shot(page, 'F08-tu-tao-de-2-columns');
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
  await page.locator('nav.tabs button[data-v="home"]').click();
  await shot(page, 'F14-dark-home');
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

// Where to put settings (Pine, Dec 19): 4 placements on Luyện thi with some history.
test('settings placements', async ({ page }) => {
  const ids = BANK.questions.map(q => q.id).slice(0, 20);
  await page.addInitScript(ids => { const S = {}; ids.forEach((id, i) => S[id] = i % 7 ? { s: 1, w: 0, l: 1, k: 1, t: 1 } : { s: 1, w: 1, l: 0, k: 0, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, ids);
  const gearBtn = () => '<svg class="ico"><use href="#i-gear"/></svg>';
  const variants = {
    'P1-fourth-tab': () => {
      document.getElementById('go-info2').remove();
      const nav = document.querySelector('nav.tabs .wrap'); nav.style.gridTemplateColumns = 'repeat(4,1fr)';
      const b = document.createElement('button'); b.innerHTML = '<svg class="ico"><use href="#i-gear"/></svg>Cài đặt'; nav.append(b);
    },
    'P2-footer-link': () => {
      document.getElementById('go-info2').remove();
      const p = document.createElement('p'); p.style.cssText = 'text-align:center;margin:12px 0 0;font-size:.8rem;color:var(--mute);display:flex;justify-content:center;align-items:center;gap:6px';
      p.innerHTML = '<svg class="ico" style="width:15px;height:15px"><use href="#i-gear"/></svg><u>Cài đặt &amp; Thông tin</u><span>·</span><span>' + document.getElementById('version').textContent + '</span>';
      document.getElementById('v-home').append(p);
    },
    'P3-header-card': () => {
      document.getElementById('go-info2').remove(); document.body.className = '';
      const brand = document.querySelector('header .brand'), gear = document.getElementById('go-info');
      const card = document.createElement('div'); card.style.cssText = 'flex:1;display:flex;align-items:center;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:10px 6px 10px 14px;margin-right:6px';
      brand.before(card); card.append(brand, gear); gear.style.margin = '0 0 0 auto';
    },
    'P4-gear-in-progress-box': () => {
      document.getElementById('go-info2').remove();
      const head = document.querySelector('#home-sum .sumhead'); const g = document.createElement('button'); g.className = 'btn quiet'; g.setAttribute('aria-label', 'Cài đặt & Thông tin');
      g.style.cssText = 'min-height:36px;width:40px;padding:0;margin-left:4px;color:var(--mute)'; g.innerHTML = '<svg class="ico" style="width:22px;height:22px"><use href="#i-gear"/></svg>';
      const st = head.querySelector('#go-stats'); const box = document.createElement('div'); box.style.cssText = 'display:flex;align-items:center'; st.before(box); box.append(st, g);
    },
  };
  for (const [name, fn] of Object.entries(variants)) {
    await page.goto(PAGE);
    await page.evaluate(fn);
    await page.screenshot({ path: `review/out/${test.info().project.name}-S-${name}.png` });
  }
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
