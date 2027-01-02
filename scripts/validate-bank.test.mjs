// Proves the bank check catches each kind of mistake (no browser, no AI).
// Each case breaks one copy of the real bank and expects the validator to fail with the given message.
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const real = readFileSync(join(root, 'data/bank.json'), 'utf8');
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
    'situation mark that is not true',
    b => {
      b.questions.find(q => !q.number).situation = 'yes';
    },
    'situation must be true',
  ],
  [
    'situation mark on a Số cần nhớ question',
    b => {
      b.questions.find(q => q.number).situation = true;
    },
    'situation on a Số cần nhớ question',
  ],
  [
    'unknown picture',
    b => {
      b.questions.find(q => q.img).img = 'no-such-picture';
    },
    'is not drawn',
  ],
  [
    'shown number above lastNo',
    b => {
      b.questions[0].no = b.numbering.lastNo + 1;
    },
    'above numbering.lastNo',
  ],
  [
    'number skipped without being retired',
    b => {
      b.numbering.lastNo += 1;
    },
    'neither used nor in retiredNos',
  ],
  [
    'retired number reused',
    b => {
      b.numbering.retiredNos.push(b.questions[0].no);
    },
    'retired',
  ],
  [
    'answer that is not a choice',
    b => {
      b.questions[0].answer = 'e';
    },
    'is not one of the choices',
  ],
  [
    'choice letter used twice',
    b => {
      b.questions[0].choices[1] = 'a';
    },
    'used twice',
  ],
  [
    'DMV sample test question missing',
    b => {
      const q = b.questions.find(q => q.sources.includes('DMV1'));
      q.sources = q.sources.map(s => (s === 'DMV1' ? 'D5S' : s));
    },
    'DMV1: 9 questions tagged',
  ],
  [
    'Số cần nhớ question without a pool',
    b => {
      delete b.questions.find(q => q.number).pool;
    },
    'needs a pool',
  ],
  [
    'pool too small',
    b => {
      b.questions.find(q => q.number).pool = 3;
    },
    '4 to 7 wrong values',
  ],
  [
    'source link that is not https',
    b => {
      b.sourceUrls.WG = 'http://example.org/';
    },
    'not an https URL',
  ],
  [
    'test format that asks for too much',
    b => {
      b.testFormat.adult.passCorrect = 40;
    },
    'above the number of questions',
  ],
  [
    'handbook parts out of order',
    b => {
      b.partStarts[7] = 12;
    },
    'must be whole numbers that go up',
  ],
  [
    'DMV source missing from the list that Cài đặt shows',
    b => {
      b.dmvSources.pop();
    },
    '"D5S" is the DMV\'s, but not listed',
  ],
  [
    'a listed source that no question has',
    b => {
      b.dmvSources.push('DMV9');
    },
    'no question has the source "DMV9"',
  ],
  [
    'a link to a source that no question has',
    b => {
      b.sourceUrls.QS9 = 'https://example.org/';
    },
    'no question has the source "QS9"',
  ],
  [
    'two sources with the same link',
    b => {
      b.sourceUrls.DMV2 = b.sourceUrls.DMV1;
    },
    'two sources have the same link',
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
  breakIt(b);
  const f = join(dir, 'bank.json');
  writeFileSync(f, JSON.stringify(b));
  const r = run(f);
  if (r.status === 0 || !r.stderr.includes(want)) {
    console.error(`✘ ${name}: expected a failure mentioning "${want}"\n${r.stderr}${r.stdout}`);
    bad++;
  } else console.log(`✓ bank check catches: ${name}`);
}
if (bad) process.exit(1);
