// What every browser test shares: the built page, the questions, and the words on screen.
// The words come from data/locales, so a test never repeats a label, and all tests run on the page of any language:
// PAGE_LANG=en npx playwright test (for one that isn't live, first npm run build -- vi en es).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { joinBank, readData } from '../../scripts/lib/bank.mjs';

export const LANG = process.env.PAGE_LANG || 'vi';
export const pageOf = lang => pathToFileURL(resolve('dist', lang, 'index.html')).href;
export const PAGE = pageOf(LANG);
export const BUILT = Object.keys(JSON.parse(readFileSync(resolve('dist/version.json'), 'utf8')).pages); // every language in dist/, in their order

// Everything on screen in one language: its questions, and ui('test.position', { i: 1, n: 20 }) gives "Câu 1/20".
export const wordsOf = lang => {
  const data = readData(lang), UI = data.ui, joined = joinBank(data);
  // The questions as a person sees them: with the topic's name, not its key.
  const BANK = { meta: joined, questions: joined.questions.map(q => ({ ...q, topic: UI.topics[q.topic] })) };
  const ui = (key, vars = {}) => {
    let s = key.split('.').reduce((o, k) => o?.[k], UI);
    if (s && typeof s === 'object') s = (vars.n === 1 && s.one) || s.other;
    if (typeof s !== 'string') throw new Error(`no text "${key}"`);
    return s.replace(/\{(\w+)\}/g, (_, k) => { if (!(k in vars)) throw new Error(`"${key}" needs ${k}`); return vars[k]; });
  };
  return { lang, ui, BANK, byText: new Map(BANK.questions.map(q => [q.q, q])) };
};
export const { ui, BANK, byText } = wordsOf(LANG);
// The start of a text, up to its first placeholder or full stop.
export const uiStart = key => { const s = ui(key, new Proxy({}, { has: () => true, get: () => '\0' })); return s.split(/[\0.]/)[0].trim(); };
export const filtering = (i, n = BANK.questions.length) => `${ui('bank.filtering')} ${ui('common.ofQuestions', { i, n })}`;

// Words to search for, found in some questions. bare: the same word without its marks and with them.
const WORDS = {
  vi: { rare: 'bùng binh', common: 'đèn', short: 'xe', two: 'xe buýt', other: 'dốc', bare: { 'bung binh': 'bùng binh', den: 'đèn', 'XE DAP': 'xe đạp' } },
  en: { rare: 'roundabout', common: 'light', short: 'vehicle', two: 'school bus', other: 'hill', bare: { Roundabout: 'roundabout' } },
  es: { rare: 'glorieta', common: 'luces', short: 'vehículo', two: 'autobús', other: 'cuesta', bare: { senal: 'señal', VEHICULO: 'vehículo', choque: 'choque' } },
}[LANG];
export const FIND = { ...WORDS, taps: [WORDS.common, WORDS.two, '59', '#12', 'zzz', WORDS.rare, ' ', WORDS.other] };
export const topicButton = (page, box, name) => page.locator(`${box} button`).filter({ hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) });

// Saved stats by question, without the save's format number.
export const statsIn = text => { const { format, ...rows } = JSON.parse(text || '{}'); return rows; };

// What runs off the screen, or is cut off, right now; inside an open box, only that box. It compares with the phone's real
// width: innerWidth grows with a page that is too wide, so a phone would shrink everything and nobody would notice.
export const tooWide = page => page.evaluate(width => {
  const out = [], name = e => `${e.tagName.toLowerCase()}${e.id && '#' + e.id} "${e.textContent.trim().slice(0, 40)}"`, wide = document.documentElement.scrollWidth;
  if (wide > width) out.push(`the page is ${wide} px wide`);
  for (const e of (document.querySelector('dialog[open]') || document.body).querySelectorAll('*')) {
    if (e.closest('.vh, script, style') || e.parentElement.closest('svg') || !e.checkVisibility()) continue;
    const { left, right } = e.getBoundingClientRect(), { overflowX, textOverflow } = getComputedStyle(e);
    if (right > width + 1 || left < -1) out.push(`${name(e)} goes from ${Math.round(left)} to ${Math.round(right)}`);
    if (overflowX !== 'visible' && textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.push(`${name(e)} needs ${e.scrollWidth} px and has ${e.clientWidth}`);
  }
  return out.slice(0, 8);
}, page.viewportSize().width);
