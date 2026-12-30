// Every main screen in both builds, phone and desktop, light and dark.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FIND, LANG, byText, topicButton, ui } from '../../tests/lib/app.mjs';
import { BASE } from './base.mjs';
import { test, expect } from './both.mjs';

const tab = v => p => p.locator(`nav.tabs button[data-v="${v}"]`).click();
const tap = sel => p => p.locator(sel).click();
const fill = (sel, v) => p => p.locator(sel).fill(v);
const choose = (sel, v) => p => p.locator(sel).selectOption(v);
const scroll = y => p => p.evaluate(y => scrollTo(0, y), y);
const answer = ok => async p => { const q = byText.get(await p.locator('#qtext').textContent()); await p.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % q.options.length}"]`).click(); };
const seed = rows => p => p.evaluate(rows => localStorage.setItem('vndmv.stats.v2', JSON.stringify(rows)), rows).then(() => p.reload());
const ids = [...byText.values()].map(q => q.id);
const weak = n => Object.fromEntries(ids.slice(0, n).map(id => [id, { s: 2, w: 2, l: 0, k: 0, t: 1 }]));
const unfoldStats = async p => { if (!(await p.locator('#go-stats').isVisible())) await p.locator('#home-sum summary').click(); };

for (const scheme of ['light', 'dark']) {
  test(`tests and results, ${scheme}`, async ({ open }) => {
    const b = await open({ scheme });
    const run = async (n, wrong) => { for (let k = 0; k < n; k++) { await b.do(answer(!wrong.includes(k))); await b.do(tap('#q-next')); if (k < n - 1) await b.same(`question ${k + 2}`); } };
    await b.shot('first visit', { full: true });
    await b.do(tap('#go-rand')); await b.shot('question 1');
    await b.do(tap('#q-info')); await b.shot('tags open');
    await b.do(answer(false)); await b.shot('answered wrong', { full: true });
    await b.do(tap('#qfb details.more summary')); await b.shot('reference open', { full: true });
    await b.do(scroll(260)); await b.shot('scrolled'); await b.do(scroll(0));
    await b.do(tap('#q-quit')); await b.shot('Dừng? with an answer'); await b.do(tap('#quit-no'));
    await b.do(tab('bank')); await b.shot('the saved note'); await b.do(tap('#toast-x'));
    await b.do(tab('home')); await b.shot('Luyện thi with an unfinished test');
    await b.do(tap('#go-weak')); await b.shot('Ôn câu yếu with one'); await b.do(tap('#weak-yes'));
    await b.shot('Bỏ bài đó?'); await b.do(tap('#busy-no'));
    await b.do(tap('#go-resume')); await b.do(tap('#q-next')); await b.same('question 2');
    await run(19, [3, 9]);
    await b.shot('result, passed', { full: true });
    await b.do(p => p.evaluate(() => document.querySelectorAll('#r-list details').forEach(d => { d.open = true; }))); await b.shot('result, all open', { full: true });
    await b.do(p => p.reload()); await b.same('result after a reload');
    await b.do(tap('#r-wrong')); await b.shot('Làm câu sai');
    await b.do(answer(true)); await b.do(tap('#q-next')); await b.do(tap('#q-quit')); await b.do(tap('#quit-yes'));
    await b.shot('result after Dừng', { full: true });
    await b.do(tap('#r-again')); await b.same('Làm đề khác');
    await b.do(tap('#q-quit')); await b.shot('Dừng? with no answer'); await b.do(tap('#quit-yes')); await b.shot('Luyện thi with history');

    await b.do(tap('#go-adult')); await b.shot('Thi thử box');
    await b.do(tap('#age-seg [data-age="minor"]')); await b.shot('Thi thử box, under 18'); await b.do(tap('#exam-yes'));
    await b.shot('46 questions'); await b.do(tap('#q-quit')); await b.do(tap('#quit-yes'));
    await b.do(tap('#go-adult')); await b.do(tap('#age-seg [data-age="adult"]')); await b.do(tap('#exam-yes'));
    await b.do(answer(false)); await b.shot('Thi thử, one picked'); await b.do(answer(true)); await b.do(tap('#q-next'));
    await run(35, [0, 2, 4, 6, 8, 10, 12, 14, 16]);
    await b.shot('Thi thử result, failed', { full: true });
    await b.do(tap('#h-back')); await b.same('Luyện thi after a result');
  });

  test(`Tự tạo đề and Ôn câu yếu, ${scheme}`, async ({ open }) => {
    const b = await open({ scheme });
    await b.do(tap('#go-weak')); await b.shot('no câu yếu'); await b.do(tap('#weak-no'));
    await b.do(tap('#go-custom')); await b.shot('defaults');
    await b.do(p => topicButton(p, '#o-topics', ui('topics.insurance')).click()); await b.shot('a small topic');
    await b.do(p => p.locator('label:has(#common)').click()); await b.do(p => p.locator('label:has(#o-nums)').click()); await b.shot('nothing or little fits');
    await b.do(tap('#o-reset')); await b.same('defaults again');
    await b.do(p => topicButton(p, '#o-topics', ui('topics.speed')).click()); await b.do(p => topicButton(p, '#o-topics', ui('topics.freeway')).click());
    await b.do(fill('#n', '150')); await b.shot('too few'); await b.do(tap('#o-nseg [data-n="all"]')); await b.do(tap('#o-inst-n')); await b.shot('all, answers at the end');
    await b.do(tap('#custom-yes')); await b.do(tap('#q-set')); await b.shot('settings of the test');
    await b.do(answer(true)); await b.do(p => p.reload()); await b.same('after a reload'); await b.do(tap('#q-set')); await b.same('settings after a reload');
    await b.do(p => p.keyboard.press('Escape')); await b.do(tap('#q-next')); await b.do(answer(false)); await b.do(tap('#q-quit')); await b.do(tap('#quit-yes'));
    await b.shot('its result', { full: true }); await b.do(tap('#r-again')); await b.do(tap('#q-set')); await b.same('Làm đề khác from chosen topics');
    await b.do(tab('home')); await b.do(tap('#go-custom')); await b.do(tap('#o-nseg [data-n="all"]')); await b.do(tap('#custom-yes')); await b.do(tap('#busy-yes'));
    for (let k = 0; k < 6; k++) { await b.do(answer(k % 3 !== 0)); await b.do(tap('#q-next')); }
    await b.shot('a long test with its bar'); await b.do(tap('#q-set')); await b.shot('settings, all topics');
    await b.do(p => p.evaluate(() => localStorage.clear())); await b.do(p => p.goto('about:blank')); await b.do((p, s) => p.goto(s.url));
    await b.do(seed(weak(120))); await b.shot('Luyện thi with many câu yếu', { full: true });
    await b.do(tap('#go-weak')); await b.shot('many câu yếu');
    await b.do(p => p.locator('#weak-seg button').last().click()); await b.do(fill('#weak-n', '5')); await b.shot('own count'); await b.do(tap('#weak-yes'));
    await b.shot('Ôn 5 câu yếu'); for (let k = 0; k < 5; k++) { await b.do(answer(k === 1)); await b.do(tap('#q-next')); }
    await b.shot('result, failed', { full: true });
  });

  test(`Câu hỏi, Số cần nhớ, Thống kê, Cài đặt, ${scheme}`, async ({ open }) => {
    const b = await open({ scheme });
    await b.do(tab('bank')); await b.shot('Câu hỏi, folded', { full: true });
    await b.do(tap('#b-gfold summary')); await b.shot('Ghi chú open'); await b.do(tap('#b-ftoggle')); await b.shot('filters, no history');
    await b.do(p => p.locator('#b-list .tgt').nth(3).click()); await b.shot('one topic open', { full: true });
    await b.do(tap('#b-tdet summary')); await b.shot('topics to pick'); for (const k of [2, 5, 6, 9]) await b.do(p => p.locator('#b-topics button').nth(k).click()); await b.same('four topics');
    await b.do(tap('#b-tdet summary')); await b.shot('four topics picked');
    for (const f of ['img', 'hot', 'dmv', 'scene']) { await b.do(tap(`[data-f="${f}"]`)); await b.same(`filter ${f}`); } await b.shot('filters on');
    await b.do(tap('#b-reset')); await b.same('filters cleared');
    for (const f of ['img', 'hot', 'dmv', 'scene']) { await b.do(tap(`[data-f="${f}"]`)); await b.same(`only ${f}`); await b.do(tap(`[data-f="${f}"]`)); }
    for (const s of ['unseen', 'freq', 'id']) { await b.do(choose('#b-sort', s)); await b.same(`sort ${s}`); } await b.do(choose('#b-sort', 'freq')); await b.shot('sorted'); await b.do(choose('#b-sort', 'id'));
    for (const w of [FIND.rare, FIND.common, '#59', 'zzzz']) { await b.do(fill('#b-q', w)); await b.shot(`search ${w}`); } await b.do(fill('#b-q', '#59'));
    await b.do(p => p.locator('#b-list details summary').first().click()); await b.shot('an open question');
    await b.do(p => p.locator('#b-list .opt').first().click()); await b.shot('and its answer', { full: true }); await b.do(tap('#m-learn')); await b.do(tap('#b-reset')); await b.same('Xem đáp án');
    await b.do(tap('#b-openall')); await b.shot('all topics open'); await b.do(tap('#b-closeall')); await b.same('all topics closed');
    await b.do(tab('nums')); await b.shot('Số cần nhớ', { full: true });
    await b.do(tab('home')); await b.do(tap('#go-info2')); await b.do(p => p.evaluate(() => document.querySelectorAll('#v-about details').forEach(d => { d.open = true; }))); await b.shot('Cài đặt & Thông tin', { full: true });
    for (const t of ['dark', 'light', '']) { await b.do(tap(`[data-th="${t}"]`)); await b.shot(`theme "${t}"`); } await b.do(tap('#go-theme')); await b.shot('the other theme'); await b.do(tap('#go-theme'));

    // green, never wrong; then a mixed history
    await b.do(seed({ [ids[0]]: { s: 1, w: 0, l: 1, k: 1, t: 1 } })); await b.do(tab('bank')); await b.do(tap('#b-ftoggle')); await b.shot('filters, never wrong');
    const mixed = {}; ids.forEach((id, i) => { if (i % 3) mixed[id] = { s: 1 + i % 9, w: i % 5 > 2 ? Math.min(1 + i % 9, i % 4) : 0, l: i % 2, k: i % 4, t: 1 }; });
    await b.do(seed(mixed)); await b.do(tab('bank')); await b.do(tap('#b-ftoggle'));
    await b.do(tap('[data-f="weak"]')); await b.shot('Hay sai'); await b.do(tap('[data-f="weak"]')); await b.do(choose('#b-sort', 'hard')); await b.shot('Sai nhiều nhất', { full: true });
    await b.do(tab('home')); await b.do(unfoldStats); await b.shot('Tiến độ open'); await b.do(tap('#go-stats')); await b.shot('Thống kê', { full: true });
    await b.do(tap('#v-stats details summary')); await b.shot('Xem từng câu', { full: true });
    for (const f of ['wrong', 'all', 'seen']) for (const s of ['id', 'seen', 'streak', 'rate']) { await b.do(choose('#s-filter', f)); await b.do(choose('#s-sort', s)); await b.same(`Thống kê ${f} ${s}`); }
    await b.do(p => p.locator('#s-body .srow').nth(4).click()); await b.shot('from Thống kê to a question');
    await b.do(p => p.goBack()); await b.do(tap('#s-reset')); await b.shot('Xóa thống kê?'); await b.do(tap('#s-yes')); await b.shot('Thống kê, empty', { full: true });
  });

  test(`many tabs and the slow-network screen, ${scheme}`, async ({ open }) => {
    const b = await open({ scheme });
    await b.do(tap('#go-rand')); await b.do(answer(false));
    const second = await Promise.all(b.sides.map(s => s.tab())); for (const p of second) await p.locator('#go-resume').click();
    await b.do(p => expect(p.locator('#lock-ask')).toBeVisible()); await b.shot('the many-tabs note');
    for (const p of second) { await p.locator('#q-next').click(); await answer(true)(p); }
    await b.do(tap('#lock-here')); await b.shot('the test back in this tab'); await b.do(tab('home')); await b.same('Luyện thi');
    for (const p of second) await p.close();

    const servers = [], urls = [];
    for (const [dir, at] of [[BASE, `${LANG}/`], ['dist', `${LANG}/`]]) {
      const s = { slow: false }; servers.push(s);
      s.server = createServer((req, res) => {
        const f = req.url.split('?')[0].replace(/^\/app\//, '').replace(/(^|\/)$/, '$1index.html'); let body; try { body = readFileSync(resolve(dir, f)); } catch { res.writeHead(404); return res.end(); }
        if (s.slow && f === 'version.json') body = JSON.stringify({ fp: 'a-newer-one', pages: { [LANG]: 'a-newer-one' } });
        const send = () => { res.writeHead(200, { 'content-type': { html: 'text/html; charset=utf-8', js: 'text/javascript', svg: 'image/svg+xml' }[f.split('.').pop()] || 'application/octet-stream' }); res.end(body); };
        if (s.slow && f === `${at}index.html`) setTimeout(send, 20000); else send();
      });
      await new Promise(r => s.server.listen(0, 'localhost', r)); urls.push(`http://localhost:${s.server.address().port}/app/${at}`);
    }
    try {
      const w = await open({ scheme }, urls);
      await w.do(p => p.evaluate(() => navigator.serviceWorker.ready.then(() => true))); await w.do(p => p.reload()); await w.do(p => p.waitForFunction(() => !!navigator.serviceWorker.controller));
      await w.same('served over http');
      for (const s of servers) s.slow = true;
      await w.do(p => { p.reload().catch(() => {}); return p.locator('#sw-slow').waitFor({ timeout: 15000 }); });
      const [x, y] = await w.do(p => p.evaluate(() => (document.head.innerHTML + document.body.innerHTML).replace(/id="sw-n">\d/, 'id="sw-n">').replaceAll('../fonts/', 'fonts/').replace(/\s+/g, '')));
      expect(y).toBe(x);
    } finally { for (const s of servers) { s.server.closeAllConnections(); s.server.close(); } }
  });
}
