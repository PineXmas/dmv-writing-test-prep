import { defineConfig, devices } from '@playwright/test';
export default defineConfig({ testDir: 'm3', testMatch: 'picker-b.spec.mjs', reporter: 'list', projects: [{ name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } }] });
