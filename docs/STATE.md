# State

What is open and what waits on Pine. The live version is the one in `package.json` on `main`; what each release changed is in the [CHANGELOG](../CHANGELOG.md).

## Open tasks
Milestone 2, the code split ([spec](specs/m2-code-split.md)), is live as 1.28.0. What follows, in Pine's order (Dec 28):
1. **1.28.1**, a phone that can't save ([BEHAVIOR](BEHAVIOR.md#when-the-phone-cant-save)): built, goes live on Pine's word.
2. **A code cleanup review**, so English and Spanish start on clean code. Not started. After it the `compare` job leaves CI.
3. **The merge block** (step 8 of the spec), when Pine is home to turn it on. Its docs and the job's removal wait on the branch `claude/m2-code-split-vcl4je`. Until then the [push check](PROTOCOL.md#release-only-on-pines-word-a-push-to-main-goes-live) asks for the same.

**Planned (Pine, Dec 25):** English and Spanish, then Android, in five milestones. Scope: everything that exists in Vietnamese, the same for English and for Spanish speakers. Milestone 1, the text, is done (released with 1.27.3; the page doesn't show English or Spanish yet). Milestone 1's spec: [specs/m1-text.md](specs/m1-text.md).

## Waiting on Pine
Small choices made without Pine's clear OK, one line each with why. Once settled they move to [archive/decisions-2026-12.md](archive/decisions-2026-12.md) (everything up to 1.27.1 is settled).
- 1.27.2: when another tab saves stats, Câu hỏi refreshes its dots and counts but keeps the list's order and rows, so nobody loses their place. An open Ôn câu yếu box keeps its numbers too; the test it starts uses the latest stats.
- Known and left as is, a rare case: while "Bỏ bài đó?" is open in one tab, another tab swaps the unfinished test for a new one; "Bắt đầu bài mới" then drops that new one, because the check happens only once.
- 1.28.1: when a phone can't save in one tab and another tab does save, the other tab's save wins, so tries that only the first tab counted go. Why: it's the usual rule (the last save wins), and otherwise cleared stats could come back.
- 1.28.1, asked: the note "Bài thi đã được lưu…" also shows when the phone couldn't save. It's true until the page is closed.

## Outside the repo
Project files `vietnamese-dmv/` hold the mockups, screenshots, the old-to-new number list of 1.18.0 and the list of Quizlet sets already read. Old `claude/...` branches other than the current one are never merged; deleting them is Pine's.

## Archive
[archive/](archive/) is history, not rules: decisions, the December redesign, the 1.6.0 wording log and the AI review findings.
