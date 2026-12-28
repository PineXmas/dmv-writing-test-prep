import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'm3', testMatch: '*.spec.mjs', reporter: 'list', globalSetup: './m3/setup.mjs', workers: 2,
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }, testMatch: 'mockups.spec.mjs' },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } }, testMatch: 'mockups.spec.mjs' },
    { name: 'trial', use: { ...devices['Desktop Chrome'] }, testMatch: 'trial.spec.mjs' },
  ],
});
