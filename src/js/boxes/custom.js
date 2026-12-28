// "Tự tạo đề". Opens on the defaults every time: 20 questions from every topic, answers after each question (Pine,
// Dec 25).
import { QUICK } from '../config.js';
import { $, openBox, pressOnly } from '../dom.js';
import { addTopicButtons } from '../question-view.js';
import { Q } from '../questions.js';
import { countFitting } from '../setups.js';
import { t } from '../text.js';
import { startSetup } from './confirm.js';

addTopicButtons($('o-topics'));
$('n').max = Q.length;
const picked = { topics: new Set(), all: false, instant: true }; // the other choices are read from their boxes
const typed = () => Math.max(1, Math.min(parseInt($('n').value, 10) || QUICK, Q.length));
const chosen = () => ({
  topics: [...picked.topics],
  all: picked.all,
  n: typed(),
  instant: picked.instant,
  common: $('common').checked,
  nums: $('o-nums').checked,
});

// The main button says what it will start; the line under "Số câu" says how many match and what the test will take.
const draw = () => {
  const c = chosen(),
    have = countFitting(c),
    tooFew = !c.all && c.n > have,
    n = c.all ? have : Math.min(c.n, have);
  $('custom-yes').textContent = have ? t('custom.startCount', { n }) : t('common.start');
  $('custom-yes').disabled = !have;
  $('o-tcount').textContent = have ? t('custom.match', { n: have }) : t('custom.noMatch');
  $('o-count').textContent = !have
    ? ''
    : c.all
      ? t('custom.willHave', { n: have })
      : tooFew
        ? t('custom.tooFew', { n: have })
        : t('custom.random', { i: n, n: have });
  // counts larger than what's there are greyed out; the test then takes them all
  const takesAll = c.all || (have && tooFew);
  $('o-nseg')
    .querySelectorAll('button')
    .forEach(b => {
      const v = b.dataset.n;
      b.disabled = v !== 'all' && +v > have;
      b.setAttribute('aria-pressed', String(takesAll ? v === 'all' : +v === c.n));
    });
  const isDefault = !c.all && c.n === QUICK && !c.topics.length && !c.common && !c.nums && c.instant;
  $('o-reset').classList.toggle('hide', isDefault);
};
const drawTopics = () =>
  $('o-topics')
    .querySelectorAll('button')
    .forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.t ? picked.topics.has(b.dataset.t) : !picked.topics.size)),
    );
const setInstant = on => {
  picked.instant = on;
  pressOnly($('o-inst-y').parentNode, $(on ? 'o-inst-y' : 'o-inst-n'));
  draw();
};
const reset = () => {
  picked.topics.clear();
  picked.all = false;
  $('n').value = String(QUICK);
  $('common').checked = false;
  $('o-nums').checked = false;
  drawTopics();
  setInstant(true);
};

$('o-topics').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.t;
  if (!k) picked.topics.clear();
  else if (!picked.topics.delete(k)) picked.topics.add(k);
  drawTopics();
  draw();
});
$('o-nseg').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  picked.all = b.dataset.n === 'all';
  if (!picked.all) $('n').value = b.dataset.n;
  draw();
});
$('n').addEventListener('input', () => {
  picked.all = false;
  draw();
});
$('common').addEventListener('input', draw);
$('o-nums').addEventListener('input', draw);
$('o-inst-y').onclick = () => setInstant(true);
$('o-inst-n').onclick = () => setInstant(false);
$('o-reset').onclick = reset;

export const openCustom = () => {
  reset();
  openBox($('custom-ask'));
};
$('custom-no').onclick = () => $('custom-ask').close();
$('custom-yes').onclick = () => {
  $('custom-ask').close();
  startSetup({ kind: 'custom', c: chosen() });
};
