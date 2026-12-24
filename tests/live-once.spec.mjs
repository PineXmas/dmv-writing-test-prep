// One-off check of the live 1.27.0 site (removed right after the run): the live version.json fingerprint matches the live page.
import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
const SITE = 'https://pinexmas.github.io/dmv-writing-test-prep/';
test('live 1.27.0: version.json fingerprint matches the live page', async ({ request }) => {
  const t = Date.now();
  const page = await (await request.get(SITE + '?live=' + t)).body();
  const v = await (await request.get(SITE + 'version.json?live=' + t)).json();
  const fp = createHash('sha256').update(page).digest('hex').slice(0, 16);
  console.log('LIVE-CHECK', v.version, v.fp, fp, page.toString().includes('Phiên bản 1.27.0'));
  expect(v.version).toBe('1.27.0');
  expect(fp).toBe(v.fp);
});
