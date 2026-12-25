# State

What is open and what waits on Pine. The live version is the one in `package.json` on `main`; what each release changed is in the [CHANGELOG](../CHANGELOG.md).

## Open tasks
None. New work only on Pine's word.

**Planned (Pine, Dec 25):** more languages in the next version. Not started; Pine still has to say whether that means the README, the app or both.

## Waiting on Pine
Small choices made without Pine's clear OK, one line each with why. Once settled they move to [archive/decisions-2026-12.md](archive/decisions-2026-12.md) (everything up to 1.27.0 is settled).
- 1.27.1: after Ôn câu yếu with no weak question left, "Làm đề khác" opens the Ôn câu yếu box with its usual "Chưa có câu yếu" line. Why: the button did nothing.
- 1.27.1: on the test page, Enter presses the button or link in focus instead of always going to the next question. Why: a keyboard user couldn't press Dừng.
- 1.27.1: the README's "Built by PineXmas with Claude (AI)" became "PineXmas thực hiện cùng Claude (AI)". Why: Pine wants the README in Vietnamese only.
- 1.27.1: CONTRIBUTING.md invites visitors to report mistakes as GitHub issues. Why: that's the usual way on GitHub.
- Question: should an answer add to the stats as saved now, instead of to this tab's older copy? Today "the last change wins", so moving a test to a tab that was already open can drop the stats of the answers given in the first tab.

## Outside the repo
Project files `vietnamese-dmv/` hold the mockups, screenshots, the old-to-new number list of 1.18.0 and the list of Quizlet sets already read. Old `claude/...` branches other than the current one are never merged; deleting them is Pine's.

## Archive
[archive/](archive/) is history, not rules: decisions, the December redesign, the 1.6.0 wording log and the AI review findings.
