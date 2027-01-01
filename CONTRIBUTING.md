# Contributing

Thanks for helping. This is a free practice site for the California DMV written test, in Vietnamese, English and Spanish.

## Report a problem or suggest something

[Open an issue](https://github.com/PineXmas/dmv-writing-test-prep/issues) for a wrong answer, a typo, a bug or an idea.

- **About a question:** give its number (such as #59) and, if you can, the handbook page.
- **About the site:** say what you did, what happened, and your phone or browser.

## Set up

You need [Node](https://nodejs.org/) 22.

```bash
git clone https://github.com/PineXmas/dmv-writing-test-prep.git
cd dmv-writing-test-prep
npm ci
npx playwright install chromium
npm run build
```

Then open `dist/en/index.html` (or `vi`, `es`) in a browser. `dist/` is built, so make your changes in `src/` and `data/`.

## Commands

| Command | What it does |
|---|---|
| `npm run build` | builds the site into `dist/` |
| `npm run format` | formats the code |
| `npm run validate` | checks the questions and the texts |
| `npm test` | runs the browser tests in every language; for one: `PAGE_LANG=es npx playwright test` |
| `npm run check` | everything that runs on GitHub: code checks, questions, texts and browser tests |

## Send a change

1. To change what a page does, open an issue first, so it can be agreed on.
2. Work on a branch, and add or update a test.
3. Run `npm run format` and `npm run check`.
4. Open a pull request that says what changes for the learner. The owner decides what goes live.

## Learn more

- [Architecture](docs/ARCHITECTURE.md): folders, code rules, and the names used in the code
- [Questions](docs/QUESTIONS.md): rules and sources for the question bank
- [Behavior](docs/BEHAVIOR.md) and [design](docs/UI-UX.md): what each page does and how it looks
- [Testing and releases](docs/PROTOCOL.md)
- [CLAUDE.md](CLAUDE.md): start here if you work with an AI agent
