// Checks the code of the page against the texts (no browser, no AI). Usage: node scripts/check-code.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';
import { LANGUAGES } from './lib/bank.mjs';

// Words written in the code or the page instead of in ui.json. A script can't know every word, so it looks at how code
// differs from words: names in code are plain letters without a capital at the start of a word, and a text goes to the
// screen through a few known calls.
const NAMES = ['Enter', 'Escape', 'Be Vietnam Pro', 'Arial,sans-serif']; // keys and fonts
const looksLikeWords = s =>
  !NAMES.includes(s) && (/(^|\s)[A-Z][a-z]/.test(s) || /\p{L}/u.test(s.replace(/[\x00-\x7F]/g, '')));
const TO_SCREEN = [
  /\bel\("[^"]*", (?:null|"[^"]*"), (["`])(.*?)\1/g,
  /\.(?:textContent|innerText|title|placeholder|ariaLabel) = (["`])(.*?)\1/g,
  /\b(?:createTextNode|showNote|link|alert|append|prepend)\((["`])(.*?)\1/g,
  /setAttribute\("(?:aria-label|title|placeholder|alt)", (["`])(.*?)\1/g,
];
const bare = s => s.replace(/\$\{[^}]*\}|\{\{[^}]*\}\}/g, ''); // without the places that get filled
export function wordsIn(code, js) {
  const found = new Set();
  // Text between tags and in the attributes a person reads, in the page or in HTML inside a script. A part with its own
  // lang="…" is the same in every language (the DMV's credit line), and signs have their official words in capitals.
  const page = code
    .replace(/<(style|script)\b[\s\S]*?<\/\1>/g, '')
    .replace(/<(\w+)[^>]*\blang="[a-z]+"[^>]*>[^<]*<\/\1>/g, '');
  for (const [, s] of page.matchAll(/>([^<>=;(){}\n]*(?:\{\{[^}]*\}\}[^<>=;(){}\n]*)*)</g))
    if (!/`|&&/.test(s) && (/[a-z]{2}/.test(bare(s)) || looksLikeWords(bare(s)))) found.add(s.trim());
  for (const [, s] of page.matchAll(/\b(?:aria-label|title|placeholder|alt)="([^"]*)"/g))
    if (/[a-z]{2}/i.test(bare(s))) found.add(s);
  if (js) {
    for (const [, , s] of code.matchAll(/(["`])((?:(?!\1)[^\\\n<])*)\1/g)) if (looksLikeWords(bare(s))) found.add(s);
    for (const call of TO_SCREEN) for (const [, , s] of code.matchAll(call)) if (/[a-z]{2}/.test(bare(s))) found.add(s);
  }
  return [...found];
}

// A file uses only its own layer and the ones before it (docs/ARCHITECTURE.md, How the code is cut).
const LAYERS = [
  ['config', 'text', 'questions', 'save-formats', 'storage', 'saved-language', 'dom'],
  ['stats', 'kinds', 'session', 'setups'],
  ['art', 'question-view', 'nav', 'note', 'theme', 'language', 'language-button', 'offline'],
  ['boxes/'],
  ['pages/'],
  ['main', 'main-page'],
];
const layerOf = file =>
  LAYERS.findIndex(l => l.some(x => (x.endsWith('/') ? file.startsWith(`js/${x}`) : file === `js/${x}.js`)));

// files: { 'js/main.js': text, 'index.html': text, … } under src/. build: the code of the build, which uses texts too.
// Returns the problems.
export function checkCode(files, ui, build = '') {
  const bad = [],
    keys = new Set(),
    used = new Set();
  const walk = (o, path) => {
    for (const [k, v] of Object.entries(o)) {
      const p = path ? `${path}.${k}` : k;
      if (typeof v === 'string' || v.other) keys.add(p);
      else walk(v, p);
    }
  };
  walk(ui, '');
  const use = (file, key) => {
    if (keys.has(key)) used.add(key);
    else bad.push(`${file}: there is no text "${key}"`);
  };
  const useAll = (file, start) => {
    const all = [...keys].filter(k => k.startsWith(start));
    if (!all.length) bad.push(`${file}: there are no texts "${start}…"`);
    all.forEach(k => used.add(k));
  };

  for (const [file, text] of Object.entries(files)) {
    const js = file.endsWith('.js'),
      code = js ? transformSync(text, { charset: 'utf8' }).code : text.replace(/<!--[\s\S]*?-->/g, ''); // comments go
    // 1. No words in the code. The one exception: the topic names that old saves hold.
    if (file !== 'js/save-formats.js')
      for (const words of wordsIn(code, js)) bad.push(`${file}: words in the code, use a text of ui.json: ${words}`);
    // 1b. The files of the app stay in their layers, and the logic never touches the screen.
    if (file.startsWith('js/')) {
      const layer = layerOf(file);
      if (layer < 0) bad.push(`${file}: not in a layer, add it to LAYERS`);
      for (const [, from] of code.matchAll(/\bfrom "([^"]+)"/g)) {
        const other = join(dirname(file), from);
        if (layerOf(other) > layer) bad.push(`${file}: uses ${other}, which is in a later layer`);
      }
      if (layer === 1 && /\b(document|window)\b/.test(code)) bad.push(`${file}: logic must not touch the screen`);
    }
    // 2. Every text the code asks for exists.
    for (const [, key] of code.matchAll(/\{\{(?:json:)?([\w-]+\.[\w.-]+)/g)) use(file, key);
    if (js) {
      for (const [, key] of code.matchAll(/["'`]([A-Za-z]\w*(?:\.[\w-]+)+)["'`]/g))
        if (Object.hasOwn(ui, key.split('.')[0])) use(file, key);
      for (const [, start] of code.matchAll(/`([A-Za-z]\w*(?:\.[\w-]+)*\.)\$\{/g))
        if (Object.hasOwn(ui, start.split('.')[0])) useAll(file, start);
    }
  }
  for (const [, key] of build.matchAll(/\blabel\([^']*'([^']+)'/g)) use('build.mjs', key);
  // 3. Every text is used.
  for (const k of keys) if (!used.has(k)) bad.push(`ui.json: "${k}" is not used anywhere`);
  return bad;
}

// One text for one thing (Pine, Jan 1, 2027). Two labels that read the same in every language are one label written twice,
// so a change would reach only one of them. uis: the ui.json of each language. The names of sources are quoted as they are.
export function writtenTwice(uis) {
  const first = new Map(),
    bad = [];
  const walk = (all, path) => {
    for (const k of Object.keys(all[0])) {
      const p = path ? `${path}.${k}` : k,
        texts = all.map(o => o?.[k]);
      if (typeof texts[0] === 'object') {
        if (p !== 'sources') walk(texts, p);
        continue;
      }
      const same = texts.map(s => String(s).replace(/[‹›]/g, '').trim().toLowerCase()).join('|');
      if (first.has(same)) bad.push(`ui.json: "${p}" says the same as "${first.get(same)}", use one of them`);
      else first.set(same, p);
    }
  };
  walk(uis, '');
  return bad;
}

// A colour for dark mode is light-dark(…). A rule for [data-theme=dark] misses everyone whose theme follows the phone.
export const onlyChosenTheme = css =>
  (css.match(/[^{}]*\[data-theme[^{}]*\{(?!color-scheme:)[^}]*\}/g) || []).map(
    rule => `style.css: use light-dark() in place of "${rule.trim()}"`,
  );

export function readUis() {
  const dir = join(dirname(fileURLToPath(import.meta.url)), '../data/locales');
  return Object.keys(LANGUAGES).map(l => JSON.parse(readFileSync(join(dir, l, 'ui.json'), 'utf8')));
}

export function readSources() {
  const src = join(dirname(fileURLToPath(import.meta.url)), '../src'),
    files = {};
  for (const f of readdirSync(src, { recursive: true }))
    if (/\.(js|html|webmanifest)$/.test(f)) files[f] = readFileSync(join(src, f), 'utf8');
  return {
    files,
    ui: JSON.parse(readFileSync(join(src, '../data/locales/vi/ui.json'), 'utf8')),
    build: readFileSync(join(src, '../scripts/build.mjs'), 'utf8'),
    css: readFileSync(join(src, 'style.css'), 'utf8'),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { files, ui, build, css } = readSources(),
    bad = [...checkCode(files, ui, build), ...writtenTwice(readUis()), ...onlyChosenTheme(css)];
  if (bad.length) {
    console.error(`Code: ${bad.length} problem(s)\n` + bad.join('\n'));
    process.exit(1);
  }
  console.log(`code OK: ${Object.keys(files).length} files, every text exists once and is used`);
}
