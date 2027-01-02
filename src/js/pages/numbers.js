// Số cần nhớ: the numbers to remember, by topic.
import { startSetup } from '../boxes/confirm.js';
import { $, el } from '../dom.js';
import { NUMS, topicName, topics } from '../questions.js';
import { t } from '../text.js';

$('go-nums').onclick = () => startSetup({ kind: 'nums' });
const row = q => {
  const r = el('div', 'nrow'),
    what = el('span', 'nw', q.fact.what);
  what.append(el('small', 'mute', '#' + q.no));
  r.append(what, el('b', 'nv', q.fact.value));
  return r;
};
const draw = () => {
  $('nums-intro').textContent = t('numbers.intro', { n: NUMS.length });
  $('nums-list').replaceChildren(
    ...topics.flatMap(k => {
      const list = NUMS.filter(q => q.topic === k).sort((a, b) => a.no - b.no);
      return list.length ? [el('h3', 'tsep', topicName(k)), ...list.map(row)] : [];
    }),
  );
};
export const numbersPage = { tab: 'nums', title: () => t('nav.numbers'), open: draw };
