// Compares the built files with 1.27.3, byte for byte (no browser). Run after `npm run build`.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { BASE, buildBase } from './base.mjs';

buildBase();
const NEW = 'dist', SKIP = new Set(['version.json', 'og.png', 'index.html']); // the page's fingerprint; a picture of the app; compared in parts below; readme/ holds the README pictures, new in 1.28.0
const list = d => readdirSync(d, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(d.length + 1)).filter(f => !SKIP.has(f) && !f.startsWith('readme/')).sort();
const bad = [], same = (what, a, b) => { if (Buffer.compare(Buffer.from(a), Buffer.from(b))) { let i = 0; while (a[i] === b[i]) i++; bad.push(`${what} differs at ${i}:\n  1.27.3: ${String(a.slice(i - 60, i + 60))}\n  new:    ${String(b.slice(i - 60, i + 60))}`); } };

const a = list(BASE), b = list(NEW);
if (String(a) !== String(b)) bad.push(`other files: 1.27.3 has ${a.filter(f => !b.includes(f)) || 'none'} more, new has ${b.filter(f => !a.includes(f)) || 'none'} more`);
for (const f of a.filter(f => b.includes(f))) same(f, readFileSync(join(BASE, f)), readFileSync(join(NEW, f)));

// The page: everything outside its scripts, which holds the styles and all page parts, must be the same bytes.
const page = d => readFileSync(join(d, 'index.html'), 'utf8'), cut = s => s.replace(/<script type="application\/json" id="\w+">[\s\S]*?<\/script>\n/g, '').replace(/<script>[\s\S]*?<\/script>/g, '<script>');
same('index.html without its scripts', cut(page(BASE)), cut(page(NEW)));
// The questions, one by one, and what else the page takes from the bank. Names of topics, sources and removed claims are now labels.
const part = (d, id) => JSON.parse(page(d).match(new RegExp(`id="${id}">(.*?)</script>`, 's'))[1]), x = part(BASE, 'bank'), y = part(NEW, 'bank'), ui = part(NEW, 'ui');
if (x.questions.length !== y.questions.length) bad.push(`${x.questions.length} questions, now ${y.questions.length}`);
x.questions.forEach((q, i) => { const n = y.questions[i]; if (!isDeepStrictEqual(q, n && { ...n, topic: ui.topics[n.topic] })) bad.push(`#${q.no} differs`); });
for (const [what, a, b] of [
  ['edition', x.meta.handbook.edition, y.handbook.edition], ['handbook link', x.meta.handbook.url, y.handbook.url],
  ['test sizes', ['adult', 'minor'].map(k => x.meta.testFormat[k]), ['adult', 'minor'].map(k => y.testFormat[k])],
  ['sources', Object.entries(x.meta.sources), Object.entries(ui.sources)], ['source links', x.meta.sourceUrls, y.sourceUrls], ['picture note', x.meta.imageNote, ui.info.pictures],
  ['removed claims', x.flags.map(f => [f.status, f.claim, f.note]), y.removed.map(r => [r.status, ui.removed[r.key].claim, ui.removed[r.key].note])],
]) if (!isDeepStrictEqual(a, b)) bad.push(`${what}: differs`);

if (bad.length) { console.error(`files: ${bad.length} difference(s) from 1.27.3\n` + bad.join('\n')); process.exit(1); }
console.log(`files OK: ${a.length} files and the page's styles and parts are the same as 1.27.3, and so are its ${y.questions.length} questions`);
