// Compares the built files with the earlier release, in the language of PAGE_LANG (no browser). Run after `npm run build`.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BASE, WAS, buildBase } from './base.mjs';

buildBase();
const NEW = 'dist', LANG = process.env.PAGE_LANG || 'vi', bad = [];
// The questions are the same bytes, and so is every label that the earlier release has.
const part = (file, id) => readFileSync(file, 'utf8').match(new RegExp(`id="${id}">(.*?)</script>`, 's'))[1];
const was = join(BASE, LANG, 'index.html'), now = join(NEW, LANG, 'index.html');
if (part(was, 'bank') !== part(now, 'bank')) bad.push('the questions differ');
const labels = (o, path = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[path + k, v]] : labels(v, `${path}${k}.`)));
const CHANGED = ['nav.edition', 'picker.later']; // on purpose in 1.32.0
const words = new Map(labels(JSON.parse(part(now, 'ui'))));
for (const [k, v] of labels(JSON.parse(part(was, 'ui')))) if (words.get(k) !== v && !CHANGED.includes(k)) bad.push(`label ${k}: "${v}", now "${words.get(k)}"`);
for (const f of ['icon.svg', ...new Set([...readdirSync(join(BASE, 'fonts')), ...readdirSync(join(NEW, 'fonts'))].map(f => `fonts/${f}`))]) if (!readFileSync(join(BASE, f)).equals(readFileSync(join(NEW, f)))) bad.push(`${f} differs`);

if (bad.length) { console.error(`files: ${bad.length} difference(s) from ${WAS}\n` + bad.join('\n')); process.exit(1); }
console.log(`files OK (${LANG}): the questions, labels (but ${CHANGED.join(', ')}), icon and fonts are the same as in ${WAS}`);
