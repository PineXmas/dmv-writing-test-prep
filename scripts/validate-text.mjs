// Deterministic checks of the text in every language (no browser, no AI). The facts, which hold no language, are checked
// by validate-bank.mjs. Exits non-zero and lists every problem.
// Usage: node scripts/validate-text.mjs [data folder] [--partial]   (--partial: only what is written so far)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { LANGUAGES } from './lib/bank.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2),
  partial = args.includes('--partial');
const data = args.find(a => !a.startsWith('--')) || join(root, 'data');
const read = p => JSON.parse(readFileSync(join(data, p), 'utf8'));
const LANGS = Object.keys(LANGUAGES);
const errors = [],
  err = (where, msg) => errors.push(`${where}: ${msg}`);

const bank = read('bank.json'),
  glossary = read('locales/glossary.json').terms;
const L = Object.fromEntries(
  LANGS.map(l => [
    l,
    {
      q: read(`locales/${l}/questions.json`),
      ui: read(`locales/${l}/ui.json`),
      hb: read(`locales/${l}/handbook.json`),
      pages: read(`handbook/${l}-2025-pages.json`).pages,
    },
  ]),
);
const Q = bank.questions;
const QUOTE_WITHOUT_NUMBER = { vi: [193] }; // only on Pine's word (Dec 25)
const SHORT_QUOTE = { en: [16], es: [16] }; // the sign's own name: "Curve", "Curva"
const LONG_ANSWER = [198]; // Pine, Dec 20: the right answer spells out DUI

const NOTES = {
  all: [[/#\d/, 'a question number, which a test does not show']],
  en: [[/(?<![.\w])(we|we['’]\w+|our|ours|us|ourselves)\b/i, 'speaks as the makers of the app']],
  es: [[/(?<!\p{L})(nosotros|nuestr[oa]s?)(?!\p{L})/iu, 'speaks as the makers of the app']],
  vi: [
    [/chúng tôi|tự vẽ|trang này/i, 'speaks as the makers of the app'],
    [/[≥≤]|\bCA\b/, 'a shortcut, write it out'],
  ],
};

// Every text of a nested object as [path, text].
const texts = (o, path = '') =>
  Object.entries(o).flatMap(([k, v]) => {
    const p = path ? `${path}.${k}` : k;
    return typeof v === 'string' ? [[p, v]] : v && typeof v === 'object' ? texts(v, p) : [];
  });
const plain = s =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/(?<=[\p{L}\p{N}])-\s*(?=[\p{L}\p{N}])/gu, '')
    .replace(/\s+/g, ' ')
    .trim(); // the PDF text loses line-end hyphens
// Only the letters and digits, to find two texts that say the same.
const lettersOnly = s =>
  plain(s)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
// Is the quote on that page? "…" joins pieces of the same page, in order. Both already through plain().
const isOn = (page, quote) => {
  let from = 0;
  return quote.split('…').every(piece => {
    const i = page.indexOf(piece.trim(), from);
    from = i + piece.trim().length;
    return i >= 0;
  });
};

// Numbers in a text. Digits always count; words count from two up (one, un, một are also articles).
const WORDS = {
  vi: { hai: 2, ba: 3, bốn: 4, năm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9, mười: 10, nửa: 0.5 },
  en: { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, half: 0.5 },
  es: { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, mitad: 0.5 },
};
const ONE = {
  vi: /một (?=năm|phần)/,
  en: /\bone (?=year|third|fourth|fifth)|\ba (?=third|quarter|fifth)/,
  es: /\bun (?=año|tercio|cuarto|quinto)|\buna (?=tercera|cuarta|quinta)/,
};
const tidy = (s, l) => {
  s = s.toLowerCase();
  return l === 'vi'
    ? s.replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2')
    : s.replace(/(\d),(\d{3})/g, '$1$2');
};
const digits = (s, l) =>
  (
    tidy(s, l)
      .replace(/#\d+/g, '')
      .match(/\d+(?:\.\d+)?/g) || []
  ).map(Number);
const PARTS = {
  vi: [
    [/phần ba/g, '/3'],
    [/phần tư/g, '/4'],
    [/phần năm/g, '/5'],
    [/cả hai/g, 'cả'],
  ],
  en: [
    [/[- ]thirds?\b/g, ' /3'],
    [/[- ]quarters?\b/g, ' /4'],
    [/[- ]fifths?\b/g, ' /5'],
  ],
  es: [
    [/\btercios?\b/g, '/3'],
    [/\bcuartos?\b/g, '/4'],
    [/\bquintos?\b/g, '/5'],
  ],
};
const words = (s, l) => {
  let t = tidy(s, l).replace(ONE[l], m => m.replace(/\S+/, '1'));
  for (const [x, y] of PARTS[l]) t = t.replace(x, y);
  return [
    ...digits(t, l),
    ...(t.match(/[\p{L}]+/gu) || []).flatMap((w, i, a) =>
      w in WORDS[l] && !(w === 'năm' && !/^(giây|feet|ngày|tuổi)$/.test(a[i + 1] || '')) ? [WORDS[l][w]] : [],
    ),
  ];
};
const sorted = a => JSON.stringify([...a].sort((x, y) => x - y));
// The wording of a number answer with the numbers taken out; "1 foot" and "2 feet" share it.
const UNITS = {
  en: [
    [/\bfoot\b/g, 'feet'],
    [/\b(second|minute|hour|day|month|year|point|time|car|vehicle|block)\b/g, '$1s'],
  ],
  es: [
    [/\b(pie|segundo|minuto|hora|día|año|punto|pulgada|milla)\b/g, '$1s'],
    [/\bmes\b/g, 'meses'],
    [/\bvez\b/g, 'veces'],
    [/\bu (?=8|11)/g, 'o '],
  ],
  vi: [[/\bfoot\b/g, 'feet']],
};
const FRACTIONS = {
  en: /\b(?:a|one|two|three|#)[- ](?:third|quarter|fourth|fifth)s?\b|\bhalf\b/g,
  es: /\b(?:la mitad|(?:un|dos|tres|#) (?:tercio|cuarto|quinto|quinta parte)s?|(?:una|dos|tres) (?:tercera|cuarta|quinta)s? partes?)\b/g,
  vi: /một nửa|(?:một|hai|ba) phần (?:ba|tư|năm)/g,
};
const form = (s, l) => {
  let t = tidy(s, l).normalize('NFC').replace(/\s+/g, ' ').trim().replace(FRACTIONS[l], '#');
  for (const [a, b] of UNITS[l]) t = t.replace(a, b);
  t = t.replace(/\$?\d+(?:\.\d+)?%?/g, '#');
  for (const w of Object.keys(WORDS[l]).concat({ vi: 'một', en: 'one', es: 'un' }[l], l === 'es' ? 'una' : []))
    t = t.replace(new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'gu'), '#');
  return t;
};

for (const l of LANGS) {
  const { q: T, ui, hb, pages } = L[l],
    P = Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, plain(v)]));
  // 1. Complete, nothing extra, nothing empty.
  for (const id of Object.keys(T))
    if (!Q.some(q => q.id === id)) err(`${l} ${id}`, 'text for a question that is not in the bank');
  for (const [name, o] of [
    ['ui', ui],
    ['handbook', hb],
  ]) {
    const have = texts(o).map(x => x[0]),
      want = texts(name === 'ui' ? L.vi.ui : L.vi.hb).map(x => x[0]);
    const one = k => k.endsWith('.one'); // Vietnamese has no singular form
    if (!partial) for (const k of want) if (!have.includes(k)) err(`${l}/${name}.json`, `${k} is missing`);
    for (const k of have)
      if (!want.includes(k) && !(one(k) && want.includes(k.replace(/one$/, 'other'))))
        err(`${l}/${name}.json`, `${k} is not in the Vietnamese file`);
    if (l !== 'vi')
      for (const k of have)
        if (k.endsWith('.other') && !have.includes(k.replace(/other$/, 'one')))
          err(`${l}/${name}.json`, `${k} has no "one" form`);
  }
  if (l === 'vi' ? false : !isDeepStrictEqual(Object.keys(hb.parts || {}), Object.keys(L.vi.hb.parts)))
    err(`${l}/handbook.json`, 'parts differ from the Vietnamese file');
  if (l !== 'vi')
    for (const [n, title] of Object.entries(hb.parts || {}))
      if (!P[bank.partStarts[n]]?.includes(plain(title.replace(/^.*? – /, ''))))
        err(`${l}/handbook.json`, `the title of part ${n} is not on page ${bank.partStarts[n]}`);
  for (const [n, title] of Object.entries(hb.parts || {}))
    if (!P[bank.partStarts[n]]?.startsWith(plain(title.split(' – ')[0]) + '.'))
      err(`${l}/handbook.json`, `part ${n} does not start on page ${bank.partStarts[n]}`);
  // Everything the facts name has its text: topics and sources. Links are in handbook.json.
  if (!/^https:\/\/./.test(hb.url || '')) err(`${l}/handbook.json`, 'the handbook has no https URL');
  for (const topic of new Set(Q.map(q => q.topic)))
    if (!ui.topics[topic]) err(`${l}/ui.json`, `topic "${topic}" has no name`);
  for (const s of new Set([...Q.flatMap(q => q.sources), ...Object.keys(bank.sourceUrls)]))
    if (!ui.sources[s]) err(`${l}/ui.json`, `source "${s}" has no name`);
  for (const s of Object.keys(ui.sources))
    if (!Q.some(q => q.sources.includes(s))) err(`${l}/ui.json`, `no question has the source "${s}"`);
  const seen = new Map(),
    seenNumber = new Map();
  for (const q of Q) {
    const t = T[q.id],
      at = `${l} #${q.no}`,
      vi = L.vi.q[q.id];
    if (!t) {
      if (!partial) err(at, 'not written');
      continue;
    }
    if (!isDeepStrictEqual(Object.keys(t.choices || {}), q.choices)) {
      err(at, 'choices differ from the bank');
      continue;
    }
    if (!!t.number !== !!q.number || (t.pool || []).length !== (q.pool || 0)) {
      err(at, 'number or pool differs from the bank');
      continue;
    }
    for (const [k, v] of texts(t))
      if (!v.trim() || v !== v.trim() || /  /.test(v)) err(at, `${k} is empty or has stray spaces`);
    const same = seen.get(lettersOnly(t.q));
    if (same) err(at, `same question text as #${same}`);
    seen.set(lettersOnly(t.q), q.no);
    const C = Object.values(t.choices),
      right = t.choices[q.answer];
    // 4. The reference: a section, a page of the handbook, and a quote that is on that page.
    const { page, section, quote } = t.ref;
    if (!section) err(at, 'the reference has no section');
    if (!P[page]) err(at, `page ${page} is not a page of the handbook`);
    else if (typeof quote !== 'string' || quote.trim().length < (SHORT_QUOTE[l]?.includes(q.no) ? 4 : 8))
      err(at, 'the reference needs a quote (8+ letters)');
    else {
      if (!isOn(P[page], plain(quote))) {
        const there = Object.keys(P).filter(p => isOn(P[p], plain(quote)));
        err(at, `the quote is not on page ${page} (${there.length ? `it is on page ${there}` : 'nor on any other'})`);
      }
      if (q.number && !QUOTE_WITHOUT_NUMBER[l]?.includes(q.no))
        for (const n of words(t.number.value, l))
          if (!words(quote, l).includes(n)) err(at, `the quote does not show ${n}`);
    }
    // 5. The same numbers in every language.
    if (l !== 'vi') {
      const sameNumbers = (k, a, b) => {
        const x = digits(a, 'vi'),
          y = digits(b, l);
        for (const n of x) if (!words(b, l).includes(n)) err(at, `${k}: ${n} is in Vietnamese only`);
        for (const n of y) if (!words(a, 'vi').includes(n)) err(at, `${k}: ${n} is not in Vietnamese`);
      };
      sameNumbers('question', vi.q, t.q);
      for (const c of q.choices) sameNumbers(`choice ${c}`, vi.choices[c], t.choices[c]);
      if (q.number) {
        sameNumbers('number', vi.number.value, t.number.value);
        t.pool.forEach((v, i) => {
          if (vi.pool[i] && sorted(words(v, l)) !== sorted(words(vi.pool[i], 'vi')))
            err(at, `pool ${i + 1}: "${v}" is not the number of "${vi.pool[i]}"`);
        });
      }
    }
    // 6. Số cần nhớ: the row of the numbers table is the right answer of this question and of no other. Wrong values: the
    // right answer's wording with other numbers, so only memory tells them apart.
    if (q.number) {
      const { what, value } = t.number;
      if (what.length < 4 || !words(value, l).length) err(at, `the number needs a name and a value, not "${value}"`);
      if (seenNumber.has(what)) err(at, `number "${what}" is also on #${seenNumber.get(what)}`);
      seenNumber.set(what, q.no);
      if (!plain(right).includes(plain(t.number.value)))
        err(at, `number value "${t.number.value}" is not in the right answer`);
      if (new Set(t.pool.map(plain)).size !== t.pool.length) err(at, 'pool repeats a value');
      for (const v of t.pool) {
        if (plain(v) === plain(right)) err(at, 'pool holds the right answer');
        if (form(v, l) !== form(right, l)) err(at, `pool value "${v}" is not worded like "${right}"`);
      }
    }
    // 7. Fair choices.
    if (new Set(C.map(lettersOnly)).size !== C.length) err(at, 'two choices are the same');
    {
      const a = right.length,
        o = Math.max(
          ...Object.entries(t.choices)
            .filter(([k]) => k !== q.answer)
            .map(([, v]) => v.length),
        );
      if (a > 1.6 * o && a - o > 15 && !LONG_ANSWER.includes(q.no))
        err(at, `the right answer is much longer (${a} vs ${o} letters)`);
    }
  }
  // 8. Placeholders.
  const viUi = Object.fromEntries(texts(L.vi.ui)),
    holes = s => (s.match(/\{\w+\}/g) || []).sort().join();
  if (l !== 'vi')
    for (const [k, v] of texts(ui)) {
      const base = viUi[k] ?? viUi[k.replace(/one$/, 'other')];
      if (
        base != null &&
        holes(v) !== holes(base) &&
        !(k.endsWith('.one') && holes(v) === holes(base.replace('{n}', '')))
      )
        err(`${l}/ui.json`, `${k}: placeholders ${holes(v) || 'none'}, Vietnamese has ${holes(base) || 'none'}`);
    }
  // 9. Language.
  const own = [
    ...texts(ui).map(([k, v]) => [`${l}/ui.json ${k}`, v]),
    ...Q.filter(q => T[q.id]).flatMap(q =>
      texts({ ...T[q.id], ref: { section: T[q.id].ref.section } }).map(([k, v]) => [`${l} #${q.no} ${k}`, v]),
    ),
  ];
  if (l !== 'vi')
    for (const [k, v] of own) {
      if (/[ăâđêôơưàảãạằẳẵắặầẩẫấậèẻẽẹềểễếệìỉĩịòỏõọồổỗốộờởỡớợùủũụừửữứựỳỷỹỵý]/i.test(v))
        err(k, `Vietnamese letters in "${v}"`);
      if (l === 'en' && /[áéíóúñ¿¡]/i.test(v)) err(k, `Spanish letters in "${v}"`);
      if (l === 'es')
        for (const [a, b] of ['¿?', '¡!'])
          if (v.split(a).length !== v.split(b).length) err(k, `"${a}" and "${b}" don't match in "${v}"`);
    }
  for (const [k, v] of own)
    if (!k.includes('section'))
      for (const g of glossary)
        for (const w of g.avoid?.[l] || [])
          if (new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'iu').test(v))
            err(k, `"${w}" is on the avoid list, use "${g[l]}": "${v}"`);
  if (l === 'es')
    for (const [p, t] of Object.entries(pages)) {
      const m = /[\p{L}]*f[bcdghjkmnpqvxz][\p{L}]*/iu.exec(t);
      if (m) err(`es handbook p. ${p}`, `lost letters in "${m[0]}"`);
    }
  // 10. Tone: written for the person using the app (docs/UI-UX.md, Content and wording). A script finds only these marks of
  // a work note. Names of sources and sections are quoted as they are.
  for (const [k, v] of own)
    if (!/ sources\.|section/.test(k))
      for (const [mark, why] of NOTES[l].concat(NOTES.all)) if (mark.test(v)) err(k, `${why}: "${v}"`);
  // 11. Short labels stay short. The limits are the longest text that fits today, with some room.
  for (const [k, max] of Object.entries(read('locales/limits.json')))
    for (const [p, v] of texts(ui))
      if (p === k || p.startsWith(k + '.'))
        if ([...v].length > max) err(`${l}/ui.json`, `${p} has ${[...v].length} letters, the limit is ${max}: "${v}"`);
}

if (errors.length) {
  console.error(`Text: ${errors.length} problem(s)\n` + errors.join('\n'));
  process.exit(1);
}
console.log(
  `text OK: ${LANGS.map(l => `${l} ${Object.keys(L[l].q).length} questions, ${texts(L[l].ui).length} labels`).join('; ')}`,
);
