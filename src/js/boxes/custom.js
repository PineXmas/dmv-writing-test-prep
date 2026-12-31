// "Tự tạo đề". Opens on the defaults every time: 20 questions from every topic, answers after each question (Pine,
// Dec 25).
import { QUICK } from '../config.js';
import { $, openBox, pressOnly } from '../dom.js';
import { KINDS, nothingMissed, questionsFor } from '../kinds.js';
import { kindPicker, topicPicker } from '../question-view.js';
import { Q } from '../questions.js';
import { kindsIn } from '../setups.js';
import { summary } from '../stats.js';
import { t } from '../text.js';
import { startSetup } from './confirm.js';

$('n').max = Q.length;
const DEFAULTS = { topics: [], all: false, n: QUICK, instant: true };
const topics = topicPicker($('o-topics'), () => draw());
const kinds = kindPicker($('o-kinds'), () => draw());
const picked = { all: false, instant: true }; // the number is read from its field
const typed = () => Math.max(1, Math.min(parseInt($('n').value, 10) || QUICK, Q.length));
const chosen = () => ({
  topics: [...topics.picked],
  all: picked.all,
  n: typed(),
  instant: picked.instant,
  ...Object.fromEntries(KINDS.map(({ key }) => [key, kinds.picked.has(key)])),
});

// The main button says what it will start; the line under "Số câu" says how many match and what the test will take.
const draw = () => {
  const c = chosen(),
    have = questionsFor(c.topics, kindsIn(c)).length,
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
  const isDefault = !c.all && c.n === QUICK && !c.topics.length && !kinds.picked.size && c.instant;
  $('o-reset').classList.toggle('hide', isDefault);
};
const setInstant = on => {
  picked.instant = on;
  pressOnly($('o-inst-y').parentNode, $(on ? 'o-inst-y' : 'o-inst-n'));
  draw();
};
const set = c => {
  topics.set(c.topics);
  kinds.set(kindsIn(c));
  picked.all = c.all;
  $('n').value = String(c.n);
  setInstant(c.instant);
};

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
$('o-inst-y').onclick = () => setInstant(true);
$('o-inst-n').onclick = () => setInstant(false);
$('o-reset').onclick = () => set(DEFAULTS);

// With settings: those of a test that has no question left (Làm đề khác).
export const openCustom = (settings = DEFAULTS) => {
  $('o-nohist').classList.toggle('hide', !nothingMissed());
  $('o-nohist').textContent = t(summary().seen ? 'custom.needWrong' : 'custom.needAnswer');
  set(settings);
  openBox($('custom-ask'));
};
$('custom-no').onclick = () => $('custom-ask').close();
$('custom-yes').onclick = () => {
  $('custom-ask').close();
  const c = chosen();
  startSetup({ kind: 'custom', c }, () => openCustom(c));
};
