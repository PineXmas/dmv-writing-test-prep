// Puts texts into a page part: {{home.random}} is a label from ui.json, {{nav.version|v=1.2.3}} fills its {v} (and
// |v=1|n=2 two places), {{json:app.name}} gives it as a JSON string. A name without a dot ({{lang}}) is a value from the build.
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function label(ui, key) {
  const s = key.split('.').reduce((o, k) => o?.[k], ui);
  if (typeof s !== 'string' || !s.trim()) throw new Error(`no text for "${key}"`);
  return s;
}

export function fill(source, { ui, values = {} }) {
  const out = source.replace(/\{\{(json:)?([\w.-]+)((?:\|\w+=.*?)*)\}\}/g, (_, json, key, given) => {
    if (!key.includes('.')) {
      if (!(key in values)) throw new Error(`no value for {{${key}}}`);
      return values[key];
    }
    const text = label(ui, key);
    const fills = Object.fromEntries([...given.matchAll(/\|(\w+)=([^|]*)/g)].map(m => [m[1], m[2]])),
      names = Object.keys(fills).sort(),
      holes = [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
    if (String(holes) !== String(names))
      throw new Error(`"${key}" has the places ${holes.join() || 'none'}, the page fills ${names.join() || 'none'}`);
    if (json) return JSON.stringify(text).replace(/</g, '\\u003c');
    return escape(text).replace(/\{(\w+)\}/g, (_, k) => fills[k]);
  });
  const left = out.match(/\{\{.{0,40}/);
  if (left) throw new Error(`not filled: ${left[0]}`);
  return out;
}
