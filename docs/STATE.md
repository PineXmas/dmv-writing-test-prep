# State

Last updated: 2026-12-21 (v1.18.0). Current facts only; history is in `CHANGELOG.md` and [archive/](archive/).

## Where things stand
- **Live:** v1.19.1 (206 questions) at https://pinexmas.github.io/dmv-writing-test-prep/ (the only live copy).
- **Bank:** 206 questions, 14 topics, numbers #1–206 in topic order with no gaps (renumbered once in 1.18.0; old-to-new list in project files). 54 Thường gặp under the 1.14.0 rule. All 40 questions of the 4 current DMV Vietnamese sample tests are in, tagged Đề mẫu DMV, checked against the 2025 Vietnamese handbook
  (no 2026 edition as of Dec 16). 10 claims flagged and kept out of tests.
- **Checks:** bank check + its proof, browser tests and the random-tap stress test all pass in CI on every push ([PROTOCOL](PROTOCOL.md#testing)).
- **Pictures:** 15 self-drawn scenes. Matched to official figures: #95, #115, #116, #117. No official figure, drawn by
  Pine's pick: #51 (planted median). #101 is text only since 1.8.3 (Pine's call). Not yet compared: #27 #29 #36 #37 #38 #39 #40 #44 #50 #102.

## Agreed with Pine (Dec 19, 2026)
Pine's rule: agreements are written here first, then discussed. Items marked *pending* are proposals Pine hasn't confirmed.
- **Plan, in order:** (1) all 4 DMV Vietnamese sample tests in the bank (done, 1.13.0); (2) new questions from the survey and coverage gaps, handbook as judge (done, 1.14.0; 3 sign questions wait on official figures: no U-turn, no left turn, steep hill); (3) Thường gặp rule (done); (4) Số cần nhớ; (5) renumber once, after content is done; (6) layout redesign, mockups first.
- **Thường gặp:** a question is in a current DMV sample test, or the DMV 2014 booklet (DL 5S), or in 2+ Quizlet sets shared by real test takers. Other practice sites don't count. Stored as `hot`, enforced by the bank check.
- **Quizlet survey:** California only, any language; match by the rule tested, not the wording; the handbook decides; never reopen a set already seen (list in project files); quit a set early once it's clearly not useful; check ratings on the set page; results stay in project files, not the repo.
- **Wording:** missing an exit or turn = "lỡ (huốt)"; missing a step = "lỡ" or "quên". Handbook name rule unchanged.
- **Số cần nhớ:** a table of every number, grouped by topic; each row maps 1:1 to the question that asks it (`fact`, enforced by the bank check); a preset of 20 random number questions.
- **Redesign spec (Pine, Dec 19 2:35 PM), mockups only until Pine approves:**
  - 3 bottom tabs: Luyện thi, Câu hỏi, Số cần nhớ. Top right: a theme icon and an info icon (info opens the old Nguồn page).
  - Header: subtitle "Hạng C, ..." sits right under the title as one group.
  - Luyện thi presets, in order, no subtitles (details live in each dialog): Làm tiếp bài đang dở (only when a test is unfinished; tap resumes); Làm 20 câu ngẫu nhiên (primary; all topics; answer after each; no dialog); Làm 20 câu số cần nhớ (no dialog); Thi thử (36, dialog as now); Ôn câu yếu (dialog: 10 / 20 / 40 / Tất cả (N), each only if enough red/orange questions); Tự tạo đề (dialog like Tùy chỉnh đề, plus a Số cần nhớ checkbox).
  - Tapping any preset while a test is unfinished: confirm first ("Bạn đang làm dở một bài" / "Bỏ bài đó để bắt đầu bài mới?" / "Bắt đầu bài mới" / "Quay lại"), then that preset's own dialog.
  - Test page is its own page: test name at top, progress dots, an emphasized Stop, theme icon top right, then question, choices, Next, and the 3 tabs. Progress is always saved.
  - *Pending:* sun/moon icon for the theme (a light bulb reads as "tips"); Thống kê becomes a short progress box on Luyện thi with a link to the full view; settings and version live in the info page; the old test is only dropped when the new one actually starts.
- **Redesign round 2 (Pine, Dec 19 4:45 PM), on top of the spec above** (mockups built Dec 20, project files review/redesign/round2):
  - Header: top right holds only the theme icon, bigger to match the title block. A gear (replaces info) sits next to the title block. Fonts balanced across screens; the 3 tabs centered and evenly spaced.
  - Số cần nhớ gets an icon other than "#" (options shown). Theme icon: Pine asked bulb vs sun/moon (both shown).
  - Luyện thi: more space between the header and "Làm 20 câu ngẫu nhiên"; resume row laid out like the main button (text left, icon right), colors as now; progress box titled just "Tiến độ", at the bottom of the page.
  - Test page: no tab highlighted (it's its own page; Luyện thi tab leaves it, progress is saved on every change). Order: test name + theme icon / "Câu x/y" + Dừng / progress / question with an (i) that shows its tags (hidden by default) / choices / answer and reference / floating "Câu tiếp theo" / 3 tabs.
  - Ôn câu yếu: 10, 20, 50, Tất cả, Tự chọn (type a number); unavailable ones greyed out; no red/orange text.
  - Tự tạo đề: topics in columns to make the dialog shorter.
  - Result: tidy top box, two buttons side by side and equal, question numbers in the list.
  - Agreed (Pine, Dec 19 4:49 PM): sun/moon theme icon; "123" icon for Số cần nhớ; gear right after the title block; 2 topic columns (1-column shown for comparison); floating button keeps the bottom room it already has. Dots up to 40 (2 rows), thin colored bar above 40: Pine asked to see it (round 2 F07, F18).
- **Redesign round 3 (Pine, Dec 19 5:47-5:53 PM, typed + voice):**
  - Gear next to the title looks bad: show other ways to reach settings, Pine picks.
  - Test page: test name more noticeable; clear space between 3 blocks (top, question, choices + answer).
  - "Tiến độ" box smaller and less noticeable; tighter around the stats link ("Thống kê" is enough); tight but still easy to read. Fonts stay.
  - Ôn câu yếu: "Tất cả (N)" with the real count.
  - Question tags button: bottom right of the question box, tag icon instead of (i).
  - Resume row: "Làm tiếp bài dang dở", a subtle highlight so it ranks second after "Làm 20 câu ngẫu nhiên"; the rest stay plain.
  - Keep as is: F07 (dots), F08 (2-column topics), F17b (own number), F18 (bar). Result: keep the top box's content and two buttons; find a more creative layout for the rest. Result list: "Câu sai (N)" open and "Câu đúng (N)" folded, same style, tap to open.
  - Theme icon: sun/moon, final (Pine, Dec 19 6:07 PM).
- **Redesign round 4 (Pine, Dec 19 6:43 PM)** (mockups in project files review/redesign/round4; English handbook link removed, pending Pine's OK):
  - Settings = option B, with changes: the row sits above "Tiến độ", label "Cài đặt & Thông tin", a better icon (options shown, Pine picks).
  - Question tag chips: clear contrast with the page background (light and dark).
  - Result: text block left, ring right. Text: test name / "Cần đúng X/Y câu" / space / the result, emphasized, bottom left. Show pass and fail. Balanced, not much empty space.
  - Settings page: the English online handbook link looks out of place; rearrange or remove.
  - Round 5 (Pine, Dec 19 7:05 PM): the settings row goes back below "Tiến độ"; more icon choices (6 shown: gear, sliders, i, three dots, three lines, wrench). Pine picked the gear (Dec 19 8:10 PM); the row's position is still open.
  - Settings placement (Pine, Dec 19 8:46 PM): P2, a small footer line at the bottom of Luyện thi, "⚙ Cài đặt & Thông tin · Phiên bản x" (round 6 mockups).
- **1.15.0 last tweaks (Pine, Dec 19 10:42 PM to 11:02 PM):** test page top (down to the dots) stays put with a soft edge when scrolled; less space under the footer line; Tự tạo đề topics in 3 columns at normal text size, "Tất cả" same size and bold, titles "Chọn chủ đề" / "Chọn số câu" / "Chọn cách hiện đáp án", counts that don't fit greyed out, "khớp" dropped. Pine's wording (Dec 19 11:17 PM): none fit "...bỏ bớt dấu chọn (check box).", Tất cả "Đề sẽ có X câu.", too few "Không đủ số câu yêu cầu, đề sẽ chỉ có X câu.", both result lines bold; keep the name "Quan sát & khoảng cách". Result lines in style A (green, arrow), Pine's pick; shipped in 1.15.0. Confirmed by Pine (Dec 20 9:45 AM): "Có N câu phù hợp." and the full stops at the ends of Pine's lines.

## Overnight run, Dec 22 (work branch only, nothing live; Pine's OK needed before release)
Progress note, updated after each part so a stop loses at most one step.
- [x] 1. T-011 navigation rules built, in BEHAVIOR/NAVIGATION, tested (186 checks pass).
- [x] 2. Real-case tests (tests/real.spec.mjs, 20 cases): fixed NaN/negative stats from damaged data, and a double tap on Câu tiếp theo answering the next question. 206 checks pass.
- [ ] 3. T-012 style merge + screenshot compare. Next step: run /tmp-style merge script (merge repeated plain selectors where no related rule sits between), compare seeded review shots with the run before.
- [ ] 4. Doc consolidation.
- [ ] 5. Visual UX review + saved tweaks as mockups (review/overnight-dec22/5-ux/).
- [ ] 6. US road theme directions as mockups (review/overnight-dec22/6-theme/).

## Open tasks (in order)
| ID | Task | Size | Needs |
|---|---|---|---|
| T-012 | Merge the style rules written 2-5 times across redesign layers into one shared set (Pine, Dec 22), and write that set into [UI-UX](UI-UX.md) as the style standard; check with the before/after screenshot compare and list any difference | medium | next |
| T-007 | Compare the 10 remaining self-drawn scenes with handbook figures; redraw only where a figure backs it, list the rest | medium | dmv.ca.gov via the cloud browser |
| T-009 | Số cần nhớ wrong-answer pools (Pine's design, Dec 20; OK to build, Dec 22; after T-012): one time, carefully write about 10 realistic wrong values per Số cần nhớ question by value type (fewer where few believable values exist, at least 4, e.g. BAC); never close enough to be a second right answer; the app picks 2 at random each time | medium (one AI pass) | later |
| T-010 | Push checks for those pools: right answer never in the pool, no repeats, at least 4, same unit and format as the right answer (push time only) | small | after T-009 |
| T-004 | AI real-user review on the live site | small per run | only when Pine asks ([AI-REVIEW](AI-REVIEW.md)) |

- **Question bank is done** (Pine, Dec 20 11:04 AM): no more Quizlet reading. Pine approved #20, #21, #55 with their wording for #55's answer.

- **DUI wording** (Pine, Dec 20 1:11 PM): first mention in each question is "DUI (lái xe dưới ảnh hưởng của rượu bia, ma túy hoặc thuốc)", plain "DUI" after. #198 keeps its long right answer (only exception in the length check).

- **Dec 21 (Pine), on the branch for review:** desktop tabs as an underlined row lined up with the page (option A); Cài đặt & Thông tin is its own page (title, no back button, no tab marked); test settings are fixed when a Luyện thi choice starts a test and kept across reloads, Làm lại câu sai never changes them, Làm đề khác reruns them; "‹ Luyện thi" on the test page keeps the test, on the result page ends the session; a 5-second note "Bài thi đã được lưu…" when a test is left; Câu hỏi: one list by topic (each opens and closes, Mở/Thu gọn tất cả), filter groups Chủ đề (folded) / Sắp xếp theo / Loại câu hỏi, only Số câu keeps topic groups, Sai nhiều nhất and Hay sai greyed with a hint until there is a wrong answer, a titled Ghi chú, a "Đang lọc" bar with Hiện toàn bộ câu hỏi. Flow tests in tests/flows.spec.mjs.

- **Dec 21 later (Pine), branch only:** test page top in 3 rows ("‹ Luyện thi" + sun/moon; test name + Dừng spanning two rows; Câu x/y). Test names from a fixed short list: 20 câu ngẫu nhiên, 20 câu số cần nhớ, Thi thử, Làm câu sai, Đề tự chọn (with an (i) that shows its settings), Ôn X câu yếu (Pine OK'd). Làm tiếp keeps the saved test's name. Note text is always "Bài thi đã được lưu. Vào mục Luyện thi để làm tiếp." Result page lights no tab. Câu hỏi: filter groups are a title over a control; Chủ đề shows the chosen names and opens to at most 3 rows that scroll; Sắp xếp theo is a dropdown; Mở/Thu gọn tất cả are icon buttons; the "Đang lọc" bar sits under the white block, above the count row. "Làm tiếp bài dang dở" glows slowly (off when the phone asks for less motion).

- **Dec 21 (Pine), B10/B02/B04:** Đề tự chọn (i) is a small popup that closes on a tap elsewhere; Chủ đề shows the chosen topics as chips ("đã chọn N", scroll after 3 rows, "Chọn" to change); one count bar: plain with no filter, green with "Đang lọc: x/206 câu" and "Hiện toàn bộ câu hỏi" while filtering, open/close-all icons in its first row; a sort alone keeps the plain bar.

## Waiting on Pine
Choices made without Pine's clear OK, newest first, one line each with why. Older ones (1.3.0–1.7.1): [archive/decisions-2026-12.md](archive/decisions-2026-12.md).
- 1.19.0: Thi thử drops "(từ 18 tuổi)" as a test name, since the result shows the pass mark
- 1.17.0: #192's longer wrong answers ("…và bị cảnh sát chặn xe lại", "…có người bị thương hoặc chết") are mine, so the spelled-out right answer doesn't stand out
- 1.16.0: the handbook has no steep-hill sign (p36-37 show none), so I swapped it for the p36 "YIELD TO UPHILL TRAFFIC" sign with the p42 mountain-road rule. The 3 questions' wording and wrong answers are mine; source is handbook only, so none is Thường gặp
- 1.14.0: the 20 new questions' wording and wrong answers are mine (Pine approved the list). Quizlet sources QS1–QS4 are recorded only where I matched them by reading; they decide Thường gặp only for #16, #96 and the bike-lane question. Why: a full card-by-card mapping of four sets costs a lot and changes no label.
- 1.13.0: #105 wording "ra khỏi mặt đường (ví dụ chạy lên lề)" follows the handbook (p25), not the DMV's "ra khỏi làn đường", which reads like changing lanes. Why: the DMV's Vietnamese is ambiguous; same rule, clearer words.
- **GitHub About box** (Pine's step): GitHub refused the change from the work session. On the repo page, the gear next to About: paste the site link, add a one-line description and topics like dmv, california, vietnamese.
- **More community question sets** (other Quizlet sets) not read yet: read them, or keep the bank as is?
- 1.9.1: README shows six screenshots (Tùy chỉnh đề added); the link preview is now made by the screenshot run. Why: Pine asked for screenshots that match the release.
- **DUI** appears in 6 questions as just "DUI". The handbook writes "lái xe khi có ảnh hưởng (DUI)". Suggest writing it out the first time in each question, like BAC. Not changed: wording waits for Pine.
- 1.10.0: the handbook's text by page is in the repo (`data/handbook/vi-2025-pages.json`) so CI can check every reference. Since Dec 20 the PDF is there too (`data/handbook/DL-600-V-2025-vietnamese-handbook.pdf`, Pine's ask). Why: the DMV licenses the handbook under CC BY-NC 4.0, which allows this with credit, and it makes the page check free and exact.
- 1.10.0: for the 8 questions whose part was wrong, the section names now follow the handbook's headings (e.g. "Trốn tránh việc thi hành luật"). Why: matches what you see on that page.
- 1.9.0: "Xem đáp án" replaces "Học (hiện đáp án)" on the Câu hỏi mode switch. Why: fits a phone beside "Tự kiểm tra" and says what it does.
- 1.9.0: count buttons 10 / 20 / 36 / Tất cả plus a box for any number; 36 matches the real test. Why: one tap for common sizes.
- 1.9.0: the Tùy chỉnh đề header lists what changed ("36 câu, 2 chủ đề, câu thường gặp"); "Về mặc định" has a small reset arrow icon. Why: you see your settings without opening the panel.
- 1.9.0: Thi thử check wording "Đề thi khác nhau theo độ tuổi của bạn.", buttons "Hủy" / "Bắt đầu thi"; the home row's line follows the saved age. Why: Pine picked option B; the words are mine.
- 1.9.0: topic picks in Tùy chỉnh đề reset when the page reloads; the age group and the Câu hỏi view are remembered. Why: a fresh visit starts from the default test.
- 1.9.0: the search hint is "Tìm chữ hoặc số câu". Why: the longer one was cut off on a phone.
- 1.8.4: "Hiện toàn bộ câu hỏi" sits under the search row as a normal bordered button, shown only while something narrows the list; it also resets the sort. Why: easy to find, hidden when it would do nothing.
- 1.8.2: handbook name, long form "Sổ tay hướng dẫn lái xe" in headings, reference box, page description, README; short "sổ tay lái xe" on buttons, the legend, short notes and 32 bank notes. Why: Pine's rule; the long/short pick per spot is mine.
- 1.8.2: random-tap test runs 220 steps for each of 3 fixed seeds, phone and desktop. Why: about a minute of free CI time, and a failure replays exactly.
- 1.8.1: page title "Luyện thi viết DMV California bằng tiếng Việt, đề thi thử miễn phí"; link-preview picture is the top of the home screen; one muted line at the bottom of home says what the page is. Why: basic SEO Pine asked for.
- 1.8.0: in the "Theo chủ đề" view, a search or filter opens every topic with a match (topics otherwise start closed, Pine's call in 1.9.0). Why: results never hide.
- 1.7.0: stop dialog words "Dừng bài thi?", buttons "Làm tiếp" / "Dừng và chấm điểm"; choice captions "Chọn một đáp án" (self-test) and "Các lựa chọn" (Học).

## Outside the repo
- `/mnt/project-files/vietnamese-dmv/` in the Claude project holds older copies (page and bank at 1.7.1, an older
  sources note, #46 preview pictures). The repo is the source of truth; those copies can be archived.

## Handoff
Next: T-007 when Pine wants it, otherwise answer whatever is in "Waiting on Pine". Follow [PROTOCOL](PROTOCOL.md) for any change.
