// Compares the built files with 1.27.3, byte for byte (no browser). Run after `npm run build`.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { BASE, buildBase } from './base.mjs';

buildBase();
const NEW = 'dist', SKIP = new Set(['version.json', 'og.png', 'index.html']); // the page's fingerprint; a picture of the app; compared in parts below
const list = d => readdirSync(d, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(d.length + 1)).filter(f => !SKIP.has(f)).sort();
const bad = [], same = (what, a, b) => { if (Buffer.compare(Buffer.from(a), Buffer.from(b))) { let i = 0; while (a[i] === b[i]) i++; bad.push(`${what} differs at ${i}:\n  1.27.3: ${String(a.slice(i - 60, i + 60))}\n  new:    ${String(b.slice(i - 60, i + 60))}`); } };

const a = list(BASE), b = list(NEW);
if (String(a) !== String(b)) bad.push(`other files: 1.27.3 has ${a.filter(f => !b.includes(f)) || 'none'} more, new has ${b.filter(f => !a.includes(f)) || 'none'} more`);
for (const f of a.filter(f => b.includes(f))) same(f, readFileSync(join(BASE, f)), readFileSync(join(NEW, f)));

// The page: everything outside its scripts, which holds the styles and all page parts, must be the same bytes.
const page = d => readFileSync(join(d, 'index.html'), 'utf8'), cut = s => s.replace(/<script type="application\/json" id="\w+">[\s\S]*?<\/script>\n/g, '').replace(/<script>[\s\S]*?<\/script>/g, '<script>');
same('index.html without its scripts', cut(page(BASE)), cut(page(NEW)));
// The questions, one by one, and what else the page shows from the bank.
const bank = d => JSON.parse(page(d).match(/id="bank">(.*?)<\/script>/s)[1]), x = bank(BASE), y = bank(NEW);
if (x.questions.length !== y.questions.length) bad.push(`${x.questions.length} questions, now ${y.questions.length}`);
x.questions.forEach((q, i) => { if (!isDeepStrictEqual(q, y.questions[i])) bad.push(`#${q.no} differs`); });
for (const [what, f] of Object.entries({ edition: b => b.meta.handbook.edition, 'handbook link': b => b.meta.handbook.url, 'test sizes': b => ['adult', 'minor'].map(k => b.meta.testFormat[k]), sources: b => Object.entries(b.meta.sources), links: b => b.meta.sourceUrls, 'picture note': b => b.meta.imageNote, 'removed claims': b => b.flags })) if (!isDeepStrictEqual(f(x), f(y))) bad.push(`${what}: differs`);

if (bad.length) { console.error(`files: ${bad.length} difference(s) from 1.27.3\n` + bad.join('\n')); process.exit(1); }
console.log(`files OK: ${a.length} files and the page's styles and parts are the same as 1.27.3, and so are its ${y.questions.length} questions`);
