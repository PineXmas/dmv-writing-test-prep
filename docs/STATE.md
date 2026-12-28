# State

What is open and what waits on Pine. The live version is the one in `package.json` on `main`; what each release changed is in the [CHANGELOG](../CHANGELOG.md).

## Open tasks
None. The next milestone starts only on Pine's word.

**Planned (Pine, Dec 25):** English and Spanish, then Android, in five milestones. Scope: everything that exists in Vietnamese, the same for English and for Spanish speakers. Milestone 1, the text, is done (released with 1.27.3; the page doesn't show English or Spanish yet). Milestone 2, the code split, has a draft spec that waits for Pine's answers and OK: [specs/m2-code-split.md](specs/m2-code-split.md). Milestone 1's spec: [specs/m1-text.md](specs/m1-text.md).

## Waiting on Pine
Small choices made without Pine's clear OK, one line each with why. Once settled they move to [archive/decisions-2026-12.md](archive/decisions-2026-12.md) (everything up to 1.27.1 is settled).
- 1.27.2: when another tab saves stats, Câu hỏi refreshes its dots and counts but keeps the list's order and rows, so nobody loses their place. An open Ôn câu yếu box keeps its numbers too; the test it starts uses the latest stats.
- Known and left as is, a rare case: while "Bỏ bài đó?" is open in one tab, another tab swaps the unfinished test for a new one; "Bắt đầu bài mới" then drops that new one, because the check happens only once.

## Outside the repo
Project files `vietnamese-dmv/` hold the mockups, screenshots, the old-to-new number list of 1.18.0 and the list of Quizlet sets already read. Old `claude/...` branches other than the current one are never merged; deleting them is Pine's.

## Archive
[archive/](archive/) is history, not rules: decisions, the December redesign, the 1.6.0 wording log and the AI review findings.
