// All words on screen. The build puts one language's ui.json into the page.
const UI = JSON.parse(document.getElementById('ui').textContent);

const find = key => key.split('.').reduce((o, k) => o?.[k], UI);
// t('test.position', { i: 1, n: 20 }) gives "Câu 1/20". A text with a "one" and an "other" form picks by n.
export const t = (key, vars = {}) => {
  let s = find(key);
  if (s && typeof s === 'object') s = (vars.n === 1 && s.one) || s.other;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
};
export const hasText = key => find(key) != null;
// The names in a group of texts, in their order: keysOf('sources').
export const keysOf = group => Object.keys(find(group));
