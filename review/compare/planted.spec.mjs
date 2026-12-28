// Proves that the comparison notices small mistakes: 1.27.3 against copies of itself with one thing changed.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { BASE } from './base.mjs';
import { test, expect, OLD } from './both.mjs';

const html = readFileSync(join(BASE, 'index.html'), 'utf8');
const look = async b => {
  await b.shot('home'); await b.do(p => p.locator('#go-rand').click()); await b.shot('question 1');
  await b.do(p => p.locator('#qopts .opt').first().click()); await b.shot('answered');
  await b.do(p => p.locator('nav.tabs button[data-v="bank"]').click()); await b.do(p => p.locator('#m-learn').click()); await b.do(p => p.locator('#b-openall').click());
  await b.do(p => p.evaluate(() => document.querySelectorAll('#b-list details.ritem').forEach(d => { d.open = true; }))); await b.do(p => expect(p.locator('#b-list .options').last()).toBeAttached()); await b.same('Câu hỏi');
};
const PLANTS = {
  'nothing changed': [[], null],
  'one accent in a label': [['<b>Làm 20 câu ngẫu nhiên</b>', '<b>Làm 20 câu ngẫu nhiền</b>'], 'home: the page differs'],
  'a slightly other green': [['--sign:light-dark(#00653a,', '--sign:light-dark(#00663a,'], 'home: the pixels differ'],
  'one more random number': [['const shuffle = a => {', 'const shuffle = a => { Math.random();'], 'question 1: the page differs'],
  'another field in the saved test': [['instant: quiz.instant, pass: quiz.pass || null', 'instant: quiz.instant, pass: quiz.pass || 0'], 'question 1: the saved data differs in vndmv.quiz.v2'],
  'a counter that counts twice': [['x.s++; if (!ok) x.w++;', 'x.s += 2; if (!ok) x.w++;'], 'answered: the saved data differs in vndmv.stats.v2'],
  'a letter in one quote': [['sau khi đã dừng, bạn có thể đi tiếp', 'sau khi đã dừng, bạn có thể di tiếp'], 'Câu hỏi: the page differs'],
  'a line in one drawing': [['points="6,8 114,8 60,104"', 'points="6,8 114,8 60,103"'], 'Câu hỏi: the page differs'],
};
for (const [name, [plant, want]] of Object.entries(PLANTS)) test(`catches: ${name}`, async ({ open }, info) => {
  test.skip(info.project.name !== 'phone');
  if (plant.length) expect(html.split(plant[0]).length, 'the planted place exists once').toBe(2);
  const file = join(BASE, `planted-${info.workerIndex}.html`); writeFileSync(file, plant.length ? html.replace(plant[0], () => plant[1]) : html);
  try { const b = await open({}, [OLD, pathToFileURL(file).href]); if (want) await expect(look(b)).rejects.toThrow(want); else await look(b); } finally { rmSync(file); }
});
