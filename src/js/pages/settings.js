// Cài đặt & Thông tin: about the app, its questions and sources. theme.js switches light and dark.
import { $, el, link, numberBoxes } from '../dom.js';
import { DMV_SOURCES, FORMATS, HANDBOOK, Q, SOURCE_URLS, topics } from '../questions.js';
import { hasText, keysOf, t } from '../text.js';

const count = f => Q.filter(f).length;
$('a-hb').textContent = t('info.edition', { edition: HANDBOOK.edition });
$('hb-link').href = HANDBOOK.url;
$('a-fmt').textContent = t('info.format', {
  a: FORMATS.adult.questions,
  b: FORMATS.adult.passCorrect,
  c: FORMATS.minor.questions,
  d: FORMATS.minor.passCorrect,
});

/* Về bộ câu hỏi: only to read, so nothing in it folds (Pine, Jan 1, 2027). */
$('a-count').append(
  numberBoxes([
    [String(Q.length), t('nav.bank')],
    [String(topics.length), t('info.topics')],
    [String(count(q => q.img)), t('bank.withPicture')],
    [String(count(q => q.official)), t('bank.dmvSample')],
    [String(count(q => q.hot)), t('bank.common')],
  ]),
);
$('a-common').textContent = t('info.common', { name: t('bank.common') });

const sourceRow = ({ key, n }) => {
  const name = t(`sources.${key}.name`),
    what = el('div'),
    row = el('div', 'srcrow');
  what.append(SOURCE_URLS[key] ? link(name, SOURCE_URLS[key]) : name);
  if (hasText(`sources.${key}.about`)) what.append(el('small', null, t(`sources.${key}.about`)));
  row.append(what, el('span', null, t('common.questions', { n })));
  return row;
};
const sources = keysOf('sources')
  .map(key => ({ key, n: count(q => q.sources.includes(key)) }))
  .filter(s => s.n) // a source that gave no question isn't listed (review item 23)
  .sort((a, b) => b.n - a.n);
const isDmv = s => DMV_SOURCES.includes(s.key);
$('a-dmv').append(...sources.filter(isDmv).map(sourceRow));
$('a-community').append(...sources.filter(s => !isDmv(s)).map(sourceRow));

export const settingsPage = { inner: true, title: () => t('home.settings') };
