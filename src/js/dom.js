// Small helpers to find and make parts of the page.
export const $ = id => document.getElementById(id);
export const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
export const svg = (tag, attributes) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
  return e;
};
export const icon = (name, cls) => {
  const s = svg('svg', { class: 'ico' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
  s.append(svg('use', { href: '#i-' + name }));
  return s;
};
// A drawing from the app icon, by its name in src/index.html.
export const drawing = name => {
  const s = svg('svg', { class: name, 'aria-hidden': 'true' });
  s.append(svg('use', { href: '#d-' + name }));
  return s;
};
export const link = (txt, href) => {
  const a = el('a', null, txt);
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
};

// Of a row of buttons, only b looks pressed.
export const pressOnly = (box, b) =>
  box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));

// A row of big numbers, each over its label: [[value, label], …].
export const numberBoxes = rows => {
  const boxes = el('div', 'stats3');
  for (const [value, label] of rows) {
    const d = el('div');
    d.append(el('b', null, value), el('span', null, label));
    boxes.append(d);
  }
  return boxes;
};

export const openBox = dialog => dialog.showModal();
export const boxOpen = () => document.querySelector('dialog[open]');
export const closeBoxes = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());

// Draws a part of the page again and leaves the person where they were. same(element) gives the selector that finds the
// focused element again, or '' when it isn't in that part.
export const redrawInPlace = (draw, same) => {
  const y = window.scrollY,
    a = document.activeElement,
    back = a ? same(a) : '';
  draw();
  const f = back && document.querySelector(back);
  if (f) f.focus({ preventScroll: true }); // keyboard users keep their place
  window.scrollTo(0, y);
};
