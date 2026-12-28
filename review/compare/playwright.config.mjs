import { defineConfig, devices } from '@playwright/test';

// The new build next to 1.27.3, step by step, in the same browser with the same clock and random numbers.
export default defineConfig({
  testDir: '.', fullyParallel: true, retries: 0, reporter: 'list', outputDir: '../../test-results/compare', timeout: 420_000,
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
});
