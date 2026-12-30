// Saves made by the earlier release opened in the new build, and the other way round (going back to it).
import { byText, topicButton, ui } from '../../tests/lib/app.mjs';
import { WAS } from './base.mjs';
import { test, OLD } from './both.mjs';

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

for (const [kind, start] of Object.entries(START)) test(`a test, its settings and its result (${kind}) move from ${WAS} to the new version, and back`, async ({ open }) => {
  const [first] = (await open({}, [OLD])).sides, b = await open(), [old, now] = b.sides;
  const moved = async from => { const saves = await all(from.page); await b.do((p, s) => load(p, s.url, saves)); };
  await start(first.page); await three(first.page);
  // the save of the earlier release opened by both: the same page, question, order, picks and name
  await moved(first); await b.same('Luyện thi');
  await b.do(p => p.locator('#go-resume').click()); await b.shot('the test goes on');
  if (kind.startsWith('custom')) { await b.do(p => p.locator('#q-set').click()); await b.same('its settings'); await b.do(p => p.keyboard.press('Escape')); }
  await b.do(three); await b.same('three more answers');
  await b.do(quit); await b.same('the result');
  await moved(old); await b.shot('the result after the update');
  await b.do(p => p.locator('#r-again').click()); await b.same('Làm đề khác'); await b.do(three);

  // back: the earlier release opens what the new version saved
  await moved(now); await b.do(p => p.locator('#go-resume').click()); await b.same(`the new test in ${WAS}`);
  await b.do(three); await b.do(quit);
  await moved(now); await b.same(`the new result in ${WAS}`);
  await b.do(p => p.locator('#r-again').click()); await b.same('and Làm đề khác there');
});
