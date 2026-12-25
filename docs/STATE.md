# State

What is open and what waits on Pine. The live version is the one in `package.json` on `main`; what each release changed is in the [CHANGELOG](../CHANGELOG.md).

## Open tasks
None. New work only on Pine's word.

**Planned (Pine, Dec 25):** English and Spanish, then Android, in five milestones. Scope: everything that exists in Vietnamese, the same for English and for Spanish speakers. Nothing is built yet; the spec of milestone 1 waits for Pine's OK: [specs/m1-text.md](specs/m1-text.md).

## Waiting on Pine
Small choices made without Pine's clear OK, one line each with why. Once settled they move to [archive/decisions-2026-12.md](archive/decisions-2026-12.md) (everything up to 1.27.1 is settled).
- Question: should an answer add to the stats as saved now, instead of to this tab's older copy? Today "the last change wins", so moving a test to a tab that was already open can drop the stats of the answers given in the first tab.

## Outside the repo
Project files `vietnamese-dmv/` hold the mockups, screenshots, the old-to-new number list of 1.18.0 and the list of Quizlet sets already read. Old `claude/...` branches other than the current one are never merged; deleting them is Pine's.

## Archive
[archive/](archive/) is history, not rules: decisions, the December redesign, the 1.6.0 wording log and the AI review findings.
