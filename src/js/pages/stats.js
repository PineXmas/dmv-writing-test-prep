// Thống kê: overview, weak topics, and every question with its tries.
import { $, el, icon, numberBoxes, redrawInPlace } from '../dom.js';
import { show } from '../nav.js';
import { Q, topicName, topics } from '../questions.js';
import { clearStats, level, rate, st, summary, weakList } from '../stats.js';
import { t } from '../text.js';
import { openQuestion } from './questions.js';

const percent = x => Math.round(100 * x) + '%';
const drawOverview = () => {
  const s = summary(),
    h = $('s-sum');
  h.replaceChildren(el('h2', null, t('stats.overview')));
  if (!s.seen) {
    h.append(el('p', 'mute small', t('stats.empty')));
    return;
  }
  h.append(
    numberBoxes([
      [`${s.seen}/${Q.length}`, t('stats.boxSeen')],
      [String(s.tot), t('stats.boxAnswers')],
      [s.correct + '%', t('stats.boxCorrect')],
      [String(weakList().length), t('stats.boxWeak')],
    ]),
  );
};
const drawTopics = () => {
  const box = $('s-topics');
  box.replaceChildren(el('h2', null, t('stats.weakTopics')));
  const list = topics
    .map(k => {
      const qs = Q.filter(q => q.topic === k),
        sum = f => qs.reduce((a, q) => a + st(q.id)[f], 0),
        tot = sum('s');
      return { k, tot, r: tot ? sum('w') / tot : 0 };
    })
    .filter(x => x.tot)
    .sort((a, b) => b.r - a.r);
  if (!list.length) box.append(el('p', 'mute small', t('stats.later')));
  for (const x of list) {
    const row = el('div', 'tbar'),
      m = el('div', 'meter'),
      i = el('i');
    i.style.width = percent(x.r);
    m.append(i);
    row.append(el('span', null, topicName(x.k)), m, el('span', 'mute', percent(x.r)));
    box.append(row);
  }
};
// Every question in four groups by level (Pine, Dec 30). In a group the most missed come first: times wrong, then the
// share of wrong answers, then the number.
const GROUPS = [
  ['r', 'level.weak'],
  ['y', 'level.mixed'],
  ['g', 'level.good'],
  ['', 'level.new'],
];
const mostMissed = (a, b) => st(b.id).w - st(a.id).w || rate(b.id) - rate(a.id) || a.no - b.no;
let left = null; // the question opened from here: { q, level }
// Nothing after a single try: the score says it.
const lastTime = x => (x.s < 2 || x.l == null ? '' : t(x.l ? 'stats.lastRight' : 'stats.lastWrong'));
const row = q => {
  const x = st(q.id),
    b = el('button', 'srow'),
    text = el('span', 'qt');
  b.dataset.no = q.no;
  text.append(el('span', 'qid', '#' + q.no), q.q);
  b.append(text);
  if (x.s) {
    const line = el('span', 'sline');
    line.append(el('span', null, lastTime(x)), el('b', null, t('stats.score', { n: x.s, i: x.w })));
    b.append(line);
  }
  b.onclick = () => {
    left = { q, level: level(q.id) };
    openQuestion(q);
  };
  return b;
};
const groupOf = l => $('s-body').querySelector(`details[data-level="${l}"]`);
const group = ([l, name]) => {
  const list = Q.filter(q => level(q.id) === l).sort(mostMissed);
  if (!list.length) return [];
  const d = el('details', 'sgrp'),
    head = el('summary'),
    rows = el('div', 'srows');
  d.dataset.level = l;
  d.open = !!groupOf(l)?.open; // as the person left it
  head.append(el('i', 'dot ' + l), el('b', null, t(name)), el('span', 'mute', list.length), icon('chev', 'chev'));
  rows.append(...list.map(row));
  d.append(head, rows);
  return [d];
};
const draw = () => {
  drawOverview();
  drawTopics();
  $('s-body').replaceChildren(...GROUPS.flatMap(group));
};
$('stats-back').onclick = () => show('home');

const askClear = on => {
  $('s-confirm').classList.toggle('hide', !on);
  $('s-reset').classList.toggle('hide', on);
};
$('s-reset').onclick = () => askClear(true);
$('s-no').onclick = () => askClear(false);
$('s-yes').onclick = () => {
  clearStats();
  askClear(false);
  $('s-body').replaceChildren(); // the groups start closed again
  draw();
};

// Back from a question that was opened here: that question again, or the top of the list when it is in
// another group now.
const comeBack = from => {
  const was = left;
  left = null;
  if (from !== 'bank' || !was) return null;
  const moved = level(was.q.id) !== was.level;
  return moved ? $('s-each').firstChild : $('s-body').querySelector(`.srow[data-no="${was.q.no}"]`);
};
export const statsPage = {
  tab: 'home',
  open: draw,
  startAt: comeBack,
  statsChanged: () =>
    redrawInPlace(draw, a =>
      a.dataset.no
        ? `.srow[data-no="${a.dataset.no}"]`
        : a.matches('.sgrp > summary')
          ? `.sgrp[data-level="${a.parentNode.dataset.level}"] > summary`
          : '',
    ),
};
