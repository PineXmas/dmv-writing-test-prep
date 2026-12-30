// TEMPORARY: pictures of the README as GitHub shows it for this commit, at phone and computer width, light and dark.
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
const { homepage } = JSON.parse(readFileSync('package.json', 'utf8')), browser = await chromium.launch();
const url = `https://github.com/${process.env.GITHUB_REPOSITORY}/blob/${process.env.GITHUB_SHA}/README.md`;
for (const v of ['A', 'B', 'C']) for (const [shot, width, colorScheme, open] of [['phone', 390, 'light'], ['phone-open', 390, 'light', 1], ['phone-dark', 390, 'dark'], ['computer', 1280, 'light'], ['phone-dark-open', 390, 'dark', 1], ['computer-open', 1280, 'light', 1], ['computer-dark', 1280, 'dark', 1]]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: width < 600 ? 2 : 1, colorScheme, bypassCSP: true });
  const name = `${v}-${shot}`; await page.goto(url.replace('README', `README-${v}`)); const readme = page.locator('article.markdown-body').first(); await readme.waitFor();
  for (const img of await readme.locator('img').all()) {
    const src = await img.evaluate(i => i.dataset.canonicalSrc || i.getAttribute('src')), file = src.startsWith(homepage) && `dist/${src.slice(homepage.length)}`;
    if (file && existsSync(file)) await img.evaluate((i, data) => { i.src = data; return i.decode(); }, `data:image/png;base64,${readFileSync(file).toString('base64')}`);
    console.log(name, src, await img.evaluate(i => i.complete && i.naturalWidth));
  }
  if (open) await readme.locator('details').evaluateAll(all => all.forEach(d => { d.open = true; }));
  await page.waitForTimeout(1500);
  await readme.evaluate(r => { r.style.padding = innerWidth < 600 ? '16px 0' : '24px'; for (const e of document.querySelectorAll('*')) if (!r.contains(e) && /sticky|fixed/.test(getComputedStyle(e).position)) e.style.visibility = 'hidden'; });
  console.log(name, 'too wide:', await readme.evaluate(r => [...r.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => `${e.tagName} ${e.scrollWidth}/${e.clientWidth}`)));
  await readme.screenshot({ path: `review/out/github-${name}.png` }); await page.close();
}
await browser.close();
