// Saves, reads and removes what the browser keeps. The only file that knows that a phone may not be able to save: then
// a piece stays in this tab's memory, and the rest of the app doesn't notice (docs/BEHAVIOR.md, When the phone can't
// save).
const inMemory = new Map(); // name: { text, over }, over = what the phone still held when saving failed
const onPhone = key => {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
};
const keep = (key, text) => inMemory.set(key, { text, over: onPhone(key) });

// Another language is another page, and memory ends with its page. So on a switch, what only this tab holds goes along in
// the tab's name, and the next page takes it from there once.
const MARK = 'vndmv:';
export const handOver = () => {
  if (inMemory.size) window.name = MARK + JSON.stringify([...inMemory]);
};
if (globalThis.window?.name.startsWith(MARK)) {
  try {
    for (const [key, piece] of JSON.parse(window.name.slice(MARK.length))) inMemory.set(key, piece);
  } catch (e) {}
  window.name = '';
}

export const write = (key, text) => {
  try {
    localStorage.setItem(key, text);
    inMemory.delete(key);
  } catch (e) {
    keep(key, text);
  }
};
export const remove = key => {
  try {
    localStorage.removeItem(key);
    inMemory.delete(key);
  } catch (e) {
    keep(key, null);
  }
};
// Removes this text, here and on the phone, and nothing else: so a tab never deletes what another tab saved.
export const removeIf = (key, text) => {
  if (inMemory.get(key)?.text === text) inMemory.delete(key);
  try {
    if (localStorage.getItem(key) === text) localStorage.removeItem(key);
  } catch (e) {}
};
// Null when nothing is saved.
export const readText = key => {
  const mine = inMemory.get(key),
    phone = onPhone(key);
  if (!mine) return phone;
  if (phone === null || phone === mine.over) return mine.text;
  inMemory.delete(key);
  return phone; // another tab saved it since, so that is the latest
};
// Null when nothing is saved, undefined when it's damaged.
export const readJson = key => {
  try {
    return JSON.parse(readText(key) || 'null');
  } catch (e) {
    return undefined;
  }
};
// The names of everything on the phone that starts like this.
export const namesOnPhone = start => {
  try {
    return Object.keys(localStorage).filter(k => k.startsWith(start));
  } catch (e) {
    return [];
  }
};
