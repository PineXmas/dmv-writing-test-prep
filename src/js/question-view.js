// What several pages show of a question: picture, tags, dot, choices, reference; and the buttons to pick topics
// and kinds.
import { ART } from './art.js';
import { el, icon, link } from './dom.js';
import { KINDS, nothingMissed } from './kinds.js';
import { HANDBOOK, right, topicName, topics } from './questions.js';
import { level } from './stats.js';
import { t } from './text.js';

const SMALL = ['stop', 'yield', 'school', 'railroad', 'warn', 'curve-left', 'work-zone']; // and every traffic light
export const artFor = q => {
  if (!q.img || !ART[q.img]) return null;
  const scene = q.imgKind === 'scene',
    d = el('figure', 'art' + (scene ? ' scene' : '') + (q.img.startsWith('tl-') || SMALL.includes(q.img) ? ' sm' : ''));
  d.style.margin = '10px 0 0';
  d.innerHTML = ART[q.img];
  const c = el('figcaption');
  c.append(icon('img'), document.createTextNode(t(scene ? 'art.caption.scene' : 'art.caption.sign')));
  d.append(c);
  return d;
};

export const chipsFor = q => {
  const d = el('div', 'chips'),
    add = (txt, hot) => d.append(el('span', 'chip l' + (hot ? ' hot' : ''), txt));
  add(topicName(q.topic));
  if (q.hot) add(t('bank.common'), true);
  if (q.official) add(t('bank.dmvSample'));
  return d;
};
// The dot in front of a question, in the color and shape of its level.
export const dotOf = (dot, q) => {
  const l = level(q.id);
  dot.className = 'dot' + (l ? ' ' + l : '');
  return dot;
};

// Picking topics: one button per topic, after the "all topics" button that is in the page. Any number can be on, and none
// on means all. picked is the set of topics; onPick runs after each tap.
export const topicPicker = (box, onPick) => {
  const picked = new Set();
  for (const k of topics) {
    const b = el('button', null, topicName(k));
    b.type = 'button';
    b.dataset.t = k;
    box.append(b);
  }
  const mark = () => {
    for (const b of box.querySelectorAll('button')) {
      const on = b.dataset.t ? picked.has(b.dataset.t) : !picked.size;
      b.setAttribute('aria-pressed', String(on));
    }
  };
  const set = (keys = []) => {
    picked.clear();
    keys.forEach(k => picked.add(k));
    mark();
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = b.dataset.t;
    if (!k) picked.clear();
    else if (!picked.delete(k)) picked.add(k);
    mark();
    onPick();
  });
  mark();
  return { picked, set };
};

// Picking kinds ("Loại câu hỏi"), the same on Câu hỏi and in Tự tạo đề: any number can be on, and none on means all.
// "Hay sai" is gray, and off, while nothing was missed: refresh looks again.
export const kindPicker = (box, onPick) => {
  const picked = new Set();
  const buttons = KINDS.map(({ key, name }) => {
    const b = el('button', null, t(name));
    b.type = 'button';
    b.dataset.f = key;
    b.onclick = () => {
      if (!picked.delete(key)) picked.add(key);
      mark();
      onPick();
    };
    return b;
  });
  const mark = () => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(picked.has(b.dataset.f)));
  };
  const refresh = () => {
    const off = nothingMissed();
    if (off) picked.delete('weak');
    buttons.find(b => b.dataset.f === 'weak').disabled = off;
    mark();
  };
  const set = (keys = []) => {
    picked.clear();
    keys.forEach(k => picked.add(k));
    refresh();
  };
  box.append(...buttons);
  refresh();
  return { picked, set, refresh };
};

// Pine's three lines (Dec 22): Mở <link> / part, page / Trích dẫn.
export const refFor = q => {
  const box = el('div', 'refbox'),
    r = q.ref || {};
  const open = el('p', 'ropen', `${t('reference.open')} `);
  open.append(link(t('reference.handbook', { year: HANDBOOK.year }), HANDBOOK.url));
  box.append(open);
  const where =
    [r.part, r.section].filter(Boolean).join(', ') + (r.page ? `, ${t('reference.page', { n: r.page })}` : '');
  if (where) box.append(el('p', 'rwhere', where));
  if (r.quote) {
    const p = el('p', 'quote');
    p.append(el('b', null, `${t('reference.quote')} `), el('span', null, '“' + r.quote + '”'));
    box.append(p);
  }
  return box;
};
const more = q => {
  const d = el('details', 'more opens');
  d.append(el('summary', null, t('reference.title')), refFor(q));
  return d;
};

// A choice: oi is its place in the bank, k its place on screen.
export const optBtn = (q, oi, k) => {
  const b = el('button', 'opt');
  b.dataset.oi = oi;
  b.append(el('span', 'k', 'ABCDE'[k]), el('span', 't', q.options[oi]));
  return b;
};
export const markOpts = (box, pick, q) => {
  for (const b of box.children) {
    const oi = +b.dataset.oi;
    b.disabled = true;
    if (right(q, oi)) {
      b.classList.add('right');
      b.append(icon('check'));
    } else if (oi === pick) {
      b.classList.add('wrong');
      b.append(icon('x'));
    }
  }
};
// Explanation and reference; ok says Đúng or Sai above them, without it only they show.
export const verdict = (q, ok) => {
  const v = el('div', 'verdict');
  if (ok != null) {
    const h = el('div', 'v ' + (ok ? 'ok' : 'no'));
    h.append(icon(ok ? 'check' : 'x'), document.createTextNode(t(ok ? 'common.right' : 'common.wrong')));
    v.append(h);
  }
  v.append(el('p', null, q.explain), more(q));
  return v;
};
