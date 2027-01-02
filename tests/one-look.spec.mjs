// One look and one behavior for the same thing (docs/archive/specs/one-look.md; Pine, Jan 1, 2027): boxes and lists, the top of
// each page, the arrows, and Về bộ câu hỏi.
import { test, expect } from '@playwright/test';
import { BANK, PAGE, byText, tooWide, topicButton, ui } from './lib/app.mjs';

const Q = BANK.questions, N = Q.length, phone = () => test.info().project.name === 'phone', WIDTHS = () => (phone() ? [320, 360, 384, 412] : [1280]);
let errors;
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

const STATS = Object.fromEntries(Q.slice(0, 40).map((q, i) => [q.id, { s: 3, w: i % 3, l: 1, k: 1, t: 1 }]));
const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`), shown = (page, v) => expect(page.locator('#v-' + v)).toBeVisible();
const saved = page => page.evaluate(() => JSON.stringify(['quiz.v2', 'stats.v2', 'setup.v1'].map(k => localStorage.getItem('vndmv.' + k))));
const fresh = async (page, width) => {
  if (width) await page.setViewportSize({ width, height: width > 760 ? 800 : 720 });
  await page.goto(PAGE); await page.evaluate(s => { localStorage.clear(); localStorage.setItem('vndmv.stats.v2', JSON.stringify(s)); }, STATS); await page.goto('about:blank'); await page.goto(PAGE); await page.evaluate(() => document.fonts.ready.then(() => 1));
};
const answer = async page => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${q.answer}"]`).click(); };
const toStats = async page => { if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await page.locator('#go-stats').click(); };
const unfinished = async page => { await page.locator('#go-rand').click(); await answer(page); await page.locator('#q-next').click(); await tab(page, 'home').click(); await page.locator('#toast-x').click(); };
const middle = async l => { await l.evaluate(e => e.scrollIntoView({ block: 'center' })); const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
const pause = page => page.waitForTimeout(600); // so that the next tap is no double tap

// How each box is opened, and the page under it.
const OPENER = { 'quit-ask': '#q-quit', 'busy-ask': '#go-numsP', 'clear-ask': '#s-reset', 'weak-ask': '#go-weak', 'exam-ask': '#go-adult', 'custom-ask': '#go-custom' };
const VIEW = { 'quit-ask': 'quiz', 'clear-ask': 'stats' }; // the page under it; Luyện thi under the others
const ready = async (page, id) => { await fresh(page); await ({ 'quit-ask': async () => { await page.locator('#go-rand').click(); await answer(page); }, 'busy-ask': () => unfinished(page), 'clear-ask': () => toStats(page) })[id]?.(); return page.locator(OPENER[id]); };
test('a tap outside closes a box and changes nothing; Tự tạo đề and "nhiều tab" stay', async ({ page }) => {
  await fresh(page); expect(await page.locator('dialog').evaluateAll(d => d.map(x => x.id).sort())).toEqual([...Object.keys(OPENER), 'lock-ask'].sort()); // a new box must be added here
  for (const id of Object.keys(OPENER)) {
    await (await ready(page, id)).click(); const box = page.locator('#' + id), before = await saved(page); await expect(box).toBeVisible(); await pause(page);
    const b = await box.boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + 6); await expect(box, `${id}: its own edge`).toBeVisible();
    await page.mouse.move(b.x + 30, b.y + 30); await page.mouse.down(); await page.mouse.move(b.x + 30, 3); await page.mouse.up(); await expect(box, `${id}: a press that began inside`).toBeVisible();
    await pause(page); await page.mouse.click(b.x + 20, 3);
    if (id === 'custom-ask') await expect(box).toBeVisible(); else await expect(box, id).toBeHidden();
    await shown(page, VIEW[id] || 'home'); expect(await saved(page), id).toBe(before);
    if (phone() && id !== 'custom-ask') { await pause(page); await page.locator(OPENER[id]).tap(); await expect(box).toBeVisible(); await pause(page); await page.touchscreen.tap(b.x + 20, 3); await expect(box, `${id}, touch`).toBeHidden(); }
  }
  await fresh(page); await page.evaluate(() => document.getElementById('lock-ask').showModal()); await page.mouse.click(20, 3); await expect(page.locator('#lock-ask')).toBeVisible();
});

test('a double tap that opens a box neither answers nor closes it, wherever the second tap lands', async ({ page }) => {
  for (const id of Object.keys(OPENER)) {
    const opener = await ready(page, id), before = await saved(page); await page.mouse.dblclick(...(await middle(opener)));
    await expect(page.locator('#' + id), id).toBeVisible(); expect(await saved(page), id).toBe(before);
  }
});

// Number 1: with an unfinished test, no way to start drops it by a double tap.
test('a double tap on any way to start keeps the unfinished test and asks', async ({ page }) => {
  test.setTimeout(120000);
  for (const width of WIDTHS()) for (const [open, start] of [['', '#go-rand'], ['', '#go-numsP'], ['#go-adult', '#exam-yes'], ['#go-weak', '#weak-yes'], ['#go-custom', '#custom-yes']]) for (const under of [false, true]) {
    await fresh(page, width); await unfinished(page); const before = await saved(page), yes = page.locator('#busy-yes');
    await page.locator('#go-rand').click(); const at = await middle(yes); await page.locator('#busy-no').click(); await pause(page);
    if (open) { await page.locator(open).click(); await pause(page); }
    // the worst case: the button stands exactly where "Bắt đầu bài mới" will be
    if (under) await page.locator(start).evaluate((b, [x, y]) => { b.style.cssText = `position:fixed;margin:0;left:${x - 60}px;top:${y - 24}px;width:120px;min-height:48px;height:48px;z-index:99`; }, at);
    await page.mouse.dblclick(...(under ? at : await middle(page.locator(start)))); const what = `${start}, ${width} px, ${under ? 'the worst place' : 'its own place'}`;
    await expect(page.locator('#busy-ask'), what).toBeVisible(); expect(await saved(page), what).toBe(before);
    if (width === 384 || width === 1280) { await pause(page); await yes.click(); await expect(page.locator('#v-quiz'), what).toBeVisible(); expect(await saved(page), what).not.toBe(before); } // one tap later does start
  }
});

// Code review, Jan 1, 2027 (6): the second tap presses nothing on the page that the first one opened.
test('a double tap that opens a page presses nothing there, wherever it lands', async ({ page }) => {
  test.setTimeout(120000); const inTest = async what => { await expect(page.locator('#v-quiz'), what).toBeVisible(); await expect(page.locator('dialog[open]'), what).toHaveCount(0); await expect(page.locator('#qchips'), what).toBeHidden(); await expect(page.locator('#qpos'), what).toHaveText(ui('test.position', { i: 1, n: 20 })); };
  for (const width of WIDTHS()) for (const start of ['#go-rand', '#go-numsP']) for (const [x, y] of [[0.05, 0.15], [0.5, 0.5], [0.75, 0.3], [0.95, 0.15], [0.95, 0.5], [0.95, 0.85]]) {
    await fresh(page, width); const b = await page.locator(start).boundingBox(); await page.mouse.dblclick(b.x + b.width * x, b.y + b.height * y); await inTest(`${start} at ${x}, ${y}, ${width} px`);
  }
  await page.locator('#q-quit').click(); await expect(page.locator('#quit-ask')).toBeVisible(); // the next tap works
  await page.locator('#quit-no').click(); for (let i = 0; i < 20; i++) { await answer(page); if (i < 19) await page.locator('#q-next').click(); }
  await pause(page); await page.locator('#q-next').dblclick(); await shown(page, 'result'); await expect(page.locator('#r-list .ritem[open]')).toHaveCount(0);
});

const LISTS = {
  'the languages': ['#go-lang', '#lang-list', async page => { await tab(page, 'bank').click(); return 'bank'; }],
  'the languages, in a test': ['#go-lang', '#lang-list', async page => { await page.locator('#go-rand').click(); await answer(page); return 'quiz'; }],
  'the languages, on Thống kê': ['#go-lang', '#lang-list', async page => { await toStats(page); return 'stats'; }],
  'the topics of Đề tự chọn': ['#q-set', '#q-setinfo', async page => { await page.locator('#go-custom').click(); await topicButton(page, '#o-topics', Q[0].topic).click(); await page.locator('#custom-yes').click(); return 'quiz'; }],
};
for (const [name, [button, list, go]] of Object.entries(LISTS)) test(`Back, a tap outside and Esc only close the list: ${name}`, async ({ page }) => {
  await fresh(page); const view = await go(page), before = await saved(page), b = page.locator(button), l = page.locator(list);
  const closed = async () => { await expect(l).toBeHidden(); await expect(b).toHaveAttribute('aria-expanded', 'false'); await shown(page, view); expect(await saved(page)).toBe(before); };
  for (const close of [() => page.goBack(), () => page.keyboard.press('Escape'), () => b.click(), () => page.mouse.click(5, 300), () => page.goBack()]) { await b.click(); await expect(l).toBeVisible(); await expect(b).toHaveAttribute('aria-expanded', 'true'); await close(); await closed(); }
  await page.goBack(); await shown(page, 'home'); // no extra step is left
});

// On the first page of a visit the browser has no step of ours to give back. Where it has CloseWatcher, the phone's Back goes
// to the open list instead; a computer's Back button, and a phone without it, leaves the app, with a box or a list open or not.
test('the first page of a visit: the list listens for the phone\'s Back where the browser can; otherwise Back leaves', async ({ page }) => {
  await page.addInitScript(() => { window.watchers = []; window.CloseWatcher = class { constructor() { window.watchers.push(this); } destroy() { this.gone = true; } }; });
  await page.goto(PAGE); const list = page.locator('#lang-list'), live = () => page.evaluate(() => window.watchers.filter(w => !w.gone).length);
  expect(await live()).toBe(0); await page.locator('#go-lang').click(); await expect(list).toBeVisible(); expect(await live()).toBe(1);
  await page.evaluate(() => window.watchers.at(-1).onclose()); await expect(list).toBeHidden(); await shown(page, 'home'); expect(await live()).toBe(0);
  await page.locator('#go-lang').click(); await page.keyboard.press('Escape'); await expect(list).toBeHidden(); expect(await live()).toBe(0);
  const first = await page.context().newPage(); await first.goto('about:blank'); await first.goto(PAGE); await first.locator('#go-lang').click(); await first.goBack(); await expect(first).toHaveURL('about:blank');
});
test('a phone without CloseWatcher: the list opens and closes all the same', async ({ page }) => {
  await page.addInitScript(() => { delete window.CloseWatcher; }); await page.goto(PAGE); await tab(page, 'bank').click();
  await page.locator('#go-lang').click(); await page.goBack(); await expect(page.locator('#lang-list')).toBeHidden(); await shown(page, 'bank');
});

// Numbers 5 and 6.
const INNER = {
  quiz: [async page => { await page.locator('#go-rand').click(); }, 'names.random'],
  result: [async page => { await page.locator('#go-rand').click(); await answer(page); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); }, 'names.random'],
  stats: [toStats, 'stats.title'],
  about: [async page => { await page.locator('#go-info2').click(); }, 'home.settings'],
};
test('every page entered from Luyện thi has the same top: "‹ Luyện thi", then its title; the tab pages have neither', async ({ page }) => {
  test.setTimeout(90000);
  for (const width of WIDTHS()) {
    const tops = {};
    for (const [view, [go, title]] of Object.entries(INNER)) {
      await fresh(page, width); await go(page); await shown(page, view); const back = page.locator('#h-back'), name = page.locator(view === 'quiz' ? '#tname' : '#p-title');
      await expect(back).toHaveText(`‹ ${ui('nav.home')}`); await expect(name).toHaveText(ui(title)); await expect(name).toBeVisible(); await expect(page.locator('header h1')).toBeHidden(); expect(await tooWide(page), `${view}, ${width}`).toEqual([]);
      const look = l => l.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), s = getComputedStyle(e); return [b.left, b.top].map(Math.round).concat(s.color, s.fontSize, s.fontWeight, s.fontFamily); });
      tops[view] = { back: await look(back), title: await look(name) }; expect((await back.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await back.click(); await shown(page, 'home'); await expect(back).toBeHidden();
    }
    for (const view of ['result', 'stats', 'about']) { const [a, b] = [tops[view], tops.quiz]; expect(a.back, `${view}, ${width}: button`).toEqual(b.back); expect(Math.abs(a.title[1] - b.title[1]), `${view}, ${width}: title at ${a.title[1]}, in a test at ${b.title[1]}`).toBeLessThanOrEqual(1); a.title[1] = b.title[1]; expect(a.title, `${view}, ${width}: title`).toEqual(b.title); }
    await fresh(page, width);
    for (const [v, name] of [['home', 'nav.home'], ['bank', 'nav.bank'], ['nums', 'nav.numbers']]) { await tab(page, v).click(); await expect(page.locator('#h-back')).toBeHidden(); await expect(page.locator('header h1')).toBeVisible(); await expect(page.locator('#p-title')).toHaveClass('vh'); await expect(page.locator('#p-title')).toHaveText(ui(name)); }
  }
});

test('the boxes that ask have a question as their title, and only "Đóng" closes without more', async ({ page }) => {
  await page.goto(PAGE);
  for (const id of ['quit-h', 'busy-h', 'clear-h']) expect(await page.locator('#' + id).textContent()).toMatch(/\?$/);
  for (const id of ['busy-no', 'clear-no', 'exam-no', 'custom-no']) await expect(page.locator('#' + id)).toHaveText(ui('common.cancel'));
  for (const id of ['exam-yes', 'weak-yes']) await expect(page.locator('#' + id)).toHaveText(ui('common.start'));
});

test('Tiến độ and Thống kê give the same numbers the same names', async ({ page }) => {
  await fresh(page); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click();
  const boxes = s => page.locator(`${s} .stats3 > div`).evaluateAll(d => d.map(x => x.textContent)), home = await boxes('#home-sum'); await page.locator('#go-stats').click(); const stats = await boxes('#s-sum');
  expect(home).toHaveLength(3); for (const x of home) expect(stats).toContain(x);
});

// Number 4.
test('every heading that opens has the same arrow, stronger than the one of a question, and nothing opens without one', async ({ page }) => {
  // [drawn, width, line, color, down or up] of each visible arrow, and whether its color has at least 3:1 on what is behind it
  const arrows = s => page.locator(s).evaluateAll(all => all.filter(x => x.checkVisibility()).map(x => {
    const c = getComputedStyle(x, '::after'), lum = v => { const [r, g, b] = v.match(/[\d.]+/g).slice(0, 3).map(n => (n /= 255) <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    let b = x; while (/, 0\)$|transparent/.test(getComputedStyle(b).backgroundColor) && b.parentElement) b = b.parentElement;
    const [p, q] = [lum(c.borderRightColor), lum(getComputedStyle(b).backgroundColor)].sort((m, n) => n - m);
    return { look: [c.content, c.width, c.borderRightWidth, c.borderRightColor].join(' '), up: new DOMMatrix(c.transform).a < 0, open: x.parentNode.open, clear: (p + 0.05) / (q + 0.05) >= 3, icons: x.querySelectorAll('.chev').length };
  }));
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' }); await fresh(page); const found = {};
    const see = async name => { found[name] = await arrows('.opens > summary'); expect(found[name].length, name).toBeGreaterThan(0); expect(await page.locator('main summary').evaluateAll(s => s.filter(x => x.checkVisibility() && !x.matches('.opens > *, .arrows .ritem > *, #b-tdet > *')).map(x => x.outerHTML.slice(0, 80))), `${name}: opens without an arrow`).toEqual([]); };
    await see('home'); await toStats(page); await page.locator('.sgrp > summary').first().click(); await see('stats');
    await tab(page, 'bank').click(); await see('bank'); await page.locator('#b-gfold > summary').click(); await see('bank, open');
    await tab(page, 'home').click(); await page.locator('#go-rand').click(); await answer(page); await see('test'); await page.locator('#q-quit').click(); await pause(page); await page.locator('#quit-yes').click(); await shown(page, 'result'); await see('result');
    const all = Object.values(found).flat(); expect(new Set(all.map(a => a.look)).size, JSON.stringify(found)).toBe(1); expect(all[0].look).toMatch(/^"" /);
    for (const a of all) { expect(a.up).toBe(a.open); expect(a.clear).toBe(true); expect(a.icons).toBe(0); } expect(new Set(all.map(a => a.open)).size).toBe(2);
    const [question] = await arrows('#r-list .ritem > summary'), px = look => look.split(' ').slice(1, 3).map(parseFloat); expect(px(question.look)[0]).toBeLessThan(px(all[0].look)[0]); expect(px(question.look)[1]).toBeLessThanOrEqual(px(all[0].look)[1]);
  }
});

test('every question that opens has the same arrow, easy enough to see, and keeps room for its text', async ({ page }) => {
  const arrow = (list, open = '') => page.locator(`${list} .ritem${open} > summary`).evaluateAll(s => [...new Set(s.filter(x => x.checkVisibility()).map(x => { const c = getComputedStyle(x, '::after'); return [c.content, c.width, c.borderRightWidth, c.borderRightColor].join(' '); }))]);
  const contrast = list => page.locator(`${list} .ritem > summary`).first().evaluate(s => { const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const bg = getComputedStyle(s.closest('.ritem')).backgroundColor, [a, z] = [lum(getComputedStyle(s, '::after').borderRightColor), lum(bg)].sort((x, y) => y - x); return (a + 0.05) / (z + 0.05); });
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme }); await fresh(page); await INNER.result[0](page); await page.locator('.rgrp summary').first().waitFor(); const result = await arrow('#r-list'); expect(result).toHaveLength(1); expect(result[0]).toMatch(/^"" /); expect(await contrast('#r-list')).toBeGreaterThanOrEqual(3);
    await tab(page, 'bank').click(); await page.locator('#b-openall').click(); expect(await arrow('#b-list')).toEqual(result); expect(await contrast('#b-list')).toBeGreaterThanOrEqual(3);
  }
  if (phone()) for (const width of WIDTHS()) { await page.setViewportSize({ width, height: 720 }); const text = await page.locator('#b-list .ritem > summary > div').evaluateAll(d => Math.min(...d.map(x => x.getBoundingClientRect().width))); console.log(`question text at ${width} px: ${(100 * text / width).toFixed(1)}%`); expect(text / width, `${width} px`).toBeGreaterThanOrEqual(0.55); }
});

test('Về bộ câu hỏi: the numbers, every source once with its count, and nothing to open', async ({ page }) => {
  await page.goto(PAGE); await page.locator('#go-info2').click(); const box = page.locator('#a-about'), of = f => String(Q.filter(f).length);
  await expect(box.locator('h3')).toHaveText(['common.overview', 'info.sources', 'info.pictures'].map(k => ui(k)));
  await expect(box.locator('.stats3 b')).toHaveText([String(N), String(new Set(Q.map(q => q.topic)).size), of(q => q.img), of(q => q.official), of(q => q.hot)]);
  const used = [...new Set(Q.flatMap(q => q.sources))], count = s => Q.filter(q => q.sources.includes(s)).length;
  const rows = group => page.locator(`#${group} .srcrow`).evaluateAll(r => r.map(x => [x.querySelector('div').firstChild.textContent, x.lastChild.textContent, x.querySelector('a')?.href ?? '']));
  const [dmv, community] = [await rows('a-dmv'), await rows('a-community')];
  expect(dmv.map(r => r[0]).sort()).toEqual(BANK.meta.dmvSources.map(s => ui(`sources.${s}.name`)).sort());
  expect([...dmv, ...community].map(r => r.slice(0, 2).join(': ')).sort()).toEqual(used.map(s => `${ui(`sources.${s}.name`)}: ${ui('common.questions', { n: count(s) })}`).sort());
  for (const list of [dmv, community]) { const n = list.map(r => parseInt(r[1], 10)); expect(n).toEqual([...n].sort((a, b) => b - a)); }
  expect([...dmv, ...community].filter(r => r[2]).length).toBe(used.filter(s => BANK.meta.sourceUrls[s]).length);
  await expect(page.locator('#v-about details, #v-about summary')).toHaveCount(0);
  const samples = dmv.filter(r => /\/sample-class-c-/.test(r[2])); expect(samples).toHaveLength(4); expect(new Set(samples.map(r => r[2])).size).toBe(4); // the DMV's sample tests, each with its own English page
});
