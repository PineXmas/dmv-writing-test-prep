// Numbers that decide how the app behaves, and the names of what it saves. Sizes and colors are in style.css.
export const QUICK = 20;            // questions in "ngẫu nhiên", "số cần nhớ" and a new "Tự tạo đề"
export const PASS = 0.8;            // pass mark of every test but Thi thử, rounded up
export const LEVEL = { red: 0.5, orange: 0.2, fewTries: 3 }; // share of wrong answers; wrong last time counts as red below 3 tries
export const WEAK_COUNTS = [10, 20, 50];
export const WEAK_OWN = 15;         // "Tự chọn" starts at this count
export const DOTS_UP_TO = 40;       // longer tests show a bar
export const NOTE_MS = 4000;        // how long the short note stays

// Names in localStorage. The v1 and v2 are older than the format number (docs/BEHAVIOR.md, Save formats) and stay as they are.
export const SAVED = {
  stats: 'vndmv.stats.v2', quiz: 'vndmv.quiz.v2', setup: 'vndmv.setup.v1', result: 'vndmv.result.v1',
  lock: 'vndmv.lock.v1', age: 'vndmv.age.v1', theme: 'vndmv.theme',
};
// Left by older versions and no longer used: removed at every start.
export const DROPPED = ['vndmv.stats.v1', 'vndmv.quiz.v1', 'vndmv.custom.v1', 'vndmv.bankView.v1', 'vndmv.bank.open.v1'];
