// All questions, one by one, in a test and in Câu hỏi: words, answer, reference and picture.
import { BANK, byText } from '../../tests/lib/app.mjs';
import { test, expect } from './both.mjs';

const N = BANK.questions.length;

test('every question in one long test, then all of them open on the result page', async ({ open }) => {
  const b = await open();
  await b.do(p => p.locator('#go-custom').click()); await b.do(p => p.locator('#o-nseg [data-n="all"]').click()); await b.do(p => p.locator('#custom-yes').click());
  for (let k = 0; k < N; k++) {
    const q = byText.get(await b.first(p => p.locator('#qtext').textContent()));
    await b.do(p => p.locator(`#qopts .opt[data-oi="${k % 4 ? q.answer : (q.answer + 1) % 3}"]`).click());
    await b.same(`#${q.no}`);
    await b.do(p => p.locator('#q-next').click());
  }
  await b.do(p => p.evaluate(() => document.querySelectorAll('#r-list details').forEach(d => { d.open = true; })));
  await b.same('the result');
});

test('every question in Câu hỏi, with and without its answer', async ({ open }) => {
  const b = await open();
  const [x, y] = await b.do(p => p.evaluate(() => JSON.stringify(window.__ART))); expect(y).toBe(x);
  await b.do(p => p.locator('nav.tabs button[data-v="bank"]').click());
  const openAll = async () => { await b.do(p => p.locator('#b-openall').click()); await b.do(p => p.evaluate(() => document.querySelectorAll('#b-list details.ritem').forEach(d => { d.open = true; }))); await b.do(p => expect(p.locator('#b-list .options')).toHaveCount(N)); };
  await openAll(); await b.same('Tự kiểm tra');
  await b.do(p => p.evaluate(() => document.querySelectorAll('#b-list .options').forEach((o, i) => o.children[i % 3].click()))); await b.same('all answered');
  await b.do(p => p.locator('#m-learn').click()); await openAll(); await b.same('Xem đáp án');
  // one of each picture, pixel by pixel
  const seen = new Set(), first = BANK.questions.filter(q => q.img && !seen.has(q.img) && seen.add(q.img));
  for (const q of first) { await b.do(p => p.locator('#b-q').fill(`#${q.no}`)); await b.do(p => p.locator('#b-list details summary').first().click()); await b.shot(`picture ${q.img}`, { at: '#b-list figure.art' }); }
});
