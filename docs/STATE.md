# State

What is open and what waits on Pine. The live version is the one in `package.json` on `main`; what each release changed is in the [CHANGELOG](../CHANGELOG.md).

## Open tasks
1. **Android** (milestone 5, the last of the plan of Dec 25): needs its own spec and Pine's OK before anything is built. The icon with the year waits for Google Play; its drawing is in the project files.
2. **The merge block:** Pine turns it on when home ([steps](archive/specs/m2-code-split.md#merge-block)), then it gets a trial and its rule goes into PROTOCOL. Until then the [push check](PROTOCOL.md#release-only-on-pines-word-a-push-to-main-goes-live) asks for the same.

## Waiting on Pine
Small choices made without Pine's clear OK, one line each with why. Once settled they move to [archive/decisions-2026-12.md](archive/decisions-2026-12.md) (everything up to 1.27.1 is settled).
- 1.27.2: when another tab saves stats, Câu hỏi refreshes its dots and counts but keeps the list's order and rows, so nobody loses their place. An open Ôn câu yếu box keeps its numbers too; the test it starts uses the latest stats.
- 1.35.0: Pine saw the 14 small choices in [section 7 of its spec](archive/specs/boxes-and-filter.md#7-small-choices-claudes-picks-seen-by-pine) and said to build, without naming any of them.
- 1.35.2: Pine saw the small choices in [section 7 of its spec](archive/specs/one-look.md#7-small-choices-claudes-picks-for-pine) with the pictures and said they are good, without naming any of them.
- 1.35.3: after an answer on Câu hỏi, "Bạn đã làm…" stands under the explanation, as it does with "Xem đáp án". Until now it stood above it when the question had been answered before.
- Known and left as is, a rare case: while "Bỏ bài đang làm?" is open in one tab, another tab swaps the unfinished test for a new one; "Bắt đầu bài mới" then drops that new one, because the check happens only once.

## Outside the repo
Project files `vietnamese-dmv/` hold the mockups, screenshots, the old-to-new number list of 1.18.0, the list of Quizlet sets already read and the code review of Jan 1, 2027. Old `claude/...` branches other than the current one are never merged; deleting them is Pine's.

## Archive
[archive/](archive/) is history, not rules: finished specs, decisions, the December redesign, the 1.6.0 wording log and the AI review findings.
