// Mockup for milestone 3: picker B with two images to choose from. Pictures go to review/out/m3/.
import { test } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { picker } from './mock.mjs';
test('picker B', async ({ page }) => {
  for (const image of ['globe', 'bubbles']) for (const [device, t] of [['vi', 'light'], ['vi', 'dark'], ['en', 'light']]) {
    writeFileSync('dist/mock-picker.html', picker(readFileSync('src/style.css', 'utf8'), { device, design: 2, image }));
    await page.emulateMedia({ colorScheme: t }); await page.goto(pathToFileURL(resolve('dist/mock-picker.html')).href);
    await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: `review/out/m3/B-${image}-${device}-${t}.png` });
  }
});
