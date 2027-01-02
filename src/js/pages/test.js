// The test page.
import { askStop, locked } from '../boxes/confirm.js';
import { DOTS_UP_TO } from '../config.js';
import { $, boxOpen, el, listUnder, onFirstTap } from '../dom.js';
import { show } from '../nav.js';
import { hideNote, showNote } from '../note.js';
import { artFor, chipsFor, markOpts, optBtn, verdict } from '../question-view.js';
import { right, topicName, topics } from '../questions.js';
import { choose, finish, goNext, isLast, isOpen, quiz } from '../session.js';
import { nameOf } from '../setups.js';
import { t } from '../text.js';

const now = () => quiz.list[quiz.i];
const drawDots = () => {
  $('qdots').classList.toggle('bar', quiz.list.length > DOTS_UP_TO);
  $('qdots').replaceChildren(
    ...quiz.list.map((x, i) => {
      const c = el('i');
      if (x.pick != null) c.className = quiz.instant ? (right(x.q, x.pick) ? 'ok' : 'no') : 'done';
      if (i === quiz.i) c.classList.add('cur');
      return c;
    }),
  );
};
const drawPick = () => {
  const it = now();
  if (!quiz.instant) {
    for (const b of $('qopts').children) b.classList.toggle('sel', +b.dataset.oi === it.pick);
    return;
  }
  markOpts($('qopts'), it.pick, it.q);
  $('qfb').replaceChildren(verdict(it.q, right(it.q, it.pick)));
};
const draw = () => {
  const it = now(),
    q = it.q,
    only = quiz.topics; // only: the topics of a test from Tự tạo đề, shown by its (i) (Pine, Dec 22)
  $('q-set').classList.toggle('hide', !only);
  closeSet();
  if (only) {
    const pills = el('div', 'pills');
    pills.append(
      ...(only.length ? topics.filter(k => only.includes(k)).map(topicName) : [t('bank.allTopics')]).map(x =>
        el('span', null, x),
      ),
    );
    $('q-setinfo').replaceChildren(el('div', null, t('bank.topic')), pills);
  } else $('q-setinfo').replaceChildren();
  $('qlbl').textContent = nameOf(quiz);
  $('qpos').textContent = t('test.position', { i: quiz.i + 1, n: quiz.list.length });
  drawDots();
  $('qchips').classList.add('hide');
  $('q-info').setAttribute('aria-expanded', 'false');
  $('qchips').replaceChildren(...chipsFor(q).children);
  $('qtext').textContent = q.q;
  const art = artFor(q);
  $('qart').replaceChildren(...(art ? [art] : []));
  $('qfb').replaceChildren();
  $('qopts').replaceChildren(
    ...it.order.map((oi, k) => {
      const b = optBtn(q, oi, k);
      // the second tap of a double tap on Câu tiếp theo must not answer the next question
      onFirstTap(b, () => pick(oi));
      return b;
    }),
  );
  $('q-next').disabled = it.pick == null;
  $('q-next').textContent = t(isLast() ? 'test.submit' : 'test.next');
  if (it.pick != null) drawPick();
};
const pick = choice => {
  if (locked() || !choose(choice)) return;
  $('q-next').disabled = false;
  drawPick();
  drawDots();
};
const next = () => {
  if (!quiz || now().pick == null || locked()) return;
  if (isLast()) {
    finish();
    show('result');
  } else {
    goNext();
    draw();
    window.scrollTo(0, 0);
  }
};
$('q-next').onclick = next;
$('q-quit').onclick = askStop;

// Keys: 1 2 3 or a b c, and Enter for the next question. Not with Ctrl/Cmd/Alt (copying the question must not answer
// it), not behind an open box; Enter on a focused button or link is that button's own.
const KEYS = { 1: 0, 2: 1, 3: 2, a: 0, b: 1, c: 2 };
document.addEventListener('keydown', e => {
  if ($('v-quiz').classList.contains('hide') || !quiz || e.ctrlKey || e.metaKey || e.altKey || boxOpen()) return;
  const k = KEYS[e.key.toLowerCase()];
  if (k != null) {
    const b = $('qopts').children[k];
    if (b && !b.disabled) b.click();
    return;
  }
  if (
    e.key === 'Enter' &&
    !$('q-next').disabled &&
    !(e.target.closest && e.target.closest('summary, a, button:not(.opt)'))
  ) {
    e.preventDefault();
    next();
  }
});

// The two (i): the test's topics in a small list, and the question's tags.
const closeSet = listUnder($('q-set'), $('q-setinfo'));
$('q-info').onclick = () => {
  const open = !$('qchips').classList.toggle('hide');
  $('q-info').setAttribute('aria-expanded', String(open));
};

// The header and the top block (down to the dots) stay put; a soft edge shows once the page scrolls under them.
const header = document.querySelector('header');
const syncHead = () => document.documentElement.style.setProperty('--hh', header.offsetHeight + 'px');
const syncScroll = () => document.body.classList.toggle('scrolled', window.scrollY > 4);
addEventListener('resize', syncHead);
addEventListener('scroll', syncScroll, { passive: true });

export const testPage = {
  inner: true,
  bodyClass: 'testing',
  back: $('qhead'),
  canOpen: isOpen,
  backOpens: () => false,
  testChanged: locked,
  open: () => {
    hideNote();
    requestAnimationFrame(() => {
      syncHead();
      syncScroll();
    });
    $('tname').textContent = nameOf(quiz);
    draw();
  },
  // kept, and a short note says so (Pine, Dec 21)
  leave: () => {
    $('tname').textContent = '';
    if (isOpen()) showNote(t('test.saved'));
  },
};
