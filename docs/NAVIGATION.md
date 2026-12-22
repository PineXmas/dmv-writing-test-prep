# Pages and moves (state map): DRAFT

> **DRAFT, under discussion with Pine (Dec 22).** Not a rule yet. Once Pine answers ?1–?8, this file becomes final, the draft mark goes, and the decided moves go into [BEHAVIOR](BEHAVIOR.md) with tests (task T-011 in [STATE](STATE.md)).

Drawn from the code as it is on the work branch (Dec 22). **?N** marks a move nobody has decided yet; the numbers match the questions to Pine. Phone pictures of the same map: project files, `vietnamese-dmv/review/state-diagram/`.

**Works the same everywhere (not drawn):** a tab opens its own page; sun/moon only switches the theme; reload stays on the same page; leaving an unfinished test shows the "Bài thi đã được lưu…" note.

```mermaid
stateDiagram-v2
  direction TB
  state "Luyện thi" as Home
  state "Hộp chọn đề (Thi thử, Ôn câu yếu, Tự tạo đề)" as Pick
  state "Hỏi: bỏ bài đang làm?" as Busy
  state "Bài đang làm" as Test
  state "Hỏi: Dừng?" as Stop
  state "Kết quả" as Result
  state "Thống kê" as Stats
  state "Câu hỏi" as Bank
  state "Số cần nhớ" as Nums
  state "Cài đặt & Thông tin" as About

  [*] --> Home: mở trang
  Home --> Busy: chọn đề khi có bài dở
  Busy --> Home: Quay lại
  Busy --> Pick: Bắt đầu bài mới
  Home --> Pick: Thi thử / Ôn câu yếu / Tự tạo đề
  Home --> Test: 20 câu ngẫu nhiên / 20 câu số cần nhớ
  Pick --> Test: Bắt đầu
  Pick --> Home: Hủy
  Home --> Test: Làm tiếp bài dang dở
  Test --> Home: ‹ Luyện thi (giữ bài)
  Test --> Stop: Dừng
  Stop --> Test: Làm tiếp
  Stop --> Result: Dừng và chấm điểm
  Stop --> Home: Dừng (chưa trả lời câu nào)
  Test --> Result: câu cuối
  Result --> Test: Làm lại câu sai / Làm đề khác
  Result --> Home: ‹ Luyện thi (xóa cài đặt đề)
  Home --> Stats: Thống kê ›
  Stats --> Home: ‹
  Stats --> Bank: chạm một câu
  Home --> About: Cài đặt & Thông tin
  Nums --> Busy: Làm 20 câu số cần nhớ
```

| Open | Where | Today | Decided (Pine, Dec 22) |
|---|---|---|---|
| ?1 | Back after leaving a test | Back walks the page history, so it can reopen the test page | still open |
| ?2 | Back with a box open | Back changes the page under the box, and the box closes | Back closes the box and stays on the page |
| ?3 | Back to a result after "‹ Luyện thi" | The result shows again, but "Làm đề khác" goes to Luyện thi | still open (depends on ?7) |
| ?4 | Reload or reopen on the result page | The result is gone; lands on Luyện thi | Save it: a reload keeps the result (closing the window: still open) |
| ?5 | Leaving the result by a tab | Keeps the test settings ("‹ Luyện thi" clears them) | Both ways clear them: leaving the result ends the test |
| ?6 | Câu hỏi search and filters | Kept while switching tabs, cleared by reload or by a Thống kê row | Keep as is |
| ?7 | Tự tạo đề choices | Kept during a visit, back to default after reload | Save the choices while setting up. Once a test starts, its settings stay with that test until it ends: by leaving its result page, or by confirming a new test over it |
| ?8 | The site open in two browser tabs | The last change wins; the other tab updates on reload | Keep as is |
