// "Ôn câu yếu": how many of the red and orange questions. A count is offered only when there are enough of them.
import { QUICK, WEAK_COUNTS, WEAK_OWN } from '../config.js';
import { $, el, openBox, pressOnly } from '../dom.js';
import { weakList } from '../stats.js';
import { t } from '../text.js';
import { startSetup } from './confirm.js';

export const openWeak = () => {
  const have = weakList().length,
    seg = $('weak-seg'),
    own = $('weak-n');
  $('weak-p').textContent = have ? t('weak.have', { n: have }) : t('weak.none');
  seg.classList.toggle('hide', !have);
  $('weak-yes').classList.toggle('hide', !have);
  $('weak-own').classList.add('hide');
  $('weak-no').textContent = t(have ? 'common.cancel' : 'common.close');
  own.max = have;
  own.value = Math.min(have, WEAK_OWN);

  const counts = WEAK_COUNTS.map(n => ({ n, label: String(n), ok: have >= n }));
  const all = { n: have, label: t('weak.all', { n: have }), ok: have > 0 },
    typed = { label: t('weak.own'), ok: have > 0 };
  let picked = counts.filter(c => c.ok && c.n <= QUICK).pop() || all;
  const button = c => {
    const b = el('button', null, c.label);
    b.type = 'button';
    b.disabled = !c.ok;
    b.setAttribute('aria-pressed', String(c === picked));
    b.onclick = () => {
      picked = c;
      pressOnly(seg, b);
      $('weak-own').classList.toggle('hide', c !== typed);
      if (c === typed) own.focus();
    };
    return b;
  };
  // Two groups: a row that is too narrow breaks between them, so no choice is left alone.
  const group = choices => {
    const g = el('span');
    g.append(...choices.map(button));
    return g;
  };
  seg.replaceChildren(group(counts), group([all, typed]));
  $('weak-yes').onclick = () => {
    const n = picked === typed ? Math.max(1, Math.min(have, Math.round(+own.value || 0))) : picked.n;
    $('weak-ask').close();
    startSetup({ kind: 'weak', n }, openWeak);
  };
  openBox($('weak-ask'));
};
$('weak-no').onclick = () => $('weak-ask').close();
