// Câu hỏi: every question, with search, filters, sorting, and "Thử trả lời" or "Xem đáp án".
import { $, el, icon, pressOnly } from '../dom.js';
import { show } from '../nav.js';
import { addTopicButtons, artFor, chipsFor, markOpts, optBtn, verdict } from '../question-view.js';
import { Q, right, shuffle, topicName, topics } from '../questions.js';
import { isWeak, level, rate, record, st, summary } from '../stats.js';
import { t } from '../text.js';

addTopicButtons($('b-topics'));
let learn = false; // "Xem đáp án"
let sort = 'id';
const only = { img: false, hot: false, weak: false, dmv: false, scene: false }; // the filter chips
const FITS = {
  img: q => q.img,
  hot: q => q.hot,
  weak: isWeak,
  dmv: q => q.official,
  scene: q => q.imgKind === 'scene',
};
const picked = new Set(); // topics
const folded = new Set(topics); // topics start folded (review item 13); a search or filter opens them
let rows = []; // the questions listed now: { q, dot, body }

export const dotOf = (dot, q) => {
  const l = level(q.id);
  dot.className = 'dot' + (l ? ' ' + l : '');
  return dot;
};
const drawTried = (p, q) => {
  const x = st(q.id);
  p.hidden = !x.s;
  p.textContent = x.s ? t('bank.history', { n: x.s, i: x.w }) : '';
};

const drawBody = (q, body) => {
  body.replaceChildren(chipsFor(q));
  const art = artFor(q);
  if (art) body.append(art);
  body.append(el('p', 'optcap', t(learn ? 'bank.choices' : 'bank.chooseOne')));
  const box = el('div', 'options');
  shuffle(q.options.map((_, i) => i)).forEach((oi, k) => {
    const b = optBtn(q, oi, k);
    box.append(b);
    if (!learn)
      b.onclick = () => {
        const ok = right(q, oi);
        markOpts(box, oi, q);
        record([q.id, ok]);
        body.append(verdict(q, ok));
      };
  });
  body.append(box);
  if (learn) {
    markOpts(box, -1, q);
    body.append(verdict(q));
  }
  const p = el('p', 'mute small tried');
  drawTried(p, q);
  body.append(p);
};

const noWrong = () => {
  const s = summary();
  return !s.seen || !s.w;
};
const drawPickWord = () => {
  $('b-tdet').querySelector('.tedit').lastChild.textContent = t($('b-tdet').open ? 'bank.done' : 'bank.pick');
};
const drawControls = () => {
  $('b-topics')
    .querySelectorAll('button')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t ? picked.has(b.dataset.t) : !picked.size)));
  // so a scrolled chip list still says how many
  $('b-tn').textContent = picked.size ? ` ${t('bank.picked', { n: picked.size })}` : '';
  $('b-tsum').replaceChildren(
    ...(picked.size ? topics.filter(k => picked.has(k)).map(topicName) : [t('bank.allTopics')]).map(x =>
      el('span', 'tch', x),
    ),
  );
  drawPickWord();
  // "Sai nhiều nhất" and "Hay sai" need practice history: greyed, with one hint, only while there is none.
  // Also greyed, with its own hint, when there is history but no wrong answer yet (Pine, Dec 21).
  const off = noWrong();
  $('b-nohist').classList.toggle('hide', !off);
  $('b-nohist').textContent = t(!summary().seen ? 'bank.needBoth' : 'bank.needWrong');
  if (off) {
    if (sort === 'hard') sort = 'id';
    only.weak = false;
  }
  $('b-sort').querySelector('[value="hard"]').disabled = off;
  document.querySelector('[data-f="weak"]').disabled = off;
  $('b-sort').value = sort;
  document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(only[b.dataset.f])));
};

const found = term => {
  const no = term.match(/^#?(\d{1,3})$/),
    fits = Object.keys(only)
      .filter(k => only[k])
      .map(k => FITS[k]);
  const list = Q.filter(
    q =>
      (!picked.size || picked.has(q.topic)) &&
      fits.every(f => f(q)) &&
      (!term || (no ? q.no === +no[1] : (q.q + ' ' + q.options.join(' ')).toLowerCase().includes(term))),
  ).sort((a, b) => a.no - b.no);
  if (sort === 'hard') list.sort((a, b) => (rate(b.id) ?? -1) - (rate(a.id) ?? -1) || st(b.id).w - st(a.id).w);
  if (sort === 'unseen') list.sort((a, b) => st(a.id).s - st(b.id).s);
  if (sort === 'freq') list.sort((a, b) => b.hot - a.hot || b.official - a.official || b.sourceCount - a.sourceCount);
  return list;
};
const questionRow = q => {
  const d = el('details', 'ritem'),
    line = el('summary'),
    dot = dotOf(el('i'), q),
    txt = el('div', null, q.q),
    body = el('div', 'body');
  if (q.img) {
    // only the icon: the Ghi chú legend says what each icon means
    const scene = q.imgKind === 'scene',
      m = el('span', 'qmeta');
    m.title = t(scene ? 'bank.scene' : 'bank.signPicture');
    m.setAttribute('aria-label', m.title);
    m.append(icon(scene ? 'pen' : 'img'));
    txt.append(m);
  }
  line.append(el('span', 'qid', '#' + q.no), dot, txt);
  d.append(line, body);
  rows.push({ q, dot, body });
  d.addEventListener('toggle', () => {
    if (d.open) drawBody(q, body);
  });
  return d;
};
const topicGroup = (topic, list, open) => {
  const box = el('section', 'tblk' + (open ? '' : ' shut')),
    head = el('h3', 'tsep'),
    b = el('button', 'tgt');
  box.dataset.topic = topic;
  b.type = 'button';
  b.setAttribute('aria-expanded', String(open));
  b.append(
    icon('chev', 'chev'),
    el('span', 'ttl', topicName(topic)),
    el('span', null, t('common.questions', { n: list.length })),
  );
  b.onclick = () => {
    const shut = box.classList.toggle('shut');
    b.setAttribute('aria-expanded', String(!shut));
    if (shut) folded.add(topic);
    else folded.delete(topic);
  };
  head.append(b);
  box.append(head, ...list.map(questionRow));
  return box;
};
const draw = () => {
  drawControls();
  const term = $('b-q').value.trim().toLowerCase(),
    list = found(term),
    chips = Object.values(only).filter(Boolean).length;
  const n = chips + (picked.size ? 1 : 0) + (sort !== 'id' ? 1 : 0);
  $('b-fn').textContent = n ? ` (${n})` : '';
  // One count bar (Pine, Dec 21): plain with no filter; tinted, with the reset button, while filtering.
  // A sort alone hides nothing, so it keeps the plain bar.
  const filtered = !!(term || picked.size || chips),
    count = el('span', 'fmark');
  count.append(
    icon('filter'),
    el('span', 'vh', `${t('bank.filtering')} `),
    t('common.ofQuestions', { i: list.length, n: Q.length }),
  );
  $('b-count').replaceChildren(filtered ? count : t('common.questions', { n: list.length }));
  $('b-cbar').classList.toggle('on', filtered);
  $('b-reset').hidden = !filtered;
  // Theo số câu keeps the topic groups (each opens and closes); every other sort is one plain list (Pine, Dec 21).
  const grouped = sort === 'id' && list.length > 1;
  $('b-fold').classList.toggle('hide', !grouped);
  rows = [];
  if (!list.length)
    $('b-list').replaceChildren(el('p', 'mute', t(only.weak && !term && n === 1 ? 'bank.noWeak' : 'bank.noMatch')));
  else if (!grouped) $('b-list').replaceChildren(...list.map(questionRow));
  else
    $('b-list').replaceChildren(
      ...topics
        .filter(k => list.some(q => q.topic === k))
        .map(k =>
          topicGroup(
            k,
            list.filter(q => q.topic === k),
            !!term || n > 0 || !folded.has(k),
          ),
        ),
    );
};
// Stats changed in another tab: new dots and "Bạn đã làm" lines only. The list keeps its order and rows until the next
// filter, sort or visit.
const redrawStats = () => {
  for (const r of rows) {
    dotOf(r.dot, r.q);
    const p = r.body.querySelector('.tried');
    if (p) drawTried(p, r.q);
  }
  // a filter in use stays on, even with its history cleared
  if (!(noWrong() && (sort === 'hard' || only.weak))) drawControls();
};

const setLearn = on => {
  learn = on;
  pressOnly($('m-test').parentNode, $(on ? 'm-learn' : 'm-test'));
  draw();
};
$('m-test').onclick = () => setLearn(false);
$('m-learn').onclick = () => setLearn(true);
$('b-ftoggle').onclick = () => {
  const shut = $('b-filters').classList.toggle('hide');
  $('b-ftoggle').setAttribute('aria-expanded', String(!shut));
};
document.querySelectorAll('[data-f]').forEach(b => {
  b.onclick = () => {
    only[b.dataset.f] = !only[b.dataset.f];
    draw();
  };
});
$('b-q').addEventListener('input', draw);
$('b-tdet').addEventListener('toggle', drawPickWord);
$('b-topics').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.t;
  if (!k) picked.clear();
  else if (!picked.delete(k)) picked.add(k);
  draw();
});
$('b-sort').addEventListener('change', () => {
  sort = $('b-sort').value;
  draw();
});
$('b-openall').onclick = () => {
  folded.clear();
  draw();
};
$('b-closeall').onclick = () => {
  topics.forEach(k => folded.add(k));
  draw();
};
// One tap clears search, topics, sort and every filter chip (Pine's wording for the button).
const reset = () => {
  $('b-q').value = '';
  picked.clear();
  sort = 'id';
  for (const k in only) only[k] = false;
};
$('b-reset').onclick = () => {
  reset();
  draw();
};

// From the stats page: this one question, opened.
export const openQuestion = q => {
  reset();
  $('b-q').value = '#' + q.no;
  show('bank');
  const first = $('b-list').querySelector('details');
  if (first) first.open = true;
};
export const questionsPage = { tab: 'bank', open: draw, statsChanged: redrawStats };
