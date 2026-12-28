// Checks the code of the page against the texts (no browser, no AI). Usage: node scripts/check-code.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const VI = /[ăâđêôơưàảãạằẳẵắặầẩẫấậèẻẽẹềểễếệìỉĩịòỏõọồổỗốộờởỡớợùủũụừửữứựỳỷỹỵý]/i;

// A file uses only its own layer and the ones before it (docs: CONTRIBUTING.md, How the code is cut).
const LAYERS = [
  ['config', 'text', 'questions', 'save-formats', 'storage', 'dom'],
  ['stats', 'session', 'setups'],
  ['art', 'question-view', 'nav', 'note', 'theme', 'offline'],
  ['boxes/'],
  ['pages/'],
  ['main'],
];
const layerOf = file =>
  LAYERS.findIndex(l => l.some(x => (x.endsWith('/') ? file.startsWith(`js/${x}`) : file === `js/${x}.js`)));

// files: { 'js/main.js': text, 'index.html': text, … } under src/. Returns the problems.
export function checkCode(files, ui) {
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
      code = js
        ? transformSync(text.replace('/*FONTCSS*/', 'null'), { charset: 'utf8' }).code
        : text.replace(/<!--[\s\S]*?-->/g, ''); // comments go
    // 1. No words in the code. The one exception: the topic names that old saves hold.
    if (file !== 'js/save-formats.js')
      for (const line of code.split('\n'))
        if (VI.test(line))
          bad.push(`${file}: Vietnamese in the code, use a text of ui.json: ${line.trim().slice(0, 120)}`);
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
  // 3. Every text is used.
  for (const k of keys) if (!used.has(k)) bad.push(`ui.json: "${k}" is not used anywhere`);
  return bad;
}

export function readSources() {
  const src = join(dirname(fileURLToPath(import.meta.url)), '../src'),
    files = {};
  for (const f of readdirSync(src, { recursive: true }))
    if (/\.(js|html|webmanifest)$/.test(f)) files[f] = readFileSync(join(src, f), 'utf8');
  return { files, ui: JSON.parse(readFileSync(join(src, '../data/locales/vi/ui.json'), 'utf8')) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { files, ui } = readSources(),
    bad = checkCode(files, ui);
  if (bad.length) {
    console.error(`Code: ${bad.length} problem(s)\n` + bad.join('\n'));
    process.exit(1);
  }
  console.log(`code OK: ${Object.keys(files).length} files, every text exists and is used`);
}
