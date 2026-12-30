// The official README pictures: three key screens at phone size side by side, one picture per language, made the same way
// every time (fixed random seed, empty storage, light theme). `npm run pictures` puts them into dist/, so they are published
// with the site: dist/readme/*.png and an og.png (link preview) for each address. Every CI run makes them; a failure stops the release.
import { readFileSync } from 'node:fs';
import { test } from '@playwright/test';
import { pageOf, wordsOf } from '../tests/lib/app.mjs';
const { pages } = JSON.parse(readFileSync('dist/version.json', 'utf8')), LANGS = Object.keys(pages);
const data = (type, bytes) => `data:image/${type};base64,${bytes.toString('base64')}`;

// Phones side by side as one picture, because GitHub would put three under each other on a phone; see-through around them,
// so it fits GitHub's light and dark look.
async function phones(browser, screens, path) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 });
  await page.setContent(`<body style="margin:0"><div style="display:flex;gap:30px;width:max-content;padding:2px">${screens.map(s => `<img style="width:300px;border-radius:24px;outline:2px solid #8b949e" src="${data('png', s)}">`).join('')}</div>`);
  for (const img of await page.locator('img').all()) await img.evaluate(i => i.decode());
  await page.locator('div').screenshot({ path, omitBackground: true }); await page.close();
}

test('readme screenshots', async ({ browser }) => {
  test.setTimeout(90000);
  const screens = {};
  for (const lang of LANGS) screens[lang] = await screensOf(browser, lang);
  for (const lang of LANGS) await phones(browser, Object.values(screens[lang]), `dist/readme/${lang}.png`);
  await phones(browser, [screens.vi.result, screens.en.home, screens.es.test], 'dist/readme/languages.png');
});

async function screensOf(browser, lang) {
  const { byText } = wordsOf(lang), { viewport, deviceScaleFactor, isMobile, hasTouch } = test.info().project.use, shots = {};
  const page = await browser.newPage({ viewport, deviceScaleFactor, isMobile, hasTouch }), shot = async name => { shots[name] = await page.screenshot(); };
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
  await shot('result'); await page.close();
  return shots;
}

// The icon as pictures, for places that take no SVG: the README, and an iPhone's home screen, which rounds the corners itself.
test('icon pictures', async ({ browser }) => {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.setContent(`<img style="width:96px;border-radius:21px" src="${data('svg+xml', readFileSync('dist/app-icon.svg'))}">`);
  await page.locator('img').evaluate(i => i.decode());
  await page.locator('img').screenshot({ path: 'dist/readme/icon.png', omitBackground: true });
  await page.locator('img').evaluate(i => { i.style = 'display:block;width:90px'; });
  await page.locator('img').screenshot({ path: 'dist/apple-touch-icon.png' }); await page.close(); // 180 px: 90 at 2x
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
  await card.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:#eef1ef"><img style="width:320px;border-radius:70px" src="${data('svg+xml', readFileSync('dist/app-icon.svg'))}">`);
  await card.locator('img').evaluate(i => i.decode());
  await card.screenshot({ path: 'dist/og.png' }); await card.close();
});
