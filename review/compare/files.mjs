// Compares the built files with 1.28.2, byte for byte (no browser). Run after `npm run build`.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BASE, buildBase } from './base.mjs';

buildBase();
const NEW = 'dist', bad = [];
const same = (what, a, b) => { if (a !== b) { let i = 0; while (a[i] === b[i]) i++; bad.push(`${what} differs at ${i}:\n  1.28.2: ${a.slice(Math.max(0, i - 60), i + 60)}\n  new:    ${b.slice(Math.max(0, i - 60), i + 60)}`); } };
const read = (d, f) => readFileSync(join(d, f), 'utf8');

// The Vietnamese page: the same bytes, but for the lines that name its address and the path to the files that all
// languages share (docs/specs/m3-english.md, Build).
const { homepage } = JSON.parse(readFileSync('package.json', 'utf8'));
const paths = s => s.replaceAll('url(../fonts/', 'url(fonts/').replace('register("../sw.js")', 'register("sw.js")').replace(/<link rel="alternate".*\n/g, '').replaceAll(`"${homepage}vi/`, `"${homepage}`);
same('the page', read(BASE, 'index.html'), paths(read(NEW, 'vi/index.html')));
same('icon.svg', read(BASE, 'icon.svg'), read(NEW, 'icon.svg'));
for (const f of new Set([...readdirSync(join(BASE, 'fonts')), ...readdirSync(join(NEW, 'fonts'))])) if (!readFileSync(join(BASE, 'fonts', f)).equals(readFileSync(join(NEW, 'fonts', f)))) bad.push(`fonts/${f} differs`);

if (bad.length) { console.error(`files: ${bad.length} difference(s) from 1.28.2\n` + bad.join('\n')); process.exit(1); }
console.log('files OK: the page, its icon and its fonts are the same as 1.28.2, but for the listed lines');
