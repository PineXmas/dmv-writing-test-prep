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

// For a button that changes what is under the finger: the second tap of a double tap does nothing.
export const onFirstTap = (button, f) => {
  button.onclick = e => {
    if (e.detail < 2) f();
  };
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

/* What opens on top of a page: boxes (dialog) and small lists under a button. One set of rules for all of them (Pine,
   Jan 1, 2027; docs/BEHAVIOR.md, Boxes and lists). */
let unseen = false; // true from the moment a box or another page opens until the next new tap
export const showedNew = () => {
  unseen = true;
};
export const openBox = dialog => {
  dialog.showModal();
  showedNew();
};
// The button that only closes its box.
document.querySelectorAll('dialog [data-close]').forEach(b => {
  b.onclick = () => b.closest('dialog').close();
});
// The second tap of a double tap never answers or closes the box that the first one opened, and presses nothing on a page
// that it opened.
document.addEventListener(
  'click',
  e => {
    if (e.detail > 1 && unseen) {
      e.preventDefault();
      e.stopImmediatePropagation();
    } else unseen = false;
  },
  true,
);
export const boxOpen = () => document.querySelector('dialog[open]');

const lists = [];
// A list that its button opens and closes. Returns the function that closes it.
export const listUnder = (button, list) => {
  let watcher = null;
  const isOpen = () => !list.hidden;
  const setOpen = open => {
    list.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    watcher?.destroy();
    // Where the browser has it, the phone's Back closes the list also on the first page of a visit.
    watcher = open && window.CloseWatcher ? new CloseWatcher() : null;
    if (watcher) watcher.onclose = close;
  };
  const close = () => {
    if (isOpen()) setOpen(false);
  };
  button.addEventListener('click', () => setOpen(!isOpen()));
  lists.push({ button, list, isOpen, close });
  return close;
};

// A tap outside closes a box like its own "Đóng", unless it is marked data-keep. A press that began inside the box, such
// as selecting text, doesn't count.
const isOutside = e => {
  if (!e.target.matches?.('dialog[open]')) return false;
  const r = e.target.getBoundingClientRect();
  return !(r.left <= e.clientX && e.clientX <= r.right && r.top <= e.clientY && e.clientY <= r.bottom);
};
let beganOutside = false;
document.addEventListener('pointerdown', e => {
  beganOutside = isOutside(e);
});
document.addEventListener('click', e => {
  if (beganOutside && isOutside(e) && !('keep' in e.target.dataset)) e.target.close();
  for (const l of lists) if (!l.button.contains(e.target) && !l.list.contains(e.target)) l.close();
});
document.addEventListener('keydown', e => {
  const l = e.key === 'Escape' && lists.find(x => x.isOpen());
  if (!l) return;
  l.close();
  l.button.focus();
});
// For the phone's Back: closes what is on top, and says whether there was anything.
export const closeTop = () => {
  const top = boxOpen() || lists.find(l => l.isOpen());
  top?.close();
  return !!top;
};
export const closeAll = () => {
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  lists.forEach(l => l.close());
};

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
