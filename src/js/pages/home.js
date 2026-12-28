// Luyện thi: the ways to practice, the unfinished test, and Tiến độ.
import { openCustom } from '../boxes/custom.js';
import { openExam } from '../boxes/exam.js';
import { openWeak } from '../boxes/weak.js';
import { resume, startSetup } from '../boxes/confirm.js';
import { $, el, icon, redrawInPlace, svg } from '../dom.js';
import { show, wide } from '../nav.js';
import { Q } from '../questions.js';
import { answered, isOpen, quiz, refresh } from '../session.js';
import { nameOf } from '../setups.js';
import { summary, weakList } from '../stats.js';
import { t } from '../text.js';

$('go-rand').onclick = () => startSetup({ kind: 'rand' });
$('go-numsP').onclick = () => startSetup({ kind: 'nums' });
$('go-weak').onclick = openWeak;
$('go-custom').onclick = openCustom;
$('go-adult').onclick = openExam;
$('go-resume').onclick = resume;

// Tiến độ folds to one line (Pine, Dec 22); open on desktop, and it stays as the person left it during a visit
let unfolded = null;
const drawProgress = () => {
  const s = summary(),
    box = $('home-sum');
  if (!s.seen) {
    const head = el('div', 'sumhead');
    head.append(el('h2', null, t('home.progress')));
    box.replaceChildren(head, el('p', 'mute small', t('home.noHistory')));
    return;
  }
  const share = s.seen / Q.length;
  const ring = svg('svg', { class: 'sring', viewBox: '0 0 36 36', 'aria-hidden': 'true' }); // Pine picked M1b, Dec 22
  ring.innerHTML = `<circle cx="18" cy="18" r="15"/><circle class="f" cx="18" cy="18" r="15" stroke-dasharray="${(share * 94.25).toFixed(2)} 94.25"/>`;
  const line = el('summary');
  line.append(
    ring,
    el('b', null, t('home.progress')),
    el('span', 'snum', t('common.ofQuestions', { i: s.seen, n: Q.length })),
    icon('chev', 'chev'),
  );

  const boxes = el('div', 'stats3'),
    add = (value, key) => {
      const d = el('div');
      d.append(el('b', null, value), el('span', null, t(key)));
      boxes.append(d);
    };
  add(`${s.seen}/${Q.length}`, 'home.answered');
  add(s.correct + '%', 'home.correct');
  add(String(weakList().length), 'home.weakCount');
  const meter = el('div', 'meter'),
    fill = el('i');
  fill.style.width = 100 * share + '%';
  meter.append(fill);
  const foot = el('div', 'sumfoot'),
    more = el('button', 'btn quiet', t('home.stats'));
  more.id = 'go-stats';
  more.onclick = () => show('stats');
  foot.append(more);

  const d = el('details');
  d.open = unfolded ?? wide.matches;
  d.ontoggle = () => {
    unfolded = d.open;
  };
  d.append(line, boxes, meter, foot);
  box.replaceChildren(d);
};
const draw = () => {
  $('go-resume').classList.toggle('hide', !isOpen());
  if (isOpen()) $('resume-n').textContent = `${nameOf(quiz)} · ${answered(quiz)}/${quiz.list.length}`;
  drawProgress();
};
export const homePage = {
  tab: 'home',
  open: draw,
  testChanged: () => {
    refresh();
    draw();
  },
  statsChanged: () =>
    redrawInPlace(drawProgress, a =>
      a.id === 'go-stats' ? '#go-stats' : a.matches('#home-sum summary') ? '#home-sum summary' : '',
    ),
};
