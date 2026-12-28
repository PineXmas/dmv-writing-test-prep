// Light and dark. The sun or moon switches; Cài đặt also offers "Theo máy" ('').
import { SAVED } from './config.js';
import { $ } from './dom.js';
import { readText, write } from './storage.js';

const root = document.documentElement;
const phone = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
const isDark = () => (root.dataset.theme || (phone.matches ? 'dark' : 'light')) === 'dark';
const drawIcon = () => {
  $('go-theme')
    .querySelector('use')
    .setAttribute('href', isDark() ? '#i-sun' : '#i-moon');
};
const setTheme = theme => {
  if (theme) root.dataset.theme = theme;
  else delete root.dataset.theme;
  document
    .querySelectorAll('[data-th]')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.th === (theme || ''))));
  drawIcon();
  write(SAVED.theme, theme);
};
setTheme(readText(SAVED.theme) || '');
phone.addEventListener?.('change', drawIcon); // the phone turns dark or light while the page is open (Pine, Dec 28)
document.querySelectorAll('[data-th]').forEach(b => {
  b.onclick = () => setTheme(b.dataset.th);
});
$('go-theme').onclick = () => setTheme(isDark() ? 'light' : 'dark');
