// The 10 UX review items Pine asked to build (Dec 22). Layout facts a script can measure.
import { test, expect } from '@playwright/test';
import { LANG, PAGE, BANK, byText, filtering, topicButton, ui } from './lib/app.mjs';

const Q = BANK.questions, N = Q.length;

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(PAGE);
});
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });
const tab = (page, v) => page.locator(`nav.tabs button[data-v="${v}"]`);
const phone = () => test.info().project.name === 'phone';
const box = l => l.boundingBox();
async function answer(page, correct = true) {
  const q = byText.get(await page.locator('#qtext').textContent());
  await page.locator(`#qopts .opt[data-oi="${correct ? q.answer : (q.answer + 1) % q.options.length}"]`).click();
  return q;
}
const seed = async page => { await page.addInitScript(ids => { const S = {}; ids.slice(0, 30).forEach(id => S[id] = { s: 2, w: 1, l: 1, k: 1, t: 1 }); localStorage.setItem('vndmv.stats.v2', JSON.stringify(S)); }, Q.map(q => q.id)); await page.reload(); };

test('Luyện thi: the four small buttons have the icon left of the text, nothing cut off, and are shorter than in 1.33.0', async ({ page }) => {
  await page.evaluate(() => document.fonts.ready.then(() => 1));
  const WAS = { vi: 225, en: 225, es: 264 }[LANG]; // px at 384, with the icon above the text
  for (const width of phone() ? [320, 360, 384, 412] : [760, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const b of await page.locator('.split .choice').all()) {
      const { icon, text, button } = await b.evaluate(e => { const r = document.createRange(), at = x => { const { left, right, top, bottom } = x.getBoundingClientRect(); return { left, right, top, bottom }; }; r.selectNodeContents(e.querySelector('b').lastChild); return { icon: at(e.querySelector('.ico')), text: at(r), button: at(e) }; }), name = `${await b.textContent()}, ${width} px`;
      expect(icon.right, name).toBeLessThan(text.left); expect(Math.abs(icon.top + icon.bottom - text.top - text.bottom) / 2, name).toBeLessThan(3);
      expect(text.right, name).toBeLessThanOrEqual(button.right - 8); expect(text.top, name).toBeGreaterThanOrEqual(button.top + 4); expect(text.bottom, name).toBeLessThanOrEqual(button.bottom - 4); expect(button.bottom - button.top, name).toBeGreaterThanOrEqual(44);
    }
    if (width === 384) expect((await box(page.locator('.split'))).height).toBeLessThan(WAS * .7);
  }
});

test('1 Luyện thi: the 4 test types are a 2x2 grid; Tiến độ folds to one line on phones, open on desktop', async ({ page }) => {
  await seed(page);
  const t = await Promise.all(['go-numsP', 'go-adult', 'go-weak', 'go-custom'].map(id => box(page.locator('#' + id))));
  expect(Math.abs(t[0].y - t[1].y)).toBeLessThan(2); expect(Math.abs(t[2].y - t[3].y)).toBeLessThan(2);
  expect(t[2].y).toBeGreaterThan(t[0].y + t[0].height - 2);
  for (const b of t) expect(b.height).toBeGreaterThanOrEqual(44);
  const sum = page.locator('#home-sum summary');
  await expect(sum).toHaveText(`${ui('home.progress')}${ui('common.ofQuestions', { i: 30, n: N })}`); // ring, "Tiến độ", count (Pine picked M1b)
  await expect(sum.locator('svg.sring .f')).toHaveAttribute('stroke-dasharray', `${(30 / N * 94.25).toFixed(2)} 94.25`);
  await expect(page.locator('#go-stats')).toBeVisible({ visible: !phone() });
  if (phone()) { await sum.click(); await expect(page.locator('#go-stats')).toBeVisible(); await expect(page.locator('#home-sum .stats3')).toBeVisible(); }
  else { const r = await box(page.locator('#go-rand')), s = await box(page.locator('#home-sum')); expect(s.x).toBeGreaterThan(r.x + r.width); }
});

test('2 Câu hỏi count bar: the reset button shows only while filtering, on its own row above the count', async ({ page }) => {
  await tab(page, 'bank').click();
  await expect(page.locator('#b-reset')).toBeHidden();
  await expect(page.locator('#b-count')).toHaveText(ui('common.questions', { n: N }));
  await page.locator('#b-ftoggle').click();
  await page.locator('#b-kinds [data-f="img"]').click();
  const n = Q.filter(q => q.img).length;
  await expect(page.locator('#b-count')).toHaveText(filtering(n)); // "Đang lọc" is read out, the eye sees the filter icon
  await expect(page.locator('#b-count .fmark svg')).toHaveCount(1);
  const r = await box(page.locator('#b-reset')), c = await box(page.locator('#b-count'));
  expect(r.y + r.height).toBeLessThanOrEqual(c.y + 1);
  // Full width in solid green, the one action here (Pine, Dec 31), with its reset icon; the bar itself stays white (one box)
  const st = await page.locator('#b-reset').evaluate(b => { const s = getComputedStyle(b), bar = getComputedStyle(b.parentElement); return { bg: s.backgroundColor, barbg: bar.backgroundColor, ico: !!b.querySelector('svg'), full: b.getBoundingClientRect().width / b.parentElement.clientWidth }; });
  expect(st.ico).toBe(true); expect(st.bg).toBe(await page.locator('.start').first().evaluate(b => getComputedStyle(b).backgroundColor)); expect(st.full).toBeGreaterThan(0.9); expect(st.bg).not.toBe(st.barbg);
  expect(st.barbg).toBe(await page.evaluate(() => { const d = document.createElement('div'); d.style.background = 'var(--surface)'; document.body.append(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; })); // white box, no tint
});

test('3 Đề tự chọn (i): the chosen topics show as pills', async ({ page }) => {
  await page.locator('#go-custom').click();
  const names = [];
  for (const k of [1, 3]) { const b = page.locator('#o-topics button[data-t]').nth(k); names.push(await b.textContent()); await b.click(); }
  await page.locator('#custom-yes').click();
  await page.locator('#q-set').click();
  await expect(page.locator('#q-setinfo .pills span')).toHaveText(names);
  await expect(page.locator('#q-setinfo')).not.toContainText(ui('common.questions', { n: '' }).trim()); // topics only, no "câu" at all (Pine, Dec 22)
});

test('3 Đề tự chọn (i): a topic with a comma in its name stays one pill', async ({ page }) => {
  const names = [ui('topics.speed'), ui('topics.freeway')];
  await page.locator('#go-custom').click();
  for (const t of names) await topicButton(page, '#o-topics', t).click();
  await page.locator('#custom-yes').click();
  await page.locator('#q-set').click();
  expect((await page.locator('#q-setinfo .pills span').allTextContents()).sort()).toEqual(names.sort());
});

test('5 Tài liệu tham khảo: only the handbook part, page, link and quote', async ({ page }) => {
  await page.locator('#go-rand').click();
  const q = await answer(page, false);
  const ref = page.locator('#qfb .refbox');
  await expect(ref).not.toContainText('Cũng có trong');
  await expect(ref.locator('p')).toHaveText([`${ui('reference.open')} ${ui('reference.handbook', { year: BANK.meta.handbook.edition.match(/\d{4}/)[0] })}`, [q.ref.part, q.ref.section, ui('reference.page', { n: q.ref.page })].filter(Boolean).join(', '), ...(q.ref.quote ? [`${ui('reference.quote')} “${q.ref.quote}”`] : [])]);
});

test('6 Số cần nhớ: its start button has the same name as on Luyện thi', async ({ page }) => {
  await tab(page, 'nums').click();
  await expect(page.locator('#go-nums')).toHaveText(ui('home.numbers'));
  await expect(page.locator('#go-numsP')).toHaveText(ui('home.numbers'));
});

test('7 Ghi chú folds to one line; its dots and icons sit by the arrow; a tap shows the legend', async ({ page }) => {
  await tab(page, 'bank').click();
  await expect(page.locator('#b-legend')).toBeHidden();
  const p = await box(page.locator('#b-gfold .gprev')), s = await box(page.locator('#b-gfold summary')), arrow = s.x + s.width - 14; // 10 px wide, 4 px from the edge
  expect(arrow - (p.x + p.width)).toBeGreaterThanOrEqual(6); expect(arrow - (p.x + p.width)).toBeLessThan(30); // close to the arrow, still apart
  expect(s.height).toBeGreaterThanOrEqual(44);
  await page.locator('#b-gfold summary').click();
  await expect(page.locator('#b-legend')).toContainText(ui('bank.legendPicture'));
});
for (const colorScheme of ['light', 'dark']) test(`Ghi chú folded: its label and every dot and icon share one middle line (${colorScheme})`, async ({ page }) => {
  await page.emulateMedia({ colorScheme }); await tab(page, 'bank').click();
  const middles = await page.locator('#b-gfold summary > b, #b-gfold .gprev > *').evaluateAll(all => all.map(e => { const { top, bottom } = e.getBoundingClientRect(); return (top + bottom) / 2; }));
  expect(middles).toHaveLength(6); expect(Math.max(...middles) - Math.min(...middles), `middles: ${middles}`).toBeLessThanOrEqual(0.5);
});

test('8 Cài đặt: the handbook note is short and plain', async ({ page }) => {
  await page.locator('#go-info2').click();
  const t = await page.locator('#a-hb').textContent();
  expect(t.length).toBeLessThan(140);
  expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}|PDF/);
  await expect(page.locator('#a-credit')).toHaveText("California Driver's Handbook, California Department of Motor Vehicles, licensed under CC BY-NC 4.0."); // the DMV's own credit line (Pine, Dec 22)
});

test('9 "‹ Luyện thi": in the header on phones; under the tab row on desktop', async ({ page }) => {
  await page.locator('#go-rand').click();
  const b = await box(page.locator('#h-back')), nav = await box(page.locator('nav.tabs'));
  if (phone()) expect(b.y).toBeLessThan(nav.y);
  else expect(b.y).toBeGreaterThanOrEqual(nav.y + nav.height - 1);
  await page.locator('#h-back').click();
  await expect(page.locator('#v-home')).toBeVisible();
  await expect(page.locator('header #h-back')).toHaveCount(1); // back in the header when not needed
});

test('10 the saved-test note closes by itself after about 4 seconds', async ({ page }) => {
  await page.locator('#go-rand').click(); await answer(page);
  await tab(page, 'bank').click();
  await expect(page.locator('#toast')).toBeVisible();
  await page.waitForTimeout(3000);
  await expect(page.locator('#toast')).toBeVisible();
  await expect(page.locator('#toast')).toBeHidden({ timeout: 2500 });
});

test('4 "Chọn" sits flat on the Chủ đề title line, and the chips get the full width', async ({ page }) => {
  await tab(page, 'bank').click(); await page.locator('#b-ftoggle').click();
  const e = page.locator('#b-tdet .tedit'), l = await box(page.locator('#b-tlab')), b = await box(e), s = await box(page.locator('#b-tsum'));
  expect(Math.abs((b.y + b.height / 2) - (l.y + l.height / 2))).toBeLessThan(10); // same line as the title
  expect(b.height).toBeGreaterThanOrEqual(44);
  expect(await e.evaluate(x => getComputedStyle(x).borderTopWidth)).toBe('0px');
  expect(s.x + s.width).toBeGreaterThan(b.x); // the chips run under it
  await e.click(); await expect(page.locator('#b-tdet')).toHaveAttribute('open', '');
});

test('2b the count-bar button text is easy to read, light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme }); await page.goto(PAGE);
    await tab(page, 'bank').click(); await page.locator('#b-ftoggle').click(); await page.locator('#b-kinds [data-f="img"]').click(); await page.locator('#b-ftoggle').click();
    const ratio = await page.locator('#b-reset').evaluate(b => {
      const rgb = c => c.match(/[\d.]+/g).slice(0, 3).map(Number), lum = c => { const [r, g, bl] = rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
      const s = getComputedStyle(b), a = lum(s.color), z = lum(s.backgroundColor); return (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05);
    });
    expect(ratio, scheme).toBeGreaterThanOrEqual(4.5);
  }
});

test('D signal strip: one lamp per question on tests of 40 or fewer, lit by its state', async ({ page }) => {
  const lamp = (k) => page.locator('#qdots i').nth(k).evaluate(e => { const s = getComputedStyle(e); return { cls: e.className, bg: s.backgroundImage, glow: s.boxShadow }; });
  await page.locator('#go-rand').click();
  await answer(page, true); await page.locator('#q-next').click();
  await answer(page, false); await page.locator('#q-next').click();
  await expect(page.locator('#qdots i')).toHaveCount(20);
  const strip = await page.locator('#qdots').evaluate(e => ({ bg: getComputedStyle(e).backgroundImage, h: e.getBoundingClientRect().height }));
  expect(strip.bg).toContain('rgb(23, 29, 27)'); expect(strip.bg).toContain('rgb(242, 169, 0)'); expect(strip.h).toBeLessThanOrEqual(22); // one dark row
  const [a, b, c, d] = [await lamp(0), await lamp(1), await lamp(2), await lamp(3)];
  expect(a.cls).toBe('ok'); expect(a.bg).toContain('rgb(35, 176, 102)'); expect(a.glow).toBe('none'); // the app icon's colours, and only the current lamp glows (Pine, Dec 30)
  expect(b.cls).toBe('no'); expect(b.bg).toContain('rgb(217, 38, 31)'); expect(b.glow).toBe('none');
  expect(c.cls).toBe('cur'); expect(c.bg).toContain('rgb(240, 164, 0)'); expect(c.glow).toContain('rgba(255, 200, 40');
  expect(d.cls).toBe(''); expect(d.bg).toBe('none');
  // colour-blind support (S1, Pine Dec 22): a drawn ✓ or ✕ set into each lit lamp, never a text symbol
  expect(a.bg).toMatch(/^url\("data:image\/svg\+xml/); expect(b.bg).toMatch(/^url\("data:image\/svg\+xml/); expect(a.bg).not.toBe(b.bg);
  for (const m of [a.bg, b.bg]) { expect(m).toMatch(/stroke\W+white/); expect(m).not.toMatch(/0a3d1e|4a0a0a/i); } // white marks (Pine, Dec 22)
  expect(await page.locator('#qdots').textContent()).toBe('');
});

test('D signal strip: Thi thử keeps answers hidden, so answered lamps are warm white, in 2 rows at most', async ({ page }) => {
  await page.locator('#go-adult').click(); await page.locator('#exam-yes').click();
  await answer(page, false); await page.locator('#q-next').click();
  await expect(page.locator('#qdots i')).toHaveCount(36);
  const bg = await page.locator('#qdots i').first().evaluate(e => [e.className, getComputedStyle(e).backgroundImage]);
  expect(bg[0]).toBe('done'); expect(bg[1]).toContain('rgb(255, 255, 255)');
  const rows = await page.locator('#qdots').evaluate(e => new Set([...e.children].map(x => x.offsetTop)).size);
  expect(rows).toBeLessThanOrEqual(2);
});

// Số cần nhớ wrong-answer pools (T-009, Pine Dec 20/22): 2 wrong values drawn from the question's pool each time.
const byId = new Map(Q.map(q => [q.id, q]));
const shown = page => page.locator('#qopts .opt .t').allTextContents();
test('pools: every Số cần nhớ question in a test shows its right number and 2 values from its pool; a reload keeps them', async ({ page }) => {
  await page.locator('#go-numsP').click();
  let fromPoolOnly = 0;
  for (let k = 0; k < 20; k++) {
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem('vndmv.quiz.v2')));
    const q = byId.get(s.ids[s.i]), opts = await shown(page);
    expect(q.pool, q.no).toBeTruthy();
    expect(opts).toContain(q.options[q.answer]);
    const wrong = opts.filter(o => o !== q.options[q.answer]);
    expect(wrong).toHaveLength(2); expect(new Set(wrong).size).toBe(2);
    for (const w of wrong) expect(q.pool, `#${q.no}`).toContain(w);
    expect([...wrong].sort()).toEqual([q.pool[s.alts[s.i][0]], q.pool[s.alts[s.i][1]]].sort()); // the saved test remembers which two
    if (wrong.some(w => !q.options.includes(w))) fromPoolOnly++;
    if (k === 3) { await page.reload(); expect(await shown(page)).toEqual(opts); }
    await answer(page, k % 3 !== 0); await page.locator('#q-next').click();
  }
  expect(fromPoolOnly).toBeGreaterThan(0); // the values are not just the old fixed choices
  // the result shows the same choices that were asked, and a retry draws new ones for the wrong questions
  await expect(page.locator('#v-result')).toBeVisible();
});

test('pools: Câu hỏi still lists each question with its own fixed choices', async ({ page }) => {
  const q = Q.find(x => x.pool);
  await tab(page, 'bank').click(); await page.locator('#b-q').fill('#' + q.no);
  await page.locator('#b-list details.ritem summary').first().click();
  for (const o of q.options) await expect(page.locator('#b-list details.ritem').first()).toContainText(o);
});

// Colour-blind support (V, Pine Dec 22): each question level has its own shape, not only its colour.
test('V: question levels differ by shape: ring, circle, triangle, square', async ({ page }) => {
  await page.locator('nav.tabs button[data-v="bank"]').click(); await page.locator('#b-gfold summary').click();
  const s = await page.locator('#b-legend .dot').evaluateAll(d => d.map(e => { const c = getComputedStyle(e); return [e.className, c.borderRadius, c.clipPath, c.backgroundColor]; }));
  const by = Object.fromEntries(s.map(x => [x[0], x]));
  expect(by['dot'][3]).toBe('rgba(0, 0, 0, 0)');            // ring: chưa làm
  expect(by['dot g'][1]).toBe('50%');                        // circle: ít sai
  expect(by['dot y'][2]).toContain('polygon');               // triangle: sai đôi khi
  expect(by['dot r'][1]).toBe('2px'); expect(by['dot r'][2]).toBe('none'); // square: hay sai
});

const ratioOf = loc => loc.evaluate(e => {
  const rgb = c => c.match(/[\d.]+/g).slice(0, 3).map(Number), lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  let bgEl = e, bg; while (bgEl && (bg = getComputedStyle(bgEl).backgroundColor).match(/rgba\(.*,\s*0\)$|transparent/)) bgEl = bgEl.parentElement;
  const a = lum(getComputedStyle(e).color), z = lum(bg || 'rgb(255,255,255)'); return (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05);
});
// Review item 24 (Dec 23): green text and icons stay easy to read in dark mode too.
test('green text and icons have at least 4.5:1 contrast, light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme }); await page.goto(PAGE);
    expect(await ratioOf(page.locator('#go-numsP .ico')), `${scheme} tile icon`).toBeGreaterThanOrEqual(4.5);
    await page.locator('#go-info2').click();
    const link = page.locator('#v-about a').first(); await expect(link).toBeVisible();
    expect(await ratioOf(link), `${scheme} link`).toBeGreaterThanOrEqual(4.5);
  }
});

// Code review, Jan 1, 2027 (5): "Theo máy" on a dark phone gets the same colours as "Tối".
test('result: the number of wrong answers is easy to read in light, dark and "Theo máy"', async ({ page }) => {
  const seen = {};
  for (const [scheme, theme] of [['light', ''], ['dark', ''], ['light', 'dark'], ['dark', 'light']]) {
    await page.emulateMedia({ colorScheme: scheme }); await page.evaluate(t => localStorage.setItem('vndmv.theme', t), theme); await page.reload();
    await page.locator('#go-rand').click(); await answer(page, false); await page.locator('#q-quit').click(); await page.locator('#quit-yes').click();
    const number = page.locator('.rgrp.bad > summary b'); expect(await ratioOf(number), `phone ${scheme}, app "${theme}"`).toBeGreaterThanOrEqual(4.5);
    (seen[theme || scheme] ||= new Set()).add(await number.evaluate(e => getComputedStyle(e).backgroundColor)); await page.locator('#h-back').click();
  }
  expect(seen.dark.size).toBe(1); expect(seen.light.size).toBe(1);
});

// Code review, Jan 1, 2027 (10): the slow-network screen takes its colours and buttons from the app's styles.
test('the slow-network screen has the colours and buttons of the app', async ({ page }) => {
  const look = (sel, type) => page.evaluate(([sel, type]) => { const b = document.querySelector(sel), c = getComputedStyle(b), r = getComputedStyle(document.body); return [r.backgroundColor, r.color, c.backgroundColor, c.borderColor, c.color, c.borderRadius, c.minHeight, c.fontWeight, type]; }, [sel, type]);
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme }); await page.goto(PAGE);
    const app = [await look('#busy-no', 'plain'), await look('#busy-yes', 'green')]; await page.goto(PAGE.replace('index.html', 'slow.html'));
    expect([await look('#sw-wait', 'plain'), await look('#sw-saved', 'green')], scheme).toEqual(app);
  }
  errors = []; // from disk this screen has no offline worker to talk to
});

// Review item 2 (Dec 23, Pine): once the test top sticks while scrolling, the header must not cover the accents above the test name (the ~ of "ngẫu").
test('scrolled test page: the test name keeps room above it for stacked accents', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 520 });
  await page.locator('#go-rand').click();
  await page.evaluate(() => { const s = document.createElement('div'); s.style.height = '1500px'; document.getElementById('v-quiz').append(s); window.scrollTo(0, 400); }); // long enough to scroll on any question
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const gap = await page.evaluate(() => { const n = document.getElementById('tname'), hd = document.querySelector('header'); return { room: n.getBoundingClientRect().top - hd.getBoundingClientRect().bottom, fs: parseFloat(getComputedStyle(n).fontSize) }; });
  expect(gap.room).toBeGreaterThanOrEqual(0.2 * gap.fs);
});

test('test-lock note: its two buttons are the same size; the green one on the right, or on top where a label doesn\'t fit beside the other (Pine, Dec 24 and 31)', async ({ page, context }) => {
  await page.goto(PAGE);
  await page.locator('#go-rand').click();
  const b = await context.newPage(); await b.goto(PAGE); await b.locator('#go-resume').click();
  await expect(page.locator('#lock-ask')).toBeVisible();
  const [here, home] = await Promise.all(['#lock-here', '#lock-home'].map(s => page.locator(s).boundingBox()));
  expect(Math.abs(here.width - home.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(here.height - home.height)).toBeLessThanOrEqual(1);
  if (Math.abs(here.y - home.y) > 1) { expect(page.viewportSize().width).toBeLessThan(760); expect(here.y).toBeLessThan(home.y); expect(Math.abs(here.x - home.x)).toBeLessThanOrEqual(1); }
  else expect(home.x).toBeLessThan(here.x);
  await b.close();
});
