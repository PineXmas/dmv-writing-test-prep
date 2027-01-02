# State

What is open and what waits on Pine. The live version is the one in `package.json` on `main`; what each release changed is in the [CHANGELOG](../CHANGELOG.md).

## Open tasks
Milestone 2, the code split ([spec](specs/m2-code-split.md)), is live as 1.28.0. What follows, in Pine's order (Dec 28):
1. **The code cleanup** from the review of Dec 28 is live as 1.28.2.
2. **The Spanish version** (milestone 4, [spec](specs/m4-spanish.md)) is done: the app with 1.31.0, the README in all three languages with 1.32.2. Names and titles stay.
3. **The language button** ([spec](specs/language-button.md)) is live with 1.32.0, the small line under the title with the state in it with 1.32.1.
4. **The app icon and its touches in the app** ([spec](specs/icon-in-app.md)) are 1.33.0. The icon with the year 2026 waits for Google Play; its drawing is in the project files.
5. **The compact Luyện thi buttons and the groups in Thống kê** ([spec](specs/luyen-thi-and-stats.md)) are 1.34.0.
6. **Neater boxes and one "Loại câu hỏi" filter** ([spec](specs/boxes-and-filter.md)) are 1.35.0.
7. **One look** ([spec](specs/one-look.md)), 1.35.2, is built. It goes live, together with 1.35.1, on Pine's word.
8. **The merge block** (step 8 of the spec), when Pine is home to turn it on. Its docs wait on the branch `claude/m2-code-split-vcl4je`. Until then the [push check](PROTOCOL.md#release-only-on-pines-word-a-push-to-main-goes-live) asks for the same.

**Planned (Pine, Dec 25):** English and Spanish, then Android, in five milestones. Scope: everything that exists in Vietnamese, the same for English and for Spanish speakers. Milestone 1, the text, is done (released with 1.27.3). Milestone 1's spec: [specs/m1-text.md](specs/m1-text.md).

## Waiting on Pine
Small choices made without Pine's clear OK, one line each with why. Once settled they move to [archive/decisions-2026-12.md](archive/decisions-2026-12.md) (everything up to 1.27.1 is settled).
- 1.27.2: when another tab saves stats, Câu hỏi refreshes its dots and counts but keeps the list's order and rows, so nobody loses their place. An open Ôn câu yếu box keeps its numbers too; the test it starts uses the latest stats.
- 1.35.0: Pine saw the 14 small choices in [section 7 of its spec](specs/boxes-and-filter.md#7-small-choices-claudes-picks-seen-by-pine) and said to build, without naming any of them.
- 1.35.2: Pine saw the small choices in [section 7 of its spec](specs/one-look.md#7-small-choices-claudes-picks-for-pine) with the pictures and said they are good, without naming any of them.
- 1.35.2: does the English parallel parking question of DMV sample test 1 (stop beside the car ahead of the space, then back in) become a question of its own, beside #113? Until then #113 counts for that test.
- 1.35.2: "Bài thi thật" gives 36 questions, 30 to pass, and 46, 38 to pass. They come from a 2006 DMV report and other sites, not from a current DMV page ([QUESTIONS](QUESTIONS.md#left-out-claims), Test format). Kept: Thi thử uses the same numbers.
- Known and left as is, a rare case: while "Bỏ bài đang làm?" is open in one tab, another tab swaps the unfinished test for a new one; "Bắt đầu bài mới" then drops that new one, because the check happens only once.

## Outside the repo
Project files `vietnamese-dmv/` hold the mockups, screenshots, the old-to-new number list of 1.18.0 and the list of Quizlet sets already read. Old `claude/...` branches other than the current one are never merged; deleting them is Pine's.

## Archive
[archive/](archive/) is history, not rules: decisions, the December redesign, the 1.6.0 wording log and the AI review findings.
