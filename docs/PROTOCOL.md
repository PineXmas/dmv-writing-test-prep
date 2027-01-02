# Protocol: change, test, release

Setup and commands are in [CONTRIBUTING](../CONTRIBUTING.md), the folder layout and the code rules in [ARCHITECTURE](ARCHITECTURE.md).

## Make a change
- Work on a `claude/...` branch.
- Edit `src/index.html` (page parts), `src/style.css`, `src/js/`, or the questions and labels in `data/` ([QUESTIONS](QUESTIONS.md#files)).
- `scripts/build.mjs` makes a folder per live language (`dist/vi/`: the app as one page, its slow-network screen, its manifest) and beside them the files that all languages share: the main page, the offline worker, `version.json` with each page's
  fingerprint, sitemap, icons and fonts. Which languages are live is set in `scripts/lib/bank.mjs`; `npm run build -- vi en es …` adds one that isn't.
- In the pages it fills labels, `{{home.random}}` or `{{nav.version|v=1.2.3}}`, and stops when one is missing; then the questions, all labels and the code from `src/js/` (packed into one script by esbuild) at `/*BANK*/`, `/*UI*/` and `/*SCRIPT*/`,
  and everywhere `__VERSION__`, `__SITE__` (package.json `homepage`), `__COUNT__` (questions in the bank) and `__EXAM__` (questions in Thi thử, 18+).
- No words in the code: `t('test.position', { i, n })` asks for a label. A text with a "one" and an "other" form picks by `n`.
- CSS: follow the [style standard](UI-UX.md#style-standard).
- Anything bigger gets a spec first, in `docs/specs/`, and is built after Pine approves it (Pine, Dec 25). Once it's live, its rules stand in BEHAVIOR, UI-UX, QUESTIONS or ARCHITECTURE, and the spec moves to `docs/archive/specs/`.
- Size the task first: docs-only or tiny edits need no plan; anything that changes behaviour gets a short plan, and a
  choice Pine hasn't confirmed goes on the [waiting list](STATE.md#waiting-on-pine).

## Testing
**Rule (Pine, Dec 16 2026): anything a script can check goes into the automatic tests, never into AI review.** That covers
wording and labels, what shows or hides on each screen, numbering and ids, layout measurements, saved settings and stats.
Before asking an AI to look at something, ask: could a test check this? If yes, write the test.

| Check | File | What it covers |
|---|---|---|
| Facts of the bank and proof | `scripts/validate-bank.mjs`, `validate-bank.test.mjs` | what holds no language: ids and numbers, right choice, topics, sources (each one used, each link once) and tags, pictures, pool sizes. The proof feeds broken copies and expects each mistake to be caught |
| Texts and proof | `scripts/validate-text.mjs`, `validate-text.test.mjs` | the same rules for the text of every language: complete, quote on the cited handbook page, same numbers, wrong values and answer length, duplicates, placeholders, label lengths, no mixed languages, no words of a work note. `--partial` allows questions not written yet |
| Proof of the build | `scripts/build.test.mjs` | labels with `"`, `<`, `&` are escaped, a missing one stops the build |
| Layout of the code | `prettier --check` (`.prettierrc.json`) | one step per line in `src/js` and `scripts`; `npm run format` fixes it. The drawings are left out |
| Code | `oxlint` (`.oxlintrc.json`) | names a file uses but doesn't have, wrong imports, files that need each other in a circle |
| Code check and its proof | `scripts/check-code.mjs`, `check-code.test.mjs` | no words of any language in the code or the page, every text it asks for exists, every text is used, no text stands twice, no dark colour that only the chosen theme gets |
| Proof of the push check | `scripts/push-check.test.mjs` | real pushes to a throwaway repository: refused without a green check, let through with one |
| Browser tests | `tests/page.spec.mjs` | every screen at phone (390 px) and desktop width: tests, keyboard, bank, stats, settings, pictures, loading and offline, SEO, UI/UX rules |
| Rulebook tests | `tests/behavior.spec.mjs` | the rules in [BEHAVIOR](BEHAVIOR.md) that the other files don't cover: stats, pass marks, câu yếu, every tab from every page, Back, reload |
| Language tests | `tests/language.spec.mjs`, `tests/main-page.spec.mjs` | switching in every kind of test and on every page, there and back, offline, two tabs, a phone that can't save, Back and Forward; the picker and where the main address leads |
| Language button | `tests/language-button.spec.mjs` | its place at six phone widths and on a computer, the rolling names with a test clock, when they stop or wait, what a screen reader hears |
| App icon | `tests/icon.spec.mjs` | the icon beside the title, the big pencil, the hills and the traffic light at many sizes; no text loses its room; every icon file is there and safe from Android's cut |
| Layout rules | `tests/layout.spec.mjs` | [UI-UX, Layout](UI-UX.md#layout-phone-first-about-390-px-wide) measured on every page and box at 320 to 1280 px, light and dark: button pairs, space, edges, colours of a choice and an action; and that it finds each kind of mistake |
| One look | `tests/one-look.spec.mjs` | the same for every box and list: tap outside, double tap, Back, Esc; the same top on every page entered from Luyện thi; the arrows and the room for the question; Về bộ câu hỏi |
| Loại câu hỏi | `tests/kinds.spec.mjs` | every kind and every two kinds find the same questions on Câu hỏi and in Tự tạo đề; folding topics while filtering; the one picture icon |
| Flow tests | `tests/flows.spec.mjs` | whole sessions: start, result, retry, another test, leave and come back |
| Thống kê | `tests/stats.spec.mjs` | the groups in "Xem từng câu": order, rows, unusual cases, Back, keyboard |
| UX decisions | `tests/ux.spec.mjs` | the screens Pine decided (count bar, Ghi chú, signal strip and marks, contrast, test-name room) |
| Saving, without a page | `tests/storage.spec.mjs` | `storage.js` alone: same as plain localStorage while the phone can save, full, blocked, two tabs |
| Real-life cases | `tests/real.spec.mjs` | damaged or old saved data, storage that can't save, two open tabs (test lock, stats), double taps, Esc, long history, under 18 |
| Saves between versions | `tests/saves.spec.mjs`, `tests/saves/` | a sample save per older format opens where it was; a newer one is left alone |
| Random-tap stress | `tests/monkey.spec.mjs` | 220 random taps/keys per seed (11, 2026, 90210); page must stay healthy after every step |

Words, questions and other shared parts of the browser tests are in `tests/lib/`; a test never repeats a label, it asks for its key (`ui('test.next')`).

**Comparison with an earlier release** (`npm run compare`, by hand, for one language with `PAGE_LANG`; not in CI, because later versions change things on purpose): `review/compare/` builds the release named in its `base.mjs` (now 1.31.0) from its commit and runs old and new side by side with the same clock and random numbers. It says where the page differs in any element, word, saved value or pixel, but for the language button and the small line under the title: all main screens, all questions, three random-tap runs, saves moved to the new version and back, and an update of a phone with its offline copy from 1.28.2, 1.29.0, 1.30.1 and 1.31.0, online, offline and slow, there and back. It also proves that it catches planted mistakes.

`npm run check` runs all of the tests above, the browser tests once per live language. CI runs the languages side by side on every push (free on a public repo), and its `check` is green only when all are. Playwright needs a browser, so a
cloud session without one relies on CI. Every bug found by hand becomes a test before it's fixed.

## AI user review (only on Pine's word)
**Rule (Pine, Dec 17 and 23): no AI review and no AI-driven browser on the app, unless Pine says yes first. No CI trigger, no schedule.**
A Claude session uses the live site like a person and looks for what a script can't judge: does a screen look right, is the Vietnamese natural, is a step confusing, does a picture match its question. What a script could catch becomes a test before it's fixed.
- One chunk at a time: (1) first visit on a phone, a 20-question test, its result; (2) a full Thi thử; (3) Câu hỏi, filters, Tài liệu tham khảo; (4) the self-drawn pictures; (5) Thống kê, câu yếu, Số cần nhớ; (6) Cài đặt, dark mode, desktop.
- After each chunk, report the problems with screenshots, the usage and the time; Pine decides whether to go on.
- Rough cost: $2 to $15 of usage per chunk (low-confidence, from the Dec 22-23 run, whose 25 findings are in [archive/ai-review-2026-12.md](archive/ai-review-2026-12.md)).

## Screenshots
- README pictures (`readme/` on the site), the link previews (`og.png`, one per address) and the iPhone's `apple-touch-icon.png` are made by `review/readme-shots.spec.mjs` in
  every `npm test` and published with the site, never stored in the repo. The README links to them there, so a new or renamed picture shows once the release is live.
- Debug tour: `review/shots.spec.mjs` runs on pushes to `claude/**` and goes to the throwaway `review-shots` branch,
  deleted after 7 days by `review-shots-cleanup.yml`. Its random picks are seeded, animations frozen and the names in the language button still, so two runs can be
  compared picture by picture to prove a tidy-up changed nothing. Mockups: [UI-UX](UI-UX.md#making-mockups).

## Taking a language back
As a new version, with the language off in `scripts/lib/bank.mjs`. Its address stays as a small page that leads to the main address (`BACK` in `review/compare/update.spec.mjs`), and people who had it saved must get the picker: today's `saved-language.js` would send them to Vietnamese.

## Release (only on Pine's word: a push to `main` goes live)
1. Bump `version` in `package.json` (the only place) and add a `CHANGELOG.md` entry. Update [STATE](STATE.md) if something now waits on Pine or stopped waiting.
2. Push the branch; wait for CI green.
3. Push the same commit to `main`. The push check (`.githooks/pre-push`) refuses it unless its `check` is green and it holds all of `main`; it can be skipped (`--no-verify`, or a clone that never [switched it on](../CLAUDE.md)), which GitHub's merge block, not on yet, can't. CI checks and deploys GitHub Pages.
   Confirm the live version with a plain page fetch (it shows "Phiên bản x.y.z"), not a browser.
