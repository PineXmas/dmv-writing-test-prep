// The main address: it leads to the person's own language at once, and lets someone new choose one (docs/BEHAVIOR.md,
// Languages). A small program of its own: the app is at /vi/ and /en/.
import { OTHER_LANGUAGE, SAVED } from './config.js';
import { $, el, icon } from './dom.js';
import { savedLanguage } from './saved-language.js';
import { write } from './storage.js';

// { vi: { name, picker: { title, … } }, en: … }, in the order they always have
const LANGUAGES = JSON.parse($('picker').textContent),
  all = Object.keys(LANGUAGES);
const say = (language, key) => key.split('.').reduce((o, k) => o[k], LANGUAGES[language]);

// To the app, at the same page (#bank) and with the same address parts. From disk the address ends in index.html.
const goTo = language =>
  location.replace(`${language}/${location.pathname.split('/').pop()}${location.search}${location.hash}`);

// One line per language, the chosen one first.
const lines = (chosen, key) =>
  [chosen, ...all.filter(l => l !== chosen)].map(l => {
    const line = el('span', null, say(l, key));
    line.lang = l;
    return line;
  });
const choose = language => {
  document.documentElement.lang = language;
  const [title, ...others] = lines(language, 'picker.title');
  $('title').replaceChildren(...title.childNodes, ...others);
  $('go').textContent = say(language, 'picker.go');
  $('later').replaceChildren(...lines(language, 'picker.later'));
};
const row = language => {
  const label = el('label'),
    radio = el('input'),
    words = el('span'),
    ring = el('i');
  label.lang = language;
  radio.type = 'radio';
  radio.name = 'language';
  radio.value = language;
  radio.onchange = () => choose(language);
  words.append(el('b', null, say(language, 'name')), el('small', null, say(language, 'picker.about')));
  ring.append(icon('check'));
  label.append(radio, words, ring);
  return label;
};
const showPicker = () => {
  // The phone's own language comes first, already chosen. A tap on another moves no rows (Pine, Dec 28).
  const mine = navigator.languages.map(l => l.split('-')[0]).find(l => all.includes(l)) || OTHER_LANGUAGE;
  $('rows').append(...[mine, ...all.filter(l => l !== mine)].map(row));
  $('rows').querySelector('input').checked = true;
  choose(mine);
  $('choose').onsubmit = e => {
    e.preventDefault();
    const { value } = $('choose').elements.language;
    write(SAVED.language, value);
    goTo(value);
  };
  $('choose').hidden = false;
};

const own = savedLanguage(all);
if (own) goTo(own);
else addEventListener('DOMContentLoaded', showPicker);
