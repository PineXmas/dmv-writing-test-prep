// Thống kê: overview, weak topics, and every question with its tries.
import { $, el, redrawInPlace } from '../dom.js';
import { show } from '../nav.js';
import { Q, topicName, topics } from '../questions.js';
import { clearStats, rate, st, summary, weakList } from '../stats.js';
import { t } from '../text.js';
import { dotOf, openQuestion } from './questions.js';

const percent = x => Math.round(100 * x) + '%';
const drawOverview = () => {
  const s = summary(),
    h = $('s-sum');
  h.replaceChildren(el('h2', null, t('stats.overview')));
  if (!s.seen) {
    h.append(el('p', 'mute small', t('stats.empty')));
    return;
  }
  const g = el('div', 'stats3'),
    add = (value, key) => {
      const d = el('div');
      d.append(el('b', null, value), el('span', null, t(key)));
      g.append(d);
    };
  add(`${s.seen}/${Q.length}`, 'stats.boxSeen');
  add(String(s.tot), 'stats.boxAnswers');
  add(s.correct + '%', 'stats.boxCorrect');
  add(String(weakList().length), 'stats.boxWeak');
  h.append(g);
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
const share = q => rate(q.id) ?? -1;
const SORTS = {
  rate: (a, b) => share(b) - share(a) || st(b.id).w - st(a.id).w || a.no - b.no,
  id: (a, b) => a.no - b.no,
  seen: (a, b) => st(b.id).s - st(a.id).s || a.no - b.no,
  streak: (a, b) =>
    (st(a.id).s ? 0 : 1) - (st(b.id).s ? 0 : 1) || st(a.id).k - st(b.id).k || share(b) - share(a) || a.no - b.no,
};
const FILTERS = { all: () => true, seen: q => st(q.id).s, wrong: q => st(q.id).w };
const row = q => {
  const x = st(q.id),
    b = el('button', 'srow'),
    txt = el('span', 'qt');
  b.dataset.no = q.no;
  const line = !x.s
    ? t('level.new')
    : t(x.l === 0 ? 'stats.lineWrong' : 'stats.lineRight', { n: x.s, i: x.w, p: Math.round(100 * rate(q.id)) }) +
      (x.k > 1 ? ` ${t('stats.streak', { n: x.k })}` : '');
  txt.append(document.createTextNode(q.q), el('span', 'sline', line));
  b.append(el('span', 'qid', '#' + q.no), dotOf(el('i'), q), txt);
  b.onclick = () => openQuestion(q);
  return b;
};
const draw = () => {
  drawOverview();
  drawTopics();
  const list = Q.filter(FILTERS[$('s-filter').value]).sort(SORTS[$('s-sort').value]);
  $('s-body').replaceChildren(...(list.length ? list.map(row) : [el('p', 'mute small', t('stats.none'))]));
};
$('s-sort').oninput = draw;
$('s-filter').oninput = draw;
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
  draw();
};

export const statsPage = {
  tab: 'home',
  open: draw,
  statsChanged: () => redrawInPlace(draw, a => (a.dataset.no ? `.srow[data-no="${a.dataset.no}"]` : '')),
};
