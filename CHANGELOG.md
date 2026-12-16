# Changelog

Versions follow SemVer: MAJOR.MINOR.PATCH.

## 1.3.0 — 2026-12-16
- Fixed: the bottom tab bar now highlights the tab you're on after every switch (it only worked on first load).
- New: an unfinished test is saved; after a reload or coming back to the page, a "Tiếp tục" button picks it up.
- New: the phone back button moves between tabs instead of leaving the page.
- Fixed: stopping a real test early no longer says you needed 30 right out of the few you answered.
- Fixed: the start button shows the real number of questions when a topic has fewer than you asked for.
- "Làm đề khác" after retrying wrong answers retries them again instead of going home.
- Version number shown at the bottom of the Nguồn tab.
- Project: repo setup, one-file build from `src/` + `data/`, bank validator, Playwright tests, GitHub Pages deploy.

## 1.2.0 — 2026-12-16
- Redesign (progressive disclosure, bottom tabs), 41 drawn images, answers only in learn mode, shuffled choices.

## 1.1.0 — 2026-12-16
- Real test 36 questions / 30 to pass is the main button; under-18 46/38 kept as a smaller option.

## 1.0.0 — 2026-12-16
- First version: 185 handbook-checked questions, random test, bank, stats.
