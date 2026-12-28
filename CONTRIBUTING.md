# Contributing

Thanks for helping. This is a free practice site for the California DMV written test, in Vietnamese: one static HTML page with no framework and no server, built by a small Node script and published on GitHub Pages.

## Setup

You need [Node](https://nodejs.org/) 22.

```bash
npm ci
npx playwright install chromium
```

## Commands

| Command | What it does |
|---|---|
| `npm run build` | writes `dist/index.html`, which opens straight from disk |
| `npm run format` | lays out the code the standard way; run it before a commit |
| `npm run validate` | checks the facts of the question bank, and the texts in every language, including that every quote is on the handbook page it cites |
| `npm test` | takes the README pictures, then runs the browser tests on the built page, at phone and desktop size. For another language: `npm run build -- en`, then `PAGE_LANG=en npx playwright test` |
| `npm run check` | all of the above, the code checks and the checks' own tests, same as CI |

## Project layout

| Path | What it holds |
|---|---|
| `src/index.html` | the page parts |
| `src/js/` | the program, in small files: [how it's cut](#how-the-code-is-cut) |
| `src/style.css` | the styles |
| `src/static/`, `src/fonts/` | the offline worker, manifest, icon, `robots.txt` and sitemap; the web fonts |
| `data/bank.json`, `data/locales/` | the questions without text, and all text in Vietnamese, English and Spanish (the page uses Vietnamese only for now); see [QUESTIONS](docs/QUESTIONS.md#files) |
| `data/handbook/` | the DMV handbook in the three languages, as PDFs and as text by page |
| `scripts/` | the build and the checks of the question bank and the texts |
| `tests/` | the browser tests |
| `review/` | the scripts that take the screenshots, and the comparison with 1.27.3 |
| `docs/` | how the site works, looks and is changed |

`dist/` is built, so never edit it.

## How the code is cut

`src/js/main.js` starts everything; the first line of each file says what it does. Three tools help, only while building: [esbuild](https://esbuild.github.io/) puts the files together into the one page, [oxlint](https://oxc.rs/docs/guide/usage/linter) finds names that don't exist and imports in circles, and [Prettier](https://prettier.io/) lays out the code, one step per line.

1. **One direction.** `config, text, questions, save-formats, storage, dom` ← `stats, session, setups` ← `art, question-view, nav, note, theme, offline` ← `boxes/` ← `pages/` ← `main`. A file uses its own group and the ones to its left.
2. **One owner.** Each piece of changing data (the test, its settings, the stats, the page shown) is changed only in its own file. Others call its functions.
3. **Logic never touches the screen.** `stats`, `session` and `setups` don't know the page exists.
4. **Pages sign up.** `main.js` hands each page to `nav.js`, with what to do on opening and leaving it.
5. **Shared parts once, each language swapped in** (Pine, Dec 28). Page parts, styles, logic, facts and ids are written once. Whatever belongs to one language is a value in `data/locales/<language>/`: labels, questions, the handbook's name, link and pages. So the code has no words: a label is always `t('key')`, and a topic is `speed`, never its name.

`npm run check` stops a change that breaks 1, 3 (as far as a script can see) or 5.

## Proposing a change

1. For a wrong answer, a typo or an idea, open an issue. For a question, give its number (such as #59) and the handbook page.
2. For a code or question change, work on a branch, add or update a test, and make sure `npm run check` passes.
3. Open a pull request that says what changes for the learner. The owner decides what goes live.

What the pages do is set in [BEHAVIOR](docs/BEHAVIOR.md), so please open an issue before changing it.

## More

- [PROTOCOL](docs/PROTOCOL.md): how changes are tested and released
- [UI-UX](docs/UI-UX.md): design and wording rules
- [QUESTIONS](docs/QUESTIONS.md): rules for the question bank
- [CHANGELOG](CHANGELOG.md): what each version changed
- [CLAUDE.md](CLAUDE.md): start here if you work with an AI agent
