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
About $5 to $20 of Claude usage per short run. This is a low-confidence estimate: it depends on how many
screens and screenshots the run looks at.

## What it doesn't cover
Anything already in the automatic tests (`tests/`, `scripts/validate-bank*.mjs`) or the random-tap stress test.
Those are free and run on every push.

## Findings (Dec 23 2026 run; Pine decided Dec 23)
Pine kept as is: 1, 7, 8, 14, 16, 17, 25. Item 2 fixed after all (Pine, Dec 23): the sticky header covered the ~ above the test name once scrolled. Not needed: 18 (untried topics were already left out). Fixed: the rest.
One line each: chunk, problem, suggested fix. Script-checkable ones become automatic tests before any fix.
1. (1, 2) The floating "Câu tiếp theo" button covers the third choice and the feedback box. Fix: leave room
   under the last choice equal to the button's height, or put the button in the page flow after the feedback.
2. (1) The small sticky test title clips stacked accents (the tilde in "ngẫu"). Fix: more line height.
3. (1) The right answer is strictly the longest choice in 107 of 147 non-number questions (73%). Fix: even out
   choice lengths batch by batch; a script can report the share.
4. (1) Wording: "Đèn pha chiếu xa (đèn pha)" repeats itself. Fix: reword.
5. (1) Wording: "cruise control" stays in English. Fix: Vietnamese with the English in brackets.
6. (1) Tài liệu tham khảo has nothing that shows it opens. Fix: an arrow like other folding rows.
7. (1) The result page shows bank numbers (#124) that mean nothing inside a test. Fix: show "Câu 5" or both.
8. (1) First visit: an empty gap on Luyện thi where history would go. Fix: tighten it when there is no history.
9. (1, 4) sc-gridlock (#44): a waiting car sits inside the intersection. Fix: move the queue past it.
10. (2) The 18+ Thi thử asked an under-18-only question. Fix: tag age-only questions and leave them out of
    the other age's Thi thử (testable).
11. (2) Wrong rows on the result page open when tapped, but nothing shows it. Fix: a small arrow.
12. (2) Wording: "Bật đèn (đèn cốt)" is vague. Fix: "Bật đèn pha (đèn cốt)".
13. (3) Câu hỏi opens with all 14 topics expanded, one 206-question scroll. Fix: start folded, or first open.
14. (3) An opened question repeats its topic label under that topic's header. Fix: hide it when grouped.
15. (4) sc-left-turn (#40): your car sits on the yellow centre line. Fix: move it into its lane.
16. (4) sc-oneway (#95): no "Bạn" car, so the start point is unclear. Fix: add it in the left-most lane.
17. (5) Luyện thi keeps a large empty gap above Tiến độ on a phone, with or without history (it sits at the
    bottom). Fix: put Tiến độ right under the four tiles. Replaces item 8's "first visit only".
18. (5) Thống kê shows 0% for topics with no wrong answers and for topics never tried alike. Fix: "Chưa làm".
19. (5) Tổng quan lays out 4 numbers in 3 columns, leaving "câu đang yếu" alone on a second row. Fix: 2x2.
20. (5) Tiến độ says "89% trả lời đúng" while Thống kê says "11% lượt sai". Fix: use one measure in both.
21. (5) Số cần nhớ writes "Ba giây", "Bốn giây" in words beside "10 giây", "5 giây". Fix: digits throughout
    (the wrong-answer pools use the same values, so change both together).
22. (5) Số cần nhớ: "Tuyết đóng cứng: một nửa" and "$1.000, 6 tháng tù" read unclear. Fix: "giảm một nửa tốc
    độ", "phạt đến $1.000, tù đến 6 tháng" (check the handbook wording first).
23. (6) Cài đặt lists a Quizlet source with "0 câu". Fix: drop sources that gave no question.
24. (6) Dark mode: the tile icons on Luyện thi and the "Thống kê ›" and PDF links look dim. The contrast test
    passes, so this is a judgment call. Fix: lighter green in dark mode.
25. (6) Desktop: "Làm 20 câu số cần nhớ" wraps to 2 lines, so the four tiles' icons don't line up. Fix: align
    tile contents to the top.
