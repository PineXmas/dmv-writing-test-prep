// Câu hỏi: every question, with search, filters, sorting, and "Tự kiểm tra" or "Xem đáp án".
import { $, el, icon, pressOnly } from '../dom.js';
import { nothingMissed, questionsFor } from '../kinds.js';
import { show } from '../nav.js';
import { artFor, chipsFor, dotOf, kindPicker, markOpts, optBtn, topicPicker, verdict } from '../question-view.js';
import { Q, right, shuffle, topicName, topics } from '../questions.js';
import { rate, record, st, summary } from '../stats.js';
import { t } from '../text.js';

let learn = false; // "Xem đáp án"
let sort = 'id';
const topicFilter = topicPicker($('b-topics'), () => draw());
const kindFilter = kindPicker($('b-kinds'), () => draw());
const picked = topicFilter.picked,
  kinds = kindFilter.picked;
// The folded topics. All of them at the start (review item 13). Each new search or filter opens every topic with a match
// (Pine, Dec 23), and what the person folds then holds until the next one; without any, the topics are as before it.
const foldedAll = new Set(topics),
  foldedFound = new Set();
let folded = foldedAll; // the one in use
let lastFilter = '';
let rows = []; // the questions listed now: { q, dot, body }

const drawTried = (p, q) => {
  const x = st(q.id);
  p.hidden = !x.s;
  p.textContent = x.s ? t('bank.history', { n: x.s, i: x.w }) : '';
};

const drawBody = (q, body) => {
  const tried = el('p', 'mute small tried');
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
        tried.before(verdict(q, ok));
        redrawStats();
      };
  });
  body.append(box);
  if (learn) {
    markOpts(box, -1, q);
    body.append(verdict(q));
  }
  drawTried(tried, q);
  body.append(tried);
};

const drawPickWord = () => {
  $('b-tdet').querySelector('.tedit').lastChild.textContent = t($('b-tdet').open ? 'bank.done' : 'bank.pick');
};
const drawControls = () => {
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
  const off = nothingMissed();
  $('b-nohist').classList.toggle('hide', !off);
  $('b-nohist').textContent = t(!summary().seen ? 'bank.needBoth' : 'bank.needWrong');
  if (off && sort === 'hard') sort = 'id';
  $('b-sort').querySelector('[value="hard"]').disabled = off;
  $('b-sort').value = sort;
  kindFilter.refresh();
};

// Search in every language (Pine, Dec 29): letters typed without marks also find those with them ("senal" finds "señal",
// "bung binh" finds "bùng binh"); a mark that is typed counts ("đèn" finds only "đèn").
// Phones may type ’ for ' and “ for ", so both count as the same.
const plain = s => s.normalize('NFC').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
const withoutMarks = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
const textOf = q => plain(`${q.q} ${q.options.join(' ')}`);
const holds = (q, term) => (term === withoutMarks(term) ? withoutMarks(textOf(q)) : textOf(q)).includes(term);

const found = term => {
  const no = term.match(/^#?(\d{1,3})$/);
  const list = questionsFor([...picked], [...kinds])
    .filter(q => !term || (no ? q.no === +no[1] : holds(q, term)))
    .sort((a, b) => a.no - b.no);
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
    // only the icon: the Ghi chú legend says what it means
    const m = el('span', 'qmeta');
    m.title = t('bank.withPicture');
    m.setAttribute('aria-label', m.title);
    m.append(icon('img'));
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
  const term = plain($('b-q').value).trim(),
    list = found(term);
  const n = kinds.size + (picked.size ? 1 : 0) + (sort !== 'id' ? 1 : 0);
  $('b-fn').textContent = n ? ` (${n})` : '';
  // One count bar (Pine, Dec 21): plain with no filter; tinted, with the reset button, while filtering.
  // A sort alone hides nothing, so it keeps the plain bar.
  const filtered = !!(term || picked.size || kinds.size),
    count = el('span', 'fmark');
  count.append(
    icon('filter'),
    el('span', 'vh', `${t('bank.filtering')} `),
    t('common.ofQuestions', { i: list.length, n: Q.length }),
  );
  $('b-count').replaceChildren(filtered ? count : t('common.questions', { n: list.length }));
  $('b-cbar').classList.toggle('on', filtered);
  $('b-reset').hidden = !filtered;
  const filter = filtered ? JSON.stringify([term, [...picked], [...kinds]]) : '';
  if (filter !== lastFilter) foldedFound.clear();
  lastFilter = filter;
  folded = filtered ? foldedFound : foldedAll;
  // Theo số câu keeps the topic groups (each opens and closes); every other sort is one plain list (Pine, Dec 21).
  const grouped = sort === 'id' && list.length > 1;
  $('b-fold').classList.toggle('hide', !grouped);
  const nothing = kinds.has('weak') && !term && n === 1 ? 'bank.noWeak' : 'bank.noMatch';
  rows = [];
  if (!list.length) $('b-list').replaceChildren(el('p', 'mute', t(nothing)));
  else if (!grouped) $('b-list').replaceChildren(...list.map(questionRow));
  else
    $('b-list').replaceChildren(
      ...topics
        .filter(k => list.some(q => q.topic === k))
        .map(k =>
          topicGroup(
            k,
            list.filter(q => q.topic === k),
            !folded.has(k),
          ),
        ),
    );
};
// Stats changed, by an answer here or in another tab: new dots and "Bạn đã làm" lines only. The list keeps its order
// and rows until the next filter, sort or visit.
const redrawStats = () => {
  for (const r of rows) {
    dotOf(r.dot, r.q);
    const p = r.body.querySelector('.tried');
    if (p) drawTried(p, r.q);
  }
  // a filter in use stays on, even with its history cleared
  if (!(nothingMissed() && (sort === 'hard' || kinds.has('weak')))) drawControls();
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
$('b-q').addEventListener('input', draw);
$('b-tdet').addEventListener('toggle', drawPickWord);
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
// One tap clears search, topics, sort and every kind (Pine's wording for the button).
const reset = () => {
  $('b-q').value = '';
  topicFilter.set();
  kindFilter.set();
  sort = 'id';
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
export const questionsPage = {
  tab: 'bank',
  title: () => t('nav.bank'),
  open: draw,
  statsChanged: redrawStats,
};
