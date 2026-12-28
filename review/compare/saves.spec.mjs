// Saves made by 1.27.3 opened in the new build, and the other way round (going back to 1.27.3).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { byText, topicButton, ui } from '../../tests/lib/app.mjs';
import { test, expect, OLD } from './both.mjs';

const SAMPLES = JSON.parse(readFileSync(resolve('tests/saves/format-1.json'), 'utf8'));
const KEYS = { quiz: 'vndmv.quiz.v2', setup: 'vndmv.setup.v1', result: 'vndmv.result.v1' };
const answer = async (p, ok) => { const q = byText.get(await p.locator('#qtext').textContent()); await p.locator(`#qopts .opt[data-oi="${ok ? q.answer : (q.answer + 1) % q.options.length}"]`).click(); };
const three = async p => { for (const ok of [true, false, true]) { await answer(p, ok); await p.locator('#q-next').click(); } };
const quit = async p => { await p.locator('#q-quit').click(); await p.locator('#quit-yes').click(); };
const box = async (p, ...topics) => { await p.locator('#go-custom').click(); for (const k of topics) await topicButton(p, '#o-topics', ui(`topics.${k}`)).click(); await p.locator('#o-inst-n').click(); await p.locator('#custom-yes').click(); };
const START = {
  rand: p => p.locator('#go-rand').click(),
  nums: p => p.locator('#go-numsP').click(),
  weak: async p => { for (let k = 0; k < 2; k++) { await p.locator('#go-rand').click(); for (let i = 0; i < 6; i++) { await answer(p, false); await p.locator('#q-next').click(); } await quit(p); await p.locator('#h-back').click(); } await p.locator('#go-weak').click(); await p.locator('#weak-yes').click(); },
  adult: async p => { await p.locator('#go-adult').click(); await p.locator('#exam-yes').click(); },
  minor: async p => { await p.locator('#go-adult').click(); await p.locator('#age-seg [data-age="minor"]').click(); await p.locator('#exam-yes').click(); },
  custom: p => box(p, 'freeway', 'speed'),
  customAll: p => box(p),
  wrong: async p => { await p.locator('#go-rand').click(); for (let i = 0; i < 9; i++) { await answer(p, i > 7); await p.locator('#q-next').click(); } await quit(p); await p.locator('#r-wrong').click(); },
};
const all = p => p.evaluate(() => JSON.stringify(localStorage));
const load = async (p, url, saves) => { await p.evaluate(s => { localStorage.clear(); for (const [k, v] of Object.entries(JSON.parse(s))) localStorage.setItem(k, v); }, saves); await p.goto('about:blank'); await p.goto(url); };
const shape = o => (o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, shape(o[k])])) : 0);

for (const [kind, start] of Object.entries(START)) test(`a test, its settings and its result (${kind}) move from 1.27.3 to the new version, and back`, async ({ open }) => {
  const [first] = (await open({}, [OLD])).sides, b = await open(), [old, now] = b.sides;
  await start(first.page); await three(first.page);
  // 1.27.3's save opened by both: the same page, question, order, picks and name
  let saves = await all(first.page);
  const kept = JSON.parse(saves), sample = SAMPLES.tests[kind];
  if (sample) for (const part of ['quiz', 'setup']) expect(shape(JSON.parse(kept[KEYS[part]])), `the sample of ${part} has the form 1.27.3 saves`).toEqual(shape(sample[part]));
  await b.do((p, s) => load(p, s.url, saves)); await b.same('Luyện thi');
  await b.do(p => p.locator('#go-resume').click()); await b.shot('the test goes on');
  if (kind.startsWith('custom')) { await b.do(p => p.locator('#q-set').click()); await b.same('its settings'); await b.do(p => p.keyboard.press('Escape')); }
  await b.do(three); await b.same('three more answers');
  await b.do(quit); await b.same('the result');
  saves = await all(old.page); expect(shape(JSON.parse(JSON.parse(saves)[KEYS.result]))).toEqual(shape(SAMPLES.results.custom.result));
  await b.do((p, s) => load(p, s.url, saves)); await b.shot('the result after the update');
  await b.do(p => p.locator('#r-again').click()); await b.same('Làm đề khác'); await b.do(three);

  // Back: 1.27.3 opens what the new version saved. The gaps we know: no (i), no name on a result, no Làm đề khác from topics chosen in the new version.
  saves = await all(now.page);
  await b.do((p, s) => load(p, s.url, saves)); await b.do(p => p.locator('#go-resume').click());
  await b.do(p => p.evaluate(() => { document.getElementById('q-set').className = ''; document.getElementById('q-setinfo').replaceChildren(); }));
  await b.same('the new test in 1.27.3', { saved: false });
  await b.do(three); await b.do(quit); saves = await all(now.page);
  await b.do((p, s) => load(p, s.url, saves));
  const [x, y] = await b.do(p => p.evaluate(() => { const n = document.querySelector('#r-head .rname'), name = n.textContent; n.textContent = ''; return name; }));
  expect(x).toBe(''); expect(y).not.toBe('');
  await b.same('the new result in 1.27.3', { saved: false });
  await b.do(p => p.locator('#r-again').click()); await b.same('and Làm đề khác there', { saved: false }); // its settings are still 1.27.3's: a part is saved in the new form only when it changes
  if (kind !== 'custom') return;
  await now.page.locator('#h-back').click(); await box(now.page, 'freeway', 'speed'); await now.page.locator('#busy-yes').click(); await three(now.page); await quit(now.page);
  await load(old.page, OLD, await all(now.page)); await old.page.locator('#r-again').click(); await expect(old.page.locator('#v-result')).toBeVisible(); // settings saved by the new version: the gap
});
