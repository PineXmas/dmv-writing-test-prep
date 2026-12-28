// Builds dist/ for one language: src/ + data/ + the version in package.json. Usage: node scripts/build.mjs [vi]
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { joinBank, readData } from './lib/bank.mjs';
import { escapes, fill } from './lib/fill.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const LOCALES = { vi: 'vi_VN', en: 'en_US', es: 'es_US' };
const lang = process.argv[2] || 'vi', locale = LOCALES[lang];
if (!locale) throw new Error(`unknown language "${lang}"`);
const { version, homepage: site } = JSON.parse(read('package.json'));
const text = readData(lang), { ui } = text, bank = joinBank(text);
const style = read('src/style.css');

const tokens = { VERSION: version, SITE: site, COUNT: String(bank.questions.length) };
const finish = s => s.replace(/__(VERSION|SITE|COUNT)__/g, (_, k) => tokens[k]);
const values = { lang, locale, style: style.trimEnd() };
// Escape "<" so the JSON can never close the <script> tag early.
const data = o => JSON.stringify(o).replace(/</g, '\\u003c');

// All of src/js becomes one script inside the page: one file to fingerprint, save offline and open from disk. Not shortened, so errors stay readable.
const bundle = await build({ entryPoints: [join(root, 'src/js/main.js')], bundle: true, write: false, format: 'iife', target: 'esnext', charset: 'utf8', logLevel: 'warning' });
const parts = { BANK: data(bank), UI: data(ui), SCRIPT: bundle.outputFiles[0].text.trimEnd() };

let html = finish(fill(read('src/index.html'), { ui, values }));
for (const k of Object.keys(parts)) if (html.split(`/*${k}*/`).length !== 2) throw new Error(`src/index.html must contain /*${k}*/ exactly once`);
html = html.replace(/\/\*(BANK|UI|SCRIPT)\*\//g, (_, k) => parts[k]);

mkdirSync(join(root, 'dist/fonts'), { recursive: true });
writeFileSync(join(root, 'dist/index.html'), html);
// version.json: the page's fingerprint, so the offline worker opens the saved page when nothing changed (Pine, Dec 24).
// Any change to the page counts, even without a new version number.
writeFileSync(join(root, 'dist/version.json'), JSON.stringify({ version, fp: createHash('sha256').update(html).digest('hex').slice(0, 16) }) + '\n');
writeFileSync(join(root, 'dist/.nojekyll'), '');
// Fonts are stored in the site (binary copy) so the page looks the same offline; the offline worker saves them too,
// and its slow-network screen uses the same font styles.
const fonts = readdirSync(join(root, 'src/fonts'));
for (const f of fonts) copyFileSync(join(root, 'src/fonts', f), join(root, 'dist/fonts', f));
const fontList = fonts.filter(f => f.endsWith('.woff2')).map(f => `'./fonts/${f}'`).join(', ');
const fontCss = (style.match(/@font-face\{[^}]*\}/g) || []).join('');
for (const f of readdirSync(join(root, 'src/static'))) {
  const out = fill(read(`src/static/${f}`), { ui, values, escape: f.endsWith('.js') ? escapes.js : escapes.html });
  writeFileSync(join(root, 'dist', f), finish(out).replace('/*FONTS*/', fontList).replace('/*FONTCSS*/', () => JSON.stringify(fontCss)));
}
// Link-preview picture for shared links (1200x630, top of the home screen).
copyFileSync(join(root, 'docs/og.png'), join(root, 'dist/og.png'));
console.log(`built dist/index.html v${version}, ${lang} (${bank.questions.length} questions, ${(html.length / 1024).toFixed(0)} KB)`);
