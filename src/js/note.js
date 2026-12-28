// The short note at the bottom, which closes by itself.
import { NOTE_MS } from './config.js';
import { $ } from './dom.js';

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
