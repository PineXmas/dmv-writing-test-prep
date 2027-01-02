// Changing page: tabs, the address, Back, the "‹ Luyện thi" button. The only file that touches the address and history.
import { TAB_LANGUAGE } from './config.js';
import { $, closeAll, closeTop, showedNew } from './dom.js';
import { handOver } from './storage.js';

/* Pages sign up here (main.js does it), so this file doesn't need to know them. A page may have:
   tab         the tab that is marked; none for a page of its own
   canOpen()   false sends the person to Luyện thi
   open(from)  draws it
   startAt(from)   how far down the page starts; without it, at the top
   leave(to)   called when another page opens
   backOpens(from)   false: Back and Forward skip it
   statsChanged(), testChanged()   another tab saved something
   title()     its name. On top of a page that is entered; on the tabs' pages only screen readers hear it, because the
               marked tab says it. The test page has its own, beside Dừng
   inner       true for a page entered from Luyện thi: it has "‹ Luyện thi" in place of the app's name (Pine, Jan 1, 2027)
   back        where that button stands on desktop, if not above the title
   bodyClass   a class for the body while it shows */
const pages = {};
export const addPage = (name, page) => {
  pages[name] = page;
};
let cur = 'home';
export const page = () => pages[cur];

export const wide = window.matchMedia ? matchMedia('(min-width:760px)') : { matches: false };
// On desktop the tab row sits under the header, so "‹ Luyện thi" moves down to the top of the page (Pine, Dec 22).
const placeBack = () => {
  const b = $('h-back'),
    down = wide.matches && page().inner,
    to = down ? page().back || $('p-top') : document.querySelector('header .wrap');
  b.classList.toggle('pback', !!down);
  if (b.parentNode !== to) {
    if (down) to.prepend(b);
    else to.insertBefore(b, $('go-lang'));
  }
};
wide.addEventListener && wide.addEventListener('change', placeBack);

// One more step for Back, at this page's own address. Luyện thi has none.
const addStep = name => {
  try {
    history.pushState(null, '', name === 'home' ? location.pathname + location.search : '#' + name);
  } catch (e) {}
};
export const show = (name, fromAddress) => {
  if (pages[name].canOpen && !pages[name].canOpen()) name = 'home';
  const from = cur;
  cur = name;
  // a box may be open when the phone's back button is used
  if (from !== name) {
    pages[from].leave?.(name);
    closeAll();
    showedNew();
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
  document.body.classList.toggle('inner', !!page().inner);
  $('p-title').textContent = page().title?.() ?? '';
  $('p-title').className = page().inner ? 'ptitle' : 'vh';
  $('p-title').hidden = !page().title;
  if (!fromAddress && location.hash !== (name === 'home' ? '' : '#' + name)) addStep(name);
  window.scrollTo(0, page().startAt?.(from) ?? 0);
};
const inAddress = () => {
  const v = location.hash.slice(1);
  return Object.keys(pages).includes(v) ? v : 'home';
};
// Back and Forward don't open it from here.
const isSkipped = name => !!pages[name].backOpens && !pages[name].backOpens(cur);
// The first page of a visit: the one in the address, or the one given, which then goes into the address.
export const showFirst = name => {
  if (name) {
    try {
      history.replaceState(null, '', '#' + name);
    } catch (e) {}
  }
  show(inAddress(), true);
};
// Back and Forward (Pine, Dec 22): with a box or a list open, Back closes it and stays on the page; Back never brings
// back the test page (only "Làm tiếp bài dang dở" does) or a result that was left. A reload still stays put.
window.addEventListener('popstate', () => {
  // Something was open: put the page's own step back, so the page stays and nothing is lost.
  if (closeTop()) {
    addStep(cur);
    return;
  }
  const v = inAddress();
  // one step further back
  if (isSkipped(v)) {
    history.back();
    return;
  }
  show(v, true);
});

/* Each language is its own page, at /vi/ and /en/. The tab stays in the language it was switched to, also when Back or
   Forward reach a page from before the switch (Pine, Dec 28). */
export const LANGUAGE = document.documentElement.lang;
const tab = {
  get language() {
    try {
      return sessionStorage.getItem(TAB_LANGUAGE);
    } catch (e) {
      return null;
    }
  },
  set language(l) {
    try {
      sessionStorage.setItem(TAB_LANGUAGE, l);
    } catch (e) {}
  },
};
// The same page in another language, in place of this one. From disk the address ends in index.html.
export const openIn = (language, place = location.hash) => {
  tab.language = language;
  handOver();
  location.replace(`../${language}/${location.pathname.split('/').pop()}${place}`);
};
// 'navigate', 'reload' or 'back_forward'
const openedBy = () => performance.getEntriesByType('navigation')[0]?.type;
// True on the page that a switch has just opened: the page before it was the app in another language. A reload of it is
// a new opening.
export const justSwitched = () => {
  if (openedBy() !== 'navigate' || !document.referrer) return false;
  const [here, before] = [location.href, document.referrer].map(address => new URL('.', address));
  return before.href !== here.href && new URL('..', before).href === new URL('..', here).href;
};
const followTab = () => {
  if (!tab.language || tab.language === LANGUAGE) return false;
  openIn(tab.language, isSkipped(inAddress()) ? '' : location.hash);
  return true;
};
// At the start of a page: true when it leaves for the tab's language. A page opened in any other way than Back or
// Forward, such as from a link, stays in its own.
export const leavesForTabLanguage = () => {
  if (openedBy() === 'back_forward') return followTab();
  if (tab.language) tab.language = LANGUAGE;
  return false;
};
addEventListener('pageshow', e => {
  if (e.persisted) followTab(); // the browser kept the whole page
});

$('h-back').onclick = () => show('home'); // on the test page it keeps the test, on the result page it ends the session
$('go-info2').onclick = () => show('about');
// a tab always opens its own page; an unfinished test comes back only through "Làm tiếp bài dang dở" (Pine, Dec 21)
document.querySelectorAll('nav.tabs button').forEach(b => {
  b.onclick = () => show(b.dataset.v);
});
