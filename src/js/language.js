// Changing the language: the list the language button opens, and Ngôn ngữ in Cài đặt. Each language is a page of its own
// (docs/BEHAVIOR.md, Languages).
import { SAVED } from './config.js';
import { $, icon } from './dom.js';
import { LANGUAGE, openIn } from './nav.js';
import { showNote } from './note.js';
import { savedLanguage } from './saved-language.js';
import { write } from './storage.js';
import { t } from './text.js';

const buttons = document.querySelectorAll('[data-lang]'),
  list = $('lang-list');
// A link to one language opens in it. For someone new it becomes theirs; for others their own stays until they switch
// (Pine, Dec 28).
write(SAVED.language, savedLanguage([...buttons].map(b => b.dataset.lang)) || LANGUAGE);

const setOpen = open => {
  list.hidden = !open;
  $('go-lang').setAttribute('aria-expanded', String(open));
};
$('go-lang').onclick = () => setOpen(list.hidden);
document.addEventListener('click', e => {
  if (!e.target.closest('#go-lang, #lang-list')) setOpen(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || list.hidden) return;
  setOpen(false);
  $('go-lang').focus();
});
window.addEventListener('popstate', () => setOpen(false));
list.querySelector('[aria-pressed="true"]').append(icon('check'));

// Offline, the other page opens only from the phone's saved copy, which a first visit doesn't have yet.
const canOpen = async language => {
  if (location.protocol === 'file:') return true;
  const address = `../${language}/`;
  try {
    if (await caches.match(address)) return true;
  } catch (e) {} // a private tab may have no saved copies
  try {
    return (await fetch(address, { method: 'HEAD' })).ok;
  } catch (e) {
    return false;
  }
};
buttons.forEach(b => {
  b.onclick = async () => {
    const { lang } = b.dataset;
    setOpen(false);
    if (lang === LANGUAGE) return;
    if (!(await canOpen(lang))) return showNote(t('nav.languageFailed', { name: b.textContent }));
    write(SAVED.language, lang);
    openIn(lang);
  };
});
