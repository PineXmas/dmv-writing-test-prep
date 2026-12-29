// Builds dist/: a folder with the app for each language, and beside them the files that all of them share.
// Usage: node scripts/build.mjs [vi en …], every live language when none is named. --copy writes to .test-site/ instead.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';
import { LANGUAGES, joinBank, liveLanguages, readData } from './lib/bank.mjs';
import { fill } from './lib/fill.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { copy: { type: 'boolean' } },
});
const langs = positionals.length ? positionals : liveLanguages();
const folder = options.copy ? '.test-site' : 'dist',
  dist = join(root, folder);
const unknown = langs.find(l => !LANGUAGES[l]);
if (unknown) throw new Error(`unknown language "${unknown}"`);

const { version, homepage: site } = JSON.parse(read('package.json'));
const style = read('src/style.css').trimEnd();
// The slow-network screen uses the same fonts as the app.
const fontStyle = (style.match(/@font-face\{[^}]*\}/g) || []).join('');
// All of src/js becomes one script inside the page: one file to fingerprint, save offline and open from disk. Not
// shortened, so errors stay readable.
const bundle = await build({
  entryPoints: [join(root, 'src/js/main.js')],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'esnext',
  charset: 'utf8',
  logLevel: 'warning',
});
const script = bundle.outputFiles[0].text.trimEnd();

const tokens = { VERSION: version, SITE: site, COUNT: JSON.parse(read('data/bank.json')).questions.length };
const finish = s => s.replace(/__(VERSION|SITE|COUNT)__/g, (_, k) => tokens[k]);
// For search engines: the same page in the other languages, and the main page for any other language.
const alternates = [...langs.map(l => [l, `${l}/`]), ['x-default', '']]
  .map(([l, path]) => `<link rel="alternate" hreflang="${l}" href="${site}${path}">`)
  .join('\n');
const write = (file, text) => {
  const to = join(dist, file);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, text);
};
// Puts data into a source file at its one mark, such as /*BANK*/.
const put = (file, text, parts) => {
  for (const mark of Object.keys(parts))
    if (text.split(mark).length !== 2) throw new Error(`${file} must contain ${mark} exactly once`);
  return Object.entries(parts).reduce((out, [mark, part]) => out.replace(mark, () => part), text);
};
// Escape "<" so the JSON can never close the <script> tag early.
const data = o => JSON.stringify(o).replace(/</g, '\\u003c');
// Any change to a page changes its fingerprint, even without a new version number (Pine, Dec 24).
const fingerprint = page => createHash('sha256').update(page).digest('hex').slice(0, 16);

/* One language: the app, its slow-network screen and what a home-screen icon needs. Gives the page's fingerprint. */
const LANGUAGE_FILES = ['slow.html', 'manifest.webmanifest'];
function buildLanguage(lang) {
  const text = readData(lang),
    { ui } = text,
    bank = joinBank(text);
  const values = { lang, locale: LANGUAGES[lang].locale, alternates, style, fontStyle };
  const filled = file => finish(fill(read(file), { ui, values }));
  const page = put('src/index.html', filled('src/index.html'), {
    '/*BANK*/': data(bank),
    '/*UI*/': data(ui),
    '/*SCRIPT*/': script,
  });
  write(`${lang}/index.html`, page);
  for (const f of LANGUAGE_FILES) write(`${lang}/${f}`, filled(`src/static/${f}`));
  return fingerprint(page);
}
rmSync(dist, { recursive: true, force: true }); // so a language that isn't live never stays behind
const pages = Object.fromEntries(langs.map(lang => [lang, buildLanguage(lang)]));

/* The files that all languages share. The main page leads to a language. */
const [first] = langs;
const mainValues = { lang: first, locale: LANGUAGES[first].locale, alternates };
const mainPage = finish(fill(read('src/main-page.html'), { ui: readData(first).ui, values: mainValues }));
write('index.html', mainPage);
// The offline worker asks for this first on each open. "fp" is for the worker of 1.28.2 and older, which knows one page.
write('version.json', JSON.stringify({ version, fp: fingerprint(mainPage), pages }) + '\n');
write('.nojekyll', '');
// Fonts are stored in the site (binary copy) so the page looks the same offline.
const fonts = readdirSync(join(root, 'src/fonts'));
mkdirSync(join(dist, 'fonts'), { recursive: true });
for (const f of fonts) copyFileSync(join(root, 'src/fonts', f), join(dist, 'fonts', f));
const saved = [
  '',
  ...langs.flatMap(l => [`${l}/`, ...LANGUAGE_FILES.map(f => `${l}/${f}`)]),
  'icon.svg',
  ...fonts.filter(f => f.endsWith('.woff2')).map(f => `fonts/${f}`),
];
const worker = { '[/*LANGUAGES*/]': data(langs), '[/*FILES*/]': data(saved) };
const sitemap = {
  '/*PAGES*/': ['', ...langs.map(l => `${l}/`)].map(p => `  <url><loc>${site}${p}</loc></url>`).join('\n'),
};
for (const f of readdirSync(join(root, 'src/static')).filter(f => !LANGUAGE_FILES.includes(f))) {
  const text = finish(read(`src/static/${f}`));
  write(f, put(f, text, { 'sw.js': worker, 'sitemap.xml': sitemap }[f] || {}));
}
console.log(`built ${folder}/ v${version}: ${langs.join(', ')}`);
