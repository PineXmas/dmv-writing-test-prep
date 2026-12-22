# State

Last updated: 2026-12-22 (live v1.19.1; work branch has the 1.20.0 candidate, not released). Current facts only; history is in `CHANGELOG.md` and [archive/](archive/).

## Where things stand
- **Live:** v1.19.1 (206 questions) at https://pinexmas.github.io/dmv-writing-test-prep/ (the only live copy).
- **Bank:** 206 questions, 14 topics, numbers #1–206 in topic order with no gaps (renumbered once in 1.18.0; old-to-new list in project files). 54 Thường gặp under the 1.14.0 rule. All 40 questions of the 4 current DMV Vietnamese sample tests are in, tagged Đề mẫu DMV, checked against the 2025 Vietnamese handbook
  (no 2026 edition as of Dec 16). 10 claims flagged and kept out of tests.
- **Checks:** bank check + its proof, browser tests and the random-tap stress test all pass in CI on every push ([PROTOCOL](PROTOCOL.md#testing)).
- **Pictures:** 15 self-drawn scenes. Matched to official figures: #95, #115, #116, #117. No official figure, drawn by
  Pine's pick: #51 (planted median). #101 is text only since 1.8.3 (Pine's call). Not yet compared: #27 #29 #36 #37 #38 #39 #40 #44 #50 #102.

## Lasting decisions (Pine)
Content rules that still apply. The page design and behavior live in [UI-UX](UI-UX.md) and [BEHAVIOR](BEHAVIOR.md); the Dec 19-21 design rounds are in [archive/redesign-2026-12.md](archive/redesign-2026-12.md).
- **Thường gặp:** a question is in a current DMV sample test, or the DMV 2014 booklet (DL 5S), or in 2+ Quizlet sets shared by real test takers. Other practice sites don't count. Stored as `hot`, enforced by the bank check.
- **Quizlet survey:** California only, any language; match by the rule tested, not the wording; the handbook decides; never reopen a set already seen (list in project files); quit a set early once it's clearly not useful; check ratings on the set page; results stay in project files, not the repo.
- **Wording:** missing an exit or turn = "lỡ (huốt)"; missing a step = "lỡ" or "quên". Handbook name rule unchanged.
- **Số cần nhớ:** a table of every number, grouped by topic; each row maps 1:1 to the question that asks it (`fact`, enforced by the bank check); a preset of 20 random number questions.
- **Question bank is done** (Pine, Dec 20): no more Quizlet reading.
- **DUI:** first mention in each question is "DUI (lái xe dưới ảnh hưởng của rượu bia, ma túy hoặc thuốc)", plain "DUI" after; #198 keeps its longer right answer (the one length-check exception).

## Overnight run, Dec 22 (work branch only, nothing live; Pine's OK needed before release)
Progress note, updated after each part so a stop loses at most one step.
- [x] 1. T-011 navigation rules built, in BEHAVIOR/NAVIGATION, tested (186 checks pass).
- [x] 2. Real-case tests (tests/real.spec.mjs, 20 cases): fixed NaN/negative stats from damaged data, and a double tap on Câu tiếp theo answering the next question. 206 checks pass.
- [x] 3. T-012: 33 repeated style rules merged, screens identical in the screenshot compare (89 pictures; 2 differ only by scroll timing). 16 base-plus-override pairs left on purpose (merging them changed desktop). Style standard in UI-UX.md.
- [x] 4. Docs: STATE cut to current facts (design rounds archived in archive/redesign-2026-12.md, 4 stale waiting items removed); PROTOCOL lists all test files and the rulebook rule; README and CLAUDE updated.
- [x] 5. Visual UX review: 10 ranked issues + 18 mockup pictures (branch claude/mockups-dec22, never merged; pictures and FLOW.md in project files review/overnight-dec22/5-ux/).
- [x] 6. Theme: 3 directions (A freeway guide, B lane lines, C night drive), light and dark, in review/overnight-dec22/6-theme/. Waiting on Pine's pick.

## Open tasks (in order)
| ID | Task | Size | Needs |
|---|---|---|---|
| T-007 | Compare the 10 remaining self-drawn scenes with handbook figures; redraw only where a figure backs it, list the rest | medium | dmv.ca.gov via the cloud browser |
| T-009 | Số cần nhớ wrong-answer pools (Pine's design, Dec 20; OK to build, Dec 22): one time, carefully write about 10 realistic wrong values per Số cần nhớ question by value type (fewer where few believable values exist, at least 4, e.g. BAC); never close enough to be a second right answer; the app picks 2 at random each time | medium (one AI pass) | later |
| T-010 | Push checks for those pools: right answer never in the pool, no repeats, at least 4, same unit and format as the right answer (push time only) | small | after T-009 |
| T-004 | AI real-user review on the live site | small per run | only when Pine asks ([AI-REVIEW](AI-REVIEW.md)) |

## Waiting on Pine
Choices made without Pine's clear OK, newest first, one line each with why. Older ones (1.3.0–1.7.1): [archive/decisions-2026-12.md](archive/decisions-2026-12.md).
- Theme A on the work branch (Pine's go, Dec 22): my picks: kept the slow breathing on "Làm tiếp" but in yellow; lane look only on progress bars (Tiến độ, the 40+ question bar), not on the Thống kê wrong-rate bars; corners kept at 12px; the current question in the lane bar is white. Waiting on Pine's check.
- Dec 22 review: 3, 5 rebuilt to Pine's words; Pine picked M1b (ring) and M7b (Ghi chú folded, preview by the arrow), built; preview hidden while open and green ring OK'd by Pine; M4b flat "Chọn" and M2d3 count-bar button built. All 10 decided; theme A on Pine's go. Items 2 and 4 in a new mockup round. Theme A after that.
- 1.20.0 UX items (Pine said build all 10; details mine): Settings handbook line reworded short; "Thống kê" sits inside Tiến độ, so on phones it shows after a tap; on desktop "‹ Luyện thi" moved under the tab row; the saved note closes after 4 s (was 5)
- 1.19.0: Thi thử drops "(từ 18 tuổi)" as a test name, since the result shows the pass mark
- 1.17.0: #192's longer wrong answers ("…và bị cảnh sát chặn xe lại", "…có người bị thương hoặc chết") are mine, so the spelled-out right answer doesn't stand out
- 1.16.0: the handbook has no steep-hill sign (p36-37 show none), so I swapped it for the p36 "YIELD TO UPHILL TRAFFIC" sign with the p42 mountain-road rule. The 3 questions' wording and wrong answers are mine; source is handbook only, so none is Thường gặp
- 1.14.0: the 20 new questions' wording and wrong answers are mine (Pine approved the list). Quizlet sources QS1–QS4 are recorded only where I matched them by reading; they decide Thường gặp only for #16, #96 and the bike-lane question. Why: a full card-by-card mapping of four sets costs a lot and changes no label.
- 1.13.0: #105 wording "ra khỏi mặt đường (ví dụ chạy lên lề)" follows the handbook (p25), not the DMV's "ra khỏi làn đường", which reads like changing lanes. Why: the DMV's Vietnamese is ambiguous; same rule, clearer words.
- **GitHub About box** (Pine's step): GitHub refused the change from the work session. On the repo page, the gear next to About: paste the site link, add a one-line description and topics like dmv, california, vietnamese.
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

## Outside the repo
- Project files `vietnamese-dmv/review/` hold mockups and screenshots for Pine (overnight run: `overnight-dec22/`). The old 1.7.1 copies were archived Dec 20. The repo is the source of truth.

## Handoff
Next: finish the overnight run list above; then Pine decides on releasing 1.20.0; then T-007 or T-009 as Pine picks. Follow [PROTOCOL](PROTOCOL.md) for any change.
