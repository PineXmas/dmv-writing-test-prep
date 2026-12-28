// Deterministic checks of the text in every language (no browser, no AI). Exits non-zero and lists every problem.
// Usage: node scripts/validate-text.mjs [data folder] [--partial]   (--partial: only what is written so far)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { split, join1 } from './split-bank.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), partial = args.includes('--partial');
const data = args.find(a => !a.startsWith('--')) || join(root, 'data');
const read = p => JSON.parse(readFileSync(join(data, p), 'utf8'));
const LANGS = ['vi', 'en', 'es'];
const errors = [], err = (where, msg) => errors.push(`${where}: ${msg}`);

const old = read('question-bank.json'), bank = read('bank.json'), glossary = read('locales/glossary.json').terms;
const L = Object.fromEntries(LANGS.map(l => [l, { q: read(`locales/${l}/questions.json`), ui: read(`locales/${l}/ui.json`), hb: read(`locales/${l}/handbook.json`), pages: read(`handbook/${l}-2025-pages.json`).pages }]));
const Q = bank.questions;
const QUOTE_WITHOUT_NUMBER = { vi: [193] }; // only on Pine's word (Dec 25)
const LONG_ANSWER = [198]; // Pine, Dec 20: the right answer spells out DUI

// Every text of a nested object as [path, text].
const texts = (o, path = '') => Object.entries(o).flatMap(([k, v]) => { const p = path ? `${path}.${k}` : k; return typeof v === 'string' ? [[p, v]] : v && typeof v === 'object' ? texts(v, p) : []; });
const plain = s => s.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/(?<=[\p{L}\p{N}])-\s*(?=[\p{L}\p{N}])/gu, '').replace(/\s+/g, ' ').trim(); // the PDF text loses line-end hyphens
const partOf = page => Object.entries(bank.partStarts).filter(([, s]) => page >= s).pop()?.[0];

// Numbers in a text. Digits always count; words count from two up (one, un, một are also articles).
const WORDS = {
  vi: { hai: 2, ba: 3, bốn: 4, năm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9, mười: 10, nửa: 0.5 },
  en: { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, half: 0.5 },
  es: { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, mitad: 0.5 },
};
const ONE = { vi: /một (?=năm|phần)/, en: /\bone (?=year|third|fourth|fifth)|\ba (?=third|quarter|fifth)/, es: /\bun (?=año|tercio|cuarto|quinto)|\buna (?=tercera|cuarta|quinta)/ };
const tidy = (s, l) => { s = s.toLowerCase(); return l === 'vi' ? s.replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2') : s.replace(/(\d),(\d{3})/g, '$1$2'); };
const digits = (s, l) => (tidy(s, l).replace(/#\d+/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number);
const PARTS = { vi: [[/phần ba/g, '/3'], [/phần tư/g, '/4'], [/phần năm/g, '/5'], [/cả hai/g, 'cả']], en: [[/[- ]thirds?\b/g, ' /3'], [/[- ]quarters?\b/g, ' /4'], [/[- ]fifths?\b/g, ' /5']], es: [[/\btercios?\b/g, '/3'], [/\bcuartos?\b/g, '/4'], [/\bquintos?\b/g, '/5']] };
const words = (s, l) => { let t = tidy(s, l).replace(ONE[l], m => m.replace(/\S+/, '1')); for (const [x, y] of PARTS[l]) t = t.replace(x, y); return [...digits(t, l), ...(t.match(/[\p{L}]+/gu) || []).flatMap((w, i, a) => (w in WORDS[l] && !(w === 'năm' && !/^(giây|feet|ngày|tuổi)$/.test(a[i + 1] || '')) ? [WORDS[l][w]] : []))]; };
const sorted = a => JSON.stringify([...a].sort((x, y) => x - y));
// The wording of a number answer with the numbers taken out; "1 foot" and "2 feet" share it.
const UNITS = { en: [[/\bfoot\b/g, 'feet'], [/\b(second|minute|hour|day|month|year|point|time|car|vehicle|block)\b/g, '$1s']], es: [[/\b(pie|segundo|minuto|hora|día|año|punto|pulgada|milla)\b/g, '$1s'], [/\bmes\b/g, 'meses'], [/\bvez\b/g, 'veces'], [/\bu (?=8|11)/g, 'o ']], vi: [[/\bfoot\b/g, 'feet']] };
const FRACTIONS = { en: /\b(?:a|one|two|three|#)[- ](?:third|quarter|fourth|fifth)s?\b|\bhalf\b/g, es: /\b(?:la mitad|(?:un|dos|tres|#) (?:tercio|cuarto|quinto|quinta parte)s?|(?:una|dos|tres) (?:tercera|cuarta|quinta)s? partes?)\b/g, vi: /một nửa|(?:một|hai|ba) phần (?:ba|tư|năm)/g };
const form = (s, l) => { let t = tidy(s, l).normalize('NFC').replace(/\s+/g, ' ').trim().replace(FRACTIONS[l], '#'); for (const [a, b] of UNITS[l]) t = t.replace(a, b); t = t.replace(/\$?\d+(?:\.\d+)?%?/g, '#'); for (const w of Object.keys(WORDS[l]).concat({ vi: 'một', en: 'one', es: 'un' }[l], l === 'es' ? 'una' : [])) t = t.replace(new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'gu'), '#'); return t; };

// 2. The split loses nothing and is up to date.
const topicsVi = L.vi.ui.topics;
{ const s = split(old, topicsVi);
  if (!isDeepStrictEqual(s.bank, bank) || !isDeepStrictEqual(s.text, L.vi.q)) err('split', 'bank.json or vi/questions.json is not what question-bank.json gives; run node scripts/split-bank.mjs');
  const parts = L.vi.hb.parts;
  for (const q of old.questions) { const b = Q.find(x => x.id === q.id), t = L.vi.q[q.id]; if (!b || !t || !isDeepStrictEqual(join1(b, t, topicsVi, parts, partOf), q)) err(`#${q.no}`, 'the split text does not rebuild the question'); } }

for (const l of LANGS) {
  const { q: T, ui, hb, pages } = L[l], P = Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, plain(v)]));
  // 1. Complete, nothing extra, nothing empty.
  for (const id of Object.keys(T)) if (!Q.some(q => q.id === id)) err(`${l} ${id}`, 'text for a question that is not in the bank');
  for (const [name, o] of [['ui', ui], ['handbook', hb]]) {
    const have = texts(o).map(x => x[0]), want = texts(name === 'ui' ? L.vi.ui : L.vi.hb).map(x => x[0]);
    const one = k => k.endsWith('.one'); // Vietnamese has no singular form
    if (!partial) for (const k of want) if (!have.includes(k)) err(`${l}/${name}.json`, `${k} is missing`);
    for (const k of have) if (!want.includes(k) && !(one(k) && want.includes(k.replace(/one$/, 'other')))) err(`${l}/${name}.json`, `${k} is not in the Vietnamese file`);
    if (l !== 'vi') for (const k of have) if (k.endsWith('.other') && !have.includes(k.replace(/other$/, 'one'))) err(`${l}/${name}.json`, `${k} has no "one" form`);
  }
  if (l === 'vi' ? false : !isDeepStrictEqual(Object.keys(hb.parts || {}), Object.keys(L.vi.hb.parts))) err(`${l}/handbook.json`, 'parts differ from the Vietnamese file');
  if (l !== 'vi') for (const [n, title] of Object.entries(hb.parts || {})) if (!P[bank.partStarts[n]]?.includes(plain(title.replace(/^.*? – /, '')))) err(`${l}/handbook.json`, `the title of part ${n} is not on page ${bank.partStarts[n]}`);
  const seen = new Map();
  for (const q of Q) {
    const t = T[q.id], at = `${l} #${q.no}`, vi = L.vi.q[q.id];
    if (!t) { if (!partial) err(at, 'not written'); continue; }
    if (!isDeepStrictEqual(Object.keys(t.choices || {}), q.choices)) { err(at, 'choices differ from the bank'); continue; }
    if (!!t.number !== !!q.number || (t.pool || []).length !== (q.pool || 0)) { err(at, 'number or pool differs from the bank'); continue; }
    for (const [k, v] of texts(t)) if (!v.trim() || v !== v.trim() || /  /.test(v)) err(at, `${k} is empty or has stray spaces`);
    if (seen.has(plain(t.q)) && t.q.length) err(at, `same question text as #${seen.get(plain(t.q))}`); seen.set(plain(t.q), q.no);
    const C = Object.values(t.choices), right = t.choices[q.answer];
    // 4. The quote is on the page; "…" joins two pieces of the same page.
    { let from = 0, ok = !!P[t.ref.page] && t.ref.quote.length > 3; for (const piece of ok ? plain(t.ref.quote).split('…') : []) { const i = P[t.ref.page].indexOf(piece.trim(), from); if (i < 0) ok = false; else from = i + piece.trim().length; }
      if (!ok) err(at, `the quote is not on page ${t.ref.page}`);
      if (q.number && !QUOTE_WITHOUT_NUMBER[l]?.includes(q.no)) for (const n of words(t.number.value, l)) if (!words(t.ref.quote, l).includes(n)) err(at, `the quote does not show ${n}`); }
    // 5. The same numbers in every language.
    if (l !== 'vi') {
      const same = (k, a, b) => { const x = digits(a, 'vi'), y = digits(b, l); for (const n of x) if (!words(b, l).includes(n)) err(at, `${k}: ${n} is in Vietnamese only`); for (const n of y) if (!words(a, 'vi').includes(n)) err(at, `${k}: ${n} is not in Vietnamese`); };
      same('question', vi.q, t.q); for (const c of q.choices) same(`choice ${c}`, vi.choices[c], t.choices[c]);
      if (q.number) { same('number', vi.number.value, t.number.value); t.pool.forEach((v, i) => { if (sorted(words(v, l)) !== sorted(words(vi.pool[i], 'vi'))) err(at, `pool ${i + 1}: "${v}" is not the number of "${vi.pool[i]}"`); }); }
    }
    // 6. Wrong values: the right answer's wording with other numbers.
    if (q.number) {
      if (!plain(right).includes(plain(t.number.value))) err(at, `number value "${t.number.value}" is not in the right answer`);
      if (t.pool.length < 4 || t.pool.length > 7) err(at, `pool has ${t.pool.length} values (4 to 7)`);
      if (new Set(t.pool.map(plain)).size !== t.pool.length) err(at, 'pool repeats a value');
      for (const v of t.pool) { if (plain(v) === plain(right)) err(at, 'pool holds the right answer'); if (form(v, l) !== form(right, l)) err(at, `pool value "${v}" is not worded like "${right}"`); }
    }
    // 7. Fair choices.
    if (new Set(C.map(plain)).size !== C.length) err(at, 'two choices are the same');
    { const a = right.length, o = Math.max(...Object.entries(t.choices).filter(([k]) => k !== q.answer).map(([, v]) => v.length)); if (a > 1.6 * o && a - o > 15 && !LONG_ANSWER.includes(q.no)) err(at, `the right answer is much longer (${a} vs ${o} letters)`); }
    for (const m of [t.q, t.explain, ...C].join(' ').matchAll(/#(\d+)/g)) if (!Q.some(x => x.no === +m[1])) err(at, `points to #${m[1]}, which does not exist`);
  }
  // 8. Placeholders.
  const viUi = Object.fromEntries(texts(L.vi.ui)), holes = s => (s.match(/\{\w+\}/g) || []).sort().join();
  if (l !== 'vi') for (const [k, v] of texts(ui)) { const base = viUi[k] ?? viUi[k.replace(/one$/, 'other')]; if (base != null && holes(v) !== holes(base) && !(k.endsWith('.one') && holes(v) === holes(base.replace('{n}', '')))) err(`${l}/ui.json`, `${k}: placeholders ${holes(v) || 'none'}, Vietnamese has ${holes(base) || 'none'}`); }
  // 9. Language.
  const own = [...texts(ui).map(([k, v]) => [`${l}/ui.json ${k}`, v]), ...Q.filter(q => T[q.id]).flatMap(q => texts({ ...T[q.id], ref: { section: T[q.id].ref.section } }).map(([k, v]) => [`${l} #${q.no} ${k}`, v]))];
  if (l !== 'vi') for (const [k, v] of own) {
    if (/[ăâđêôơưàảãạằẳẵắặầẩẫấậèẻẽẹềểễếệìỉĩịòỏõọồổỗốộờởỡớợùủũụừửữứựỳỷỹỵý]/i.test(v)) err(k, `Vietnamese letters in "${v}"`);
    if (l === 'en' && /[áéíóúñ¿¡]/i.test(v)) err(k, `Spanish letters in "${v}"`);
    if (l === 'es') for (const [a, b] of ['¿?', '¡!']) if (v.split(a).length !== v.split(b).length) err(k, `"${a}" and "${b}" don't match in "${v}"`);
    if (!k.includes('section')) for (const g of glossary) for (const w of g.avoid?.[l] || []) if (new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'iu').test(v)) err(k, `"${w}" is on the avoid list, use "${g[l]}": "${v}"`);
  }
  if (l === 'es') for (const [p, t] of Object.entries(pages)) { const m = /[\p{L}]*f[bcdghjkmnpqvxz][\p{L}]*/iu.exec(t); if (m) err(`es handbook p. ${p}`, `lost letters in "${m[0]}"`); }
  // 10. Short labels stay short. The limits are the longest text that fits today, with some room.
  for (const [k, max] of Object.entries(read('locales/limits.json'))) for (const [p, v] of texts(ui)) if (p === k || p.startsWith(k + '.')) if ([...v].length > max) err(`${l}/ui.json`, `${p} has ${[...v].length} letters, the limit is ${max}: "${v}"`);
}

// 3. Every Vietnamese text in src/ is in vi/ui.json. Texts are cut at tags, quotes and ${...}, as the labels are at {…}.
{ const VI = /[ăâđêôơưàảãạằẳẵắặầẩẫấậèẻẽẹềểễếệìỉĩịòỏõọồổỗốộờởỡớợùủũụừửữứựỳỷỹỵý]/i;
  const clean = s => s.replace(/&amp;/g, '&').replace(/[‹›“”":.,;()·]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const all = texts(L.vi.ui).concat(texts(L.vi.hb)).map(x => ` ${clean(x[1].replace(/\{\w+\}/g, '|'))} `).join('\n');
  for (const f of ['src/index.html', 'src/static/sw.js', 'src/static/manifest.webmanifest']) {
    let s = readFileSync(join(root, f), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '\n').replace(/^\s*\/\/.*$/gm, '').replace(/;\s*\/\/ .*$/gm, ';').replace(/\}\s*\/\/ .*$/gm, '}').replace(/__\w+__/g, '|');
    for (let i = 0; i < 4; i++) s = s.replace(/\$\{[^{}]*\}/g, '|'); // innermost first
    for (const piece of s.split(/[<>'`"|\n]|\\u[0-9a-f]{4}/)) if (VI.test(piece) && !all.includes(` ${clean(piece)} `) && !all.includes(clean(piece))) err(f, `"${clean(piece)}" is not in vi/ui.json`);
  } }

if (errors.length) { console.error(`Text: ${errors.length} problem(s)\n` + errors.join('\n')); process.exit(1); }
console.log(`text OK: ${LANGS.map(l => `${l} ${Object.keys(L[l].q).length} questions, ${texts(L[l].ui).length} labels`).join('; ')}`);
