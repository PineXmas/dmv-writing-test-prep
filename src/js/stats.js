// What the person answered, per question. Every try counts, in whichever tab (docs/BEHAVIOR.md, Stats between tabs).
import { LEVEL, SAVED } from './config.js';
import { Q, byId } from './questions.js';
import { FORMAT, isNewer, toNewest } from './save-formats.js';
import { readJson, write } from './storage.js';

let S = {};          // id: { s tries, w wrong, l last right (1) or wrong (0), k right in a row, t time }
let unsaved = false; // storage that can't save, so this tab's copy is the latest
let newer = false;   // saved by a newer version: never read or overwritten, this visit counts in memory only

// Keep only sane rows for questions that still exist (old or damaged data never shows as NaN or -200%).
const sane = rows => {
  const out = {}, n = v => (Number.isFinite(+v) && +v >= 0 ? Math.floor(+v) : 0);
  for (const [id, x] of Object.entries(rows || {})) {
    if (!byId.has(id) || !x || typeof x !== 'object') continue;
    const s = n(x.s); if (!s) continue;
    out[id] = { s, w: Math.min(n(x.w), s), l: x.l === 0 || x.l === 1 ? x.l : null, k: n(x.k), t: n(x.t) };
  }
  return out;
};
const load = () => {
  if (unsaved || newer) return;
  const saved = readJson(SAVED.stats); if (saved === undefined) return;
  newer = isNewer(saved); if (!newer) S = sane(toNewest('stats', saved));
};
load();
// Every change reads the stats as saved now (another tab may have added to them), changes them and saves, in one go (Pine, Dec 25). Nothing else writes S.
const change = f => { load(); f(); if (!newer) unsaved = !write(SAVED.stats, JSON.stringify({ format: FORMAT, ...S })); };

export const st = id => S[id] || { s: 0, w: 0, l: null, k: 0 };
export const rate = id => { const x = st(id); return x.s ? x.w / x.s : null; };
// The color of a question's dot: r, y, g, or '' when never tried.
export const level = id => {
  const r = rate(id); if (r == null) return '';
  if (r >= LEVEL.red || (st(id).l === 0 && st(id).s < LEVEL.fewTries)) return 'r';
  return r >= LEVEL.orange ? 'y' : 'g';
};
export const isWeak = q => ['r', 'y'].includes(level(q.id));
export const weakList = () => Q.filter(isWeak);
export const summary = () => {
  const seen = Q.filter(q => st(q.id).s), sum = k => seen.reduce((a, q) => a + st(q.id)[k], 0), tot = sum('s'), w = sum('w');
  return { seen: seen.length, tot, w, correct: Math.round(100 * (1 - w / tot)) };
};

// record([id, true], [id, false]): one more try of each.
export const record = (...rows) => change(() => {
  for (const [id, ok] of rows) { const x = { ...st(id) }; x.s++; if (!ok) x.w++; x.l = ok ? 1 : 0; x.k = ok ? x.k + 1 : 0; x.t = Date.now(); S[id] = x; }
});
export const clearStats = () => change(() => { S = {}; });
// Reads what another tab saved. True when something changed.
export const reloadStats = () => { const was = JSON.stringify(S); load(); return JSON.stringify(S) !== was; };
