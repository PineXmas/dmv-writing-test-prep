# Redesign and plan agreements, Dec 19-21 2026 (archived Dec 22)

Moved out of STATE.md. The live design is described in [UI-UX](../UI-UX.md#pages-live-design-1191) and [BEHAVIOR](../BEHAVIOR.md).

## Agreed with Pine (Dec 19, 2026)
Pine's rule: agreements are written here first, then discussed. Items marked *pending* are proposals Pine hasn't confirmed.
- **Plan, in order:** (1) all 4 DMV Vietnamese sample tests in the bank (done, 1.13.0); (2) new questions from the survey and coverage gaps, handbook as judge (done, 1.14.0; 3 sign questions wait on official figures: no U-turn, no left turn, steep hill); (3) Thường gặp rule (done); (4) Số cần nhớ; (5) renumber once, after content is done; (6) layout redesign, mockups first.
- **Thường gặp:** a question is in a current DMV sample test, or the DMV 2014 booklet (DL 5S), or in 2+ Quizlet sets shared by real test takers. Other practice sites don't count. Stored as `hot`, enforced by the bank check.
- **Quizlet survey:** California only, any language; match by the rule tested, not the wording; the handbook decides; never reopen a set already seen (list in project files); quit a set early once it's clearly not useful; check ratings on the set page; results stay in project files, not the repo.
- **Wording:** missing an exit or turn = "lỡ (huốt)"; missing a step = "lỡ" or "quên". Handbook name rule unchanged.
- **Số cần nhớ:** a table of every number, grouped by topic; each row maps 1:1 to the question that asks it (`fact`, enforced by the bank check); a preset of 20 random number questions.
- **Redesign spec (Pine, Dec 19 2:35 PM), mockups only until Pine approves:**
  - 3 bottom tabs: Luyện thi, Câu hỏi, Số cần nhớ. Top right: a theme icon and an info icon (info opens the old Nguồn page).
  - Header: subtitle "Hạng C, ..." sits right under the title as one group.
  - Luyện thi presets, in order, no subtitles (details live in each dialog): Làm tiếp bài đang dở (only when a test is unfinished; tap resumes); Làm 20 câu ngẫu nhiên (primary; all topics; answer after each; no dialog); Làm 20 câu số cần nhớ (no dialog); Thi thử (36, dialog as now); Ôn câu yếu (dialog: 10 / 20 / 40 / Tất cả (N), each only if enough red/orange questions); Tự tạo đề (dialog like Tùy chỉnh đề, plus a Số cần nhớ checkbox).
  - Tapping any preset while a test is unfinished: confirm first ("Bạn đang làm dở một bài" / "Bỏ bài đó để bắt đầu bài mới?" / "Bắt đầu bài mới" / "Quay lại"), then that preset's own dialog.
  - Test page is its own page: test name at top, progress dots, an emphasized Stop, theme icon top right, then question, choices, Next, and the 3 tabs. Progress is always saved.
  - *Pending:* sun/moon icon for the theme (a light bulb reads as "tips"); Thống kê becomes a short progress box on Luyện thi with a link to the full view; settings and version live in the info page; the old test is only dropped when the new one actually starts.
- **Redesign round 2 (Pine, Dec 19 4:45 PM), on top of the spec above** (mockups built Dec 20, project files review/redesign/round2):
  - Header: top right holds only the theme icon, bigger to match the title block. A gear (replaces info) sits next to the title block. Fonts balanced across screens; the 3 tabs centered and evenly spaced.
  - Số cần nhớ gets an icon other than "#" (options shown). Theme icon: Pine asked bulb vs sun/moon (both shown).
  - Luyện thi: more space between the header and "Làm 20 câu ngẫu nhiên"; resume row laid out like the main button (text left, icon right), colors as now; progress box titled just "Tiến độ", at the bottom of the page.
  - Test page: no tab highlighted (it's its own page; Luyện thi tab leaves it, progress is saved on every change). Order: test name + theme icon / "Câu x/y" + Dừng / progress / question with an (i) that shows its tags (hidden by default) / choices / answer and reference / floating "Câu tiếp theo" / 3 tabs.
  - Ôn câu yếu: 10, 20, 50, Tất cả, Tự chọn (type a number); unavailable ones greyed out; no red/orange text.
  - Tự tạo đề: topics in columns to make the dialog shorter.
  - Result: tidy top box, two buttons side by side and equal, question numbers in the list.
  - Agreed (Pine, Dec 19 4:49 PM): sun/moon theme icon; "123" icon for Số cần nhớ; gear right after the title block; 2 topic columns (1-column shown for comparison); floating button keeps the bottom room it already has. Dots up to 40 (2 rows), thin colored bar above 40: Pine asked to see it (round 2 F07, F18).
- **Redesign round 3 (Pine, Dec 19 5:47-5:53 PM, typed + voice):**
  - Gear next to the title looks bad: show other ways to reach settings, Pine picks.
  - Test page: test name more noticeable; clear space between 3 blocks (top, question, choices + answer).
  - "Tiến độ" box smaller and less noticeable; tighter around the stats link ("Thống kê" is enough); tight but still easy to read. Fonts stay.
  - Ôn câu yếu: "Tất cả (N)" with the real count.
  - Question tags button: bottom right of the question box, tag icon instead of (i).
  - Resume row: "Làm tiếp bài dang dở", a subtle highlight so it ranks second after "Làm 20 câu ngẫu nhiên"; the rest stay plain.
  - Keep as is: F07 (dots), F08 (2-column topics), F17b (own number), F18 (bar). Result: keep the top box's content and two buttons; find a more creative layout for the rest. Result list: "Câu sai (N)" open and "Câu đúng (N)" folded, same style, tap to open.
  - Theme icon: sun/moon, final (Pine, Dec 19 6:07 PM).
- **Redesign round 4 (Pine, Dec 19 6:43 PM)** (mockups in project files review/redesign/round4; English handbook link removed, pending Pine's OK):
  - Settings = option B, with changes: the row sits above "Tiến độ", label "Cài đặt & Thông tin", a better icon (options shown, Pine picks).
  - Question tag chips: clear contrast with the page background (light and dark).
  - Result: text block left, ring right. Text: test name / "Cần đúng X/Y câu" / space / the result, emphasized, bottom left. Show pass and fail. Balanced, not much empty space.
  - Settings page: the English online handbook link looks out of place; rearrange or remove.
  - Round 5 (Pine, Dec 19 7:05 PM): the settings row goes back below "Tiến độ"; more icon choices (6 shown: gear, sliders, i, three dots, three lines, wrench). Pine picked the gear (Dec 19 8:10 PM); the row's position is still open.
  - Settings placement (Pine, Dec 19 8:46 PM): P2, a small footer line at the bottom of Luyện thi, "⚙ Cài đặt & Thông tin · Phiên bản x" (round 6 mockups).
- **1.15.0 last tweaks (Pine, Dec 19 10:42 PM to 11:02 PM):** test page top (down to the dots) stays put with a soft edge when scrolled; less space under the footer line; Tự tạo đề topics in 3 columns at normal text size, "Tất cả" same size and bold, titles "Chọn chủ đề" / "Chọn số câu" / "Chọn cách hiện đáp án", counts that don't fit greyed out, "khớp" dropped. Pine's wording (Dec 19 11:17 PM): none fit "...bỏ bớt dấu chọn (check box).", Tất cả "Đề sẽ có X câu.", too few "Không đủ số câu yêu cầu, đề sẽ chỉ có X câu.", both result lines bold; keep the name "Quan sát & khoảng cách". Result lines in style A (green, arrow), Pine's pick; shipped in 1.15.0. Confirmed by Pine (Dec 20 9:45 AM): "Có N câu phù hợp." and the full stops at the ends of Pine's lines.


## Notes from Dec 20-21
- **Question bank is done** (Pine, Dec 20 11:04 AM): no more Quizlet reading. Pine approved #20, #21, #55 with their wording for #55's answer.

- **DUI wording** (Pine, Dec 20 1:11 PM): first mention in each question is "DUI (lái xe dưới ảnh hưởng của rượu bia, ma túy hoặc thuốc)", plain "DUI" after. #198 keeps its long right answer (only exception in the length check).

- **Dec 21 (Pine), on the branch for review:** desktop tabs as an underlined row lined up with the page (option A); Cài đặt & Thông tin is its own page (title, no back button, no tab marked); test settings are fixed when a Luyện thi choice starts a test and kept across reloads, Làm lại câu sai never changes them, Làm đề khác reruns them; "‹ Luyện thi" on the test page keeps the test, on the result page ends the session; a 5-second note "Bài thi đã được lưu…" when a test is left; Câu hỏi: one list by topic (each opens and closes, Mở/Thu gọn tất cả), filter groups Chủ đề (folded) / Sắp xếp theo / Loại câu hỏi, only Số câu keeps topic groups, Sai nhiều nhất and Hay sai greyed with a hint until there is a wrong answer, a titled Ghi chú, a "Đang lọc" bar with Hiện toàn bộ câu hỏi. Flow tests in tests/flows.spec.mjs.

- **Dec 21 later (Pine), branch only:** test page top in 3 rows ("‹ Luyện thi" + sun/moon; test name + Dừng spanning two rows; Câu x/y). Test names from a fixed short list: 20 câu ngẫu nhiên, 20 câu số cần nhớ, Thi thử, Làm câu sai, Đề tự chọn (with an (i) that shows its settings), Ôn X câu yếu (Pine OK'd). Làm tiếp keeps the saved test's name. Note text is always "Bài thi đã được lưu. Vào mục Luyện thi để làm tiếp." Result page lights no tab. Câu hỏi: filter groups are a title over a control; Chủ đề shows the chosen names and opens to at most 3 rows that scroll; Sắp xếp theo is a dropdown; Mở/Thu gọn tất cả are icon buttons; the "Đang lọc" bar sits under the white block, above the count row. "Làm tiếp bài dang dở" glows slowly (off when the phone asks for less motion).

- **Dec 21 (Pine), B10/B02/B04:** Đề tự chọn (i) is a small popup that closes on a tap elsewhere; Chủ đề shows the chosen topics as chips ("đã chọn N", scroll after 3 rows, "Chọn" to change); one count bar: plain with no filter, green with "Đang lọc: x/206 câu" and "Hiện toàn bộ câu hỏi" while filtering, open/close-all icons in its first row; a sort alone keeps the plain bar.

