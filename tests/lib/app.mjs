// What every browser test shares: the built page, the questions, and the words on screen.
// The words come from data/locales, so a test never repeats a label.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const json = p => JSON.parse(readFileSync(resolve(p), 'utf8'));
export const PAGE = pathToFileURL(resolve('dist/index.html')).href;
export const BANK = json('data/question-bank.json');
export const byText = new Map(BANK.questions.map(q => [q.q, q]));

const UI = json('data/locales/vi/ui.json');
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
export const FIND = { rare: 'bùng binh', common: 'đèn', short: 'xe', taps: ['đèn', 'xe buýt', '59', '#12', 'zzz', 'bùng binh', ' ', 'dốc'] };
export const topicButton = (page, box, name) => page.locator(`${box} button`).filter({ hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) });

// Saved stats by question, without the save's format number.
export const statsIn = text => { const { format, ...rows } = JSON.parse(text || '{}'); return rows; };
