// Builds dist/index.html from src/index.html + data/question-bank.json + package.json version.
// One source of truth: edit the bank or the page, run `npm run build`, and every copy
// (GitHub Pages) is published from dist/index.html.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const { version, homepage: site } = JSON.parse(read('package.json'));
const bank = JSON.parse(read('data/question-bank.json'));
let html = read('src/index.html');

const must = (token) => { if (html.split(token).length !== 2) throw new Error(`src/index.html must contain ${token} exactly once`); };
must('/*BANK*/'); if (!html.includes('__VERSION__')) throw new Error('src/index.html must contain __VERSION__');
// Escape "<" so the JSON can never close the <script> tag early.
const json = JSON.stringify(bank).replace(/</g, '\\u003c');
html = html.replace('/*BANK*/', () => json).replaceAll('__VERSION__', version).replaceAll('__SITE__', site).replaceAll('__COUNT__', String(bank.questions.length));

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/index.html'), html);
// version.json: the page's fingerprint, so the offline worker opens the saved page when nothing changed (Pine, Dec 24).
// Any change to the page counts, even without a new version number.
writeFileSync(join(root, 'dist/version.json'), JSON.stringify({ version, fp: createHash('sha256').update(html).digest('hex').slice(0, 16) }) + '\n');
writeFileSync(join(root, 'dist/.nojekyll'), '');
// Extra files for the GitHub Pages copy (offline + add to home screen). __VERSION__ is filled in here too.
// Fonts are stored in the site (binary copy) so the page looks the same offline; the offline helper saves them too.
mkdirSync(join(root, 'dist/fonts'), { recursive: true });
const fonts = readdirSync(join(root, 'src/fonts')).filter(f => f.endsWith('.woff2'));
for (const f of readdirSync(join(root, 'src/fonts'))) copyFileSync(join(root, 'src/fonts', f), join(root, 'dist/fonts', f));
const fontList = fonts.map(f => `'./fonts/${f}'`).join(', ');
const fontCss = (read('src/index.html').match(/@font-face\{[^}]*\}/g) || []).join(''); // the slow-connection screen in sw.js uses the same fonts
for (const f of readdirSync(join(root, 'src/static'))) writeFileSync(join(root, 'dist', f), read(`src/static/${f}`).replaceAll('__VERSION__', version).replaceAll('__SITE__', site).replace('/*FONTS*/', fontList).replace('/*FONTCSS*/', () => JSON.stringify(fontCss)));
// Link-preview picture for shared links (1200x630, top of the home screen; binary copy).
copyFileSync(join(root, 'docs/og.png'), join(root, 'dist/og.png'));
console.log(`built dist/index.html v${version} (${bank.questions.length} questions, ${(html.length / 1024).toFixed(0)} KB)`);
