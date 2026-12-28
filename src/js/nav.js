// Changing page: tabs, the address, Back, the "‹ Luyện thi" button, the short note, light and dark.
import { NOTE_MS, SAVED } from './config.js';
import { $, boxOpen, closeBoxes } from './dom.js';
import { readText, write } from './storage.js';

/* Pages sign up here (main.js does it), so this file doesn't need to know them. A page may have:
   tab         the tab that is marked; none for a page of its own
   canOpen()   false sends the person to Luyện thi
   open(from)  draws it
   leave(to)   called when another page opens
   backOpens(from)   false: Back and Forward skip it
   statsChanged(), testChanged()   another tab saved something
   bodyClass, back   a class for the body while it shows; where "‹ Luyện thi" stands on desktop */
const pages = {};
export const addPage = (name, page) => {
  pages[name] = page;
};
let cur = 'home';
export const page = () => pages[cur];

export const wide = window.matchMedia ? matchMedia('(min-width:760px)') : { matches: false };
// On desktop the tab row sits under the header, so "‹ Luyện thi" moves down to the top of the test or result page
// (Pine, Dec 22).
const placeBack = () => {
  const b = $('h-back'),
    down = wide.matches && page().back,
    to = down ? page().back : document.querySelector('header .wrap');
  b.classList.toggle('pback', !!down);
  if (b.parentNode !== to) {
    if (down) to.prepend(b);
    else to.insertBefore(b, $('go-theme'));
  }
};
wide.addEventListener && wide.addEventListener('change', placeBack);

export const show = (name, fromAddress) => {
  if (pages[name].canOpen && !pages[name].canOpen()) name = 'home';
  const from = cur;
  cur = name;
  // a box may be open when the phone's back button is used
  if (from !== name) {
    pages[from].leave?.(name);
    closeBoxes();
  }
  placeBack();
  for (const [k, p] of Object.entries(pages)) {
    $('v-' + k).classList.toggle('hide', k !== name);
    if (p.bodyClass) document.body.classList.toggle(p.bodyClass, k === name);
  }
  document.querySelectorAll('nav.tabs button').forEach(b => {
    if (b.dataset.v === page().tab) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  page().open?.(from);
  const want = name === 'home' ? '' : '#' + name;
  if (!fromAddress && location.hash !== want) {
    try {
      history.pushState(null, '', want || location.pathname + location.search);
    } catch (e) {}
  }
  window.scrollTo(0, 0);
};
const inAddress = () => {
  const v = location.hash.slice(1);
  return Object.keys(pages).includes(v) ? v : 'home';
};
export const showFromAddress = () => show(inAddress(), true);
// Back and Forward (Pine, Dec 22): with a box open, Back closes the box and stays on the page; Back never brings
// back the test page (only "Làm tiếp bài dang dở" does) or a result that was left. A reload still stays put.
window.addEventListener('popstate', () => {
  // With a box open: close it, and put the page's own step back, so the page stays and nothing is lost.
  const box = boxOpen();
  if (box) {
    box.close();
    try {
      history.pushState(null, '', cur === 'home' ? location.pathname + location.search : '#' + cur);
    } catch (e) {}
    return;
  }
  const v = inAddress();
  // skip it: one step further back
  if (pages[v].backOpens && !pages[v].backOpens(cur)) {
    history.back();
    return;
  }
  show(v, true);
});
$('h-back').onclick = () => show('home'); // on the test page it keeps the test, on the result page it ends the session
$('go-info2').onclick = () => show('about');
// a tab always opens its own page; an unfinished test comes back only through "Làm tiếp bài dang dở" (Pine, Dec 21)
document.querySelectorAll('nav.tabs button').forEach(b => {
  b.onclick = () => show(b.dataset.v);
});

/* The short note at the bottom */
let noteTimer = 0;
export const hideNote = () => {
  clearTimeout(noteTimer);
  $('toast').hidden = true;
};
export const showNote = txt => {
  clearTimeout(noteTimer);
  $('toast-t').textContent = txt;
  $('toast').hidden = false;
  noteTimer = setTimeout(hideNote, NOTE_MS);
};
$('toast-x').onclick = hideNote;

/* Light and dark. The sun or moon switches; Cài đặt also offers "Theo máy" (''). */
const root = document.documentElement;
const isDark = () =>
  (root.dataset.theme ||
    (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
const setTheme = theme => {
  if (theme) root.dataset.theme = theme;
  else delete root.dataset.theme;
  document
    .querySelectorAll('[data-th]')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.th === (theme || ''))));
  $('go-theme')
    .querySelector('use')
    .setAttribute('href', isDark() ? '#i-sun' : '#i-moon');
  write(SAVED.theme, theme);
};
setTheme(readText(SAVED.theme) || '');
document.querySelectorAll('[data-th]').forEach(b => {
  b.onclick = () => setTheme(b.dataset.th);
});
$('go-theme').onclick = () => setTheme(isDark() ? 'light' : 'dark');
