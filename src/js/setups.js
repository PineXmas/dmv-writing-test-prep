// The kinds of test: which questions, name and pass mark, and the settings the test at hand was started with.
import { QUICK, SAVED } from './config.js';
import { KINDS, questionsFor } from './kinds.js';
import { FORMATS, NUMS, Q, shuffle } from './questions.js';
import { FORMAT, toNewest } from './save-formats.js';
import { weakList } from './stats.js';
import { readJson, remove, write } from './storage.js';
import { t } from './text.js';

// Test names come from this fixed list so they stay short on the test page (Pine, Dec 21).
const NAMES = {
  rand: 'names.random',
  nums: 'names.numbers',
  custom: 'names.custom',
  adult: 'names.exam',
  minor: 'names.exam',
  wrong: 'names.wrong',
};
// A test stopped early keeps the count it started with ("Ôn 20 câu yếu").
export const nameOf = x =>
  x.kind === 'weak' ? t('names.weak', { n: x.early || x.list.length }) : t(NAMES[x.kind] || 'test.current');

// The settings are fixed when a test starts from a Luyện thi choice and kept, also across reloads, until its result
// page is left or another choice starts a test. { kind }, with n for câu yếu, and c for Tự tạo đề.
const savedSetup = () => toNewest('setup', readJson(SAVED.setup));
export let setup = savedSetup();
// A test that this tab takes over may have been started in another one, with other settings.
export const refreshSetup = () => {
  setup = savedSetup();
};
export const keepSetup = s => {
  setup = s;
  write(SAVED.setup, JSON.stringify({ format: FORMAT, ...s }));
};
export const clearSetup = () => {
  setup = null;
  remove(SAVED.setup);
};

// The settings of Tự tạo đề hold each kind under its own name; one that is missing is off.
export const kindsIn = c => KINDS.map(k => k.key).filter(key => c[key]);

// The questions and options of a new test, or null for a kind the app doesn't know.
export const makeTest = s => {
  const options = { kind: s.kind, instant: true };
  if (s.kind === 'rand') return { questions: shuffle(Q).slice(0, QUICK), options };
  if (s.kind === 'nums') return { questions: shuffle(NUMS).slice(0, QUICK), options };
  if (s.kind === 'weak') return { questions: shuffle(weakList()).slice(0, s.n), options };
  if (s.kind === 'adult' || s.kind === 'minor') {
    // questions for one age group only stay in their own Thi thử (review item 10)
    const f = FORMATS[s.kind];
    return {
      questions: shuffle(Q.filter(q => !q.age || q.age === s.kind)).slice(0, f.questions),
      options: { ...options, instant: false, pass: f.passCorrect },
    };
  }
  if (s.kind === 'custom') {
    const p = questionsFor(s.c.topics, kindsIn(s.c)),
      n = s.c.all ? p.length : Math.min(s.c.n, p.length);
    return { questions: shuffle(p).slice(0, n), options: { ...options, instant: s.c.instant, topics: s.c.topics } };
  }
  return null;
};
