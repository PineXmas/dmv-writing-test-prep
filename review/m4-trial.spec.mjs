// TRIAL for the Spanish spec (milestone 4), taken off the branch before the spec is done: pictures of the Spanish pages,
// and a measurement of every label that takes more lines than in Vietnamese and English, or runs out of its box.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pageOf, wordsOf } from '../tests/lib/app.mjs';
const seed = page => page.addInitScript(() => { let s = 20261221; Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; });
const W = Object.fromEntries(['vi', 'en', 'es'].map(l => [l, wordsOf(l)]));
const ready = page => page.evaluate(() => document.fonts.ready.then(() => 1));
const out = (name, o) => { mkdirSync('review/out', { recursive: true }); writeFileSync(`review/out/${name}.json`, JSON.stringify(o, null, 1)); };

// Every visible label: where it is, its text, its lines, and whether it leaves its box.
const labels = page => page.evaluate(W => {
  const skip = '#qtext, #qopts, .opt, .ritem .body, .ritem summary > div, #nums-list, .quote, script, style, svg';
  const place = e => { const p = []; for (let n = e; n && n !== document.body; n = n.parentElement) { if (n.id) { p.unshift('#' + n.id); break; } p.unshift(`${n.tagName.toLowerCase()}:${[...n.parentElement.children].indexOf(n)}`); } return p.join('>'); };
  const all = {};
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest(skip) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || !e.checkVisibility()) continue;
    if (e.classList.contains('vh')) continue;
    const r = document.createRange(); r.selectNodeContents(e);
    const boxes = [...r.getClientRects()].filter(b => b.width > 1 && b.height > 6); if (!boxes.length) continue;
    const lines = []; for (const b of boxes) if (!lines.some(y => Math.abs(y - (b.top + b.bottom) / 2) < 9)) lines.push((b.top + b.bottom) / 2);
    const box = (e.closest('button, .seg, .choice, td, header, dialog') || e).getBoundingClientRect();
    const right = Math.max(...boxes.map(b => b.right)), left = Math.min(...boxes.map(b => b.left));
    all[place(e)] = { text: e.textContent.trim().slice(0, 90), lines: lines.length, over: right > box.right + 1 || left < box.left - 1 || right > W + 1 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' };
  }
  return { all, wide: document.documentElement.scrollWidth - W };
}, page.viewportSize().width);
// The same walk in each language.
const walk = async (page, l, see) => {
  const { byText, ui } = W[l], tab = v => page.locator(`nav.tabs button[data-v="${v}"]`).click();
  const pick = async ok => { const q = byText.get(await page.locator('#qtext').textContent()); await page.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % 3}"]`).click(); };
  await page.goto(pageOf(l)); await ready(page); await see('01-home-first');
  await page.locator('#go-lang').click(); await see('02-list'); await page.keyboard.press('Escape');
  await page.locator('#go-weak').click(); await see('03-weak-none'); await page.keyboard.press('Escape');
  await page.locator('#go-adult').click(); await see('04-exam'); await page.keyboard.press('Escape');
  await page.locator('#go-custom').click(); await see('05-custom'); await page.locator('#o-topics button').nth(3).click(); await see('06-custom-topic'); await page.keyboard.press('Escape');
  await page.locator('#go-rand').click(); await pick(true); await see('07-test');
  await page.locator('#q-info').click(); await see('08-test-tags'); await page.keyboard.press('Escape');
  await page.locator('#qfb details.more > summary').click(); await page.evaluate(() => scrollTo(0, 9999)); await see('09-reference');
  await page.locator('#q-next').click(); await pick(false); await page.locator('#q-next').click(); for (let i = 0; i < 6; i++) { await pick(i % 2 > 0); await page.locator('#q-next').click(); }
  await page.locator('#q-quit').click(); await see('10-stop'); await page.locator('#quit-no').click();
  await tab('home'); await see('11-home-note'); await page.locator('#toast-x').click(); await see('12-home-resume');
  await page.locator('#go-numsP').click(); await see('13-busy'); await page.locator('#busy-no').click();
  await page.locator('#go-resume').click(); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click(); await see('14-result');
  await tab('home'); if (!(await page.locator('#go-stats').isVisible())) await page.locator('#home-sum summary').click(); await see('15-home-progress');
  await page.locator('#go-weak').click(); await see('16-weak'); await page.keyboard.press('Escape');
  await page.locator('#go-stats').click(); await see('17-stats'); await page.evaluate(() => scrollTo(0, 700)); await see('18-stats-list');
  await tab('bank'); await see('19-questions'); await page.locator('#b-gfold summary').click(); await page.locator('#b-ftoggle').click(); await see('20-questions-filters');
  await page.locator('#b-tdet summary').click(); await see('21-questions-topics'); await page.locator('#b-topics button').nth(2).click(); await page.locator('#b-tdet summary').click(); await see('22-questions-filtered');
  await tab('nums'); await see('23-numbers');
  await tab('home'); await page.locator('#go-info2').click(); await see('24-settings'); await page.locator('#v-about details summary').first().click(); await see('25-settings-all');
};
for (const width of [390, 360]) test(`walk ${width}`, async ({ browser }, info) => {
  test.setTimeout(240000);
  if (info.project.name === 'desktop' && width === 360) test.skip();
  const viewport = info.project.name === 'desktop' ? { width: 1280, height: 800 } : { width, height: 844 }, name = info.project.name === 'desktop' ? 'desktop' : `phone${width}`;
  const seen = {};
  for (const l of ['vi', 'en', 'es']) {
    const context = await browser.newContext({ ...info.project.use, viewport }), page = await context.newPage(); await seed(page);
    await walk(page, l, async step => { (seen[step] ||= {})[l] = await labels(page); if (l === 'es' && width === 390) await page.screenshot({ path: `review/out/${name}-${step}.png`, fullPage: /settings|filters|topics/.test(step), animations: 'disabled' }); });
    await context.close();
  }
  const found = [];
  for (const [step, by] of Object.entries(seen)) {
    for (const l of ['vi', 'en', 'es']) if (by[l].wide > 0) found.push({ step, l, sideways: by[l].wide });
    for (const [at, e] of Object.entries(by.es.all)) {
      const v = by.vi.all[at], n = by.en.all[at], most = Math.max(v?.lines || 0, n?.lines || 0);
      if (e.over || (most && e.lines > most)) found.push({ step, at, text: e.text, es: e.lines, vi: v?.lines, en: n?.lines, over: e.over, overVi: v?.over, overEn: n?.over });
    }
  }
  out(`${name}-labels`, found);
});

// The title: which words fit on one line beside the two icons, at 390, 360 and 320.
const TITLES = ['Práctica del examen escrito del DMV', 'Práctica del examen teórico del DMV', 'Práctica del examen del DMV', 'Práctica del examen DMV', 'Práctica: examen del DMV', 'Examen escrito del DMV', 'Práctica para el DMV', 'DMV Written Test Practice'];
test('titles', async ({ page }, info) => {
  await page.goto(pageOf('es')); await ready(page); const all = [];
  for (const width of info.project.name === 'desktop' ? [1280] : [412, 390, 375, 360, 320]) for (const text of TITLES) {
    await page.setViewportSize({ width, height: 844 });
    all.push(await page.evaluate(([width, text]) => { const h = document.querySelector('header h1'); h.textContent = text; h.className = text.length > 20 ? 'long' : ''; const r = document.createRange(); r.selectNodeContents(h); return { width, text, room: Math.round(h.parentElement.getBoundingClientRect().width), lines: Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)), wide: Math.round(r.getBoundingClientRect().width), head: Math.round(document.querySelector('header').getBoundingClientRect().height) }; }, [width, text]));
    if ([390, 1280].includes(width) && [0, 3].includes(TITLES.indexOf(text))) await page.screenshot({ path: `review/out/${info.project.name}-title-${TITLES.indexOf(text)}.png` });
  }
  out(`${info.project.name}-titles`, all);
});

// The picker for a phone in Spanish, and in Chinese; and with only the chosen language's words.
for (const [name, locale, scheme] of [['es', 'es-MX', 'light'], ['es-dark', 'es-MX', 'dark'], ['zh', 'zh-CN', 'light']]) test(`picker ${name}`, async ({ browser }, info) => {
  const context = await browser.newContext({ ...info.project.use, locale, colorScheme: scheme }), page = await context.newPage();
  await page.goto(pageOf('es').replace('/es/', '/')); await page.locator('#go').waitFor(); await ready(page);
  await page.screenshot({ path: `review/out/${info.project.name}-picker-${name}-all.png` });
  if (name === 'es') {
    await page.evaluate(() => { for (const s of ['#title', '#later']) [...document.querySelectorAll(`${s} > span`)].slice(s === '#title' ? 0 : 1).forEach(e => e.remove()); });
    await page.screenshot({ path: `review/out/${info.project.name}-picker-${name}-one.png` });
    for (const [w, h] of [[320, 568], [360, 640]]) { await page.setViewportSize({ width: w, height: h }); await page.reload(); await page.locator('#go').waitFor(); out(`${info.project.name}-picker-${w}`, await page.evaluate(() => ({ height: document.documentElement.scrollHeight, screen: innerHeight, go: Math.round(document.getElementById('go').getBoundingClientRect().bottom) }))); if (info.project.name === 'phone') await page.screenshot({ path: `review/out/picker-${w}.png`, fullPage: true }); }
  }
  await context.close();
});

// The note about the test in two tabs: how wide its buttons are.
test('lock', async ({ page, context }, info) => {
  await seed(page); const all = {};
  for (const l of ['vi', 'en', 'es']) {
    await page.goto(pageOf(l)); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.locator('#go-rand').click();
    const b = await context.newPage(); await b.goto(pageOf(l)); await b.locator('#go-resume').click(); await page.locator('#lock-ask').waitFor(); await ready(page);
    all[l] = await page.evaluate(() => Object.fromEntries(['lock-ask', 'lock-home', 'lock-here'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [i, [Math.round(r.width), Math.round(r.height)]]; })));
    if (l === 'es') await page.screenshot({ path: `review/out/${info.project.name}-lock.png` });
    await b.close();
  }
  out(`${info.project.name}-lock`, all);
});

// The pictures with words in them, in Spanish.
test('pictures', async ({ page }, info) => {
  await page.goto(pageOf('es')); await ready(page);
  await page.evaluate(() => { document.body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:8px;background:#fff">${Object.keys(window.__ART).filter(k => /^(sc-|park-)/.test(k) && /<text/.test(window.__ART[k])).map(k => `<figure style="margin:0">${window.__ART[k]}<figcaption style="font:12px sans-serif">${k}</figcaption></figure>`).join('')}</div>`; });
  await page.screenshot({ path: `review/out/${info.project.name}-pictures.png`, fullPage: true });
  out(`${info.project.name}-pictures`, await page.evaluate(() => [...document.querySelectorAll('figure')].flatMap(f => { const s = f.querySelector('svg').getBoundingClientRect(); return [...f.querySelectorAll('text')].map(t => { const r = t.getBoundingClientRect(); return { pic: f.querySelector('figcaption').textContent, text: t.textContent, out: r.left < s.left - 1 || r.right > s.right + 1 || r.bottom > s.bottom + 1 || r.top < s.top - 1 }; }); })));
});
