// "Loại câu hỏi": one filter on Câu hỏi and in Tự tạo đề (docs/BEHAVIOR.md), and how topics fold while something is filtered.
import { test, expect } from '@playwright/test';
import { PAGE, BANK, FIND, byText, topicButton, ui } from './lib/app.mjs';

const Q = BANK.questions, T = [...new Set(Q.map(q => q.topic))];
let errors;
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); await page.goto(PAGE); });
test.afterEach(() => { expect(errors, 'no script errors on the page').toEqual([]); });

// Wrong answers for some questions of every kind, so "Hay sai" goes with each of them; and enough right ones not to be weak.
const WEAK = new Set(Q.filter((q, i) => i % 3 === 0).map(q => q.id));
const STATS = Object.fromEntries(Q.filter((q, i) => i % 3 < 2).map(q => [q.id, WEAK.has(q.id) ? { s: 3, w: 2, l: 0, k: 0, t: 1 } : { s: 2, w: 0, l: 1, k: 2, t: 1 }]));
const KINDS = {
  img: [ui('bank.withPicture'), q => !!q.img],
  common: [ui('bank.common'), q => q.hot],
  nums: [ui('bank.withNumber'), q => !!q.fact],
  weak: [ui('level.weak'), q => WEAK.has(q.id)],
  dmv: [ui('bank.dmvSample'), q => q.official],
  situation: [ui('bank.situation'), q => !!q.situation],
};
const KEYS = Object.keys(KINDS);
const seed = async (page, stats) => { await page.evaluate(s => localStorage.setItem('vndmv.stats.v2', JSON.stringify(s)), stats); await page.reload(); };
const bank = async page => { await page.locator('nav.tabs button[data-v="bank"]').click(); if (!(await page.locator('#b-filters').isVisible())) await page.locator('#b-ftoggle').click(); };
const chip = (page, box, k) => page.locator(`#${box}-kinds [data-f="${k}"]`);
const pressed = (page, box) => page.locator(`#${box}-kinds [aria-pressed="true"]`).evaluateAll(b => b.map(x => x.dataset.f));
const listed = page => page.locator('#b-list .qid').evaluateAll(e => e.map(x => +x.textContent.slice(1)).sort((a, b) => a - b));
const saved = (page, part) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), { quiz: 'vndmv.quiz.v2', setup: 'vndmv.setup.v1' }[part]);
const matchLine = n => (n ? ui('custom.match', { n }) : ui('custom.noMatch'));

test('the same six kinds in the same order in both places, all off at the start, one name each', async ({ page }) => {
  await bank(page); await expect(page.locator('#b-kinds button')).toHaveText(KEYS.map(k => KINDS[k][0])); expect(await pressed(page, 'b')).toEqual([]);
  await page.locator('nav.tabs button[data-v="home"]').click(); await page.locator('#go-custom').click();
  await expect(page.locator('#o-kinds button')).toHaveText(KEYS.map(k => KINDS[k][0])); expect(await pressed(page, 'o')).toEqual([]);
  await expect(page.locator('#o-klab')).toHaveText(ui('bank.kind')); await expect(page.locator('#custom-ask input[type="checkbox"]')).toHaveCount(0);
});

test('every kind, every two kinds, and a kind with a topic find the same questions in Câu hỏi and in Tự tạo đề', async ({ page }) => {
  test.setTimeout(90000); await seed(page, STATS);
  const sets = KEYS.flatMap((a, i) => [[a], ...KEYS.slice(i + 1).map(b => [a, b])]), want = (keys, topic) => Q.filter(q => (!topic || q.topic === topic) && keys.every(k => KINDS[k][1](q))).map(q => q.no).sort((a, b) => a - b);
  for (const k of KEYS) expect(want([k]).length, k).toBeGreaterThan(0); expect(want(['img', 'nums']), 'the pair that nothing fits').toEqual([]);
  await bank(page);
  for (const keys of sets) { for (const k of keys) await chip(page, 'b', k).click(); expect(await listed(page), keys.join(' + ')).toEqual(want(keys)); for (const k of keys) await chip(page, 'b', k).click(); }
  await page.locator('#b-tdet summary').click(); await topicButton(page, '#b-topics', T[0]).click(); await chip(page, 'b', 'common').click(); expect(await listed(page)).toEqual(want(['common'], T[0]));
  await page.locator('nav.tabs button[data-v="home"]').click(); await page.locator('#go-custom').click();
  for (const keys of sets) { for (const k of keys) await chip(page, 'o', k).click(); await expect(page.locator('#o-tcount'), keys.join(' + ')).toHaveText(matchLine(want(keys).length)); for (const k of keys) await chip(page, 'o', k).click(); }
  await topicButton(page, '#o-topics', T[0]).click(); await chip(page, 'o', 'common').click(); await expect(page.locator('#o-tcount')).toHaveText(matchLine(want(['common'], T[0]).length));
});

for (const keys of [...KEYS.map(k => [k]), ['common', 'nums']]) test(`Tự tạo đề with ${keys.join(' + ')}: the test holds those questions and no others`, async ({ page }) => {
  await seed(page, STATS); await page.locator('#go-custom').click();
  for (const k of keys) await chip(page, 'o', k).click(); await page.locator('#o-nseg [data-n="all"]').click(); await page.locator('#custom-yes').click();
  const want = Q.filter(q => keys.every(k => KINDS[k][1](q))).map(q => q.id).sort();
  expect((await saved(page, 'quiz')).ids.sort()).toEqual(want);
  const { c } = await saved(page, 'setup'); expect(KEYS.filter(k => c[k])).toEqual(KEYS.filter(k => keys.includes(k)));
});

test('a chosen kind is bolder but no wider: the others stay in place, on Câu hỏi and in Tự tạo đề', async ({ page }) => {
  await seed(page, STATS); const places = box => page.locator(`#${box}-kinds button`).evaluateAll(b => b.map(x => { const r = x.getBoundingClientRect(), p = x.parentElement.getBoundingClientRect(); return [r.left - p.left, r.top - p.top, r.width].map(v => Math.round(v * 10) / 10).join(' '); }));
  const same = async box => { const before = await places(box); for (const k of KEYS) { await chip(page, box, k).click(); expect(await places(box), k).toEqual(before); } };
  await page.locator('#go-custom').click(); await same('o'); await page.locator('#custom-no').click(); await bank(page); await same('b');
});

test('nothing fits: the box says so and Bắt đầu is gray; Về mặc định turns the kinds off too', async ({ page }) => {
  await page.locator('#go-custom').click(); await chip(page, 'o', 'img').click(); await chip(page, 'o', 'nums').click();
  await expect(page.locator('#o-tcount')).toHaveText(ui('custom.noMatch')); await expect(page.locator('#custom-yes')).toBeDisabled(); await expect(page.locator('#custom-yes')).toHaveText(ui('common.start'));
  await page.locator('#o-reset').click(); expect(await pressed(page, 'o')).toEqual([]);
  await expect(page.locator('#custom-yes')).toHaveText(ui('custom.startCount', { n: 20 })); await expect(page.locator('#o-reset')).toBeHidden();
});

test('"Hay sai" in Tự tạo đề is gray, with the fitting hint, until there is a wrong answer', async ({ page }) => {
  const hint = page.locator('#o-nohist'), open = async () => { await page.locator('#go-custom').click(); };
  await open(); await expect(chip(page, 'o', 'weak')).toBeDisabled(); await expect(hint).toHaveText(ui('custom.needAnswer')); await expect(hint).toBeVisible();
  await seed(page, { [Q[0].id]: { s: 1, w: 0, l: 1, k: 1, t: 1 } }); await open(); await expect(chip(page, 'o', 'weak')).toBeDisabled(); await expect(hint).toHaveText(ui('custom.needWrong'));
  await seed(page, { [Q[0].id]: { s: 1, w: 1, l: 0, k: 0, t: 1 } }); await open(); await expect(hint).toBeHidden(); await chip(page, 'o', 'weak').click(); await expect(page.locator('#o-tcount')).toHaveText(matchLine(1));
});

test('Làm đề khác with "Hay sai" when none is left: Tự tạo đề opens with the same choices and says nothing fits', async ({ page }) => {
  const q = Q.find(x => x.topic === T[1]);
  await seed(page, { [q.id]: { s: 5, w: 1, l: 1, k: 1, t: 1 } }); // one more right answer takes it out of câu yếu
  await page.locator('#go-custom').click(); await chip(page, 'o', 'weak').click(); await topicButton(page, '#o-topics', T[1]).click(); await page.locator('#n').fill('7'); await page.locator('#custom-yes').click();
  await expect(page.locator('#qtext')).toHaveText(q.q); await page.locator(`#qopts .opt[data-oi="${byText.get(q.q).answer}"]`).click(); await page.locator('#q-next').click();
  await page.locator('#r-again').click(); await expect(page.locator('#custom-ask')).toBeVisible();
  expect(await pressed(page, 'o')).toEqual(['weak']); await expect(page.locator('#o-topics button[aria-pressed="true"]')).toHaveText([T[1]]); await expect(page.locator('#n')).toHaveValue('7');
  await expect(page.locator('#o-tcount')).toHaveText(ui('custom.noMatch')); await expect(page.locator('#custom-yes')).toBeDisabled();
  await chip(page, 'o', 'weak').click(); await page.locator('#custom-yes').click(); await expect(page.locator('#qpos')).toHaveText(ui('test.position', { i: 1, n: 7 }));
});

test('stats cleared in another tab while Tự tạo đề is open: its numbers stay, and Bắt đầu with nothing left opens the box again', async ({ page, context }) => {
  await seed(page, { [Q[0].id]: { s: 1, w: 1, l: 0, k: 0, t: 1 } }); await page.locator('#go-custom').click(); await chip(page, 'o', 'weak').click();
  const b = await context.newPage(); await b.goto(PAGE); await b.locator('nav.tabs button[data-v="home"]').click(); if (!(await b.locator('#go-stats').isVisible())) await b.locator('#home-sum summary').click(); await b.locator('#go-stats').click(); await b.locator('#s-reset').click(); await b.locator('#clear-yes').click();
  await expect(page.locator('#home-sum')).toContainText(ui('home.noHistory')); // this tab knows
  await expect(page.locator('#o-tcount')).toHaveText(matchLine(1)); expect(await pressed(page, 'o')).toEqual(['weak']);
  await page.locator('#custom-yes').click(); await expect(page.locator('#custom-ask')).toBeVisible(); await expect(page.locator('#v-quiz')).toBeHidden();
  await expect(chip(page, 'o', 'weak')).toBeDisabled(); await expect(page.locator('#o-nohist')).toHaveText(ui('custom.needAnswer')); // nothing answered any more, as in a new box
});

// Folding (Pine, Dec 31): Thu gọn tất cả leaves only the topics, Mở tất cả lists every question with its details closed.
const FILTERS = {
  'no filter': async () => {},
  'a search': page => page.locator('#b-q').fill(FIND.common),
  'a kind': page => chip(page, 'b', 'common').click(),
  'topics': async page => { await page.locator('#b-tdet summary').click(); for (const t of [T[0], T[2]]) await topicButton(page, '#b-topics', t).click(); await page.locator('#b-tdet summary').click(); },
};
for (const [name, filter] of Object.entries(FILTERS)) test(`Thu gọn tất cả and Mở tất cả with ${name}, also after the list is drawn again`, async ({ page }) => {
  await bank(page); await filter(page);
  const heads = page.locator('#b-list .tgt'), rows = page.locator('#b-list details.ritem:visible'), all = await page.locator('#b-list details.ritem').count(), topics = await heads.count(), redraw = async () => { await page.locator('#m-learn').click(); await page.locator('#m-test').click(); };
  expect(topics).toBeGreaterThan(1); await expect(rows).toHaveCount(name === 'no filter' ? 0 : all); // a search or filter opens the topics with matches (Pine, Dec 23)
  await page.locator('#b-openall').click(); await expect(rows).toHaveCount(all); await rows.first().locator('summary').click(); await expect(page.locator('#b-list details.ritem[open]')).toHaveCount(1);
  await page.locator('#b-openall').click(); await expect(rows).toHaveCount(all); await expect(page.locator('#b-list details.ritem[open]')).toHaveCount(0);
  await page.locator('#b-closeall').click(); await expect(rows).toHaveCount(0); await expect(page.locator('#b-list .tgt:visible')).toHaveCount(topics); await redraw(); await expect(rows).toHaveCount(0);
  await heads.first().click(); const one = await rows.count(); expect(one).toBeGreaterThan(0); await redraw(); await expect(rows).toHaveCount(one); // one opened by hand stays open
  await page.locator('#b-openall').click(); await heads.first().click(); await expect(rows).toHaveCount(all - one); await redraw(); await expect(rows).toHaveCount(all - one); // and one folded by hand stays folded
});

test('a new search or filter opens its topics again; Hiện toàn bộ câu hỏi brings the topics back as they were before', async ({ page }) => {
  await bank(page); const heads = page.locator('#b-list .tgt'), open = () => page.locator('#b-list .tgt[aria-expanded="true"]').evaluateAll(b => b.map(x => x.closest('section').dataset.topic)), folded = page.locator('#b-list .tgt[aria-expanded="false"]');
  await heads.nth(2).click(); const before = await open(); expect(before).toHaveLength(1);
  await chip(page, 'b', 'common').click(); await expect(folded).toHaveCount(0); await page.locator('#b-closeall').click(); expect(await open()).toEqual([]);
  await chip(page, 'b', 'dmv').click(); await expect(folded).toHaveCount(0); await page.locator('#b-closeall').click();
  await page.locator('#b-q').fill(FIND.common); await expect(folded).toHaveCount(0); await page.locator('#b-closeall').click();
  await page.locator('#b-reset').click(); expect(await open()).toEqual(before);
  await chip(page, 'b', 'common').click(); await expect(folded).toHaveCount(0); // the same filter again is a new one
});

test('one picture icon for every picture: in the list, in Ghi chú and under the picture; the pencil only on "Chọn"', async ({ page }) => {
  await bank(page); await chip(page, 'b', 'img').click();
  const uses = s => page.locator(s).evaluateAll(u => [...new Set(u.map(x => x.getAttribute('href')))]);
  expect(await uses('#b-list .qmeta use')).toEqual(['#i-img']); await expect(page.locator('#b-list .qmeta')).toHaveCount(Q.filter(q => q.img).length);
  expect(await uses('#b-gfold use')).toEqual(['#i-img', '#i-chev']); await page.locator('#b-gfold summary').click(); await expect(page.locator('#b-legend')).toContainText(ui('bank.legendPicture'));
  for (const [kind, text] of [['scene', ui('art.caption.scene')], ['sign', ui('art.caption.sign')]]) {
    await page.locator('#b-q').fill(`#${Q.find(q => q.imgKind === kind).no}`); await page.locator('#b-list details summary').first().click();
    await expect(page.locator('#b-list figcaption')).toHaveText(text); expect(await uses('#b-list figcaption use')).toEqual(['#i-img']);
  }
  expect(await page.locator('use[href="#i-pen"]').evaluateAll(u => u.map(x => x.closest('.tedit') !== null))).toEqual([true]);
});
