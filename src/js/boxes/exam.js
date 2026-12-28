// "Thi thử" asks for the age group first (remembered), so nothing starts by accident.
import { SAVED } from '../config.js';
import { $, openBox } from '../dom.js';
import { FORMATS } from '../questions.js';
import { readJson, write } from '../storage.js';
import { t } from '../text.js';
import { startSetup } from './confirm.js';

let age;
const setAge = a => {
  age = a;
  write(SAVED.age, JSON.stringify(a));
  $('age-seg')
    .querySelectorAll('button')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.age === a)));
  $('exam-fmt').textContent = t('exam.format', { n: FORMATS[a].questions, i: FORMATS[a].passCorrect });
};
setAge(readJson(SAVED.age) === 'minor' ? 'minor' : 'adult');
$('age-seg').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) setAge(b.dataset.age);
});

export const openExam = () => {
  openBox($('exam-ask'));
  $('exam-yes').focus();
};
$('exam-no').onclick = () => $('exam-ask').close();
$('exam-yes').onclick = () => {
  $('exam-ask').close();
  startSetup({ kind: age });
};
