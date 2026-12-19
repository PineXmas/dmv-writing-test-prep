# State

Last updated: 2026-12-19 (v1.14.0). Current facts only; history is in `CHANGELOG.md` and [archive/](archive/).

## Where things stand
- **Live:** v1.14.0 at https://pinexmas.github.io/dmv-writing-test-prep/ (the only live copy).
- **Bank:** 203 questions, 14 topics, numbers #1–206 (#47, #77, #83 retired; #186–#206 added in 1.13.0–1.14.0). 54 Thường gặp under the 1.14.0 rule. All 40 questions of the 4 current DMV Vietnamese sample tests are in, tagged Đề mẫu DMV, checked against the 2025 Vietnamese handbook
  (no 2026 edition as of Dec 16). 10 claims flagged and kept out of tests.
- **Checks:** bank check + its proof, browser tests and the random-tap stress test all pass in CI on every push ([PROTOCOL](PROTOCOL.md#testing)).
- **Pictures:** 15 self-drawn scenes. Matched to official figures: #89, #106–#108. No official figure, drawn by
  Pine's pick: #46 (planted median). #95 is text only since 1.8.3 (Pine's call). Not yet compared: #25 #27 #31 #32 #33 #34 #35 #39 #45 #96.

## Open tasks (in order)
| ID | Task | Size | Needs |
|---|---|---|---|
| T-007 | Compare the 10 remaining self-drawn scenes with handbook figures; redraw only where a figure backs it, list the rest | medium | dmv.ca.gov via the cloud browser |
| T-004 | AI real-user review on the live site | small per run | only when Pine asks ([AI-REVIEW](AI-REVIEW.md)) |

## Waiting on Pine
Choices made without Pine's clear OK, newest first, one line each with why. Older ones (1.3.0–1.7.1): [archive/decisions-2026-12.md](archive/decisions-2026-12.md).
- 1.14.0: the 20 new questions' wording and wrong answers are mine (Pine approved the list). Quizlet sources QS1–QS4 are recorded only where I matched them by reading; they decide Thường gặp only for #16, #90 and the bike-lane question. Why: a full card-by-card mapping of four sets costs a lot and changes no label.
- 1.13.0: #186 wording "ra khỏi mặt đường (ví dụ chạy lên lề)" follows the handbook (p25), not the DMV's "ra khỏi làn đường", which reads like changing lanes. Why: the DMV's Vietnamese is ambiguous; same rule, clearer words.
- **GitHub About box** (Pine's step): GitHub refused the change from the work session. On the repo page, the gear next to About: paste the site link, add a one-line description and topics like dmv, california, vietnamese.
- **More community question sets** (other Quizlet sets) not read yet: read them, or keep the bank as is?
- 1.9.1: README shows six screenshots (Tùy chỉnh đề added); the link preview is now made by the screenshot run. Why: Pine asked for screenshots that match the release.
- **DUI** appears in 6 questions as just "DUI". The handbook writes "lái xe khi có ảnh hưởng (DUI)". Suggest writing it out the first time in each question, like BAC. Not changed: wording waits for Pine.
- 1.10.0: the handbook's text by page is in the repo (`data/handbook/vi-2025-pages.json`) so CI can check every reference; the PDF itself is not. Why: the DMV licenses the handbook under CC BY-NC 4.0, which allows this with credit, and it makes the page check free and exact.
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
