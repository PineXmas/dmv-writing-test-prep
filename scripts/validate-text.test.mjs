// Proves the text check catches each kind of mistake (no browser, no AI): breaks one copy of the data and expects a
// failure.
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const partial = process.argv.includes('--partial') ? ['--partial'] : [];
const run = dir =>
  spawnSync(process.execPath, [join(root, 'scripts/validate-text.mjs'), dir, ...partial], { encoding: 'utf8' });
const copy = () => {
  const d = mkdtempSync(join(tmpdir(), 'text-'));
  cpSync(join(root, 'data'), d, { recursive: true, filter: f => !f.endsWith('.pdf') });
  return d;
};
const ID = { q73: 'q-c13918', q3: 'q-41f78e' };

const Q = l => `locales/${l}/questions.json`,
  UI = l => `locales/${l}/ui.json`;
const cases = [
  [
    'a question without English text',
    Q('en'),
    t => {
      delete t[ID.q3];
    },
    'en #3: not written',
    'full',
  ],
  [
    'an empty choice',
    Q('es'),
    t => {
      t[ID.q3].choices.b = '';
    },
    'choices.b is empty',
  ],
  [
    'a label missing in Spanish',
    UI('es'),
    t => {
      delete t.test.next;
    },
    'test.next is missing',
    'full',
  ],
  [
    'a label only English has',
    UI('en'),
    t => {
      t.test.extra = 'Extra';
    },
    'is not in the Vietnamese file',
  ],
  [
    'a count without its singular',
    UI('en'),
    t => {
      delete t.common.questions.one;
    },
    'has no "one" form',
  ],
  [
    'a quote on another page',
    Q('en'),
    t => {
      t[ID.q73].ref.page = 41;
    },
    'the quote is not on page 41',
  ],
  [
    'a quote without the number',
    Q('en'),
    t => {
      t[ID.q73].ref.quote = 'Reduce your speed';
    },
    'does not show 5',
  ],
  [
    'another number in a choice',
    Q('es'),
    t => {
      t[ID.q73].choices.b = '20 mph';
    },
    'choice b: 20 is not in Vietnamese',
  ],
  [
    'another number in the pool',
    Q('en'),
    t => {
      t[ID.q73].pool[0] = '12 mph';
    },
    'is not the number of',
  ],
  [
    'a pool value in other words',
    Q('en'),
    t => {
      t[ID.q73].pool[0] = '10 miles an hour';
    },
    'is not worded like',
  ],
  [
    'two choices the same',
    Q('en'),
    t => {
      t[ID.q3].choices.c = t[ID.q3].choices.b;
    },
    'two choices are the same',
  ],
  [
    'a right answer that stands out',
    Q('en'),
    t => {
      t[ID.q3].choices.a +=
        ' and then wait there until it turns green again, because the other drivers are about to start moving';
    },
    'much longer',
  ],
  [
    'a lost placeholder',
    UI('es'),
    t => {
      t.test.position = 'Pregunta {i}';
    },
    'placeholders {i}',
  ],
  [
    'Vietnamese left in English',
    Q('en'),
    t => {
      t[ID.q3].explain = 'Đèn vàng';
    },
    'Vietnamese letters',
  ],
  [
    'a Spanish question without ¿',
    Q('es'),
    t => {
      t[ID.q3].q = t[ID.q3].q.replace('¿', '');
    },
    `"¿" and "?" don't match`,
  ],
  [
    'a word from the avoid list',
    Q('es'),
    t => {
      t[ID.q3].explain = 'Debe conducir despacio.';
    },
    'is on the avoid list',
  ],
  [
    'lost letters in the Spanish handbook',
    'handbook/es-2025-pages.json',
    h => {
      h.pages[61] += ' superfcie';
    },
    'lost letters in "superfcie"',
  ],
  [
    'a label too long for its button',
    UI('es'),
    t => {
      t.nav.home = 'Practicar para el examen';
    },
    'the limit is',
  ],
  [
    'a part title that the handbook does not have',
    'locales/en/handbook.json',
    h => {
      h.parts[7] = 'Section 7 – Road Rules';
    },
    'the title of part 7',
  ],
];

let bad = 0;
{
  const r = run(copy());
  if (r.status !== 0) {
    console.error('the real text should pass:\n' + r.stderr);
    bad++;
  }
}
for (const [name, file, breakIt, want, full] of cases) {
  if (full && partial.length) continue;
  const d = copy(),
    p = join(d, file),
    o = JSON.parse(readFileSync(p, 'utf8'));
  breakIt(o);
  writeFileSync(p, JSON.stringify(o));
  const r = run(d);
  if (r.status === 0 || !r.stderr.includes(want)) {
    console.error(`✘ ${name}: expected a failure mentioning "${want}"\n${r.stderr.slice(0, 600)}${r.stdout}`);
    bad++;
  } else console.log(`✓ text check catches: ${name}`);
}
if (bad) process.exit(1);
