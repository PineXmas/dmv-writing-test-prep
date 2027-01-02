// Proves the text check catches each kind of mistake (no browser, no AI): breaks one copy of the data and expects a
// failure.
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const partial = process.argv.includes('--partial') ? ['--partial'] : [];
const run = dir =>
  new Promise(done => {
    const p = spawn(process.execPath, [join(root, 'scripts/validate-text.mjs'), dir, ...partial]);
    let said = '';
    for (const out of [p.stdout, p.stderr]) out.on('data', x => (said += x));
    p.on('close', status => done({ status, said }));
  });
const copy = () => {
  const d = mkdtempSync(join(tmpdir(), 'text-'));
  cpSync(join(root, 'data'), d, { recursive: true, filter: f => !f.endsWith('.pdf') });
  return d;
};
const ID = { q73: 'q-c13918', q3: 'q-41f78e' };
const numbers = t => Object.values(t).filter(q => q.pool);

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
    'a Vietnamese wording from the avoid list',
    Q('vi'),
    t => {
      t[ID.q3].explain = 'Không được lái ban đêm (có một số ngoại lệ).';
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
  [
    'a quote on another page in Vietnamese',
    Q('vi'),
    t => {
      t[ID.q73].ref.page = 41;
    },
    'the quote is not on page 41',
  ],
  [
    'a reference without a quote',
    Q('vi'),
    t => {
      delete t[ID.q3].ref.quote;
    },
    'needs a quote',
  ],
  [
    'a page outside the handbook',
    Q('vi'),
    t => {
      t[ID.q3].ref.page = 500;
    },
    'is not a page of the handbook',
  ],
  [
    'a part that starts on another page',
    'bank.json',
    b => {
      b.partStarts[7] = 34;
    },
    'part 7 does not start on page 34',
  ],
  [
    'the same question twice',
    Q('vi'),
    t => {
      t[ID.q3].q = t[ID.q73].q + '!';
    },
    'same question text',
  ],
  [
    'a right answer in Vietnamese that stands out',
    Q('vi'),
    t => {
      t[ID.q3].choices.a += 'x'.repeat(120);
    },
    'much longer',
  ],
  [
    'two choices that differ only in a comma',
    Q('vi'),
    t => {
      t[ID.q3].choices.c = t[ID.q3].choices.b + ',';
    },
    'two choices are the same',
  ],
  [
    'a question number inside a text',
    Q('vi'),
    t => {
      t[ID.q3].explain += ' (#73)';
    },
    'a question number',
  ],
  [
    'the makers speaking in English',
    UI('en'),
    t => {
      t.weak.none = "Take a test first, and we'll mark them.";
    },
    'speaks as the makers',
  ],
  [
    'the makers speaking in Spanish',
    UI('es'),
    t => {
      t.weak.none = 'Nuestra lista está vacía.';
    },
    'speaks as the makers',
  ],
  [
    'the makers speaking in Vietnamese',
    UI('vi'),
    t => {
      t.bank.scene = 'Hình tự vẽ';
    },
    'speaks as the makers',
  ],
  [
    'a shortcut in Vietnamese',
    Q('vi'),
    t => {
      t[ID.q3].explain += ' Từ ≥21 tuổi.';
    },
    'a shortcut',
  ],
  [
    'a number that its question does not ask',
    Q('vi'),
    t => {
      numbers(t)[0].number.value = '999 feet';
    },
    'is not in the right answer',
  ],
  [
    'a number that is there twice',
    Q('vi'),
    t => {
      numbers(t)[1].number.what = numbers(t)[0].number.what;
    },
    'is also on #',
  ],
  [
    'a pool that holds the right answer',
    Q('vi'),
    t => {
      t[ID.q73].pool[0] = t[ID.q73].choices.a;
    },
    'pool holds the right answer',
  ],
  [
    'a pool that repeats a value',
    Q('vi'),
    t => {
      t[ID.q73].pool[1] = t[ID.q73].pool[0];
    },
    'pool repeats a value',
  ],
  [
    'a pool value in another unit',
    Q('vi'),
    t => {
      const q = numbers(t).find(q => q.pool[0].endsWith('feet'));
      q.pool[0] = q.pool[0].replace('feet', 'mét');
    },
    'is not worded like',
  ],
  [
    'a pool that lost a value',
    Q('vi'),
    t => {
      numbers(t)[0].pool.pop();
    },
    'pool differs from the bank',
  ],
  [
    'a topic without a name',
    UI('es'),
    t => {
      delete t.topics.speed;
    },
    'topic "speed" has no name',
  ],
  [
    'a source without a name',
    'bank.json',
    b => {
      b.questions[0].sources.push('NEW');
    },
    'source "NEW" has no name',
  ],
  [
    'a source that no question has',
    UI('es'),
    t => {
      t.sources.OLD = { name: 'Examen viejo' };
    },
    'no question has the source "OLD"',
  ],
  [
    'a handbook without a link',
    'locales/en/handbook.json',
    h => {
      h.url = '';
    },
    'the handbook has no https URL',
  ],
];

let bad = 0;
const real = await run(copy());
if (real.status !== 0) {
  console.error('the real text should pass:\n' + real.said);
  bad++;
}
const check = async ([name, file, breakIt, want, full]) => {
  if (full && partial.length) return;
  const d = copy(),
    p = join(d, file),
    o = JSON.parse(readFileSync(p, 'utf8'));
  breakIt(o);
  writeFileSync(p, JSON.stringify(o));
  const { status, said } = await run(d);
  if (status !== 0 && said.includes(want)) console.log(`✓ text check catches: ${name}`);
  else {
    console.error(`✘ ${name}: expected a failure mentioning "${want}"\n${said.slice(0, 600)}`);
    bad++;
  }
};
// Four at a time.
const left = [...cases];
const worker = async () => {
  while (left.length) await check(left.shift());
};
await Promise.all([worker(), worker(), worker(), worker()]);
if (bad) process.exit(1);
