# State

Last updated: 2026-12-23 (live v1.24.1). Current facts only; history is in `CHANGELOG.md` and [archive/](archive/).

## Where things stand
- **Live:** v1.24.1 (206 questions) at https://pinexmas.github.io/dmv-writing-test-prep/ (the only live copy).
- **Bank:** 206 questions, 14 topics, numbers #1–206 in topic order with no gaps (renumbered once in 1.18.0; old-to-new list in project files). 54 Thường gặp under the 1.14.0 rule. All 40 questions of the 4 current DMV Vietnamese sample tests are in, tagged Đề mẫu DMV, checked against the 2025 Vietnamese handbook
  (no 2026 edition as of Dec 16). 10 claims flagged and kept out of tests.
- **Checks:** bank check + its proof, browser tests (screens, rulebook, flows, UX, real-life cases) and the random-tap stress test all pass in CI on every push ([PROTOCOL](PROTOCOL.md#testing)).
- **Pictures:** 15 self-drawn scenes, all compared with the handbook. Matched to official figures: #95, #115, #116, #117. No official figure, drawn by
  Pine's pick: #51 (planted median). #101 is text only since 1.8.3 (Pine's call). Dec 23 (T-007): #27 matches the p16 figure (solid and broken yellow edges, two-way arrows); #39 matches the p40 figure in essence; #29 redrawn after the p18 right-turn figure and MUTCD (no path across the solid bike-lane line, line broken before the corner). No handbook figure, kept as drawn: #36 #37 #38 #40 #44 #50 #102.

## Lasting decisions (Pine)
Content rules that still apply. The page design and behavior live in [UI-UX](UI-UX.md) and [BEHAVIOR](BEHAVIOR.md); the Dec 19-21 design rounds are in [archive/redesign-2026-12.md](archive/redesign-2026-12.md).
- **Thường gặp:** a question is in a current DMV sample test, or the DMV 2014 booklet (DL 5S), or in 2+ Quizlet sets shared by real test takers. Other practice sites don't count. Stored as `hot`, enforced by the bank check.
- **Quizlet survey:** California only, any language; match by the rule tested, not the wording; the handbook decides; never reopen a set already seen (list in project files); quit a set early once it's clearly not useful; check ratings on the set page; results stay in project files, not the repo.
- **Wording:** missing an exit or turn = "lỡ (huốt)"; missing a step = "lỡ" or "quên". Handbook name rule unchanged.
- **Wrong-answer pools (1.22.0, Pine OK'd):** 4 to 7 wrong values per Số cần nhớ question, written once by Claude and checked by script; number-less old wrong choices left out; Câu hỏi keeps fixed choices.
- **Số cần nhớ:** a table of every number, grouped by topic; each row maps 1:1 to the question that asks it (`fact`, enforced by the bank check); a preset of 20 random number questions.
- **Question bank is done** (Pine, Dec 20): no more Quizlet reading.
- **DUI:** first mention in each question is "DUI (lái xe dưới ảnh hưởng của rượu bia, ma túy hoặc thuốc)", plain "DUI" after; #198 keeps its longer right answer (the one length-check exception).

## Open tasks (in order)
| ID | Task | Size | Needs |
|---|---|---|---|
| T-004 | AI real-user review on the live site (all 6 chunks ran Dec 22-23; findings decided and fixed in 1.24.0) | small per run | only when Pine asks ([AI-REVIEW](AI-REVIEW.md)) |

## Waiting on Pine
Pine kept every small choice up to 1.24.1 on Dec 23 ("Keep all"); the list is in [archive/decisions-2026-12.md](archive/decisions-2026-12.md). Add new ones here, one line each with why.
- **One-tab note (Dec 23):** wording "Trang đang mở ở tab khác" / "Mỗi lúc chỉ dùng được một tab, để tiến độ của bạn không bị ghi đè." / "Dùng ở tab này", in the app's usual box with one green button (my picks).
- **License wording:** MIT covers the code and the project's own writing; the handbook quotes and DMV sample questions in the bank keep the DMV's terms (my pick, to stay within CC BY-NC).

## Outside the repo
- Project files `vietnamese-dmv/review/` hold mockups and screenshots for Pine. Old branches claude/review-base, claude/mockups-dec22 and claude/mockups-dec22b are not needed (Pine can delete them on GitHub; never merge them). The old 1.7.1 copies were archived Dec 20. The repo is the source of truth.

## Handoff
Next: 1.24.1 is live (Dec 23). The work branch holds 1.25.0 (one active tab, MIT license, README credit), waiting on Pine's look and release word. The weak-connection fallback (Pine OK'd Dec 23) waits on branch claude/sw-fallback for the release after. New work only on Pine's word; follow [PROTOCOL](PROTOCOL.md) for any change.
