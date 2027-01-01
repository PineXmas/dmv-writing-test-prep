// The layout rules (docs/UI-UX.md, Layout), measured on every page and box, at every width, in this page's language.
import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PAGE, BANK, LANG, tooWide, ui } from './lib/app.mjs';

// What breaks a rule on the screen as it is now: a list of plain sentences, empty when all is well.
const RULES = () => {
  const bad = [], box = document.querySelector('dialog[open]'), root = box || document.body, near = (a, b, d = 1.5) => Math.abs(a - b) <= d;
  const seen = e => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().height > 0, name = e => `${e.tagName.toLowerCase()}${e.id && '#' + e.id} "${e.textContent.trim().slice(0, 25)}"`, all = s => [...root.querySelectorAll(s)].filter(seen), rect = e => e.getBoundingClientRect();
  const range = document.createRange(), words = e => { range.selectNodeContents(e); return range.getBoundingClientRect(); };
  const inner = e => { const r = rect(e), s = getComputedStyle(e); return { left: r.left + parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth), right: r.left + parseFloat(s.borderLeftWidth) + e.clientWidth - parseFloat(s.paddingRight) }; };
  // 1. Two action buttons are a pair.
  for (const p of all('.pair, #sw-slow .row')) {
    const buttons = [...p.children].filter(seen), r = buttons.map(rect), room = inner(p), stacked = r.length > 1 && !near(r[0].top, r[1].top), main = buttons.findIndex(b => b.matches('.primary, .danger'));
    buttons.forEach((b, i) => {
      if (r[i].height < 48 || r[i].width < 64) bad.push(`${name(b)} is ${r[i].width} x ${r[i].height}`);
      if (words(b).height > 30) bad.push(`${name(b)} takes two lines`); if (words(b).width > r[i].width - 8) bad.push(`${name(b)} is too narrow for its words`);
      if (!near(r[i].width, r[0].width, 1)) bad.push(`${name(b)} is ${r[i].width} wide, beside ${r[0].width}`);
    });
    if (!near(Math.min(...r.map(x => x.left)), room.left) || !near(Math.max(...r.map(x => x.right)), room.right)) bad.push(`${name(p)} doesn't fill its row`);
    if (r.length > 1 && main >= 0) { const other = r[1 - main]; if (stacked ? r[main].top > other.top : r[main].left < other.left) bad.push(`${name(buttons[main])} isn't ${stacked ? 'on top' : 'on the right'}`); }
    if (stacked && buttons.every(b => words(b).width + 20 < (room.right - room.left - 8) / 2)) bad.push(`${name(p)} is stacked though both labels fit side by side`);
    // 2. Space above the action buttons, from whatever stands over them; and always inside the screen.
    const over = [...p.parentElement.children].filter(e => e !== p && seen(e) && getComputedStyle(e).position === 'static').map(e => rect(e).bottom).filter(y => y <= r[0].top + 1), top = Math.min(...r.map(x => x.top));
    if (getComputedStyle(p).position !== 'sticky' && over.length && top - Math.max(...over) < 23.5) bad.push(`only ${top - Math.max(...over)} px above ${name(p)}`);
    if (box && Math.max(...r.map(x => x.bottom)) > innerHeight) bad.push(`${name(p)} is off the screen`);
  }
  for (const b of all('.btn')) if (!b.closest('header') && rect(b).height < 48) bad.push(`${name(b)} is ${rect(b).height} high`);
  // 3. In a box, everything starts at the left edge, and buttons and rows of choices end at the right one.
  if (box) {
    const room = inner(box); if (all('.btn').some(b => !b.closest('.pair'))) bad.push('an action button of the box is not in its pair');
    for (const e of all('h3, .olab, .seg, .tchips, .fchips, .field')) if (!near(rect(e).left, room.left)) bad.push(`${name(e)} starts at ${rect(e).left}, not ${room.left}`);
    for (const e of all('.seg, .tchips')) { const end = e.nextElementSibling && near(rect(e.nextElementSibling).top + rect(e.nextElementSibling).height / 2, rect(e).top + rect(e).height / 2, 4) ? e.nextElementSibling : e; if (!near(rect(end).right, room.right)) bad.push(`${name(e)} ends at ${rect(end).right}, not ${room.right}`); }
  }
  // 4. No choice alone on a row of its own.
  for (const s of all('.seg')) { const tops = [...s.querySelectorAll('button')].map(b => Math.round(rect(b).top)), rows = [...new Set(tops)].map(y => tops.filter(t => t === y).length); if (rows.length > 1 && rows.includes(1)) bad.push(`${name(s)} leaves a choice alone: ${rows}`); }
  // 5. Solid green is the action, pale green with a green edge is chosen, and neither is anything else.
  const probe = document.createElement('i'); document.body.append(probe); const color = v => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; }, sign = color('--sign'), pick = color('--pick'); probe.remove();
  const CHOSEN = ':is(.seg, .tchips, .fchips) [aria-pressed="true"], .picker label:has(:checked)';
  for (const e of root.querySelectorAll('*')) {
    if (e.closest('svg') || !seen(e)) continue; const s = getComputedStyle(e), edge = s.borderTopColor === sign && parseFloat(s.borderTopWidth) > 0 || s.boxShadow.includes(sign);
    if (e.matches(CHOSEN)) { if (s.backgroundColor !== pick || !edge) bad.push(`${name(e)} is chosen but doesn't look it: ${s.backgroundColor}, ${s.boxShadow}`); } else if (s.backgroundColor === pick) bad.push(`${name(e)} looks chosen`);
    if (s.backgroundColor === sign && e.matches('button, label, a, summary') && !e.matches('.btn.primary, .start, .primary')) bad.push(`${name(e)} is solid green but no action`);
  }
  if (box && all('.primary').length > 1) bad.push('two solid green buttons in one box');
  return bad;
};
// The action buttons as they stand: size and order.
const PAIR = () => { const p = document.querySelector('dialog[open] .pair'), top = p.getBoundingClientRect().top; return [...p.querySelectorAll('.btn')].filter(b => b.checkVisibility()).map(b => { const r = b.getBoundingClientRect(); return [b.id, Math.round(r.left), Math.round(r.top - top), Math.round(r.width), Math.round(r.height)].join(' '); }); };

const STATS = Object.fromEntries(BANK.questions.slice(0, 60).map((q, i) => [q.id, i < 32 ? { s: 3, w: 2, l: 0, k: 0, t: 1 } : i < 40 ? { s: 4, w: 1, l: 1, k: 1, t: 1 } : { s: 2, w: 0, l: 1, k: 2, t: 1 }]));
const WIDTHS = [320, 360, 384, 412, 1280];

for (const width of WIDTHS) test(`layout rules on every page and box, ${width} px`, async ({ page }, info) => {
  test.skip((info.project.name === 'desktop') !== width > 760, 'phones as a phone, 1280 px as a computer'); test.setTimeout(120000);
  await page.setViewportSize({ width, height: width > 760 ? 800 : 720 }); await page.emulateMedia({ reducedMotion: 'reduce' });
  const found = [], tap = s => page.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.checkVisibility()); if (!e) throw new Error('not there: ' + s); e.click(); }, s), tab = v => tap(`nav.tabs button[data-v="${v}"]`), close = () => page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
  const check = async at => { for (const colorScheme of ['light', 'dark']) { await page.emulateMedia({ colorScheme }); for (const b of await page.evaluate(RULES)) found.push(`${at}, ${colorScheme}: ${b}`); } for (const b of await tooWide(page)) found.push(`${at}: ${b}`); };
  // each choice in the open box in turn: the action buttons keep their size and their order
  const still = async (at, choices) => { const before = await page.evaluate(PAIR); for (const c of choices) { await tap(c); const now = await page.evaluate(PAIR); if (now.join() !== before.join()) found.push(`${at}: after ${c} the buttons go from ${before} to ${now}`); } };
  const fresh = async stats => { await page.goto(PAGE); await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('vndmv.stats.v2', JSON.stringify(s)); }, stats); await page.reload(); await page.evaluate(() => document.fonts.ready.then(() => 1)); };
  const progress = async () => { if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); };

  await fresh(null); await check('Luyện thi, first visit'); await tap('#go-weak'); await check('Ôn câu yếu, none'); await close(); await tap('#go-custom'); await check('Tự tạo đề, nothing answered'); await close();
  await tap('#go-rand'); await check('test'); await tap('#q-quit'); await check('Dừng, nothing answered'); await close(); for (let i = 0; i < 7; i++) { await tap('#qopts .opt'); if (!i) await check('test, answered'); await tap('#q-next'); }
  await tap('#q-quit'); await check('Dừng'); await close(); await tab('home'); await check('Luyện thi, unfinished test'); await tap('#go-rand'); await check('Bỏ bài đó?'); await close();
  await page.evaluate(() => document.getElementById('lock-ask').showModal()); await check('nhiều tab'); await close(); await tap('#go-resume'); await tap('#q-quit'); await tap('#quit-yes'); await check('result');

  await fresh(STATS); await progress(); await check('Luyện thi, Tiến độ open');
  await tap('#go-adult'); await check('Thi thử'); await still('Thi thử', ['#age-seg [data-age="minor"]', '#age-seg [data-age="adult"]']); await close();
  await tap('#go-weak'); await check('Ôn câu yếu'); await still('Ôn câu yếu', [1, 2, 3].map(n => `#weak-seg > span:first-child button:nth-child(${n}):enabled`).slice(0, 2)); await tap('#weak-seg > span:last-child button:last-child'); await check('Ôn câu yếu, own number'); await close();
  await tap('#go-custom'); await check('Tự tạo đề');
  await still('Tự tạo đề', ['#o-nseg [data-n="all"]', '#o-nseg [data-n="10"]', '#o-topics button:nth-child(3)', '#o-topics button:nth-child(1)', '#o-kinds [data-f="img"]', '#o-kinds [data-f="nums"]', '#o-kinds [data-f="img"]', '#o-kinds [data-f="weak"]', '#o-inst-n']); await check('Tự tạo đề, choices made');
  await page.evaluate(() => { const d = document.getElementById('custom-ask'); d.scrollTop = d.scrollHeight; }); await check('Tự tạo đề, at its end'); await tap('#o-kinds [data-f="img"]'); await check('Tự tạo đề, nothing fits'); await close();

  await tab('bank'); await check('Câu hỏi'); await tap('#b-ftoggle'); await tap('#b-gfold > summary'); await tap('#b-tdet > summary'); await tap('#b-topics button:nth-child(3)'); await tap('#b-kinds [data-f="common"]'); await check('Câu hỏi, filtered');
  await tap('#b-list details.ritem > summary'); await tap('#b-list .opt'); await check('Câu hỏi, a question answered'); await page.locator('#b-q').fill('zzzz'); await check('Câu hỏi, no match'); await tap('#b-reset'); await tap('#m-learn'); await tap('#b-openall'); await tap('#b-list details.ritem > summary'); await check('Câu hỏi, Xem đáp án');
  await tab('home'); await progress(); await tap('#go-stats'); await check('Thống kê'); await tap('#s-reset'); await check('Xóa thống kê'); await tab('nums'); await check('Số cần nhớ'); await tab('home'); await tap('#go-info2'); await check('Cài đặt');
  await page.goto(pathToFileURL(resolve('dist', LANG, 'slow.html')).href); await check('the slow-network screen');
  expect(found).toEqual([]);
});

test('layout rules on the language page', async ({ browser }, info) => {
  const context = await browser.newContext({ ...info.project.use, locale: { vi: 'vi-VN', en: 'en-US', es: 'es-MX' }[LANG] }), page = await context.newPage(), found = [];
  await page.goto(pathToFileURL(resolve('dist/index.html')).href); await page.locator('#go').waitFor();
  for (const width of info.project.name === 'phone' ? WIDTHS.slice(0, 4) : [1280]) for (const colorScheme of ['light', 'dark']) { await page.setViewportSize({ width, height: 720 }); await page.emulateMedia({ colorScheme }); for (const b of [...await page.evaluate(RULES), ...await tooWide(page)]) found.push(`${width}, ${colorScheme}: ${b}`); }
  expect(await page.locator('.picker label:has(:checked)').count()).toBe(1); expect(found).toEqual([]); await context.close();
});

// The rules themselves: each kind of mistake, made on purpose, is found.
test('the layout check finds each kind of mistake', async ({ page }) => {
  await page.goto(PAGE); await page.evaluate(() => document.fonts.ready.then(() => 1)); await page.locator('#go-custom').click();
  const MISTAKES = {
    'unequal widths': ['.pair .btn{flex:0 0 auto}', /wide, beside|doesn't fill/], 'the main button on the left': ['.pair{flex-direction:row-reverse}', /isn't on the right/], 'the main button below': ['.pair{flex-direction:column}', /isn't on top/],
    'stacked for no reason': ['.pair{flex-direction:column-reverse}', /though both labels fit/], 'low buttons': ['.pair .btn{min-height:40px;padding:2px}', / x 40/], 'a choice alone': ['#o-nseg{flex-wrap:wrap!important;max-width:200px}#o-nseg button{min-width:60px}', /leaves a choice alone/],
    'a choice in the action\'s green': [':is(.seg, .tchips) [aria-pressed="true"]{background:var(--sign)!important}', /solid green but no action/], 'something that looks chosen': ['#o-kinds button{background:var(--pick)}', /looks chosen/], 'another left edge': ['#o-kinds{margin-left:6px}', /starts at/], 'a row that ends early': ['#o-topics{width:80%}', /ends at/],
    'buttons off the screen': ['#custom-ask{max-height:none;top:0;margin-top:0}#custom-ask>.pair{position:static;margin-top:900px}', /off the screen/],
  };
  expect(await page.evaluate(RULES)).toEqual([]);
  for (const [what, [css, says]] of Object.entries(MISTAKES)) { const tag = await page.addStyleTag({ content: css }); expect((await page.evaluate(RULES)).join('\n'), what).toMatch(says); await tag.evaluate(e => e.remove()); }
  await page.keyboard.press('Escape'); await page.locator('#go-adult').click(); expect(await page.evaluate(RULES)).toEqual([]);
  await page.addStyleTag({ content: '.pair{margin-top:12px}' }); expect((await page.evaluate(RULES)).join('\n')).toMatch(/only 12 px above/);
});
