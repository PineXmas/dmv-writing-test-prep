# Expected behavior, page by page

What the page does today (1.19.1), written from the code so tests can check it. **[?]** marks a point waiting on Pine; tests for it wait too.
How it looks is in [UI-UX](UI-UX.md). Saved data stays on the device (`localStorage`).

## Saved data
- `vndmv.stats.v2`: per question (hidden id) times seen, times wrong, last answer right or wrong, right answers in a row, time.
- `vndmv.quiz.v2`: the unfinished test (questions, choice order, answers, position, name, settings line). Removed when the test ends.
- `vndmv.setup.v1`: the settings of the last test started from Luyện thi. Removed by "‹ Luyện thi" on the result page.
- `vndmv.age.v1` (Thi thử age group), theme. Damaged data is ignored, never breaks the page.
- **Question levels** (dots): red = wrong half the time or more, or wrong last time with fewer than 3 tries; orange = wrong 20% or more; green = less; none = never tried.

## Pages and tabs
- Tabs: Luyện thi, Câu hỏi, Số cần nhớ. A tab always opens its own page and lights up. The test, result and "Cài đặt & Thông tin" pages light no tab; Thống kê lights Luyện thi.
- The phone's back button moves between pages (address `#bank`, `#nums`, …) instead of leaving the site. Any open dialog closes when the page changes.
- Leaving an unfinished test for another page shows the saved note for 5 s; only "Làm tiếp bài dang dở" brings the test back.

## Luyện thi
- **Làm 20 câu ngẫu nhiên:** 20 random questions from all 206, answer shown after each. No dialog.
- **Làm 20 câu số cần nhớ:** 20 random from the 59 number questions, answer after each. No dialog.
- **Thi thử:** dialog with the age group (18+: 36 questions, pass 30; under 18: 46, pass 38), saved for next time. No answers until the end.
- **Ôn câu yếu:** dialog. Weak = red or orange questions. **[?] Q1** 10 / 20 / 50 only when that many exist, "Tất cả (N)", "Tự chọn" (1 to N). Default: 20, else 10, else Tất cả. With none: a hint and Đóng.
- **Tự tạo đề:** topics (none = all), "Chỉ câu thường gặp", "Chỉ câu số cần nhớ", count (default 20, or Tất cả; capped at what fits), answers after each or at the end. Choices are kept in the dialog; "Về mặc định" resets.
- **Starting anything while a test is unfinished** asks first ("… đã làm x/y câu. Bỏ bài đó …?"); "Quay lại" keeps the old test, "Bắt đầu bài mới" drops it. A dropped Thi thử never counts in the stats **[?] Q4**.
- **Làm tiếp bài dang dở** shows only with an unfinished test, with its name and x/y answered.
- **Tiến độ:** before any answer "Chưa có lịch sử…"; after: x/206 câu đã làm, % trả lời đúng, câu yếu (red/orange count), a bar, and "Thống kê ›".

## Test page
- Name from the fixed list; "Câu x/y"; dots (a bar over 40 questions) colour each answered question.
- Answer-after-each tests: the first pick is final and counts in the stats at once; the answer, explanation and reference show. Thi thử and "at the end" tests: picks can change, nothing shows, stats count at the end.
- Keys: 1/2/3 or A/B/C pick, Enter goes on. "Câu tiếp theo" works only after a pick.
- **Dừng:** with no answer, back to Luyện thi at once, test dropped, no question **[?] Q6**. With answers, a dialog; "yes" grades only the answered ones at an 80% mark.
- The test is saved after every pick and move, and survives a reload or closing the browser.

## Result page
- Score ring, name, "Cần đúng X/Y câu", Đạt / Chưa đạt. Pass mark: Thi thử uses its own number; every other test 80% (rounded up). **[?] Q2**
- "Câu sai (N)" open, "Câu đúng (N)" folded (open when nothing is wrong); each row has #number, your pick and the answer, explanation and reference.
- **Làm lại câu sai:** only this round's wrong ones, answer after each (also after Thi thử) **[?] Q3**, name "Làm câu sai"; greyed when none. The saved settings stay.
- **Làm đề khác:** a new test from the saved settings (same kind and count).
- **‹ Luyện thi:** ends the session (saved settings cleared).

## Câu hỏi
- All questions by topic, each topic folds; Mở/Thu gọn tất cả icons. Modes: tự kiểm tra (answer hidden until a pick) and học (answer shown).
- Search by text or by number ("59" or "#59"). Filters: Chủ đề chips, Sắp xếp theo (Số câu keeps topic groups; Sai nhiều nhất, Chưa làm trước, Thường gặp trước give one list), Loại câu hỏi (Có hình, Thường gặp, Hay sai, Đề mẫu DMV, Hình tình huống).
- "Sai nhiều nhất" and "Hay sai" are greyed, with a hint, until there is a wrong answer.
- Count bar: "206 câu" with no filter; "Đang lọc: x/206 câu" and "Hiện toàn bộ câu hỏi" while filtering (a sort alone is not filtering).
- Answering in tự kiểm tra mode counts in the stats, like a test. **[?] Q5**
- "Hay sai" uses its own weak rule (wrong last time, or wrong a third of the time or more). **[?] Q1**

## Số cần nhớ
- Every number question (59) by topic: what, value, #number. "Làm 20 câu số cần nhớ" from Luyện thi practises them.

## Thống kê (from Tiến độ)
- Tổng quan: câu đã làm, lượt trả lời, % lượt sai, câu đang yếu (the "Hay sai" rule) **[?] Q1**. Chủ đề hay sai: topics by % wrong.
- Per-question list with sort and filter; a row opens that question in Câu hỏi. "Xóa thống kê" asks inline, then clears all stats.

## Cài đặt & Thông tin
- Theme (also the sun/moon icon), sources and handbook links, version.

## Open points for Pine (batch 1, asked Dec 21)
- **Q1** Two rules for "weak": Tiến độ and Ôn câu yếu use the red/orange dots; Thống kê "câu đang yếu" and the "Hay sai" filter use another rule, so the counts can differ. Suggested: red/orange everywhere.
- **Q2** Pass mark 80% rounded up for every test except Thi thử (20 questions: 16 right). Keep?
- **Q3** "Làm lại câu sai" after Thi thử shows the answer after each question. Keep, or test style?
- **Q4** A Thi thử dropped for a new test never counts in the stats (Dừng counts the answered ones). Keep?
- **Q5** Answering in Câu hỏi (tự kiểm tra) counts in the stats. Keep?
- **Q6** Dừng with no answer leaves at once, with no question. Keep?
