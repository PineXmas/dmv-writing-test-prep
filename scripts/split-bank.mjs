// Splits data/question-bank.json (still the source until milestone 2) into data/bank.json (facts, no language)
// and data/locales/vi/questions.json (Vietnamese text). Never edit those two by hand: run `node scripts/split-bank.mjs`.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LETTERS = 'abcde';

export function split(bank, topics) {
  const keyOf = Object.fromEntries(Object.entries(topics).map(([k, v]) => [v, k]));
  const text = {};
  const questions = bank.questions.map(q => {
    if (!keyOf[q.topic]) throw new Error(`#${q.no}: topic "${q.topic}" is not in vi/ui.json`);
    text[q.id] = {
      q: q.q,
      choices: Object.fromEntries(q.options.map((o, i) => [LETTERS[i], o])),
      explain: q.explain,
      ref: { page: q.ref.page, section: q.ref.section, quote: q.ref.quote },
      ...(q.fact && { number: { what: q.fact.what, value: q.fact.value }, pool: q.pool }),
    };
    return {
      id: q.id, no: q.no, topic: keyOf[q.topic], choices: [...LETTERS.slice(0, q.options.length)], answer: LETTERS[q.answer],
      ...(q.fact && { number: true, pool: q.pool.length }), ...(q.img && { img: q.img, imgKind: q.imgKind }), ...(q.age && { age: q.age }),
      sources: q.sources, hot: q.hot, official: q.official, status: q.status,
    };
  });
  const { handbook, testFormat, numbering, sourceUrls } = bank.meta;
  const { adult, minor } = testFormat; // the notes in meta are for us, not shown, so they stay out
  return { bank: { partStarts: handbook.partStarts, testFormat: { adult, minor }, numbering, sourceUrls, removed: bank.flags.map((f, i) => ({ key: String(i + 1), status: f.status, source: f.source })), questions }, text };
}

// Puts a question back together, so the check can prove that nothing was lost.
export function join1(q, t, topics, parts, partOf) {
  return {
    id: q.id, no: q.no, topic: topics[q.topic], q: t.q, options: q.choices.map(c => t.choices[c]), answer: q.choices.indexOf(q.answer), explain: t.explain,
    ref: { part: parts[partOf(t.ref.page)], section: t.ref.section, page: t.ref.page, quote: t.ref.quote },
    sources: q.sources, sourceCount: q.sources.filter(s => s !== 'HB').length, official: q.official, hot: q.hot, status: q.status,
    ...(q.img && { img: q.img, imgKind: q.imgKind }), ...(q.age && { age: q.age }), ...(q.number && { fact: t.number, pool: t.pool }),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = join(dirname(fileURLToPath(import.meta.url)), '../data');
  const read = p => JSON.parse(readFileSync(join(data, p), 'utf8'));
  const out = split(read('question-bank.json'), read('locales/vi/ui.json').topics);
  writeFileSync(join(data, 'bank.json'), JSON.stringify(out.bank, null, 1) + '\n');
  writeFileSync(join(data, 'locales/vi/questions.json'), JSON.stringify(out.text, null, 1) + '\n');
  console.log(`split ${out.bank.questions.length} questions`);
}
