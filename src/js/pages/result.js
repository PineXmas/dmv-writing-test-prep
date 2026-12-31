// The result page, kept on a reload or a new visit until it is left (Pine, Dec 22).
import { askThen, runSetup, startTest } from '../boxes/confirm.js';
import { openCustom } from '../boxes/custom.js';
import { openWeak } from '../boxes/weak.js';
import { $, drawing, el, icon, svg } from '../dom.js';
import { show } from '../nav.js';
import { hideNote } from '../note.js';
import { artFor, refFor } from '../question-view.js';
import { right, shuffle } from '../questions.js';
import { endResult, isDone, otherTabHasTest, quiz, score } from '../session.js';
import { clearSetup, nameOf, setup } from '../setups.js';
import { t } from '../text.js';

const row = x => {
  const q = x.q,
    ok = right(q, x.pick),
    d = el('details', 'ritem');
  const mark = icon(ok ? 'check' : 'x');
  mark.style.color = ok ? 'var(--ok)' : 'var(--bad)';
  const rightAnswer = t('result.rightAnswer', { text: q.options[q.answer] });
  const txt = el('div'),
    title = el('div');
  title.append(el('span', 'qid', '#' + q.no), ' ' + q.q);
  txt.append(title);
  if (!ok) {
    const a = el('div', 'ans');
    a.append(
      el('span', 'fail', t('result.yourAnswer', { text: q.options[x.pick] })),
      el('br'),
      el('span', 'pass', rightAnswer),
    );
    txt.append(a);
  }
  const line = el('summary');
  line.append(mark, txt);
  const body = el('div', 'body'),
    art = artFor(q);
  if (art) body.append(art);
  if (ok) body.append(el('p', 'pass small', rightAnswer));
  body.append(el('p', 'small', q.explain), refFor(q));
  d.append(line, body);
  return d;
};
const group = (title, list, open, cls) => {
  if (!list.length) return [];
  const g = el('details', 'rgrp ' + cls),
    line = el('summary'),
    box = el('div', 'rgbody');
  g.open = open;
  line.append(el('span', null, title), el('b', null, String(list.length)));
  box.append(...list.map(row));
  g.append(line, box);
  return [g];
};
const draw = () => {
  const { n, need, wrong, good, passed } = score(),
    cls = passed ? 'pass' : 'fail',
    C = 2 * Math.PI * 40;
  const ring = svg('svg', { viewBox: '0 0 100 100', class: 'ring ' + cls });
  ring.innerHTML = `<circle cx="50" cy="50" r="40" class="trk"/><circle cx="50" cy="50" r="40" class="val" stroke-dasharray="${(C * good.length) / n} ${C}" transform="rotate(-90 50 50)"/><text x="50" y="47" text-anchor="middle" class="big">${good.length}</text><text x="50" y="66" text-anchor="middle" class="sm">/ ${n}</text>`;
  const res = el('div', 'rres ' + cls);
  res.append(drawing('light'), el('span', null, t(passed ? 'result.pass' : 'result.fail')));
  const side = el('div', 'rside');
  side.append(el('div', 'rname', nameOf(quiz)), el('div', 'rneed', t('result.need', { i: need, n })));
  if (quiz.early) side.append(el('div', 'rneed', t('result.stoppedAfter', { i: n, n: quiz.early })));
  side.append(res);
  const top = el('div', 'rtop');
  top.append(side, ring);
  $('r-head').replaceChildren(top);
  $('r-wrong').disabled = !wrong.length;
  $('r-list').replaceChildren(
    ...group(t('result.wrongGroup'), wrong, true, 'bad'),
    ...group(t('result.rightGroup'), good, !wrong.length, 'good'),
  );
};

// Both ask first if another tab has a test going. Làm lại câu sai only repeats this round's wrong questions and never
// changes the saved test settings (Pine, Dec 21); Làm đề khác always runs those settings again.
$('r-wrong').onclick = e => {
  if (e.detail < 2) askThen(() => startTest(shuffle(score().wrong.map(x => x.q)), { instant: true, kind: 'wrong' }));
};
$('r-again').onclick = e => {
  if (e.detail > 1) return;
  // nothing left to ask: the box with the same settings, to change them there
  const change = () => (setup.kind === 'weak' ? openWeak() : openCustom(setup.c));
  if (setup) askThen(() => runSetup(setup, change));
  else show('home');
};

export const resultPage = {
  bodyClass: 'onresult',
  back: $('v-result'),
  canOpen: isDone,
  backOpens: from => from === 'result',
  open: from => {
    hideNote();
    if (from !== 'result') draw();
  },
  // Leaving ends the test (Pine, Dec 22): its saved result goes; its settings go too, unless one of its own buttons
  // starts the next test. Not when another tab has a test going: then they belong to that one.
  leave: to => {
    if (otherTabHasTest()) return;
    endResult();
    if (to !== 'quiz') clearSetup();
  },
};
