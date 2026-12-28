// Proves the bank check catches each kind of mistake (no browser, no AI).
// Each case breaks one copy of the real bank and expects the validator to fail with the given message.
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { joinBank, readData } from './lib/bank.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = readData('vi'),
  real = JSON.stringify({ bank: joinBank(data), numbering: data.bank.numbering });
const dir = mkdtempSync(join(tmpdir(), 'bank-'));
const run = (...file) =>
  spawnSync(process.execPath, [join(root, 'scripts/validate-bank.mjs'), ...file], { encoding: 'utf8' });

const cases = [
  [
    'duplicate hidden id',
    b => {
      b.questions[1].id = b.questions[0].id;
    },
    'duplicate id',
  ],
  [
    'hidden id in wrong format',
    b => {
      b.questions[0].id = 59;
    },
    'hidden key',
  ],
  [
    'shown number used twice',
    b => {
      b.questions[1].no = b.questions[0].no;
    },
    'used twice',
  ],
  [
    'shown number missing',
    b => {
      delete b.questions[0].no;
    },
    'whole number',
  ],
  [
    'shown number above lastNo',
    (b, n) => {
      b.questions[0].no = n.lastNo + 1;
    },
    'above numbering.lastNo',
  ],
  [
    'number skipped without being retired',
    (b, n) => {
      n.lastNo += 1;
    },
    'neither used nor in retiredNos',
  ],
  [
    'text points to a number that does not exist',
    b => {
      b.questions[0].explain += ' (#999)';
    },
    'which is not another question',
  ],
  [
    'retired number reused',
    (b, n) => {
      n.retiredNos.push(b.questions[0].no);
    },
    'retired',
  ],
  [
    'right answer gives itself away by length',
    b => {
      const q = b.questions[0];
      q.options = q.options.map((o, i) => (i === q.answer ? o + ' '.repeat(0) + 'x'.repeat(120) : 'ngắn'));
    },
    'much longer',
  ],
  [
    'answer out of range',
    b => {
      b.questions[0].answer = 9;
    },
    'answer index',
  ],
  [
    'same question twice',
    b => {
      b.questions[1].q = b.questions[0].q;
    },
    'same question text',
  ],
  [
    'reference quote on another page',
    b => {
      const q = b.questions.find(q => q.ref.page === 41);
      q.ref.page = 42;
    },
    'is not on page 42',
  ],
  [
    'reference without quote',
    b => {
      delete b.questions[0].ref.quote;
    },
    'needs a quote',
  ],
  [
    'reference page outside the handbook',
    b => {
      b.questions[0].ref.page = 500;
    },
    'is not a page of the handbook',
  ],
  [
    'reference part does not match its page',
    b => {
      const q = b.questions.find(q => q.ref.page === 41);
      q.ref.part = 'Phần 6 – x';
    },
    'is in Phần 7',
  ],
  [
    'DMV sample test question missing',
    b => {
      const q = b.questions.find(q => q.sources.includes('DMV1'));
      q.sources = q.sources.filter(s => s !== 'DMV1').concat('HB');
      q.sourceCount = q.sources.filter(s => s !== 'HB').length;
      q.official = q.sources.some(s => /^DMV\\d$/.test(s) || s === 'D5S');
      q.hot = q.official;
    },
    'DMV1: 9 questions tagged',
  ],
  [
    'Thường gặp label that breaks the rule',
    b => {
      b.questions.find(q => !q.hot).hot = true;
    },
    'Thường gặp rule',
  ],
  [
    'age tag that is not adult or minor',
    b => {
      b.questions[0].age = 'teen';
    },
    'must be adult or minor',
  ],
  [
    'number in Số cần nhớ not asked by its question',
    b => {
      b.questions.find(q => q.fact).fact.value = '999 feet';
    },
    'is not in the right answer',
  ],
  [
    'Số cần nhớ question without a pool',
    b => {
      delete b.questions.find(q => q.fact).pool;
    },
    'needs a pool',
  ],
  [
    'pool holds the right answer',
    b => {
      const q = b.questions.find(q => q.fact);
      q.pool[0] = q.options[q.answer];
    },
    'holds the right answer',
  ],
  [
    'pool too small',
    b => {
      const q = b.questions.find(q => q.fact);
      q.pool = q.pool.slice(0, 3);
    },
    'wrong values (4 to 7)',
  ],
  [
    'pool repeats a value',
    b => {
      const q = b.questions.find(q => q.fact);
      q.pool[1] = q.pool[0];
    },
    'repeats',
  ],
  [
    'pool value in another form',
    b => {
      const q = b.questions.find(q => q.fact && q.pool[0].endsWith('feet'));
      q.pool[0] = q.pool[0].replace('feet', 'mét');
    },
    'is not in the form',
  ],
  [
    'topic without a name',
    b => {
      b.questions[0].topic = 'tolls';
    },
    'has no name in ui.json',
  ],
  [
    'unknown picture',
    b => {
      b.questions.find(q => q.img).img = 'no-such-picture';
    },
    'is not drawn',
  ],
];

let bad = 0;
const ok = run();
if (ok.status !== 0) {
  console.error('real bank should pass:\n' + ok.stderr);
  bad++;
}
for (const [name, breakIt, want] of cases) {
  const b = JSON.parse(real);
  breakIt(b.bank, b.numbering);
  const f = join(dir, 'bank.json');
  writeFileSync(f, JSON.stringify(b));
  const r = run(f);
  if (r.status === 0 || !r.stderr.includes(want)) {
    console.error(`✘ ${name}: expected a failure mentioning "${want}"\n${r.stderr}${r.stdout}`);
    bad++;
  } else console.log(`✓ bank check catches: ${name}`);
}
if (bad) process.exit(1);
