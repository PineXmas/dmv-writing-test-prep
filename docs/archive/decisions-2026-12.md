# Decisions and history, Dec 15–17 2026 (archive)

Cold storage. Don't read this unless Pine asks or a past detail is truly needed. Current state: [../STATE.md](../STATE.md).
Copied unchanged from docs/STATE.md at 1.8.2, so some lines describe the state at the time (for example "waiting on Pine").

## Done tasks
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


## Decisions 1.3.0–1.7.0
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
- ~~Repo description and topics set on GitHub (About box)~~ Not done: GitHub refused the change from the work session. Pine's step (see STATE).

### 1.8.2 decisions (random-tap stress test, Pine said yes on a call)
- 220 steps per run, three fixed seeds (11, 2026, 90210), both phone and desktop. Why: about a minute of CI time, free, and fixed seeds make any failure replay exactly.
- The page's own random shuffle is seeded too during this test, so the same taps always meet the same questions.
- It skips links that open another site, and only taps inside a dialog while one is open (as a person would).
- AI real-user review written up in docs/AI-REVIEW.md, never automatic (Pine's rule).
- Handbook naming (Pine's call): long form "Sổ tay hướng dẫn lái xe" in headings, the reference box, title/description and README; short "sổ tay lái xe" on buttons, legend and short notes, including 32 notes in the bank. My picks of long vs short per spot: Nguồn heading long, PDF button and English-online link short, legend short.



## Small choices kept by Pine (Dec 23 2026, "Keep all")
Moved from STATE.md "Waiting on Pine" (1.7.0 to 1.24.1); all confirmed as they are.
- 1.24.0: the wording of the 76 lengthened wrong choices is mine (Pine: "don't sweat it"); the 29 DMV sample questions, #174 and #198 kept as they were; dark-mode text green #3fb57a; Thống kê shows "% trả lời đúng" to match Tiến độ. Why: Pine OK'd the fixes, the details are mine.
- Dec 22 review: 3, 5 rebuilt to Pine's words; Pine picked M1b (ring) and M7b (Ghi chú folded, preview by the arrow), built; preview hidden while open and green ring OK'd by Pine; M4b flat "Chọn" and M2d3 count-bar button built. All 10 decided; theme A on Pine's go. Items 2 and 4 in a new mockup round. Theme A after that.
- 1.20.0 UX items (Pine said build all 10; details mine): Settings handbook line reworded short; "Thống kê" sits inside Tiến độ, so on phones it shows after a tap; on desktop "‹ Luyện thi" moved under the tab row; the saved note closes after 4 s (was 5)
- 1.19.0: Thi thử drops "(từ 18 tuổi)" as a test name, since the result shows the pass mark
- 1.17.0: #192's longer wrong answers ("…và bị cảnh sát chặn xe lại", "…có người bị thương hoặc chết") are mine, so the spelled-out right answer doesn't stand out
- 1.16.0: the handbook has no steep-hill sign (p36-37 show none), so I swapped it for the p36 "YIELD TO UPHILL TRAFFIC" sign with the p42 mountain-road rule. The 3 questions' wording and wrong answers are mine; source is handbook only, so none is Thường gặp
- 1.14.0: the 20 new questions' wording and wrong answers are mine (Pine approved the list). Quizlet sources QS1–QS4 are recorded only where I matched them by reading; they decide Thường gặp only for #16, #96 and the bike-lane question. Why: a full card-by-card mapping of four sets costs a lot and changes no label.
- 1.13.0: #105 wording "ra khỏi mặt đường (ví dụ chạy lên lề)" follows the handbook (p25), not the DMV's "ra khỏi làn đường", which reads like changing lanes. Why: the DMV's Vietnamese is ambiguous; same rule, clearer words.
- 1.9.1: README shows six screenshots (Tùy chỉnh đề added); the link preview is now made by the screenshot run. Why: Pine asked for screenshots that match the release.
- 1.10.0: the handbook's text by page is in the repo (`data/handbook/vi-2025-pages.json`) so CI can check every reference. Since Dec 20 the PDF is there too (`data/handbook/DL-600-V-2025-vietnamese-handbook.pdf`, Pine's ask). Why: the DMV licenses the handbook under CC BY-NC 4.0, which allows this with credit, and it makes the page check free and exact.
- 1.10.0: for the 8 questions whose part was wrong, the section names now follow the handbook's headings (e.g. "Trốn tránh việc thi hành luật"). Why: matches what you see on that page.
- 1.9.0: "Xem đáp án" replaces "Học (hiện đáp án)" on the Câu hỏi mode switch. Why: fits a phone beside "Tự kiểm tra" and says what it does.
- 1.9.0: count buttons 10 / 20 / 36 / Tất cả plus a box for any number; 36 matches the real test. Why: one tap for common sizes.
- 1.9.0: the Tùy chỉnh đề header lists what changed ("36 câu, 2 chủ đề, câu thường gặp"); "Về mặc định" has a small reset arrow icon. Why: you see your settings without opening the panel.
- 1.9.0: Thi thử check wording "Đề thi khác nhau theo độ tuổi của bạn.", buttons "Hủy" / "Bắt đầu thi"; the home row's line follows the saved age. Why: Pine picked option B; the words are mine.
- 1.9.0: the search hint is "Tìm chữ hoặc số câu". Why: the longer one was cut off on a phone.
- 1.8.4: "Hiện toàn bộ câu hỏi" sits under the search row as a normal bordered button, shown only while something narrows the list; it also resets the sort. Why: easy to find, hidden when it would do nothing.
- 1.8.2: handbook name, long form "Sổ tay hướng dẫn lái xe" in headings, reference box, page description, README; short "sổ tay lái xe" on buttons, the legend, short notes and 32 bank notes. Why: Pine's rule; the long/short pick per spot is mine.
- 1.8.2: random-tap test runs 220 steps for each of 3 fixed seeds, phone and desktop. Why: about a minute of free CI time, and a failure replays exactly.
- 1.8.1: page title "Luyện thi viết DMV California bằng tiếng Việt, đề thi thử miễn phí"; link-preview picture is the top of the home screen; one muted line at the bottom of home says what the page is. Why: basic SEO Pine asked for.
- 1.7.0: stop dialog words "Dừng bài thi?", buttons "Làm tiếp" / "Dừng và chấm điểm"; choice captions "Chọn một đáp án" (self-test) and "Các lựa chọn" (Học).

## Kept with Pine's "Release 1.25.0" (Dec 23 2026)
- Test lock: a tab switched back to without a reload shows the note; only a reload takes the key by itself.
- "Làm tiếp bài dang dở" updates at once when the other tab ends the test.
- Back and Esc close the lock note like any box; that tab still saves nothing.
- Leaving an old result while another tab has a test going keeps that result; the next result replaces it.
- The lock note is a little wider on desktop so its buttons stay on one line.
- **License wording:** MIT covers the code and the project's own writing; the handbook quotes and DMV sample questions in the bank keep the DMV's terms (my pick, released with Pine's word).

## Kept with Pine's "Release 1.27.0" (Dec 24 2026)
- Version file missing or broken and the page download fails too: the saved copy opens instead of a browser error page.
- "Tiếp tục chờ" waits on the same download; if the phone stopped it in between, it starts again.
- No version answer within 5 s but a late "new": the new page downloads quietly for the next open, with no message.
- Also kept from the 1.27.0 rounds: fingerprint = first 16 hex of the page's SHA-256; the version check carries a time stamp; no focus ring when the slow screen opens; the slow screen follows the app's theme.

## Kept with Pine's release word for 1.27.1 (Dec 25 2026)
- after Ôn câu yếu with no weak question left, "Làm đề khác" opens the Ôn câu yếu box with its usual "Chưa có câu yếu" line. Why: the button did nothing.
- on the test page, Enter presses the button or link in focus instead of always going to the next question. Why: a keyboard user couldn't press Dừng.
- the README's "Built by PineXmas with Claude (AI)" became "PineXmas thực hiện cùng Claude (AI)". Why: Pine wants the README in Vietnamese only.
- CONTRIBUTING.md invites visitors to report mistakes as GitHub issues. Why: that's the usual way on GitHub.
- Tap size: the older "44 px everywhere" gave way to the style standard's numbers (36 to 40 px chips), which the app already used.

## Kept with Pine's release word for 1.28.1 (Dec 28 2026: "Yes to all, go live")
- When a phone can't save in one tab and another tab does save, the other tab's save wins, so tries that only the first tab counted go.
- Leaving an old result keeps the test's settings only when another tab has an unfinished test saved, not just its key.
- The note "Bài thi đã được lưu…" also shows when the phone couldn't save. It's true until the page is closed.

## Settled by Pine for 1.30.0 (Dec 29 2026)
- The English search hint is plain "Search", as in other apps ("just make it familiar hints like everywhere else"). Vietnamese keeps its own.
- Where the phone blocks saving, switching the language keeps the test, but Back right after a switch doesn't bring it back ("ok").

## Settled by Pine for 1.31.0 and 1.32.2 (Dec 29 and 30 2026)
- After the review in three languages, the names stay: the repository, the README's titles and the app's titles.
