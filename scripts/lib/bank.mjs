// Joins the facts (data/bank.json) with one language's text (data/locales/<lang>/) into the questions the page shows.
// Used by the build, the checks and the tests.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA = join(dirname(fileURLToPath(import.meta.url)), '../../data');

// Every language, with its own name, as people read it in any language, and its code for link previews. A new one is a
// line here and a folder in data/locales/. One that isn't live is checked like the others, but not published (Pine,
// Dec 25: only when complete).
export const LANGUAGES = {
  vi: { name: 'Tiếng Việt', locale: 'vi_VN', live: true },
  en: { name: 'English', locale: 'en_US', live: true },
  es: { name: 'Español', locale: 'es_US', live: true },
};
export const liveLanguages = () => Object.keys(LANGUAGES).filter(l => LANGUAGES[l].live);

export function readData(lang, dir = DATA) {
  const json = p => JSON.parse(readFileSync(join(dir, p), 'utf8'));
  return {
    bank: json('bank.json'),
    text: json(`locales/${lang}/questions.json`),
    ui: json(`locales/${lang}/ui.json`),
    handbook: json(`locales/${lang}/handbook.json`),
  };
}

// The handbook part a printed page belongs to.
const partOf = (starts, page) =>
  Object.entries(starts)
    .filter(([, first]) => page >= first)
    .pop()?.[0];

function joinQuestion(q, t, { bank, handbook }) {
  if (!t) throw new Error(`#${q.no} has no text`);
  return {
    id: q.id,
    no: q.no,
    topic: q.topic,
    q: t.q,
    options: q.choices.map(c => t.choices[c]),
    answer: q.choices.indexOf(q.answer),
    explain: t.explain,
    ref: {
      part: handbook.parts[partOf(bank.partStarts, t.ref.page)],
      section: t.ref.section,
      page: t.ref.page,
      quote: t.ref.quote,
    },
    sources: q.sources,
    sourceCount: q.sources.filter(s => s !== 'HB').length,
    official: q.official,
    hot: q.hot,
    status: q.status,
    ...(q.img && { img: q.img, imgKind: q.imgKind }),
    ...(q.situation && { situation: true }),
    ...(q.age && { age: q.age }),
    ...(q.number && { fact: t.number, pool: t.pool }),
  };
}

// What the page gets beside the labels of ui.json. Topics and sources are keys of ui.json.
export function joinBank(data) {
  const { bank, text, handbook } = data;
  return {
    handbook: { edition: handbook.edition, url: handbook.url },
    testFormat: bank.testFormat,
    sourceUrls: { ...bank.sourceUrls, HB: handbook.url }, // the handbook in the reader's language
    dmvSources: bank.dmvSources,
    questions: bank.questions.map(q => joinQuestion(q, text[q.id], data)),
  };
}
