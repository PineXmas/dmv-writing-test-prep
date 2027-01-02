// Builds dist/: a folder with the app for each language, and beside them the files that all of them share.
// Usage: node scripts/build.mjs [vi en …], every live language when none is named.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { SAVED } from '../src/js/config.js';
import { LANGUAGES, joinBank, liveLanguages, readData } from './lib/bank.mjs';
import { fill, label } from './lib/fill.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const named = process.argv.slice(2),
  langs = named.length ? named : liveLanguages();
const dist = join(root, 'dist');
const unknown = langs.find(l => !LANGUAGES[l]);
if (unknown) throw new Error(`unknown language "${unknown}"`);

const { version, homepage: site } = JSON.parse(read('package.json'));
const style = read('src/style.css').trimEnd();
// The slow-network screen uses the same fonts as the app.
const fontStyle = (style.match(/@font-face\{[^}]*\}/g) || []).join('');
// So do its colours and its two buttons: these rules of style.css.
const SHARED = [
  ':root',
  ':root[data-theme=light]',
  ':root[data-theme=dark]',
  'button,select,input',
  ':focus-visible',
  '.btn',
  '.btn.primary',
  '.pair',
  '.pair .btn',
];
const sharedStyle = SHARED.map(selector => {
  const at = `\n${style.replace(/\}/g, '}\n')}`.split(`\n${selector}{`);
  if (at.length < 2) throw new Error(`style.css has no rule "${selector}"`);
  return `${selector}{${at[1].split('}')[0]}}`;
}).join('\n');
// The chosen theme, set before anything is drawn. theme.js does the rest later.
const theme = `<script>try{document.documentElement.dataset.theme=localStorage.getItem('${SAVED.theme}')||''}catch(e){}</script>`;
// A file of src/js and all it uses become one script inside the page: one file to fingerprint, save offline and open
// from disk. Not shortened, so errors stay readable.
const scriptOf = async file => {
  const bundle = await build({
    entryPoints: [join(root, 'src/js', file)],
    bundle: true,
    write: false,
    format: 'iife',
    target: 'esnext',
    charset: 'utf8',
    logLevel: 'warning',
  });
  return bundle.outputFiles[0].text.trimEnd();
};
const script = await scriptOf('main.js');

const facts = JSON.parse(read('data/bank.json'));
const tokens = {
  VERSION: version,
  SITE: site,
  COUNT: facts.questions.length,
  EXAM: facts.testFormat.adult.questions,
};
const finish = s => s.replace(/__(VERSION|SITE|COUNT|EXAM)__/g, (_, k) => tokens[k]);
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
  // The language button holds every name and shows this language's; its list and the setting hold the same buttons.
  // Always in this order (src/js/language-button.js, src/js/language.js).
  const names = langs
    .map(l => `<span lang="${l}"${l === lang ? ' class="on"' : ''}>${LANGUAGES[l].name}</span>`)
    .join('');
  const languages = langs
    .map(
      l =>
        `<button type="button" data-lang="${l}" lang="${l}" aria-pressed="${l === lang}">${LANGUAGES[l].name}</button>`,
    )
    .join('');
  const titleClass = label(ui, 'app.title').length > 20 ? ' class="long"' : ''; // a smaller size on phones
  const { name: language, locale } = LANGUAGES[lang];
  const values = {
    lang,
    language,
    locale,
    alternates,
    names,
    languages,
    titleClass,
    style,
    fontStyle,
    sharedStyle,
    theme,
  };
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

/* The files that all languages share. The main page leads to a language, or lets someone new choose one. */
const uiOf = Object.fromEntries(langs.map(l => [l, readData(l).ui]));
// It names itself in English, with the other languages behind it (Pine, Dec 28).
const inEnglish = (english, others) => `${english} (${others.join(', ')})`;
const others = langs.filter(l => l !== 'en'),
  english = readData('en').ui;
const mainValues = {
  title: inEnglish(
    label(english, 'app.name'),
    others.map(l => LANGUAGES[l].name),
  ),
  description: inEnglish(
    label(english, 'head.anyLanguage'),
    others.map(l => label(uiOf[l], 'head.anyLanguage')),
  ),
  links: langs.map(l => `<a href="${l}/" lang="${l}">${LANGUAGES[l].name}</a>`).join(' '),
  alternates,
  style: style.replaceAll('url(../fonts/', 'url(fonts/'),
};
const picker = Object.fromEntries(langs.map(l => [l, { name: LANGUAGES[l].name, picker: uiOf[l].picker }]));
const mainPage = put(
  'src/main-page.html',
  finish(fill(read('src/main-page.html'), { ui: english, values: mainValues })),
  {
    '/*PICKER*/': data(picker),
    '/*SCRIPT*/': await scriptOf('main-page.js'),
  },
);
write('index.html', mainPage);
// The offline worker asks for this first on each open. "fp" is for the worker of 1.28.2 and older, which knows one page.
write('version.json', JSON.stringify({ version, fp: fingerprint(mainPage), pages }) + '\n');
write('.nojekyll', '');
// Fonts are stored in the site (binary copy) so the page looks the same offline.
const fonts = readdirSync(join(root, 'src/fonts'));
mkdirSync(join(dist, 'fonts'), { recursive: true });
for (const f of fonts) copyFileSync(join(root, 'src/fonts', f), join(dist, 'fonts', f));
// Android cuts a home-screen icon to a shape of its own, and only a circle of 40% of the width is sure to stay. So there the
// same drawing gets a wider frame, in which all of it is inside that circle.
write(
  'app-icon-android.svg',
  put('src/static/app-icon.svg', read('src/static/app-icon.svg'), {
    'viewBox="18 18 72 72"': 'viewBox="5.500 5.500 97 97"',
  }),
);
const saved = [
  '',
  ...langs.flatMap(l => [`${l}/`, ...LANGUAGE_FILES.map(f => `${l}/${f}`)]),
  'tab-icon.svg',
  'app-icon.svg',
  'app-icon-android.svg',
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
console.log(`built dist/ v${version}: ${langs.join(', ')}`);
