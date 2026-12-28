// Cài đặt & Thông tin: about the app, its questions and sources. theme.js switches light and dark.
import { $, el, link } from '../dom.js';
import { FORMATS, HANDBOOK, Q, REMOVED, SOURCE_URLS, topics } from '../questions.js';
import { keysOf, t } from '../text.js';

const count = f => Q.filter(f).length;
$('edition').textContent = t('nav.edition', { year: HANDBOOK.year });
$('a-hb').textContent = t('info.edition', { edition: HANDBOOK.edition });
$('hb-link').href = HANDBOOK.url;
$('a-fmt').textContent = t('info.format', {
  a: FORMATS.adult.questions,
  b: FORMATS.adult.passCorrect,
  c: FORMATS.minor.questions,
  d: FORMATS.minor.passCorrect,
});
$('a-count').textContent = t('info.counts', {
  a: Q.length,
  b: topics.length,
  c: count(q => q.hot),
  d: count(q => q.official),
  e: count(q => q.img),
});
$('a-method').textContent = `${t('info.method')} ${t('info.pictures')}`;

for (const k of keysOf('sources')) {
  const n = count(q => q.sources.includes(k));
  if (!n) continue; // a source that gave no question isn't listed (review item 23)
  const name = t(`sources.${k}`),
    url = SOURCE_URLS[k],
    p = el('p', 'small');
  p.append(
    url ? link(name, url) : el('span', null, name),
    el('span', 'mute', `  ${t('common.questions', { n })}` + (url ? '' : ` ${t('info.noLink')}`)),
  );
  $('a-src').append(p);
}
const WHY = { outdated: 'info.outdated', conflict: 'info.conflict', not_in_handbook: 'info.notInHandbook' };
$('a-flagn').textContent = ` ${t('info.items', { n: REMOVED.length })}`;
for (const f of REMOVED) {
  const p = el('p', 'small');
  p.append(
    el('b', null, t(WHY[f.status]) + ': '),
    document.createTextNode(t(`removed.${f.key}.claim`) + '. '),
    el('span', 'mute', t(`removed.${f.key}.note`)),
  );
  $('a-flags').append(p);
}
export const settingsPage = {};
