// Puts texts into a page part: {{home.random}} is a label from ui.json, {{nav.version|v=1.2.3}} fills its {v},
// {{json:app.name}} gives it as a JSON string. A name without a dot ({{lang}}) is a value from the build.
const html = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const escapes = {
  html,
  js: s => html(s).replace(/[\\`]|\$(?=\{)/g, '\\$&'), // HTML inside a `template` of a script (sw.js)
};

export function label(ui, key) {
  const s = key.split('.').reduce((o, k) => o?.[k], ui);
  if (typeof s !== 'string' || !s.trim()) throw new Error(`no text for "${key}"`);
  return s;
}

export function fill(source, { ui, values = {}, escape = escapes.html }) {
  const out = source.replace(/\{\{(json:)?([\w.-]+)(?:\|(\w+)=(.*?))?\}\}/g, (_, json, key, name, value) => {
    if (!key.includes('.')) {
      if (!(key in values)) throw new Error(`no value for {{${key}}}`);
      return values[key];
    }
    const text = label(ui, key);
    const holes = [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
    if (String(holes) !== String(name ? [name] : []))
      throw new Error(`"${key}" has the places ${holes || 'none'}, the page fills ${name || 'none'}`);
    if (json) return JSON.stringify(text).replace(/</g, '\\u003c');
    return escape(text).replace(/\{\w+\}/g, () => value);
  });
  const left = out.match(/\{\{.{0,40}/);
  if (left) throw new Error(`not filled: ${left[0]}`);
  return out;
}
