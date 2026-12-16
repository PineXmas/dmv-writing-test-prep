// Deterministic checks of data/question-bank.json (no browser, no AI).
// Exits non-zero and lists every problem found.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bankPath = process.argv[2] || join(root, 'data/question-bank.json'); // a path argument lets tests feed a broken copy
const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
const page = readFileSync(join(root, 'src/index.html'), 'utf8');
const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);

// Image keys the page can draw: keys of the ART object in src/index.html.
const artStart = page.indexOf('const ART = (() => {');
const artEnd = page.indexOf('const artFor');
const artSrc = page.slice(artStart, artEnd);
const artKeys = new Set([...artSrc.matchAll(/'([a-z0-9-]+)'\s*:/g)].map(m => m[1]));

const { meta, questions: Q, flags = [] } = bank;
const sources = meta.sources || {};
const urls = meta.sourceUrls || {};
const isUrl = u => { try { const x = new URL(u); return x.protocol === 'https:'; } catch { return false; } };

if (!meta.testFormat?.adult?.questions || !meta.testFormat?.minor?.questions) errors.push('meta.testFormat incomplete');
for (const k of ['url', 'englishOnline']) if (!isUrl(meta.handbook?.[k])) errors.push(`meta.handbook.${k} is not an https URL`);
for (const [k, u] of Object.entries(urls)) { if (!isUrl(u)) errors.push(`meta.sourceUrls.${k} is not an https URL`); if (!sources[k]) errors.push(`meta.sourceUrls.${k} has no entry in meta.sources`); }
for (const t of ['adult', 'minor']) { const f = meta.testFormat[t]; if (f.questions > Q.length) errors.push(`testFormat.${t} needs ${f.questions} questions, bank has ${Q.length}`); if (f.passCorrect > f.questions) errors.push(`testFormat.${t} pass > questions`); }

const ids = new Set(), nos = new Set();
const NUM = bank.meta?.numbering || {};
if (!Number.isInteger(NUM.lastNo) || !Array.isArray(NUM.retiredNos)) errors.push('meta.numbering needs lastNo (number) and retiredNos (list)');
NUM.retiredNos = NUM.retiredNos || [];
const norm = s => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const seenText = new Map();
for (const q of Q) {
  const id = q.id;
  if (typeof id !== 'string' || !/^q-[0-9a-z]{4,}$/.test(id)) err(id, 'id must be a hidden key like "q-1a2b3c"');
  if (ids.has(id)) err(id, 'duplicate id'); ids.add(id);
  if (!Number.isInteger(q.no) || q.no < 1) err(id, 'no (shown number) must be a whole number from 1');
  else { if (nos.has(q.no)) err(id, `shown number #${q.no} is used twice`); nos.add(q.no);
    if (q.no > NUM.lastNo) err(id, `shown number #${q.no} is above meta.numbering.lastNo (${NUM.lastNo}); raise lastNo when adding`);
    if (NUM.retiredNos.includes(q.no)) err(id, `shown number #${q.no} was retired and must not be reused`); }
  for (const f of ['topic', 'q', 'explain']) if (typeof q[f] !== 'string' || !q[f].trim()) err(id, `missing ${f}`);
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 5) err(id, 'options must be 2-5 strings');
  else {
    if (q.options.some(o => typeof o !== 'string' || !o.trim())) err(id, 'empty option');
    if (new Set(q.options.map(norm)).size !== q.options.length) err(id, 'two options are the same');
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) err(id, 'answer index out of range');
    else if (Array.isArray(q.options) && q.options.length > 1) {
      // The right answer must not give itself away by being much longer than every wrong one.
      const a = q.options[q.answer].length, o = Math.max(...q.options.filter((_, i) => i !== q.answer).map(x => x.length));
      if (a > 1.6 * o && a - o > 15) err(id, `right answer is much longer than the others (${a} vs ${o} letters)`);
    }
  }
  const t = norm(q.q || '');
  if (seenText.has(t)) err(id, `same question text as ${seenText.get(t)}`); else seenText.set(t, id);
  if (!q.ref || !q.ref.part || !q.ref.section) err(id, 'ref needs part and section');
  else if (q.ref.page == null && !q.ref.pageNote) err(id, 'ref without page needs pageNote');
  else if (q.ref.page != null && !(Number.isInteger(q.ref.page) && q.ref.page > 0 && q.ref.page < 200)) err(id, 'ref.page out of range');
  if (!Array.isArray(q.sources) || !q.sources.length) err(id, 'no sources');
  else {
    for (const s of q.sources) if (!sources[s]) err(id, `unknown source ${s}`);
    const sc = q.sources.filter(s => s !== 'HB').length;
    if (q.sourceCount !== sc) err(id, `sourceCount ${q.sourceCount} but ${sc} non-handbook sources`);
    const off = q.sources.some(s => /^DMV\d$/.test(s) || s === 'D5S');
    if (q.official !== off) err(id, `official=${q.official} but sources say ${off}`);
  }
  if (q.img != null) {
    if (!artKeys.has(q.img)) err(id, `image "${q.img}" is not drawn by the page`);
    if (!['sign', 'scene'].includes(q.imgKind)) err(id, 'imgKind must be sign or scene');
  } else if (q.imgKind) err(id, 'imgKind without img');
}
for (const f of flags) if (!f.claim || !f.status) errors.push('flag entry missing claim or status');

if (errors.length) { console.error(`Question bank: ${errors.length} problem(s)\n` + errors.join('\n')); process.exit(1); }
console.log(`question bank OK: ${Q.length} questions, ${new Set(Q.map(q => q.topic)).size} topics, ${Q.filter(q => q.img).length} images, ${artKeys.size} drawable images, ${flags.length} flagged claims`);
