# Protocol: change, test, release

## Make a change
- Edit `src/index.html` (page, CSS, JS, pictures in the `ART` map) or `data/question-bank.json`. `src/static/` holds the
  extra GitHub Pages files (offline worker, manifest, icon, robots.txt, sitemap.xml); `src/fonts/` the web fonts.
- Build tokens filled by `scripts/build.mjs`: `/*BANK*/`, `__VERSION__`, `__SITE__` (package.json `homepage`), `__COUNT__`,
  and `/*FONTS*/` in `sw.js` (the font files the offline worker saves). It also writes `dist/version.json` with the page's
  fingerprint, which the offline worker checks first on each open.
- CSS: follow the [style standard](UI-UX.md#style-standard-shared-styles-t-012-dec-22): shared colours, sizes and pieces; one rule per
  selector, added to the existing rule rather than as a second copy further down.
- Size the task first: docs-only or tiny edits need no plan; anything that changes behaviour gets a short plan, and a
  choice Pine hasn't confirmed goes on the [waiting list](STATE.md#waiting-on-pine).

## Testing
**Rule (Pine, Dec 16 2026): anything a script can check goes into the automatic tests, never into AI review.** That covers
wording and labels, what shows or hides on each screen, numbering and ids, layout measurements, saved settings and stats.
Before asking an AI to look at something, ask: could a test check this? If yes, write the test.

| Check | File | What it covers |
|---|---|---|
| Bank check | `scripts/validate-bank.mjs` | ids and numbers, answers, refs (quote on the cited handbook page, part matches page), sources, pictures, duplicates, answer-length balance |
| Proof of the bank check | `scripts/validate-bank.test.mjs` | feeds broken copies and expects each mistake to be caught |
| Browser tests | `tests/page.spec.mjs` | every screen at phone (390 px) and desktop width: tests, bank, stats, settings, pictures, offline, SEO, UI/UX rules |
| Rulebook tests | `tests/behavior.spec.mjs` | each rule in [BEHAVIOR](BEHAVIOR.md) and [NAVIGATION](NAVIGATION.md): stats, pass marks, câu yếu, every tab from every page, Back, reload |
| Flow tests | `tests/flows.spec.mjs` | whole sessions: start, result, retry, another test, leave and come back |
| UX decisions | `tests/ux.spec.mjs` | the screens Pine decided (count bar, Ghi chú, signal strip and marks, contrast, test-name room) |
| Real-life cases | `tests/real.spec.mjs` | damaged or old saved data, storage that can't save, two open tabs, double taps, Esc, long history, under 18 |
| Random-tap stress | `tests/monkey.spec.mjs` | 220 random taps/keys per seed (11, 2026, 90210); page must stay healthy after every step |

`npm run check` runs all of them. CI runs them on every push (free on a public repo). Playwright needs a browser, so a
cloud session without one relies on CI. Every bug found by hand becomes a test before it's fixed. When a rulebook test fails, the code is fixed to match
[BEHAVIOR](BEHAVIOR.md); only Pine changes a rule.
AI review is for taste only and only when Pine asks: [AI-REVIEW.md](AI-REVIEW.md).

## Screenshots
- README pictures (`docs/screenshots/`) and the link preview (`docs/og.png`) come from `review/readme-shots.spec.mjs`;
  the `readme-shots` CI job refreshes and commits them after each deploy, so pull `main` before the next change.
- Debug tour: `review/shots.spec.mjs` runs on pushes to `claude/**` and goes to the throwaway `review-shots` branch,
  deleted after 7 days by `review-shots-cleanup.yml`. Its random picks are seeded and animations frozen, so two runs can be
  compared picture by picture to prove a tidy-up changed nothing. Mockups: [UI-UX](UI-UX.md#making-mockups).

## Release
1. Bump `version` in `package.json` (the only place) and add a `CHANGELOG.md` entry.
2. Push the branch; wait for CI green.
3. Push to `main`; CI checks, deploys GitHub Pages, then refreshes the README screenshots. Pull afterwards.
   Confirm the live version with a plain page fetch (it shows "Phiên bản x.y.z"); never open the site in an AI-driven
   browser to check it unless Pine says yes first (Pine, Dec 23). Behaviour is proven by the CI tests, not by a browser look.
4. Update [STATE.md](STATE.md): version, what's done, what now waits on Pine.
