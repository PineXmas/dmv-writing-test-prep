// Mockup shots for the design proposal (review/design-proposal.css over the branch build). Not part of `npm run check`.
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const CSS = readFileSync(resolve('review/design-proposal.css'), 'utf8');
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const byText = new Map(BANK.questions.map(q => [q.q, q]));

test('mockup', async ({ page }) => {
  await page.addInitScript(() => { let x = 7; Math.random = () => { x = (x * 1103515245 + 12345) >>> 0; return x / 2 ** 32; }; });
  await page.goto(PAGE);
  await page.addStyleTag({ content: CSS }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800);
  const shot = name => page.screenshot({ path: `review/out/mockup-${name}.png` });
  await shot('1-home');
  await page.locator('details.opts summary').click();
  await page.locator('#o-topics button').nth(3).click();
  await page.locator('#o-topics button').nth(5).click();
  await page.locator('#o-nseg [data-n="36"]').click();
  await page.locator('label:has(#common)').click();
  await shot('2-home-custom');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await shot('2b-home-custom-bottom');
  // closed panel: the header still shows what changed and the reset button
  await page.locator('details.opts summary .olbl').click();
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
  await shot('2c-home-custom-closed');
  // Thi thử, variant A (built): age switch inside the Thi thử row
  await page.locator('#age-seg [data-age="minor"]').click();
  await page.evaluate(() => { const r = document.querySelector('.split').getBoundingClientRect(); window.scrollTo(0, r.top + window.scrollY - 160); });
  await shot('8-age-A');
  await page.locator('#age-seg [data-age="adult"]').click();
  // Thi thử, variant B (picture only): no switch on the page, Thi thử opens a short check first
  await page.evaluate(() => {
    document.querySelector('.agebar').style.display = 'none';
    const d = document.createElement('dialog'); d.className = 'ask'; d.id = 'mock-b';
    d.innerHTML = '<h3>Thi thử</h3><p style="margin:0 0 10px">Đề thi khác nhau theo độ tuổi của bạn.</p>' +
      '<div class="seg sm grow" style="display:flex;margin-bottom:10px"><button aria-pressed="true">Từ 18 tuổi</button><button aria-pressed="false">Dưới 18 tuổi</button></div>' +
      '<p class="small mute">36 câu, cần đúng 30. Không hiện đáp án, chấm điểm khi nộp bài.</p>' +
      '<div class="row"><button class="btn">Hủy</button><button class="btn primary">Bắt đầu thi</button></div>';
    document.body.append(d); d.showModal();
  });
  await shot('9-age-B');
  await page.evaluate(() => { const d = document.getElementById('mock-b'); d.close(); d.remove(); document.querySelector('.agebar').style.display = ''; window.scrollTo(0, 0); });
  await page.locator('#go-rand').click();
  await shot('3-test');
  const q = byText.get(await page.locator('#qtext').textContent());
  await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % q.options.length}"]`).click();
  await shot('4-test-answered');
  await page.locator('#q-quit').click(); await page.locator('#quit-ask .primary').click();
  await page.locator('nav.tabs button[data-v="bank"]').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot('5-questions-list');
  await page.evaluate(() => { const h = [...document.querySelectorAll('#b-list .tsep')][1]; window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 220); });
  await shot('6-questions-list-topic-break');
  await page.locator('#v-group').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot('7-questions-grouped');
});
