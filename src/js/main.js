// Start-up, in order.
import { DROPPED, SAVED } from './config.js';
import { ART } from './art.js';
import './language.js'; // before anything is saved: an empty phone is someone new
import './language-button.js';
import './theme.js';
import { addPage, leavesForTabLanguage, page, showFirst } from './nav.js';
import { startOffline } from './offline.js';
import { homePage } from './pages/home.js';
import { numbersPage } from './pages/numbers.js';
import { questionsPage } from './pages/questions.js';
import { resultPage } from './pages/result.js';
import { settingsPage } from './pages/settings.js';
import { statsPage } from './pages/stats.js';
import { testPage } from './pages/test.js';
import { refresh, restoreResult, take } from './session.js';
import { reloadStats } from './stats.js';
import { remove } from './storage.js';

window.__ART = ART; // read by the automatic picture checks
DROPPED.forEach(remove);

// The names are the ones in the address (#bank) and in index.html (v-bank).
addPage('home', homePage);
addPage('quiz', testPage);
addPage('result', resultPage);
addPage('bank', questionsPage);
addPage('stats', statsPage);
addPage('nums', numbersPage);
addPage('about', settingsPage);

if (!leavesForTabLanguage()) {
  refresh(); // the unfinished test
  showFirst(restoreResult() ? 'result' : ''); // a saved result wins over the address
  if (page() === testPage) take(); // a reload, a copied tab or a phone reopening the test page carries on the saved test
}

// Another tab saved the stats: the numbers on screen change and nothing else (Pine, Dec 25). Another tab took the key
// or changed the test: the test page says so, Luyện thi shows what's saved now.
const syncStats = () => {
  if (reloadStats()) page().statsChanged?.();
};
const syncTest = () => page().testChanged?.();
addEventListener('storage', e => {
  if (e.key === SAVED.stats) syncStats();
  else if (e.key === SAVED.lock || e.key === SAVED.quiz) syncTest();
});
// a phone may freeze a tab in the background, and it hears nothing then
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    syncStats();
    syncTest();
  }
});

startOffline();
