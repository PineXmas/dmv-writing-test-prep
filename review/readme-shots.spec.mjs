// The official README pictures: three key screens at phone size in every language, made the same way every time
// (fixed random seed, empty storage, light theme). `npm run pictures` puts them into dist/, so they are published with the
// site: dist/readme/*.png and an og.png (link preview) for each address. Every CI run makes them; a failure stops the release.
import { readFileSync } from 'node:fs';
import { test } from '@playwright/test';
import { pageOf, wordsOf } from '../tests/lib/app.mjs';
const { pages } = JSON.parse(readFileSync('dist/version.json', 'utf8')), LANGS = Object.keys(pages);
const png = path => `data:image/png;base64,${readFileSync(path).toString('base64')}`;

for (const lang of LANGS) test(`readme screenshots, ${lang}`, async ({ page }) => {
  test.setTimeout(90000);
  const { byText } = wordsOf(lang), shot = name => page.screenshot({ path: `dist/readme/${lang}-${name}.png` });
  await page.addInitScript(() => {
    let s = 20261216; Math.random = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
    try { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); sessionStorage.setItem('seeded', '1'); } } catch {}
  });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(pageOf(lang));
  await shot('home');
  await page.locator('#go-rand').click();
  // 3 wrong on purpose, so the result shows real-looking numbers (17/20 still passes)
  for (let i = 0; i < 20; i++) {
    const q = byText.get(await page.locator('#qtext').textContent());
    await page.locator(`#qopts .opt[data-oi="${(q.answer + [4, 9, 14].includes(i)) % q.options.length}"]`).click();
    if (!i) await shot('test');
    await page.locator('#q-next').click();
  }
  await shot('result');
});

// The top of the README: the app's icon with round corners, and one phone per language side by side. One picture, because
// GitHub would put three under each other on a phone; see-through around them, so it fits its light and dark look.
test('readme top', async ({ browser }) => {
  const top = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 });
  const phones = { vi: 'result', en: 'home', es: 'test' };
  await top.setContent(`<body style="margin:0"><img id="icon" style="display:block;width:96px;border-radius:21px" src="data:image/svg+xml;base64,${readFileSync('dist/icon.svg').toString('base64')}">
    <div id="phones" style="display:flex;gap:30px;width:max-content;padding:2px">${LANGS.map(l => `<img style="width:300px;border-radius:24px;outline:2px solid #8b949e" src="${png(`dist/readme/${l}-${phones[l]}.png`)}">`).join('')}</div>`);
  for (const img of await top.locator('img').all()) await img.evaluate(i => i.decode());
  await top.locator('#icon').screenshot({ path: 'dist/readme/icon.png', omitBackground: true });
  await top.locator('#phones').screenshot({ path: 'dist/readme/languages.png', omitBackground: true }); await top.close();
});

// Link previews: the top of each language's home screen, 1200x630 (600x315 at 2x so the text is big enough to read).
// The main address has the app's icon on a plain card, because chat apps cut a square one (Pine, Dec 28).
for (const lang of LANGS) test(`link preview, ${lang}`, async ({ browser }) => {
  const wide = await browser.newPage({ viewport: { width: 600, height: 315 }, deviceScaleFactor: 2, colorScheme: 'light', reducedMotion: 'reduce' });
  await wide.goto(pageOf(lang)); await wide.evaluate(() => document.fonts.ready);
  await wide.screenshot({ path: `dist/${lang}/og.png` }); await wide.close();
});
test('link preview, main address', async ({ browser }) => {
  const card = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: 'light' });
  await card.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:#eef1ef"><img style="width:320px" src="data:image/svg+xml;base64,${readFileSync('dist/icon.svg').toString('base64')}">`);
  await card.locator('img').evaluate(i => i.decode());
  await card.screenshot({ path: 'dist/og.png' }); await card.close();
});
