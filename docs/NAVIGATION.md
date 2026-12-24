# Pages and moves (state map)

Part of the rulebook: the rules are written in [BEHAVIOR](BEHAVIOR.md#moving-between-pages-pine-dec-22-map-in-navigation) and checked by `tests/behavior.spec.mjs`. Final, Pine's answers of Dec 22.

**Works the same everywhere (not drawn):** a tab opens its own page; sun/moon only switches the theme; reload stays on the same page; leaving an unfinished test shows the "Bài thi đã được lưu…" note; Back with a box open closes the box; Back skips the test page and a result that was left.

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
  Result --> Home: ‹ Luyện thi hoặc tab (bài kết thúc, xóa cài đặt đề)
  Home --> Stats: Thống kê ›
  Stats --> Home: ‹
  Stats --> Bank: chạm một câu
  Home --> About: Cài đặt & Thông tin
  Nums --> Busy: Làm 20 câu số cần nhớ
```

| # | Where | Decided (Pine, Dec 22) |
|---|---|---|
| 1 | Back after leaving a test | Back skips the test page; only "Làm tiếp bài dang dở" reopens it |
| 2 | Back with a box open | Back closes the box and stays on the page |
| 3 | Back to a result that was left | Never: Back skips it |
| 4 | Reload or reopen on the result page | The result stays until the result page is left |
| 5 | Leaving the result | By any tab or "‹ Luyện thi": the test ends, its settings are cleared |
| 6 | Câu hỏi search and filters | Kept while switching tabs, cleared by reload or a Thống kê row |
| 7 | Tự tạo đề choices | Remembered, also after reload; a started test keeps its settings until it ends |
| 8 | The site open in two browser tabs | The test is locked to the tab that last started or continued it; the other shows a note on its test page. Everything else: the last change wins (Pine, Dec 23) |

Phone pictures of this map: project files, `vietnamese-dmv/review/state-diagram/`.
