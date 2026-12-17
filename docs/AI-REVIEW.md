# AI real-user review (idea, not running)

**Rule (Pine, Dec 17 2026): this review never runs automatically. No CI trigger, no schedule. It runs only when Pine says so.**

## What it is
A Claude session opens the live site in a real browser at phone and desktop width and uses it like a person
would: takes a test, browses Câu hỏi, opens pictures, checks stats, switches dark mode. It looks for what a
script can't judge: does a screen look right, is the Vietnamese natural, is a step confusing, does a picture
match its question.

## Scope of one run (keep it short)
- One flow or one area per run (for example "the 16 self-drawn pictures" or "first-time user on a phone").
- Screenshots of what it saw, a short list of problems, and a suggested fix for each.
- Every problem that a script could catch becomes a deterministic test before it's fixed, so it's never paid for twice.
- Usage is checked before and after; stop early if usage is getting high.

## Rough cost
About $5 to $20 of Claude usage per short run. This is a low-confidence estimate: it depends on how many
screens and screenshots the run looks at.

## What it doesn't cover
Anything already in the automatic tests (`tests/`, `scripts/validate-bank*.mjs`) or the random-tap stress test.
Those are free and run on every push.
