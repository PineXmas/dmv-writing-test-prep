// Start-up, in order.
import { DROPPED, SAVED } from './config.js';
import { ART } from './art.js';
import { addPage, page, showFromAddress } from './nav.js';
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

refresh(); // the unfinished test
if (restoreResult()) {
  try {
    history.replaceState(null, '', '#result');
  } catch (e) {}
}
showFromAddress();
if (page() === testPage) take(); // a reload, a copied tab or a phone reopening the test page carries on the saved test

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

// Offline + "add to home screen" only on the GitHub Pages copy (and localhost, for the offline test). Other copies
// (opened from disk or in a frame) skip it.
if ((location.protocol === 'https:' && /\.github\.io$/.test(location.hostname)) || location.hostname === 'localhost') {
  const link = document.createElement('link');
  link.rel = 'manifest';
  link.href = 'manifest.webmanifest';
  document.head.append(link);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
