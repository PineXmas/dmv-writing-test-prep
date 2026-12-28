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
| `npm run validate` | checks the question bank, including that every quote is on the handbook page it cites |
| `npm test` | runs the browser tests on the built page, at phone and desktop size |
| `npm run check` | all of the above and the bank check's own tests, same as CI |

## Project layout

| Path | What it holds |
|---|---|
| `src/index.html` | the page: HTML, JavaScript and the drawn pictures |
| `src/style.css` | the styles |
| `src/static/`, `src/fonts/` | the offline worker, manifest, icon, `robots.txt` and sitemap; the web fonts |
| `data/question-bank.json` | the questions |
| `data/bank.json`, `data/locales/` | the same questions without text, and all app text in Vietnamese, English and Spanish (the page uses the Vietnamese labels, `ui.json`) |
| `data/handbook/` | the DMV handbook in the three languages, as PDFs and as text by page |
| `scripts/` | the build and the checks of the question bank and the texts |
| `tests/` | the browser tests |
| `review/` | the scripts that take the screenshots |
| `docs/` | how the site works, looks and is changed |

`dist/` is built, so never edit it.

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
