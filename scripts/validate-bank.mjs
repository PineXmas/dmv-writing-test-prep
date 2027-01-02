// Deterministic checks of the facts in data/bank.json, which hold no language (no browser, no AI). The texts, in every
// language, are checked by validate-text.mjs. Exits non-zero and lists every problem.
// Usage: node scripts/validate-bank.mjs [bank.json]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bank = JSON.parse(readFileSync(process.argv[2] || join(root, 'data/bank.json'), 'utf8'));
const { questions: Q, partStarts, testFormat, numbering: NUM, sourceUrls, dmvSources } = bank;
const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);

const isUrl = u => {
  try {
    return new URL(u).protocol === 'https:';
  } catch {
    return false;
  }
};
for (const [k, u] of Object.entries(sourceUrls)) if (!isUrl(u)) err(`sourceUrls.${k}`, 'not an https URL');

for (const age of ['adult', 'minor']) {
  const f = testFormat?.[age];
  if (!f?.questions || !f.passCorrect) {
    err(`testFormat.${age}`, 'needs questions and passCorrect');
    continue;
  }
  if (f.questions > Q.length) err(`testFormat.${age}`, `needs ${f.questions} questions, the bank has ${Q.length}`);
  if (f.passCorrect > f.questions) err(`testFormat.${age}`, 'the pass mark is above the number of questions');
}

// The handbook's parts, by the page each starts on.
const starts = Object.values(partStarts);
if (starts.some((page, i) => !Number.isInteger(page) || page <= (starts[i - 1] ?? 0)))
  err('partStarts', 'the pages must be whole numbers that go up');

// The drawings that the page has: the names in art.js.
const art = readFileSync(join(root, 'src/js/art.js'), 'utf8');
const drawings = new Set([...art.matchAll(/^ {4}'([a-z0-9-]+)':/gm)].map(m => m[1]));

const ids = new Set(),
  nos = new Set();
if (!Number.isInteger(NUM.lastNo) || !Array.isArray(NUM.retiredNos))
  err('numbering', 'needs lastNo (number) and retiredNos (list)');
for (const q of Q) {
  const { id, no } = q;
  if (typeof id !== 'string' || !/^q-[0-9a-z]{4,}$/.test(id)) err(id, 'id must be a hidden key like "q-1a2b3c"');
  if (ids.has(id)) err(id, 'duplicate id');
  ids.add(id);

  if (!Number.isInteger(no) || no < 1) err(id, 'no (shown number) must be a whole number from 1');
  else {
    if (nos.has(no)) err(id, `shown number #${no} is used twice`);
    nos.add(no);
    if (no > NUM.lastNo)
      err(id, `shown number #${no} is above numbering.lastNo (${NUM.lastNo}); raise lastNo when adding`);
    if (NUM.retiredNos.includes(no)) err(id, `shown number #${no} was retired and must not be reused`);
  }

  if (typeof q.topic !== 'string' || !q.topic) err(id, 'no topic');
  if (!Array.isArray(q.choices) || q.choices.length < 2 || q.choices.length > 5)
    err(id, 'choices must be 2 to 5 letters');
  else {
    if (new Set(q.choices).size !== q.choices.length) err(id, 'a choice letter is used twice');
    if (!q.choices.includes(q.answer)) err(id, `the answer "${q.answer}" is not one of the choices`);
  }

  if (!Array.isArray(q.sources) || !q.sources.length) err(id, 'no sources');
  else {
    const off = q.sources.some(s => /^DMV\d$/.test(s) || s === 'D5S');
    if (q.official !== off) err(id, `official=${q.official} but sources say ${off}`);
    // Thường gặp (Pine, 1.14.0): in a DMV sample test or the DMV 2014 booklet, or in 2+ Quizlet sets shared by test
    // takers.
    const hot = off || q.sources.filter(s => /^QS\d$/.test(s)).length >= 2;
    if (q.hot !== hot) err(id, `hot=${q.hot} but the Thường gặp rule says ${hot}`);
  }
  if (q.age != null && q.age !== 'adult' && q.age !== 'minor') err(id, `age "${q.age}" must be adult or minor`);

  // Wrong-answer pools (Pine, Dec 20/22): every Số cần nhớ question has one, and the app shows 2 of its values each time.
  if (q.number && !(q.pool >= 4 && q.pool <= 7))
    err(id, `a Số cần nhớ question needs a pool of 4 to 7 wrong values, not ${q.pool}`);
  if (!q.number && q.pool != null) err(id, 'pool on a question that is not in Số cần nhớ');

  // Xử lý tình huống (Pine, Dec 31): what fits is for a person to say (docs/QUESTIONS.md).
  if (q.situation != null && q.situation !== true) err(id, 'situation must be true or left out');
  if (q.situation && q.number) err(id, 'situation on a Số cần nhớ question');

  if (q.img != null) {
    if (!drawings.has(q.img)) err(id, `image "${q.img}" is not drawn by the page`);
    if (!['sign', 'scene'].includes(q.imgKind)) err(id, 'imgKind must be sign or scene');
  } else if (q.imgKind) err(id, 'imgKind without img');
}
// Every number up to lastNo is used or retired (no silent gaps).
for (let n = 1; n <= NUM.lastNo; n++)
  if (!nos.has(n) && !NUM.retiredNos.includes(n)) err(`#${n}`, 'neither used nor in retiredNos');
// Each current DMV sample test for class C (DMV1-DMV4, 10 questions each on dmv.ca.gov) must be fully in the bank. The
// English ones are the reference (Pine, Jan 1, 2027; docs/QUESTIONS.md, Sources).
for (const s of ['DMV1', 'DMV2', 'DMV3', 'DMV4']) {
  const n = Q.filter(q => (q.sources || []).includes(s)).length;
  if (n !== 10) err(s, `${n} questions tagged, the DMV sample test has 10`);
}

// Cài đặt lists the DMV's own material apart from the community's sets.
const used = new Set(Q.flatMap(q => q.sources || []));
if (new Set(dmvSources).size !== dmvSources.length) err('dmvSources', 'a source is listed twice');
for (const s of dmvSources) if (!used.has(s)) err('dmvSources', `no question has the source "${s}"`);
for (const s of Object.keys(sourceUrls)) if (!used.has(s)) err('sourceUrls', `no question has the source "${s}"`);
const links = Object.values(sourceUrls);
if (new Set(links).size !== links.length) err('sourceUrls', 'two sources have the same link');
for (const s of used)
  if (/^(DMV\d|D5S|HB)$/.test(s) && !dmvSources.includes(s)) err('dmvSources', `"${s}" is the DMV's, but not listed`);

if (errors.length) {
  console.error(`Question bank: ${errors.length} problem(s)\n` + errors.join('\n'));
  process.exit(1);
}
const count = f => Q.filter(f).length;
console.log(
  `question bank OK: ${Q.length} questions, ${new Set(Q.map(q => q.topic)).size} topics, ` +
    `${count(q => q.img)} with a picture, ${drawings.size} drawings, ` +
    `${count(q => q.situation)} road situations`,
);
