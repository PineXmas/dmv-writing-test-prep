// What every browser test shares: the built page, the questions, and the words on screen.
// The words come from data/locales, so a test never repeats a label, and all tests run on the page of any language:
// npm run build -- en, then PAGE_LANG=en npx playwright test.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { joinBank, readData } from '../../scripts/lib/bank.mjs';

export const LANG = process.env.PAGE_LANG || 'vi';
const data = readData(LANG), UI = data.ui;
export const pageOf = lang => pathToFileURL(resolve('dist', lang, 'index.html')).href;
export const PAGE = pageOf(LANG);
const joined = joinBank(data);
// The questions as a person sees them: with the topic's name, not its key.
export const BANK = { meta: joined, questions: joined.questions.map(q => ({ ...q, topic: UI.topics[q.topic] })) };
export const byText = new Map(BANK.questions.map(q => [q.q, q]));

// ui('test.position', { i: 1, n: 20 }) gives "Câu 1/20".
export const ui = (key, vars = {}) => {
  let s = key.split('.').reduce((o, k) => o?.[k], UI);
  if (s && typeof s === 'object') s = (vars.n === 1 && s.one) || s.other;
  if (typeof s !== 'string') throw new Error(`no text "${key}"`);
  return s.replace(/\{(\w+)\}/g, (_, k) => { if (!(k in vars)) throw new Error(`"${key}" needs ${k}`); return vars[k]; });
};
// The start of a text, up to its first placeholder or full stop.
export const uiStart = key => { const s = ui(key, new Proxy({}, { has: () => true, get: () => '\0' })); return s.split(/[\0.]/)[0].trim(); };
export const filtering = (i, n = BANK.questions.length) => `${ui('bank.filtering')} ${ui('common.ofQuestions', { i, n })}`;

// Words to search for, found in some questions.
const WORDS = {
  vi: { rare: 'bùng binh', common: 'đèn', short: 'xe', two: 'xe buýt', other: 'dốc' },
  en: { rare: 'roundabout', common: 'light', short: 'vehicle', two: 'school bus', other: 'hill' },
  es: { rare: 'glorieta', common: 'luces', short: 'vehículo', two: 'autobús', other: 'cuesta' },
}[LANG];
export const FIND = { ...WORDS, taps: [WORDS.common, WORDS.two, '59', '#12', 'zzz', WORDS.rare, ' ', WORDS.other] };
export const topicButton = (page, box, name) => page.locator(`${box} button`).filter({ hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) });

// Saved stats by question, without the save's format number.
export const statsIn = text => { const { format, ...rows } = JSON.parse(text || '{}'); return rows; };
