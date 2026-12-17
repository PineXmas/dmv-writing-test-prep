# State and handoff

Last updated: 2026-12-17 (v1.8.2)

## Where things stand
- Page v1.8.2 builds from `src/index.html` + `data/question-bank.json` into `dist/index.html`.
- CI (`.github/workflows/ci.yml`): every push runs `npm run check`; pushes to `main` that pass deploy to GitHub Pages.
- GitHub Pages is the only live copy. The old Claude page was deleted on Dec 16 at Pine's request.
- README screenshots: `docs/screenshots/*.png`, made by `review/readme-shots.spec.mjs`; the `readme-shots` CI job regenerates them after each deploy and commits them to `main` when they change (pull before working).
- Debug screenshots: `review-screenshots` workflow force-pushes them (one commit, plus the README set under `readme/`) to the throwaway `review-shots` branch; the daily `review-shots-cleanup` workflow deletes that branch once it is 7 days old.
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
- [x] T-009 Natural-Vietnamese wording pass over all 185 questions + balanced answer lengths — 1.6.0 (log: docs/wording-review-1.6.0.md)
- [x] T-010 Bank: opened questions as distinct cards; "Bạn" labels moved off the cars — 1.6.0
- [x] T-007 Self-drawn scenes vs official figures (1.6.1). Checked on dmv.ca.gov in the cloud browser (curl from the session is still blocked). Redrawn: #89 from Section 6 turn figure 5 (left turn one-way to one-way); #106-#108 from Section 6 "Parking on a Hill" figure (top-down, curb/sidewalk or shoulder). No official figure exists, kept as is: #46 (Section 7 "Around Children" has only a general school-bus photo, no divided road), #95 (Section 7 "Blind Intersections" is text only). The other 10 scenes (#25 #27 #31 #32 #33 #34 #35 #39 #45 #96) have not been compared with official figures yet.

## Bugs found in review
- B-001 (Pine) Tab highlight only on first load. Fixed 1.3.0, test "bottom tabs highlight...".
- B-002 (tests) After a reload, "Tiếp tục" opened an empty test screen (question not drawn). Fixed 1.3.0, test "unfinished test survives a reload".

## Decisions to confirm with Pine
Choices made without Pine's clear OK. One line each: what and why.
Rules for UI work: docs/UI-UX.md. Testing rule (Pine): anything a script can check goes in the automatic tests, not AI review (README, "Tests and cost"). Question ids and numbers: docs/question-ids.md.
- 1.6.0 wording: 142 of 185 questions changed (349 edits: question, right answer, wrong choices, explanation); meaning kept. Examples needing a look: #33 "đường chạy suốt (đường không bị cụt)" for the through road at a T; #109 "số P (số tự động) hoặc cài số (số sàn)"; #92 new wrong choice "Bất cứ lúc nào, miễn là bạn bật đèn báo" replaces the vague "Băng qua vạch đôi vàng". Why: Pine asked for natural Vietnamese, not word-by-word.
- 1.6.0 wording pass was finished in one go before Pine's "10 at a time" pacing note arrived; it is one commit, easy to revert per question from the log.
- 1.6.0: wrong choices lengthened (and a few right answers shortened) so the right one is no longer the obviously long one; the bank check now enforces it. Why: a test-taker could guess by length (before: 52 questions with a big gap; now 0).
- 1.6.0: opened questions keep multi-open (no accordion), each opened card gets an accent left edge, tinted sticky header and a gap. Why: Pine opens several at once on purpose.
- 1.6.0: "Bạn" label for cars pointing up/down sits below the car (behind it), not on it. Why: it covered the car and the turn signal in #35.
- 1.6.0: no self-drawn picture was changed, because the official figures could not be opened from here (dmv.ca.gov blocked). Kept as is per Pine; all 16 listed as "no official figure checked yet": #25, #27, #31, #32, #33, #34, #35, #39, #45, #46, #89, #95, #96, #106, #107, #108.
- 1.5.0 numbers: hidden `id` like q-891b64 plus shown `no` 1–185 in topic order (already the old order). New questions get the next number at the end and sit in their topic group; removed numbers are retired, never reused. Why: Pine asked for the standard hidden-id/shown-number split; topic-prefixed numbers (3.12) are harder to say aloud.
- 1.5.0: old stats and a half-done test from before 1.5.0 are reset (new key format). Why: Pine said current stats don't matter.
- 1.5.0: question numbers show in the bank, stats and the after-test review list, never on the test screen. Why: the review list is where "câu 59 sai" is useful.
- 1.5.0: bank topic groups are headings (not collapsible) with "N câu · đã làm M"; groups only when sorted "Theo chủ đề". Why: one tap less to see questions; the topic filter still narrows to one.
- 1.5.0: topics everywhere (filters, groups) follow handbook order instead of A–Z. Why: matches the numbers.
- 1.5.0: settings is a gear button in the header opening a "Cài đặt" screen with "Quay lại"; for now it holds only Giao diện. Why: Pine wants settings apart from Nguồn and room for more.
- 1.5.0: stats rows "#59 • question / Làm 1 · Sai 1 (100%) · Lần cuối sai" (adds "· Đúng liên tiếp N" only when N ≥ 2) with a sort menu (Sai nhiều nhất, Theo số câu, Làm nhiều nhất, Đúng liên tiếp ít nhất). Why: card rows read well on a phone.
- 1.5.0: inside "Tài liệu tham khảo", other sources are labelled "Cũng có trong:" (was "Nguồn:"). Why: says plainly these back up the answer.
- 1.5.0: bank search accepts a number ("59" or "#59"). Why: makes the fixed number useful.
- Merged into `main` and set up a GitHub Pages deploy from `main` (Actions). Why: Pine asked for GitHub Pages as the live site.
  Turning Pages on is a repo setting this session can't change: Pine's step is Settings > Pages > Source: "GitHub Actions", then re-run the latest workflow (or push anything).
- Version 1.3.0 (not 1.2.1). Why: adds features (resume, back button), not only the tab fix.
- The page reads the correct answer from each question's `answer` field (was hard-wired to option 0). Why: one edit in the bank must be enough.
- Stopping a real test early grades the answered questions at 80% instead of 30-of-36. Why: "need 30" out of 5 answered was misleading.
- Unfinished test is saved in the browser and offered back with a "Tiếp tục" button. Why: phones reload tabs when you switch apps.
- Reloading during a test lands you back in the test; opening the page fresh shows a "Tiếp tục" button instead. Why: least surprise either way.
- ~~"Dừng" asks for a second tap (4 s)~~ Replaced in 1.7.0 by a regular confirm dialog (Pine's answer).
- Screenshot tour (`review/`, workflow `review-screenshots`) runs on pushes to `claude/**` branches and force-pushes PNGs to the `review-shots` branch. Why: lets an AI or Pine look at every screen without running anything; free on a public repo.
- Offline service worker is network-first (fresh when online, saved copy when offline) and only on github.io. Why: never serve an old version by mistake.
- Browser tests run only in GitHub Actions (free for public repos), not on Pine's PC. Why: no setup needed on the PC.

### 1.6.1 decisions
- #89 picture leaves out the car the handbook figure shows in the far-left lane, because the question asks which lane to start from. Alternative: draw the car exactly as the handbook does (gives away the answer in tests).
- #106-#108 pictures draw the wheels straight, though the handbook figure shows them turned, because the question asks which way to turn them. Alternative: show turned wheels only after answering (more work).
- #46 and #95 kept unchanged in 1.6.1, since the handbook has no matching figure (Pine's rule: keep and list). See 1.7.1 for #46.

### 1.7.0 decisions
- Stop confirm is an in-page dialog (title "Dừng bài thi?", says how many answered and that only those are graded; buttons "Làm tiếp" and "Dừng và chấm điểm"), not the browser's own confirm box, which shows the site address and can't follow the page's look or dark mode. Stopping with nothing answered still goes straight home with no question.
- #33 wrong choices lengthened slightly ("vì họ đã phải chờ lâu hơn", "thì được quyền đi trước") so Pine's longer right answer doesn't stand out by length.
- Bank choice caption words: "Chọn một đáp án" (self-test) and "Các lựa chọn" (Học mode).
- #109 not changed: waiting on Pine. Handbook (EN, Section 6 Parking on a Hill): "leave the vehicle in park, or in gear for manual transmission"; it names no gear.
- README screenshots: 5 phone screens (home, test, result, Câu hỏi, Thống kê) in light mode with a fixed random seed, so they only change when the page does.
- Debug screenshots stay on the `review-shots` branch, now auto-deleted after 7 days, instead of a 7-day workflow artifact. Why: this work session can't download workflow artifacts (their storage host is blocked), so the AI review couldn't see them; a branch it can read. Overwritten each run, so it holds one set only.

## Live site
- Pages turned on by Pine Dec 16; https://pinexmas.github.io/dmv-writing-test-prep/ checked in a browser: shows 1.4.0, tabs highlight.
- Offline: covered by the test "works offline after the first visit" (local http server, network off). This session's
  browser can't switch off its network, so no manual offline check on the live site; on a phone: visit once, airplane mode, reopen.

## Release steps
1. Bump `version` in package.json (the only place), add a CHANGELOG entry, push the branch, wait for CI green.
2. Push to `main`; wait for the deploy job; open the live site and check Cài đặt shows the new version.
3. Wait for the `readme-shots` job; it may add a screenshot commit to `main`, so pull before the next change.

## Handoff
Next step: T-004. Open https://pinexmas.github.io/dmv-writing-test-prep/ at 390px and 1280px, click every flow,
log bugs above, fix in `src/`, add a test in `tests/page.spec.mjs`, bump the version, push to `main`.

### 1.7.1 decisions
- #46 redrawn, though the handbook has no divided-highway figure (its only school bus figure is a two-way street). Built from the handbook rule ("divided or multilane highway, two or more lanes in each direction") plus standard US road markings (MUTCD: yellow edge line beside the median, white dashed lane lines) and the usual layout of state school-bus-law diagrams (e.g. Texas DPS). The median is a labelled grass strip ("Dải phân cách"). Alternative: keep the old picture.
- #95 kept unchanged: the handbook's "Blind Intersections" part has no figure, and no official figure was found elsewhere. Pine's rule: keep and list. Ask Pine whether to redraw it from the handbook text alone ("If your view is blocked, move slowly forward until you can see").
- #109 now reads as Pine approved: P for automatics, "để xe vào số (không để số N)" for manual. Wrong choices lengthened a little to keep lengths balanced; the explanation says the handbook names no gear.

### 1.8.0 decisions (collapsible topics, Pine asked on a call)
- All topics start closed on first visit. Why: 14 short headings fit on one phone screen. Alternative: first topic open.
- The page remembers which topics you opened (on this browser). Alternative: always start closed.
- A search, topic pick or filter opens every topic with a match and doesn't change the saved state. Why: results should never hide behind a closed heading.
- Other sort orders (Sai nhiều nhất, Chưa làm trước, Thường gặp trước) stay one flat list with no topics, as before.
- #46 has no official figure; the planted-median look (bushes and trees on the grass strip) is Pine's pick on Dec 16, so it's confirmed.

### 1.8.1 decisions (basic SEO, Pine asked on a call; Google Search Console skipped for now, per Pine)
- Title: "Luyện thi viết DMV California bằng tiếng Việt, đề thi thử miễn phí". Alternative wording welcome.
- Link-preview picture = top of the home screen (docs/og.png, 1200x630). Refresh it by hand if the home screen changes a lot.
- One short muted line added at the bottom of the home screen saying what the page is, for search engines and first-time visitors.
- Repo description and topics set on GitHub (About box) so the repo itself is easier to find.

### 1.8.2 decisions (random-tap stress test, Pine said yes on a call)
- 220 steps per run, three fixed seeds (11, 2026, 90210), both phone and desktop. Why: about a minute of CI time, free, and fixed seeds make any failure replay exactly.
- The page's own random shuffle is seeded too during this test, so the same taps always meet the same questions.
- It skips links that open another site, and only taps inside a dialog while one is open (as a person would).
- AI real-user review written up in docs/AI-REVIEW.md, never automatic (Pine's rule).
- Handbook naming (Pine's call): long form "Sổ tay hướng dẫn lái xe" in headings, the reference box, title/description and README; short "sổ tay lái xe" on buttons, legend and short notes, including 32 notes in the bank. My picks of long vs short per spot: Nguồn heading long, PDF button and English-online link short, legend short.
