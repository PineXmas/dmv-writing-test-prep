// Mockups for milestone 3: the real page, with the new parts put in by mock.mjs. Pictures go to review/out/m3/.
import { test } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { addParts, picker } from './mock.mjs';
const url = f => pathToFileURL(resolve('dist', f)).href, size = () => test.info().project.name;
const shot = async (page, name) => { await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: `review/out/m3/${size()}-${name}.png`, animations: 'disabled' }); };
const notes = [];
test.afterAll(() => writeFileSync(`review/out/m3/${size()}-notes.json`, JSON.stringify(notes, null, 1)));
test.beforeEach(async ({ page }) => { await page.addInitScript(() => { let s = 20261221; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }); });
const theme = (page, t) => page.emulateMedia({ colorScheme: t, reducedMotion: 'reduce' });

test('picker', async ({ page }) => {
  for (const t of ['light', 'dark']) for (const design of [1, 2]) for (const device of ['vi', 'en']) {
    writeFileSync(`dist/mock-picker-${size()}.html`, picker(readFileSync('src/style.css', 'utf8'), { device, design }));
    await theme(page, t); await page.goto(url(`mock-picker-${size()}.html`)); await shot(page, `picker-${design}-${device}-${t}`);
  }
});
for (const t of ['light', 'dark']) test(`icon, menu and setting, ${t}`, async ({ page }) => {
  test.setTimeout(120000);
  await theme(page, t);
  for (const lang of ['vi', 'en']) {
    const file = url(`mock-${lang}.html`);
    for (const icon of ['globe', 'code', 'letters']) {
      await page.goto(file); await addParts(page, { lang, icon }); await shot(page, `icon-${icon}-${lang}-${t}`);
      notes.push([lang, icon, 'title lines', await page.evaluate(() => { const h = document.querySelector('header h1'); return [Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)), document.documentElement.scrollWidth - innerWidth, document.querySelector('header').offsetHeight]; })]);
      if (icon === 'globe') continue;
      await page.goto(file); await addParts(page, { lang, icon, open: icon === 'code' }); await shot(page, `icon-${icon}-tapped-${lang}-${t}`);
    }
    await page.goto(file); await addParts(page, { lang, open: true }); await shot(page, `menu-home-${lang}-${t}`);
    await page.goto(file); await page.locator('#go-rand').click(); await page.locator('#qopts .opt').first().click();
    await addParts(page, { lang }); await shot(page, `test-${lang}-${t}`);
    await page.evaluate(() => document.querySelector('.lmenu')?.remove());
    await page.goto(file); await page.locator('#go-resume').click(); await addParts(page, { lang, open: true }); await shot(page, `test-menu-${lang}-${t}`);
    await page.goto(file); await page.locator('#go-info2').click(); await addParts(page, { lang }); await shot(page, `settings-${lang}-${t}`);
    await page.goto(file); await page.locator('#go-info2').click(); await addParts(page, { lang, langs: ['vi', 'en', 'es'] }); await shot(page, `settings-3-${lang}-${t}`);
    await page.evaluate(() => { localStorage.removeItem('vndmv.quiz.v2'); });
  }
});
test('English title', async ({ page }) => {
  await theme(page, 'light');
  for (const w of size() === 'phone' ? [390, 360] : [1280]) for (const title of ['2', 'S', 'short']) {
    await page.setViewportSize({ width: w, height: 844 }); await page.goto(url('mock-en.html')); await addParts(page, { lang: 'en', title }); await shot(page, `title-${title}-${w}`);
    notes.push(['title', title, w, await page.evaluate(() => [document.querySelector('header h1').getBoundingClientRect().height, document.querySelector('header').offsetHeight, document.documentElement.scrollWidth - innerWidth])]);
  }
});
test('dirt shoulder', async ({ page }) => {
  await theme(page, 'light'); await page.goto(url('mock-en.html')); await page.setViewportSize({ width: 660, height: 260 });
  await page.evaluate(() => {
    const today = Object.values(window.__ART).find(s => s.includes('>Dirt shoulder<'));
    const fixed = today.replace(/(<text x="175") y="96"([^>]*)>Dirt shoulder</, '$1 y="91"$2><tspan x="175">Dirt</tspan><tspan x="175" dy="11">shoulder</tspan><');
    document.body.innerHTML = `<div style="display:flex;gap:16px;padding:16px;flex-wrap:wrap">${[today, fixed].map(s => `<div class="art scene" style="width:300px">${s}</div>`).join('')}</div>`;
  });
  await shot(page, 'dirt-shoulder');
});
