// The three boxes that guard a test: "Bỏ bài đó?", "Bài thi đang mở ở nhiều tab" and "Dừng".
import { $, closeBoxes, openBox } from '../dom.js';
import { show } from '../nav.js';
import {
  answered,
  drop,
  isDone,
  isLost,
  isOpen,
  quiz,
  refresh,
  savedTest,
  start,
  stopEarly,
  take,
} from '../session.js';
import { keepSetup, makeTest, nameOf } from '../setups.js';
import { t } from '../text.js';

/* Bỏ bài đó? Starting anything while a test is unfinished asks first; the old test is dropped only when the new one
   starts. */
let waiting = null;
export const askThen = f => {
  const saved = savedTest();
  if (!saved) return f(); // as saved now, maybe by another tab
  waiting = f;
  $('busy-p').textContent = t('busy.named', { name: nameOf(saved), i: answered(saved), n: saved.list.length });
  openBox($('busy-ask'));
  $('busy-no').focus();
};
$('busy-no').onclick = () => {
  waiting = null;
  $('busy-ask').close();
};
$('busy-yes').onclick = () => {
  $('busy-ask').close();
  const f = waiting;
  waiting = null;
  if (f) f();
};

export const startTest = (questions, options) => {
  if (start(questions, options)) show('quiz');
};
// noWeakLeft: what to do when "câu yếu" has no question any more.
export const runSetup = (setup, noWeakLeft) => {
  const test = makeTest(setup);
  if (!test) return show('home');
  if (setup.kind === 'weak' && !test.questions.length) return noWeakLeft();
  startTest(test.questions, test.options);
};
// The one place a Luyện thi choice starts, so the one place it asks about an unfinished test: after Bắt đầu, with the
// chosen settings kept in setup (Pine, Dec 25).
export const startSetup = (setup, noWeakLeft) =>
  askThen(() => {
    keepSetup(setup);
    runSetup(setup, noWeakLeft);
  });

/* Bài thi đang mở ở nhiều tab. True = stop: this tab lost the test to another tab. */
export const locked = () => {
  if (!isLost()) return false;
  closeBoxes();
  openBox($('lock-ask'));
  $('lock-here').focus();
  return true;
};
// "Làm tiếp bài dang dở" and "Tiếp tục ở tab này" open the test as saved now and take the key; if it ended elsewhere,
// Luyện thi.
export const resume = () => {
  $('lock-ask').close();
  refresh();
  if (isOpen()) take();
  show(isOpen() ? 'quiz' : 'home');
};
$('lock-here').onclick = resume;
$('lock-home').onclick = () => {
  $('lock-ask').close();
  refresh();
  show('home');
};

/* Dừng always asks first, even with nothing answered (Pine, Dec 21). */
export const askStop = () => {
  if (locked()) return;
  const n = answered(quiz);
  $('quit-p').textContent = n ? t('test.stopSome', { i: n, n: quiz.list.length }) : t('test.stopNone');
  $('quit-yes').textContent = t(n ? 'test.stopScore' : 'test.stop');
  openBox($('quit-ask'));
  $('quit-no').focus();
};
$('quit-no').onclick = () => $('quit-ask').close();
$('quit-yes').onclick = () => {
  $('quit-ask').close();
  if (locked()) return;
  if (answered(quiz)) stopEarly();
  else drop();
  show(isDone() ? 'result' : 'home');
};
