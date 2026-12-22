// Mockups for Pine's review of the 10 UX items (Dec 22, branch claude/mockups-dec22b only; never merge).
import { test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const BANK = JSON.parse(readFileSync(resolve('data/question-bank.json'), 'utf8'));
const N = BANK.questions.length;
const shot = (page, name) => page.screenshot({ path: `review/out/${test.info().project.name}-${name}.png`, animations: 'disabled' });
const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`);
test.use({ actionTimeout: 8000 });
test.beforeEach(async ({ page }) => {
  test.skip(test.info().project.name !== 'phone'); // phone first; desktop keeps the built layout
  await page.addInitScript(() => { let s = 20261222; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; });
  await page.addInitScript(ids => { const S = {}; ids.slice(0, 20).forEach((id, i) => S[id] = { s: 2, w: i % 6 === 0 ? 1 : 0, l: i % 6 === 0 ? 0 : 1, k: 1, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, BANK.questions.map(q => q.id));
});
const fresh = async page => { await page.goto(PAGE); await page.emulateMedia({ colorScheme: 'light' }); };

// 1: folded Tiến độ, a picture for x/206
test('M1 Tiến độ folded', async ({ page }) => {
  const pct = (20 / N * 100).toFixed(1);
  const V = {
    'M1a-tien-do-thanh': `<b>Tiến độ</b><span class="mbar"><i style="width:${pct}%"></i></span><span class="mnum">20/${N}</span>`,
    'M1b-tien-do-vong': `<svg class="mring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" /><circle class="f" cx="18" cy="18" r="15" stroke-dasharray="${(pct / 100 * 94.25).toFixed(2)} 94.25" /></svg><b>Tiến độ</b><span class="mnum">20/${N} câu</span>`,
    'M1c-tien-do-vien-duoi': `<b>Tiến độ</b><span class="mpill">20/${N} câu đã làm</span><span class="medge"><i style="width:${pct}%"></i></span>`,
  };
  for (const [name, html] of Object.entries(V)) {
    await fresh(page);
    await page.addStyleTag({ content: `#home-sum{position:relative;overflow:hidden;padding-top:6px;padding-bottom:6px}#home-sum summary{min-height:48px;gap:10px}
      .mbar{flex:1;height:8px;border-radius:99px;background:var(--line);overflow:hidden}.mbar i{display:block;height:100%;background:var(--ok);border-radius:99px}
      .mnum{font-weight:700;font-variant-numeric:tabular-nums}.mring{width:30px;height:30px;transform:rotate(-90deg);flex:none}.mring circle{fill:none;stroke:var(--line);stroke-width:5}.mring .f{stroke:var(--ok);stroke-linecap:round}
      .mring+b{flex:none}.mring~.mnum{margin-left:auto}#home-sum summary b{flex:none}
      .mpill{margin-left:auto;padding:4px 10px;border-radius:99px;background:var(--okbg);color:var(--ok);font-weight:700;font-size:.9rem}
      .medge{position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--line)}.medge i{display:block;height:100%;background:var(--ok)}` });
    await page.evaluate(h => { const s = document.querySelector('#home-sum summary'); const chev = s.querySelector('.chev'); s.innerHTML = h; s.append(chev); }, html);
    await shot(page, name);
  }
});

// 2: the count bar and the fold buttons
async function bankFiltered(page, on) {
  await tab(page, 'bank').click();
  if (on) { await page.locator('#b-ftoggle').click(); await page.locator('[data-f="img"]').click(); await page.locator('#b-ftoggle').click(); }
}
test('M2 count bar', async ({ page }) => {
  const A = `#b-cbar{margin:22px 0 0;border-radius:12px 12px 0 0;border-bottom:2px solid var(--sign)}#b-list{margin-top:0}`; // the bar sits on the list like its header
  const B = `#b-fold{border:1px solid var(--line);border-radius:12px;padding:2px 2px 2px 10px;align-items:center;gap:2px;background:var(--surface)}#b-fold::before{content:"Chủ đề";font-size:.85rem;font-weight:700;color:var(--mute);margin-right:4px}`;
  const C = `#b-cbar.on{display:grid;grid-template-columns:1fr auto;align-items:end;gap:0 8px;background:var(--surface);border-color:var(--line);padding:8px}
    #b-cbar.on .mgrp{grid-row:1 / 3;display:grid;gap:6px;padding:8px;border-radius:10px;background:color-mix(in srgb,var(--sign) 10%,var(--surface));border:1px solid color-mix(in srgb,var(--sign) 35%,transparent)}
    #b-cbar.on .mgrp #b-reset{width:100%;margin:0;order:0}#b-cbar.on .mgrp #b-count{padding-left:4px}#b-cbar.on #b-fold{grid-column:2;grid-row:2}`;
  for (const [k, css] of [['M2a-gan-danh-sach', A], ['M2b-nhan-chu-de', B], ['M2c-y-cua-pine', C]]) for (const on of [false, true]) {
    if (k === 'M2c-y-cua-pine' && !on) continue; // with no filter it looks like now
    await fresh(page); await page.addStyleTag({ content: css });
    if (k === 'M2c-y-cua-pine') await page.evaluate(() => { const g = document.createElement('div'); g.className = 'mgrp'; const c = document.getElementById('b-cbar'); g.append(document.getElementById('b-reset'), document.getElementById('b-count')); c.prepend(g); });
    await bankFiltered(page, on);
    await shot(page, `${k}-${on ? 'dang-loc' : 'khong-loc'}`);
  }
});

// 4: "Chọn" on the title line, chips use the full width
test('M4 Chọn on the title line', async ({ page }) => {
  await fresh(page);
  await page.addStyleTag({ content: `#b-tdet{position:static}.fgrp:has(#b-tdet){position:relative}#b-tdet summary.tpick .tedit{position:absolute;top:-6px;right:0;border:1px solid var(--line);border-left:1px solid var(--line);padding:0 12px;margin:0;background:var(--surface)}#b-tdet summary.tpick{padding:10px 12px}` });
  await tab(page, 'bank').click(); await page.locator('#b-ftoggle').click();
  await page.locator('#b-tdet summary').click();
  for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) await page.locator('#b-topics button').nth(k).click();
  await page.locator('#b-tdet summary').click();
  await page.evaluate(() => document.getElementById('b-tdet').scrollIntoView({ block: 'center' }));
  await shot(page, 'M4-chon-tren-dong-tieu-de');
});

// 7: Ghi chú folded
test('M7 Ghi chú folded', async ({ page }) => {
  const V = {
    'M7a-ghi-chu-don-gian': '<b class="glab">Ghi chú</b>',
    'M7b-ghi-chu-xem-truoc-bieu-tuong': '<b class="glab">Ghi chú</b><span class="mprev"><i class="dot"></i><i class="dot g"></i><i class="dot y"></i><i class="dot r"></i><svg class="ico"><use href="#i-img"/></svg><svg class="ico"><use href="#i-pen"/></svg></span>',
    'M7c-ghi-chu-goi-y-chu': '<b class="glab">Ghi chú</b><span class="mhint">màu chấm và biểu tượng hình</span>',
  };
  for (const [name, html] of Object.entries(V)) {
    await fresh(page);
    await page.addStyleTag({ content: `.mfold{margin-top:12px;font-size:.82rem}.mfold summary{display:flex;align-items:center;gap:10px;list-style:none;min-height:44px;cursor:pointer}.mfold summary::-webkit-details-marker{display:none}.mfold .chev{width:16px;height:16px;margin-left:auto;color:var(--mute)}
      .mprev{display:flex;align-items:center;gap:6px}.mprev svg{width:15px;height:15px}.mhint{color:var(--mute)}.mfold .gnote{margin-top:4px}` });
    await page.evaluate(h => { const g = document.getElementById('b-legend'); const d = document.createElement('details'); d.className = 'mfold'; const s = document.createElement('summary'); s.innerHTML = h + '<svg class="ico chev"><use href="#i-chev"/></svg>'; g.replaceWith(d); d.append(s, g); }, html);
    await tab(page, 'bank').click();
    await shot(page, name);
  }
});

// 3 and 5 as built on the work branch (same app code)
test('built 3 and 5', async ({ page }) => {
  const byText = new Map(BANK.questions.map(q => [q.q, q]));
  await fresh(page);
  await page.locator('#go-custom').click();
  for (const k of [1, 3]) await page.locator('#o-topics button[data-t]').nth(k).click();
  await page.locator('#custom-yes').click();
  await page.locator('#q-set').click();
  await shot(page, 'X3-de-tu-chon-chi-chu-de');
  await page.keyboard.press('Escape');
  const q = byText.get(await page.locator('#qtext').textContent());
  await page.locator(`#qopts .opt[data-oi="${(q.answer + 1) % q.options.length}"]`).click();
  await page.locator('#qfb details.more > summary').click();
  await page.evaluate(() => window.scrollTo(0, 9999));
  await shot(page, 'X5-tai-lieu-tham-khao-3-dong');
});
