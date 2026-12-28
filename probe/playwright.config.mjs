import { defineConfig, devices } from '@playwright/test';
const size = { viewport: { width: 390, height: 844 } };
export default defineConfig({
  testDir: '.', fullyParallel: true, retries: 0, reporter: 'list', timeout: 600_000, workers: 4,
  projects: ['chromium', 'webkit', 'firefox'].map(browserName => ({ name: browserName, use: { ...size, browserName } })),
});
