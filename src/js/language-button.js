// The names of the languages roll through the language button, so that someone who can't read the page finds theirs. The
// same everywhere the button is (docs/BEHAVIOR.md, Languages). Its list and the switch are in language.js.
import { ROLL_MS } from './config.js';
import { $ } from './dom.js';
import { LANGUAGE, justSwitched } from './nav.js';

const button = $('go-lang'),
  names = [...button.querySelectorAll('[lang]')],
  own = names.findIndex(n => n.lang === LANGUAGE),
  lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
const COME = [{ transform: 'translateY(100%)' }, { transform: 'none' }],
  GO = [{ transform: 'none' }, { transform: 'translateY(-100%)' }];

let shown = own,
  rolling = false,
  stopped = justSwitched(), // until the app is opened again
  inView = false,
  wait = ROLL_MS.first,
  timer = 0;
const staysHome = () => names.length === 1 || stopped || lessMotion.matches;
const waits = () => !inView || document.hidden;

const rollTo = next => {
  const old = names[shown],
    now = names[next],
    how = { duration: lessMotion.matches ? 0 : ROLL_MS.takes, easing: 'ease-in-out' };
  rolling = true;
  shown = next;
  now.classList.add('on');
  old.animate(GO, how);
  now.animate(COME, how).onfinish = () => {
    old.classList.remove('on');
    rolling = false;
    plan();
  };
};
// What comes next, from how things stand now. Called whenever that changes.
const plan = () => {
  clearTimeout(timer);
  if (rolling) return; // its end plans again
  if (staysHome()) {
    if (shown !== own) rollTo(own);
  } else if (!waits()) {
    timer = setTimeout(() => rollTo((shown + 1) % names.length), wait);
    wait = ROLL_MS.stands;
  }
};

button.addEventListener('click', () => {
  stopped = true;
  plan();
});
lessMotion.addEventListener('change', plan);
document.addEventListener('visibilitychange', plan);
new IntersectionObserver(entries => {
  inView = entries.at(-1).isIntersecting;
  plan();
}).observe(button);
