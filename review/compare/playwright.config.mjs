import { defineConfig, devices } from '@playwright/test';

// The new build next to the earlier release (WAS in base.mjs), step by step, in the same browser with the same clock and random numbers.
export default defineConfig({
  testDir: '.', fullyParallel: true, retries: 0, reporter: 'list', outputDir: '../../test-results/compare', timeout: 420_000,
  // Chrome may redraw only the changed part of an old picture, and then edges come out a shade off, differently each time,
  // also with one version beside itself (CONTROL=1). With these it always draws whole pictures, so every pixel can be compared.
  use: { launchOptions: { args: ['--disable-partial-raster', '--num-raster-threads=1', '--disable-composited-antialiasing'] } },
  // The phone is 412 px wide: under 400 the language button has its own line since 1.32.0, and the page starts lower.
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 412, height: 844 } } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
});
