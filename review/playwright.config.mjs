import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: '.', testMatch: 'boxes/*.spec.mjs', fullyParallel: true, workers: 4, reporter: 'list',
  use: { contextOptions: { reducedMotion: 'reduce' } }, // so the language button always shows this page's language
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
});
