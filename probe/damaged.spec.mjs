import { test } from '@playwright/test';
import { NAME, OLDBANK, before, differ, read, rng, serve, settle, watch } from './lib.mjs';

let site; test.beforeAll(async () => { site = await serve(); }); test.afterAll(() => site.close());
const Q = OLDBANK.questions, TOPICS = Object.values(NAME);
const pick = (r, a) => a[Math.floor(r() * a.length)];
const LABEL = { rand: '20 câu ngẫu nhiên', nums: '20 câu số cần nhớ', custom: 'Đề tự chọn', adult: 'Thi thử', minor: 'Thi thử', wrong: 'Làm câu sai' };
const mix = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// A sound save as 1.27.3 writes it, for any kind of test.
const sound = r => {
  const kind = pick(r, ['rand', 'nums', 'weak', 'adult', 'minor', 'custom', 'wrong']), n = pick(r, [1, 2, 5, 20, 45]), qs = mix(r, Q).slice(0, n);
  const topics = kind === 'custom' ? mix(r, TOPICS).slice(0, pick(r, [0, 0, 1, 2, 3, 14])) : [], instant = !['adult', 'minor'].includes(kind) && r() < 0.8;
  const alts = qs.map(q => (q.pool ? mix(r, q.pool.map((_, i) => i)).slice(0, 2) : null)), done = Math.floor(r() * (n + 1));
  const info = kind === 'custom' ? [`Chủ đề: ${topics.length ? topics.join(', ') : 'Tất cả'}`, `${n} câu`, 'Hiện đáp án sau mỗi câu'].join(' · ') : '';
  const base = { ids: qs.map(q => q.id), alts, order: qs.map(q => mix(r, q.options.map((_, i) => i))), pass: kind === 'adult' ? 30 : kind === 'minor' ? 38 : null, label: kind === 'weak' ? `Ôn ${n} câu yếu` : LABEL[kind], kind, info };
  const quiz = { ...base, picks: qs.map((q, i) => (i < done ? Math.floor(r() * q.options.length) : null)), i: Math.min(done, n - 1), instant };
  const early = r() < 0.4 ? n + 3 : 0, result = { ...base, ...(kind === 'weak' && early && { label: `Ôn ${early} câu yếu` }), picks: qs.map(q => Math.floor(r() * q.options.length)), early };
  const setup = { kind: kind === 'wrong' ? 'rand' : kind, ...(kind === 'weak' && { n }), ...(kind === 'custom' && { c: { topics, all: r() < 0.3, n, instant, common: r() < 0.2, nums: r() < 0.2 } }) };
  const stats = Object.fromEntries(mix(r, Q).slice(0, pick(r, [0, 3, 40, 205])).map(q => { const s = 1 + Math.floor(r() * 6), w = Math.floor(r() * (s + 1)); return [q.id, { s, w, l: r() < 0.5 ? 1 : 0, k: Math.floor(r() * 4), t: 1700000000000 }]; }));
  return { quiz, result, setup, stats, age: pick(r, ['adult', 'minor']), theme: pick(r, ['', 'dark', 'light']) };
};
const KEYS = { quiz: 'vndmv.quiz.v2', result: 'vndmv.result.v1', setup: 'vndmv.setup.v1', stats: 'vndmv.stats.v2', age: 'vndmv.age.v1', lock: 'vndmv.lock.v1' };
const JUNK = [null, 0, -1, 1.5, 99999, '', 'x', '3', true, [], {}, [1, 2], [null], 'q-zzzz', { s: 'a' }];
const FIELDS = { quiz: ['ids', 'alts', 'order', 'picks', 'pass', 'i', 'instant'], result: ['ids', 'alts', 'order', 'picks', 'pass'], setup: ['kind', 'n', 'c'] }; // not kind or early: they now give the name (known)
const damage = (r, part, o) => {
  const how = r();
  if (how < 0.12) return JSON.stringify(o).slice(0, Math.floor(r() * JSON.stringify(o).length)); // half written
  if (how < 0.2) return pick(r, ['', 'null', '[]', '{}', '5', '"x"', 'undefined', '{"ids":[]}', '\u0000']);
  o = structuredClone(o);
  if (part === 'stats') { const ids = Object.keys(o), id = pick(r, [...ids, 'q-none', 'toString']); if (r() < 0.5) o[id] = pick(r, JUNK); else o[id] = { ...o[id], [pick(r, ['s', 'w', 'l', 'k', 't'])]: pick(r, JUNK) }; return JSON.stringify(o); }
  if (typeof o !== 'object') return JSON.stringify(pick(r, JUNK));
  const f = pick(r, FIELDS[part]); if (r() < 0.3) delete o[f]; else if (Array.isArray(o[f]) && o[f].length && r() < 0.6) o[f][Math.floor(r() * o[f].length)] = pick(r, JUNK); else o[f] = pick(r, JUNK);
  return JSON.stringify(o);
};
const TAPS = ['#lock-here', '#go-resume', '#qopts .opt', '#q-next', '#q-quit', '#quit-yes', '#r-wrong', '#qopts .opt', '#q-next', '#h-back', '#r-again', '#busy-yes', '#qopts .opt', '#q-next', '#go-weak', '#weak-no', '#go-stats', '#v-stats details summary', '[data-v="bank"]'];

for (let part = 0; part < 10; part++) test(`damaged and odd saves, part ${part}`, async ({ browser }) => {
  const sides = await Promise.all(['old', 'new'].map(async v => { const c = await browser.newContext(); await c.addInitScript(before, { seed: 77, storage: 'works' }); const p = await c.newPage(); return { v, p, errors: watch(p) }; }));
  const found = []; let both = 0;
  for (let k = 0; k < 60; k++) {
    const r = rng(part * 1000 + k), s = sound(r), saves = {}, broken = [];
    for (const [name, key] of Object.entries(KEYS)) {
      if (name === 'lock') { if (r() < 0.2) saves[key] = '"another-tab"'; continue; }
      if (r() < (name === 'result' ? 0.5 : 0.15)) continue; // not every part is there
      if (r() < 0.45 && !(name === 'result' && saves[KEYS.quiz])) { /* a damaged result beside an unfinished test draws other random numbers, seen in the first run */ saves[key] = damage(r, name, s[name]); broken.push(name); } else saves[key] = JSON.stringify(s[name]);
    }
    saves['vndmv.theme'] = s.theme; const hash = pick(r, ['', '#quiz', '#result', '#stats', '#bank']);
    await Promise.all(sides.map(async x => { x.errors.length = 0; await x.p.goto(site.url(x.v) + 'icon.svg'); await x.p.evaluate(o => { localStorage.clear(); for (const k in o) localStorage.setItem(k, o[k]); }, saves); await x.p.goto(site.url(x.v) + hash); }));
    let bad, at = 'opening';
    for (const t of [null, ...TAPS]) {
      if (t) { at = t; await Promise.all(sides.map(x => x.p.evaluate(t => { const box = document.querySelector('dialog[open]'), e = [...(box || document).querySelectorAll(t)].find(e => e.getClientRects().length && !e.disabled); if (e) e.click(); }, t))); }
      bad = await settle(async () => differ(...await Promise.all(sides.map(x => read(x.p)))));
      const [a, b] = sides.map(x => x.errors.length); if (!bad && a !== b) bad = `script errors: ${JSON.stringify(sides.map(x => x.errors))}`;
      if (bad) break;
      if (a) { both++; break; } // broken the same way in both
    }
    if (bad) found.push(`case ${part}/${k} at ${at}, damaged: ${broken}\n${Object.entries(saves).filter(([n]) => !/stats/.test(n)).map(([n, v]) => `  ${n} = ${v.slice(0, 500)}`).join('\n')}\n${bad.slice(0, 1500)}`);
  }
  console.log(`part ${part}: 60 cases, ${found.length} different, ${both} with a script error in both`);
  if (found.length) throw new Error(`${found.length} of 60 differ\n\n` + found.slice(0, 5).join('\n\n'));
});
