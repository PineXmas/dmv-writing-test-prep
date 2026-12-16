# State and handoff

Last updated: 2026-12-16 (v1.3.1)

## Where things stand
- Page v1.3.0 builds from `src/index.html` + `data/question-bank.json` into `dist/index.html`.
- CI (`.github/workflows/ci.yml`): every push runs `npm run check`; pushes to `main` that pass deploy to GitHub Pages.
- The Claude page (artifact 9dgw8Hw3M5FwWeyZWphknV, private) is republished by hand from `dist/index.html`.
- This cloud work session has no local browser (browser downloads are blocked), so Playwright runs in CI only.
  The AI review uses the session's remote browser on the live GitHub Pages site.

## Tasks
- [x] T-001 Repo baseline, build, validator, tests, CI, Pages deploy
- [x] T-002 Fix tab highlight (aria-current set to "" instead of "page")
- [x] T-003 Resume unfinished test after reload; back button between tabs
- [~] T-004 AI real-browser review (screenshot pass done on 1.3.0: phone + desktop, light + dark; live-site pass waits on Pages) on the live site at phone and desktop width; log bugs below; turn each into a test
- [ ] T-005 Offline use (service worker) so the page works with no signal at the DMV office
- [ ] T-006 Share link / social preview (meta description, icon)
- [ ] T-007 Review the 16 self-drawn scene pictures against the handbook (needs Pine's eyes)

## Bugs found in review
- B-001 (Pine) Tab highlight only on first load. Fixed 1.3.0, test "bottom tabs highlight...".
- B-002 (tests) After a reload, "Tiếp tục" opened an empty test screen (question not drawn). Fixed 1.3.0, test "unfinished test survives a reload".

## Decisions to confirm with Pine
Choices made without Pine's clear OK. One line each: what and why.
- Merged into `main` and set up a GitHub Pages deploy from `main` (Actions). Why: Pine asked to keep both the Claude page and GitHub Pages.
  Turning Pages on is a repo setting this session can't change: Pine's step is Settings > Pages > Source: "GitHub Actions", then re-run the latest workflow (or push anything).
- Version 1.3.0 (not 1.2.1). Why: adds features (resume, back button), not only the tab fix.
- The page reads the correct answer from each question's `answer` field (was hard-wired to option 0). Why: one edit in the bank must be enough.
- Stopping a real test early grades the answered questions at 80% instead of 30-of-36. Why: "need 30" out of 5 answered was misleading.
- Unfinished test is saved in the browser and offered back with a "Tiếp tục" button. Why: phones reload tabs when you switch apps.
- Reloading during a test lands you back in the test; opening the page fresh shows a "Tiếp tục" button instead. Why: least surprise either way.
- "Dừng" asks for a second tap (4 s) once anything is answered. Why: the button sits at the top corner, easy to hit by mistake on a phone.
- Screenshot tour (`review/`, workflow `review-screenshots`) runs on pushes to `claude/**` branches and force-pushes PNGs to the `review-shots` branch. Why: lets an AI or Pine look at every screen without running anything; free on a public repo.
- Browser tests run only in GitHub Actions (free for public repos), not on Pine's PC. Why: no setup needed on the PC.

## Handoff
Next step: T-004. Open https://pinexmas.github.io/dmv-writing-test-prep/ at 390px and 1280px, click every flow,
log bugs above, fix in `src/`, add a test in `tests/page.spec.mjs`, bump the version, push to `main`, republish the Claude page.
