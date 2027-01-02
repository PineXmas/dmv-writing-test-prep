// The test at hand: its questions, picks, saving, score, and the key that lets one tab work on it.
import { PASS, SAVED } from './config.js';
import { byId, right, shuffle } from './questions.js';
import { FORMAT, isNewer, toNewest } from './save-formats.js';
import { record } from './stats.js';
import { readJson, readText, remove, removeIf, write } from './storage.js';

// The unfinished test, or the finished one whose result shows, or null. Only this file changes it. Its fields:
// list [{ q, alt, order, pick }], i (question on screen), instant (answers shown at once), pass, kind, topics (Tự tạo
// đề), early (count before Dừng), done.
export let quiz = null;
export const isOpen = () => !!(quiz && !quiz.done);
export const isDone = () => !!(quiz && quiz.done);
export const answered = x => x.list.filter(it => it.pick != null).length;

/* The key (Pine, Dec 23): the tab that last starts or continues the unfinished test holds it, and a tab without it
   saves nothing to the test. Stats have no lock. */
const me = JSON.stringify(Date.now().toString(36) + Math.random().toString(36).slice(2));
export const take = () => write(SAVED.lock, me);
const mine = () => readText(SAVED.lock) === me;
const free = () => removeIf(SAVED.lock, me);
export const isLost = () => isOpen() && !mine();
export const otherTabHasTest = () => !!readText(SAVED.quiz) && !!readText(SAVED.lock) && !mine();

/* Số cần nhớ questions draw their 2 wrong answers from a pool each time (Pine, Dec 20/22), so the right number has to be
   remembered, not guessed. */
const okAlt = (q, a) =>
  !!(
    q.pool &&
    Array.isArray(a) &&
    a.length === 2 &&
    a[0] !== a[1] &&
    a.every(n => Number.isInteger(n) && n >= 0 && n < q.pool.length)
  );
const pickAlt = q => {
  if (!q.pool || q.pool.length < 2) return null;
  const i = Math.floor(Math.random() * q.pool.length);
  let j = Math.floor(Math.random() * (q.pool.length - 1));
  if (j >= i) j++;
  return [i, j];
};
const withPool = (q, alt) =>
  okAlt(q, alt)
    ? Object.assign(Object.create(q), {
        options: [q.options[q.answer], q.pool[alt[0]], q.pool[alt[1]]],
        answer: 0,
        base: q,
      })
    : q;
const item = (base, alt, order, pick) => {
  const q = withPool(base, alt);
  return {
    q,
    alt: q === base ? null : alt,
    order: Array.isArray(order) && order.length === q.options.length ? order : shuffle(q.options.map((_, i) => i)),
    pick: pick ?? null,
  };
};

/* Saving. Reading never writes. */
const form = () => ({
  format: FORMAT,
  ids: quiz.list.map(x => x.q.id),
  alts: quiz.list.map(x => x.alt || null),
  order: quiz.list.map(x => x.order),
  picks: quiz.list.map(x => x.pick),
  pass: quiz.pass || null,
  kind: quiz.kind || '',
  ...(quiz.topics && { topics: quiz.topics }),
});
const save = () => {
  if (isOpen()) write(SAVED.quiz, JSON.stringify({ ...form(), i: quiz.i, instant: quiz.instant }));
};
const unpack = r => {
  if (!r || !Array.isArray(r.ids) || !r.ids.length || !r.ids.every(id => byId.has(id))) return null;
  return {
    list: r.ids.map((id, k) => item(byId.get(id), (r.alts || [])[k], r.order[k], r.picks[k])),
    pass: r.pass || undefined,
    kind: r.kind,
    topics: Array.isArray(r.topics) ? r.topics : undefined,
  };
};
// The unfinished test as saved now (another tab may have changed it since this one loaded), or null.
export const savedTest = () => {
  const saved = readJson(SAVED.quiz);
  try {
    if (saved === undefined) throw new Error('damaged');
    const r = toNewest('quiz', saved),
      x = unpack(r);
    return x && { ...x, i: Math.min(r.i || 0, r.ids.length - 1), instant: !!r.instant, done: false };
  } catch (e) {
    remove(SAVED.quiz);
    return null;
  }
};
// unless a result is on screen
export const refresh = () => {
  if (!isDone()) quiz = savedTest();
};
export const endResult = () => remove(SAVED.result);
// Its page is left: what counts from then on is the unfinished test, which another tab may have saved.
export const forgetResult = () => {
  if (isDone()) quiz = savedTest();
};
// The saved result, kept until its page is left (Pine, Dec 22). It wins over the address. True when there is one.
export const restoreResult = () => {
  const saved = readJson(SAVED.result);
  try {
    const r = toNewest('result', saved),
      x = unpack(r);
    if (x && !isOpen()) {
      quiz = { ...x, i: 0, instant: true, early: r.early || 0, done: true };
      return true;
    }
  } catch (e) {
    endResult();
    return false;
  }
  if (!isNewer(saved)) endResult();
  return false;
};

/* A test from start to end */
// options: instant, kind, pass, topics. False when there are no questions.
export const start = (questions, options) => {
  if (!questions.length) return false;
  quiz = {
    list: questions.map(q => {
      const base = q.base || q;
      return item(base, pickAlt(base));
    }),
    i: 0,
    ...options,
    done: false,
  };
  take();
  save();
  return true;
};
// False when the question already has its final answer.
export const choose = choice => {
  const it = quiz.list[quiz.i];
  if (quiz.instant && it.pick != null) return false;
  const first = it.pick == null;
  it.pick = choice;
  if (quiz.instant && first) record([it.q.id, right(it.q, choice)]);
  save();
  return true;
};
export const isLast = () => quiz.i === quiz.list.length - 1;
export const goNext = () => {
  quiz.i++;
  save();
};
export const finish = () => {
  if (!quiz.instant) record(...quiz.list.map(x => [x.q.id, right(x.q, x.pick)]));
  quiz.done = true;
  remove(SAVED.quiz);
  free();
  write(SAVED.result, JSON.stringify({ ...form(), early: quiz.early || 0 }));
};
// Dừng: only the answered questions are graded.
export const stopEarly = () => {
  quiz.early = quiz.list.length;
  quiz.list = quiz.list.filter(x => x.pick != null);
  finish();
};
export const drop = () => {
  quiz = null;
  remove(SAVED.quiz);
  free();
};
export const score = () => {
  const n = quiz.list.length,
    wrong = quiz.list.filter(x => !right(x.q, x.pick)),
    good = quiz.list.filter(x => right(x.q, x.pick));
  const need = quiz.early ? Math.ceil(n * PASS) : quiz.pass || Math.ceil(n * PASS);
  return { n, need, wrong, good, passed: good.length >= need };
};
