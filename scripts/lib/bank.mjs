// Joins the facts (data/bank.json) with one language's text (data/locales/<lang>/) into the questions the page shows.
// Used by the build, the checks and the tests.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA = join(dirname(fileURLToPath(import.meta.url)), '../../data');

export function readData(lang, dir = DATA) {
  const json = p => JSON.parse(readFileSync(join(dir, p), 'utf8'));
  return { bank: json('bank.json'), text: json(`locales/${lang}/questions.json`), ui: json(`locales/${lang}/ui.json`), handbook: json(`locales/${lang}/handbook.json`) };
}

// The handbook part a printed page belongs to.
export const partOf = (starts, page) => Object.entries(starts).filter(([, first]) => page >= first).pop()?.[0];

export function joinQuestion(q, t, { bank, ui, handbook }) {
  return {
    id: q.id, no: q.no, topic: ui.topics[q.topic], q: t.q, options: q.choices.map(c => t.choices[c]), answer: q.choices.indexOf(q.answer), explain: t.explain,
    ref: { part: handbook.parts[partOf(bank.partStarts, t.ref.page)], section: t.ref.section, page: t.ref.page, quote: t.ref.quote },
    sources: q.sources, sourceCount: q.sources.filter(s => s !== 'HB').length, official: q.official, hot: q.hot, status: q.status,
    ...(q.img && { img: q.img, imgKind: q.imgKind }), ...(q.age && { age: q.age }), ...(q.number && { fact: t.number, pool: t.pool }),
  };
}

export function joinBank(data) {
  const { bank, text, ui, handbook } = data;
  return {
    meta: { handbook: { edition: handbook.edition, url: handbook.url }, testFormat: bank.testFormat, sources: ui.sources, sourceUrls: bank.sourceUrls, imageNote: ui.info.pictures },
    questions: bank.questions.map(q => { if (!text[q.id]) throw new Error(`#${q.no} has no text`); return joinQuestion(q, text[q.id], data); }),
    flags: bank.removed.map(r => ({ status: r.status, source: r.source, ...ui.removed[r.key] })),
  };
}
