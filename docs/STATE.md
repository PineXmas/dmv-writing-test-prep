# State

What is open and what waits on Pine. The live version is the one in `package.json` on `main`; what each release changed is in the [CHANGELOG](../CHANGELOG.md).

## Open tasks
1.27.2 (stats between tabs) is built and waits for Pine's release word.

**Planned (Pine, Dec 25):** English and Spanish in the next version. Scope: everything that exists in Vietnamese, the same for English and for Spanish speakers. Not started.

## Waiting on Pine
Small choices made without Pine's clear OK, one line each with why. Once settled they move to [archive/decisions-2026-12.md](archive/decisions-2026-12.md) (everything up to 1.27.1 is settled).
- 1.27.2: when another tab saves stats, Câu hỏi refreshes its dots and counts but keeps the list's order and rows, so nobody loses their place. An open Ôn câu yếu box keeps its numbers too; the test it starts uses the latest stats.
- Found, not fixed: a tab left on Luyện thi saves its own Tự tạo đề choices again when another tab starts or continues a test, so choices just made in that other tab are gone after a reload.

## Outside the repo
Project files `vietnamese-dmv/` hold the mockups, screenshots, the old-to-new number list of 1.18.0 and the list of Quizlet sets already read. Old `claude/...` branches other than the current one are never merged; deleting them is Pine's.

## Archive
[archive/](archive/) is history, not rules: decisions, the December redesign, the 1.6.0 wording log and the AI review findings.
