// Own harness, on purpose not the builder's: both versions on one origin, own reading of the page, own conversion of the saves.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const DIR = { old: '.compare/1.27.3/dist', new: 'dist' };
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webmanifest: 'application/manifest+json', woff2: 'font/woff2' };
export const serve = async () => {
  const server = createServer((req, res) => {
    const m = /^\/(old|new)\/([^?]*)/.exec(req.url); if (!m) { res.writeHead(404); return res.end(); }
    const f = m[2] || 'index.html';
    try { const b = readFileSync(resolve(DIR[m[1]], f)); res.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); res.end(b); } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); // not localhost, so no offline worker
  return { url: v => `http://127.0.0.1:${server.address().port}/${v}/`, close: () => { server.closeAllConnections(); server.close(); } };
};
const cut = (dir, id) => JSON.parse(new RegExp(`id="${id}">(.*?)</script>`, 's').exec(readFileSync(resolve(dir, 'index.html'), 'utf8'))[1]);
export const OLDBANK = cut(DIR.old, 'bank'), NEWBANK = cut(DIR.new, 'bank');
export const NAME = Object.fromEntries(OLDBANK.questions.map((q, i) => [NEWBANK.questions[i].topic, q.topic])); // key -> Vietnamese, from the two built pages
const KEYOF = Object.fromEntries(Object.entries(NAME).map(([k, v]) => [v, k]));

export const rng = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; };

// Before the page's own script: fixed random numbers, a note that stays, and a storage that fails in the chosen way.
export const before = ({ seed, storage }) => {
  let x = seed >>> 0; Math.random = () => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return x / 2 ** 32; };
  const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => (ms === 4000 ? 0 : later(f, ms, ...a));
  Date.now = () => 1798488000000;
  const P = Storage.prototype, no = () => { throw new DOMException('no', 'QuotaExceededError'); };
  if (storage === 'full') P.setItem = no;
  if (storage === 'blocked') { P.setItem = no; P.getItem = no; P.removeItem = no; }
  if (storage === 'fills up') { const set = P.setItem; let n = 0; P.setItem = function (...a) { if (++n > 9) no(); return set.apply(this, a); }; } // full after 9 writes
};

// Runs in the page: what a person could notice, plus the raw saves.
const readPage = NAME => {
  const out = [];
  const walk = (e, d) => {
    if (e.nodeType === 3) { if (e.data.trim()) out.push(' '.repeat(d) + e.data); return; }
    if (e.nodeType !== 1 || /^(SCRIPT|STYLE|SYMBOL)$/i.test(e.tagName)) return;
    const at = [...e.attributes].filter(a => a.name !== 'data-pick' && !(a.name === 'class' && !a.value.trim()) && !(e === document.documentElement && a.name === 'style'))
      .map(a => `${a.name}=${/^data-t(opic)?$/.test(a.name) ? NAME[a.value] ?? a.value : a.name === 'class' ? [...e.classList].filter(c => c !== 'scrolled').sort().join(' ') : a.value}`).sort().join('|');
    out.push(`${' '.repeat(d)}<${e.tagName} ${at}>${'value' in e && e.tagName !== 'LI' ? ' v=' + e.value : ''}${e.checked ? ' on' : ''}${e.disabled ? ' off' : ''}${e === document.activeElement ? ' focus' : ''}`);
    for (const c of e.childNodes) walk(c, d + 1);
  };
  walk(document.documentElement, 0);
  const saved = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); saved[k] = Object.getOwnPropertyDescriptor(localStorage, k)?.value ?? localStorage[k]; } } catch (e) { saved.error = String(e); }
  return { out, hash: location.hash, steps: history.length, saved };
};
export const read = p => p.evaluate(readPage, NAME);

// 1.27.3's saves in the new form, written from the table in BEHAVIOR.md and not with the app's own function.
const parse = s => { try { return JSON.parse(s); } catch { return undefined; } };
export const convert = saved => Object.fromEntries(Object.entries(saved).map(([k, text]) => {
  const o = parse(text); if (!o || typeof o !== 'object' || Array.isArray(o)) return [k, o ?? text];
  const { format, label, info, ...rest } = o;
  if (format) return [k, rest];
  if (/quiz|result/.test(k)) { const line = String(info || '').split(' · ').find(x => x.startsWith('Chủ đề: ')); if (line) rest.topics = Object.keys(KEYOF).filter(n => line.includes(n)).sort((a, b) => line.indexOf(a) - line.indexOf(b)).map(n => KEYOF[n]); }
  if (/setup/.test(k) && Array.isArray(o.c?.topics)) rest.c = { ...o.c, topics: o.c.topics.map(n => KEYOF[n] ?? n) };
  return [k, rest];
}));
const canon = o => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(x => [x, v[x]])) : v));

// mask: ids whose element (and what's in it) isn't compared
export const differ = (a, b, { mask = [], saves = true, dropTopics = false } = {}) => {
  const hide = out => { const r = []; let skip = -1; for (const l of out) { const d = l.length - l.trimStart().length; if (skip >= 0 && d > skip) continue; skip = -1; if (mask.some(m => l.includes(m))) { skip = d; continue; } r.push(l); } return r; };
  const x = hide(a.out), y = hide(b.out);
  if (x.join('\n') !== y.join('\n')) { let i = 0; while (x[i] === y[i]) i++; return `screen line ${i}\n  A: ${x.slice(Math.max(0, i - 2), i + 3).join('\n     ')}\n  B: ${y.slice(Math.max(0, i - 2), i + 3).join('\n     ')}`; }
  if (a.hash !== b.hash || a.steps !== b.steps) return `place: ${a.hash} ${a.steps} / ${b.hash} ${b.steps}`;
  if (!saves) return;
  const s = convert(a.saved), t = convert(b.saved), drop = o => { if (dropTopics && o && typeof o === 'object') { const { topics, ...r } = o; return r; } return o; };
  for (const k of new Set([...Object.keys(s), ...Object.keys(t)])) if (canon(drop(s[k])) !== canon(drop(t[k]))) return `save ${k}\n  A: ${a.saved[k]}\n  B: ${b.saved[k]}`;
};
export const settle = async check => { let bad; for (let i = 0; i < 12; i++) { bad = await check(); if (!bad) return; await new Promise(r => setTimeout(r, 40 + 30 * i)); } return bad; };

// Marks what can be tapped now and returns how many; skip: a selector to leave alone.
export const mark = skip => {
  document.querySelectorAll('[data-pick]').forEach(e => e.removeAttribute('data-pick'));
  const root = document.querySelector('dialog[open]') || document;
  const L = [...root.querySelectorAll('button, summary, select, input')].filter(e => !e.disabled && !(skip && e.closest(skip)) && (e.type === 'checkbox' ? e.closest('label').getClientRects().length : e.getClientRects().length));
  L.forEach((e, i) => e.setAttribute('data-pick', i)); return L.length;
};
export const tap = ({ i, r }) => {
  const e = document.querySelector(`[data-pick="${i}"]`); if (!e) return 'gone';
  const what = `${e.tagName}#${e.id} ${(e.textContent || '').trim().slice(0, 30)}`; e.focus({ preventScroll: true });
  if (e.tagName === 'SELECT') { const o = [...e.options].filter(x => !x.disabled); e.value = o[Math.floor(r * o.length)].value; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
  else if (e.type === 'number') { e.value = ['', '0', '1', '3', '7', '20', '9999', '-4', '2.6'][Math.floor(r * 9)]; e.dispatchEvent(new Event('input', { bubbles: true })); }
  else if (e.type === 'search') { e.value = ['đèn', '#59', '59', '076', '#0', ' Xe ', '(', '\\', 'zz', '1234'][Math.floor(r * 10)]; e.dispatchEvent(new Event('input', { bubbles: true })); }
  else e.click();
  return what;
};
const HASHES = ['#quiz', '#result', '#bank', '#nums', '#about', '#stats', '#', '#BANK', '#home', '#bank?x=1', '#constructor', '#__proto__', '#quiz/2'];
const KEYS = ['1', '2', '3', 'a', 'B', 'c', 'Enter', 'Enter', 'Escape', 'Tab', 'Control+1', 'Shift+Tab', '4', ' '];
// One random step, chosen from r alone, so the same r gives the same step on both sides. pages: the same tab on each side.
export const step = async (pages, r, { reload = true, skip = null } = {}) => {
  const roll = r(), all = f => Promise.all(pages.map(f)), q = r();
  if (roll < 0.05 && reload) { await all(p => p.reload()); return 'reload'; }
  if (roll < 0.10) { const h = HASHES[Math.floor(q * HASHES.length)]; await all(p => p.evaluate(h => { location.hash = h; }, h)); return 'address ' + h; }
  if (roll < 0.16) { await all(p => p.evaluate(b => { if (b) { if (history.length > 2) history.back(); } else history.forward(); }, q < 0.7)); await new Promise(r => setTimeout(r, 120)); return q < 0.7 ? 'back' : 'forward'; }
  if (roll < 0.26) { const k = KEYS[Math.floor(q * KEYS.length)]; await all(p => p.keyboard.press(k)); return 'key ' + k; }
  if (roll < 0.29) { await all(p => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))); return 'looked at again'; }
  const n = await all(p => p.evaluate(mark, skip)); if (n.some(x => x !== n[0])) throw new Error(`things to tap: ${n}`);
  const v = r(); return 'tap ' + (await all(p => p.evaluate(tap, { i: Math.floor(q * n[0]), r: v })))[0];
};
export const watch = p => { const errors = []; p.on('pageerror', e => errors.push(e.message)); return errors; };
