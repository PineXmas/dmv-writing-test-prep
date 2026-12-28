// Deterministic checks of the questions as the Vietnamese page shows them (no browser, no AI).
// Exits non-zero and lists every problem found.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { joinBank, readData } from './lib/bank.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = readData('vi'),
  { numbering: NUM, partStarts } = data.bank;
const { bank, numbering } = process.argv[2]
  ? JSON.parse(readFileSync(process.argv[2], 'utf8'))
  : { bank: joinBank(data) }; // a file lets the tests feed a broken copy
Object.assign(NUM, numbering);
const page = readFileSync(join(root, 'src/js/art.js'), 'utf8');
const errors = [];
// Handbook text by printed page (CC BY-NC 4.0, DMV), used to check each reference quote.
const HB = JSON.parse(readFileSync(join(root, 'data/handbook/vi-2025-pages.json'), 'utf8'));
const hbNorm = s =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/-\s*\n\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
// "…" in a quote joins pieces of the same page, in order.
const onPage = (text, quote) => {
  const t = hbNorm(text);
  let from = 0;
  return hbNorm(quote)
    .split('…')
    .every(x => {
      const i = t.indexOf(x.trim(), from);
      from = i + x.trim().length;
      return i >= 0;
    });
};
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const pnorm = s => s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
// The words of an answer with every number taken out: "300 feet" and "1.000 feet" share it, "Ba giây" and "Mười giây"
// too.
const NUMW = 'một|hai|ba|bốn|tư|năm|sáu|bảy|tám|chín|mười|mươi|trăm|nghìn|nửa|phần';
const form = s =>
  pnorm(s)
    .replace(/\bfoot\b/g, 'feet')
    .replace(/\$?\d+(?:[.,]\d+)*%?/g, '#')
    .replace(new RegExp(`(^|[\\s(])(?:${NUMW})(?=$|[\\s,.)])`, 'gu'), '$1#')
    .replace(/#(?:\s+#)+/g, '#');

// Image keys the page can draw: keys of the ART object.
const artStart = page.indexOf('const ART = (() => {');
const artEnd = page.indexOf('const artFor');
const artSrc = page.slice(artStart, artEnd);
const artKeys = new Set([...artSrc.matchAll(/'([a-z0-9-]+)'\s*:/g)].map(m => m[1]));

const { questions: Q, testFormat, handbook, sourceUrls: urls, removed } = bank,
  { sources, topics } = data.ui;
const isUrl = u => {
  try {
    const x = new URL(u);
    return x.protocol === 'https:';
  } catch {
    return false;
  }
};

if (!testFormat?.adult?.questions || !testFormat?.minor?.questions) errors.push('testFormat incomplete');
if (!isUrl(handbook?.url)) errors.push('the handbook has no https URL');
for (const [k, u] of Object.entries(urls)) {
  if (!isUrl(u)) errors.push(`sourceUrls.${k} is not an https URL`);
  if (!sources[k]) errors.push(`sourceUrls.${k} has no name in ui.json`);
}
for (const t of ['adult', 'minor']) {
  const f = testFormat[t];
  if (f.questions > Q.length) errors.push(`testFormat.${t} needs ${f.questions} questions, bank has ${Q.length}`);
  if (f.passCorrect > f.questions) errors.push(`testFormat.${t} pass > questions`);
}

const ids = new Set(),
  nos = new Set();
if (!Number.isInteger(NUM.lastNo) || !Array.isArray(NUM.retiredNos))
  errors.push('numbering needs lastNo (number) and retiredNos (list)');
const norm = s =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
const seenText = new Map(),
  seenFact = new Map();
for (const q of Q) {
  const id = q.id;
  if (typeof id !== 'string' || !/^q-[0-9a-z]{4,}$/.test(id)) err(id, 'id must be a hidden key like "q-1a2b3c"');
  if (ids.has(id)) err(id, 'duplicate id');
  ids.add(id);
  if (!Number.isInteger(q.no) || q.no < 1) err(id, 'no (shown number) must be a whole number from 1');
  else {
    if (nos.has(q.no)) err(id, `shown number #${q.no} is used twice`);
    nos.add(q.no);
    if (q.no > NUM.lastNo)
      err(id, `shown number #${q.no} is above numbering.lastNo (${NUM.lastNo}); raise lastNo when adding`);
    if (NUM.retiredNos.includes(q.no)) err(id, `shown number #${q.no} was retired and must not be reused`);
  }
  for (const f of ['q', 'explain']) if (typeof q[f] !== 'string' || !q[f].trim()) err(id, `missing ${f}`);
  if (!topics[q.topic]) err(id, `topic "${q.topic}" has no name in ui.json`);
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 5) err(id, 'options must be 2-5 strings');
  else {
    if (q.options.some(o => typeof o !== 'string' || !o.trim())) err(id, 'empty option');
    if (new Set(q.options.map(norm)).size !== q.options.length) err(id, 'two options are the same');
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length)
      err(id, 'answer index out of range');
    else if (Array.isArray(q.options) && q.options.length > 1) {
      // The right answer must not give itself away by being much longer than every wrong one.
      const a = q.options[q.answer].length,
        o = Math.max(...q.options.filter((_, i) => i !== q.answer).map(x => x.length));
      // Only exception: #198 (q-07fada), where Pine accepted the long right answer that spells out DUI (Dec 20, 2026).
      if (a > 1.6 * o && a - o > 15 && id !== 'q-07fada')
        err(id, `right answer is much longer than the others (${a} vs ${o} letters)`);
    }
  }
  const t = norm(q.q || '');
  if (seenText.has(t)) err(id, `same question text as ${seenText.get(t)}`);
  else seenText.set(t, id);
  // Handbook reference: printed page + a short quote that must appear on that page of the handbook text.
  const r = q.ref || {};
  if (!r.part || !r.section) err(id, 'ref needs part and section');
  else if (!Number.isInteger(r.page) || !HB.pages[String(r.page)])
    err(id, `ref.page ${r.page} is not a page of the handbook`);
  else {
    if (typeof r.quote !== 'string' || r.quote.trim().length < 8)
      err(id, 'ref needs a quote (8+ letters) from the cited page');
    else if (!onPage(HB.pages[String(r.page)], r.quote)) {
      const at = Object.keys(HB.pages).filter(p => onPage(HB.pages[p], r.quote));
      err(
        id,
        `ref quote is not on page ${r.page}` +
          (at.length ? ` (found on page ${at.join(', ')})` : ' (not found in the handbook)'),
      );
    }
    const pn = +(/Phần (\d+)/.exec(r.part) || [])[1],
      starts = Object.entries(partStarts)
        .map(([k, v]) => [+k, v])
        .sort((a, b) => a[1] - b[1]);
    const partOf = starts.filter(([, s]) => r.page >= s).pop();
    if (!partOf || partOf[0] !== pn)
      err(id, `ref.part says Phần ${pn} but page ${r.page} is in Phần ${partOf && partOf[0]}`);
  }
  if (!Array.isArray(q.sources) || !q.sources.length) err(id, 'no sources');
  else {
    for (const s of q.sources) if (!sources[s]) err(id, `unknown source ${s}`);
    const sc = q.sources.filter(s => s !== 'HB').length;
    if (q.sourceCount !== sc) err(id, `sourceCount ${q.sourceCount} but ${sc} non-handbook sources`);
    const off = q.sources.some(s => /^DMV\d$/.test(s) || s === 'D5S');
    if (q.official !== off) err(id, `official=${q.official} but sources say ${off}`);
    // Thường gặp (Pine, 1.14.0): in a DMV sample test or the DMV 2014 booklet, or in 2+ Quizlet sets shared by test
    // takers.
    const hot = off || q.sources.filter(s => /^QS\d$/.test(s)).length >= 2;
    if (q.hot !== hot) err(id, `hot=${q.hot} but the Thường gặp rule says ${hot}`);
  }
  // Số cần nhớ: a question with a fact asks exactly that number, so the numbers table maps 1:1 to questions.
  if (q.age != null && q.age !== 'adult' && q.age !== 'minor') err(id, `age "${q.age}" must be adult or minor`);
  if (q.fact != null) {
    const f = q.fact,
      ans = String(q.options?.[q.answer] ?? '');
    if (typeof f.what !== 'string' || f.what.length < 4 || typeof f.value !== 'string' || !f.value)
      err(id, 'fact needs what and value');
    else if (!/\d|một nửa|ba |bốn /i.test(f.value + ' ')) err(id, `fact value "${f.value}" has no number`);
    else if (!ans.toLowerCase().includes(f.value.toLowerCase()))
      err(id, `fact value "${f.value}" is not in the right answer`);
    else if (seenFact.has(f.what)) err(id, `fact "${f.what}" also on ${seenFact.get(f.what)}`);
    else seenFact.set(f.what, id);
  }
  // Wrong-answer pools (T-009/T-010, Pine Dec 20/22): every Số cần nhớ question has one; the app shows 2 of them each
  // time. Each wrong value has the right answer's exact form with only the numbers changed, so only memory tells them
  // apart.
  if (q.pool != null || q.fact != null) {
    const ans = String(q.options?.[q.answer] ?? ''),
      P = q.pool;
    if (q.fact == null) err(id, 'pool on a question that is not in Số cần nhớ');
    else if (!Array.isArray(P)) err(id, 'Số cần nhớ question needs a pool of wrong values');
    else {
      const seen = new Set();
      if (P.length < 4 || P.length > 7) err(id, `pool has ${P.length} wrong values (4 to 7)`);
      for (const v of P) {
        const n = typeof v === 'string' ? pnorm(v) : '';
        if (!n) {
          err(id, 'pool value must be text');
          continue;
        }
        if (n === pnorm(ans)) err(id, `pool holds the right answer "${v}"`);
        if (seen.has(n)) err(id, `pool repeats "${v}"`);
        seen.add(n);
        if (form(v) !== form(ans)) err(id, `pool value "${v}" is not in the form of "${ans}"`);
      }
    }
  }
  if (q.img != null) {
    if (!artKeys.has(q.img)) err(id, `image "${q.img}" is not drawn by the page`);
    if (!['sign', 'scene'].includes(q.imgKind)) err(id, 'imgKind must be sign or scene');
  } else if (q.imgKind) err(id, 'imgKind without img');
}
// Numbers: every number up to lastNo is used or retired (no silent gaps), and a "#N" in a question's text points to a
// question that exists.
for (let n = 1; n <= NUM.lastNo; n++)
  if (!nos.has(n) && !NUM.retiredNos.includes(n)) errors.push(`#${n} is neither used nor in retiredNos`);
for (const q of Q)
  for (const t of [q.q, q.explain, ...(q.options || [])])
    for (const m of String(t).matchAll(/#(\d+)/g))
      if (!nos.has(+m[1]) || +m[1] === q.no)
        errors.push(`${q.id}: text points to #${m[1]}, which is not another question`);
// Each current DMV Vietnamese sample test (DMV1-DMV4, 10 questions each on dmv.ca.gov) must be fully in the bank.
for (const s of ['DMV1', 'DMV2', 'DMV3', 'DMV4']) {
  const n = Q.filter(q => (q.sources || []).includes(s)).length;
  if (n !== 10) errors.push(`${s}: ${n} questions tagged, the DMV sample test has 10`);
}
for (const f of removed)
  if (!f.status || !data.ui.removed[f.key]?.claim) errors.push('a removed claim has no status or text');

if (errors.length) {
  console.error(`Question bank: ${errors.length} problem(s)\n` + errors.join('\n'));
  process.exit(1);
}
// Review item 3 (Dec 23): how often the right answer is the longest choice (a give-away). Reported, not a failure yet.
{
  const L = Q.filter(q => !q.pool && Array.isArray(q.options)),
    longest = L.filter(q =>
      q.options.every((o, i) => i === q.answer || String(q.options[q.answer]).length > String(o).length),
    );
  console.log(
    `right answer is the longest choice in ${longest.length} of ${L.length} non-number questions (${Math.round((100 * longest.length) / L.length)}%)`,
  );
}
console.log(
  `question bank OK: ${Q.length} questions, ${new Set(Q.map(q => q.topic)).size} topics, ${Q.filter(q => q.img).length} images, ${artKeys.size} drawable images, ${removed.length} removed claims`,
);
