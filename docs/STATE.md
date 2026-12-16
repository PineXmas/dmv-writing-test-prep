# State and handoff

Last updated: 2026-12-16 (v1.5.1)

## Where things stand
- Page v1.5.1 builds from `src/index.html` + `data/question-bank.json` into `dist/index.html`.
- CI (`.github/workflows/ci.yml`): every push runs `npm run check`; pushes to `main` that pass deploy to GitHub Pages.
- The Claude page (artifact 9dgw8Hw3M5FwWeyZWphknV, private) is republished by hand from `dist/index.html`.
- This cloud work session has no local browser (browser downloads are blocked), so Playwright runs in CI only.
  The AI review uses the session's remote browser on the live GitHub Pages site.

## Tasks
- [x] T-001 Repo baseline, build, validator, tests, CI, Pages deploy
- [x] T-002 Fix tab highlight (aria-current set to "" instead of "page")
- [x] T-003 Resume unfinished test after reload; back button between tabs
- [~] T-004 AI real-browser review (screenshot pass done on 1.3.0: phone + desktop, light + dark; live-site pass waits on Pages) on the live site at phone and desktop width; log bugs below; turn each into a test
- [x] T-005 Offline use + add to home screen (GitHub Pages copy only) — 1.4.0
- [x] T-006 Page description, theme colour, icon — 1.3.1
- [x] T-008 Pine's tweaks: plain labels, bank grouped + numbered, visible legend, stats cards, settings gear, UI/UX doc — 1.5.0
- [ ] T-007 Review the 16 self-drawn scene pictures against the handbook (needs Pine's eyes)

## Bugs found in review
- B-001 (Pine) Tab highlight only on first load. Fixed 1.3.0, test "bottom tabs highlight...".
- B-002 (tests) After a reload, "Tiếp tục" opened an empty test screen (question not drawn). Fixed 1.3.0, test "unfinished test survives a reload".

## Decisions to confirm with Pine
Choices made without Pine's clear OK. One line each: what and why.
Rules for UI work: docs/UI-UX.md. Testing rule (Pine): anything a script can check goes in the automatic tests, not AI review (README, "Tests and cost"). Question ids and numbers: docs/question-ids.md.
- 1.5.0 numbers: hidden `id` like q-891b64 plus shown `no` 1–185 in topic order (already the old order). New questions get the next number at the end and sit in their topic group; removed numbers are retired, never reused. Why: Pine asked for the standard hidden-id/shown-number split; topic-prefixed numbers (3.12) are harder to say aloud.
- 1.5.0: old stats and a half-done test from before 1.5.0 are reset (new key format). Why: Pine said current stats don't matter.
- 1.5.0: question numbers show in the bank, stats and the after-test review list, never on the test screen. Why: the review list is where "câu 59 sai" is useful.
- 1.5.0: bank topic groups are headings (not collapsible) with "N câu · đã làm M"; groups only when sorted "Theo chủ đề". Why: one tap less to see questions; the topic filter still narrows to one.
- 1.5.0: topics everywhere (filters, groups) follow handbook order instead of A–Z. Why: matches the numbers.
- 1.5.0: settings is a gear button in the header opening a "Cài đặt" screen with "Quay lại"; for now it holds only Giao diện. Why: Pine wants settings apart from Nguồn and room for more.
- 1.5.0: stats rows "#59 • question / Làm 1 · Sai 1 (100%) · Lần cuối sai" (adds "· Đúng liên tiếp N" only when N ≥ 2) with a sort menu (Sai nhiều nhất, Theo số câu, Làm nhiều nhất, Đúng liên tiếp ít nhất). Why: card rows read well on a phone.
- 1.5.0: inside "Tài liệu tham khảo", other sources are labelled "Cũng có trong:" (was "Nguồn:"). Why: says plainly these back up the answer.
- 1.5.0: bank search accepts a number ("59" or "#59"). Why: makes the fixed number useful.
- Merged into `main` and set up a GitHub Pages deploy from `main` (Actions). Why: Pine asked to keep both the Claude page and GitHub Pages.
  Turning Pages on is a repo setting this session can't change: Pine's step is Settings > Pages > Source: "GitHub Actions", then re-run the latest workflow (or push anything).
- Version 1.3.0 (not 1.2.1). Why: adds features (resume, back button), not only the tab fix.
- The page reads the correct answer from each question's `answer` field (was hard-wired to option 0). Why: one edit in the bank must be enough.
- Stopping a real test early grades the answered questions at 80% instead of 30-of-36. Why: "need 30" out of 5 answered was misleading.
- Unfinished test is saved in the browser and offered back with a "Tiếp tục" button. Why: phones reload tabs when you switch apps.
- Reloading during a test lands you back in the test; opening the page fresh shows a "Tiếp tục" button instead. Why: least surprise either way.
- "Dừng" asks for a second tap (4 s) once anything is answered. Why: the button sits at the top corner, easy to hit by mistake on a phone.
- Screenshot tour (`review/`, workflow `review-screenshots`) runs on pushes to `claude/**` branches and force-pushes PNGs to the `review-shots` branch. Why: lets an AI or Pine look at every screen without running anything; free on a public repo.
- Offline service worker is network-first (fresh when online, saved copy when offline) and only on github.io. Why: never serve an old version by mistake; the Claude page can't use it.
- Browser tests run only in GitHub Actions (free for public repos), not on Pine's PC. Why: no setup needed on the PC.

## Live site
- Pages turned on by Pine Dec 16; https://pinexmas.github.io/dmv-writing-test-prep/ checked in a browser: shows 1.4.0, tabs highlight.
- Offline: covered by the test "works offline after the first visit" (local http server, network off). This session's
  browser can't switch off its network, so no manual offline check on the live site; on a phone: visit once, airplane mode, reopen.

## Release steps
1. Bump `version` in package.json (the only place), add a CHANGELOG entry, push the branch, wait for CI green.
2. Push to `main`; wait for the deploy job; open the live site and check Cài đặt shows the new version.
3. Republish the Claude page from `dist/index.html`, then compare: the artifact's index.html sha256 (list_files) must equal `sha256sum dist/index.html`.

## Handoff
Next step: T-004. Open https://pinexmas.github.io/dmv-writing-test-prep/ at 390px and 1280px, click every flow,
log bugs above, fix in `src/`, add a test in `tests/page.spec.mjs`, bump the version, push to `main`, republish the Claude page.
