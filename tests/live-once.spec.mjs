// One-off check of the live 1.25.0 site with two tabs (removed right after the run).
import { test, expect } from '@playwright/test';
const PAGE = 'https://pinexmas.github.io/dmv-writing-test-prep/?live=' + Date.now();
test('live 1.25.0: the test is locked to one tab', async ({ page, context }) => {
  await page.goto(PAGE);
  await expect(page.locator('#v-home')).toContainText('Phiên bản 1.25.0');
  await page.locator('#go-rand').click();
  await page.locator('#qopts .opt').first().click(); await page.locator('#q-next').click();
  await expect(page.locator('#qpos')).toHaveText('Câu 2/20');
  const b = await context.newPage(); await b.goto(PAGE);
  await b.locator('#go-resume').click();
  await expect(b.locator('#qpos')).toHaveText('Câu 2/20');
  await expect(page.locator('#lock-ask')).toBeVisible();
  await expect(page.locator('#lock-ask')).toContainText('Bài thi đang mở ở nhiều tab');
  await page.locator('#lock-here').click();
  await expect(page.locator('#qpos')).toHaveText('Câu 2/20');
  await expect(b.locator('#lock-ask')).toBeVisible();
});
