# AI real-user review (runs only on Pine's word)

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

## Chunks (Pine, Dec 22 2026)
Run one chunk at a time, on the live site. After each chunk, report its problems, screenshots, the usage it
took and the time it took (start to finish); Pine then decides whether to go on now or wait.
1. First visit on a phone: home, a 20-question test, results.
2. Thi thử: a full 36-question run.
3. Câu hỏi: browsing, filters, Tài liệu tham khảo.
4. Self-drawn pictures, each checked against its question.
5. Progress: Thống kê, câu yếu, Số cần nhớ.
6. Cài đặt, dark mode, desktop.

## Rough cost
About $2 to $15 of Claude usage per chunk in the Dec 22–23 run (a low-confidence estimate: it depends on how many
screens and screenshots the chunk looks at).

## What it doesn't cover
Anything already in the automatic tests (`tests/`, `scripts/validate-bank*.mjs`) or the random-tap stress test.
Those are free and run on every push.

## Runs so far
- Dec 22–23 2026: all 6 chunks, 25 findings; Pine kept 8 as they are and the rest were fixed in 1.24.0. List: [archive/ai-review-2026-12.md](archive/ai-review-2026-12.md).
