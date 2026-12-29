// The official README screenshots: a few key screens at phone size, made the same way every time
// (fixed random seed, empty storage, light theme). `npm run pictures` puts them into dist/, so they are published with the
// site: dist/readme/*.png and an og.png (link preview) for each address. Every CI run makes them; a failure stops the release.
import { readFileSync } from 'node:fs';
import { test } from '@playwright/test';
import { PAGE, byText, pageOf } from '../tests/lib/app.mjs';
const shot = (page, name) => page.screenshot({ path: `dist/readme/${name}.png` });

test('readme screenshots', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(() => {
    let s = 20261216; Math.random = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
    try { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); sessionStorage.setItem('seeded', '1'); } } catch {}
  });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(PAGE);
  await shot(page, '1-home');
  // Tùy chỉnh đề open with a couple of choices, so the options show
  await page.locator('#go-custom').click();
  await page.locator('#o-topics button').nth(3).click();
  await page.locator('label:has(#common)').click();
  await shot(page, '2-options');
  await page.locator('#o-reset').click();
  await page.locator('#custom-no').click();
  await page.locator('#go-rand').click();
  const right = async () => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${q.answer}"]`).click(); };
  await right();
  await shot(page, '3-test');
  await page.locator('#q-next').click();
  // 3 wrong on purpose, so the result and stats screens show real-looking numbers (17/20 still passes)
  const wrong = async () => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % q.options.length}"]`).click(); };
  for (let i = 1; i < 20; i++) { await ([4, 9, 14].includes(i) ? wrong() : right()); await page.locator('#q-next').click(); }
  await shot(page, '4-result');
  await page.locator('nav.tabs button[data-v="bank"]').click();
  await page.locator('#b-list .tgt').first().click(); // topics start folded: open the first one
  await page.locator('#b-list details summary').first().click();
  await shot(page, '5-questions');
  await page.locator('nav.tabs button[data-v="home"]').click();
  if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click();
  await shot(page, '6-stats');
});

// Link previews: the top of each language's home screen, 1200x630 (600x315 at 2x so the text is big enough to read).
// The main address has the app's icon on a plain card, because chat apps cut a square one (Pine, Dec 28).
const { pages } = JSON.parse(readFileSync('dist/version.json', 'utf8'));
for (const lang of Object.keys(pages)) test(`link preview, ${lang}`, async ({ browser }) => {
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
