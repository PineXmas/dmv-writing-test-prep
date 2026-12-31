# Neater boxes, and one shared "Loại câu hỏi" filter

**Status: approved by Pine on Dec 31, 2026 ("Yes, build 1.35.0"). Going live needs its own yes. One release, 1.35.0, on top of 1.34.1.**

Pictures: project files, `vietnamese-dmv/review/boxes-and-filter/`, listed in its `FLOW.md`; what changed after Pine's answers is in `round2/`.

## Goal
Every box looks tidy in all three languages, by rules that also hold for future screens. Tự tạo đề and Câu hỏi share one filter, so its code and texts exist once.

## 1. Layout rules (now in [UI-UX](../UI-UX.md))
- **Two action buttons are a pair.** Each is at least 48 px high and 64 px wide. Side by side they have the same width and fill the row, the main one on the right. If either label doesn't fit its half on one line, both take the full width, stacked, the main one on top. The width of the text decides, never the language.
- **Space shows what belongs together.** 8 px inside a group; 24 px above the action buttons. A box with several groups has a thin line between them.
- **Same edges.** In a box, everything starts at the same left edge, and buttons, rows of choices and lines end at the same right edge.
- **No choice left alone.** A joined row of choices that doesn't fit breaks into balanced rows (3 + 2), never 4 + 1. Loose chips wrap as they come.
- **Only the action is solid green; pale green with a green edge means chosen.** Kept as they are: the question's road sign (solid green with a white inner edge, not a button), the right answer (pale green, always with a ✓), and an answer picked while answers are hidden (blue, so it never looks right).
- **In a box taller than the screen, the action buttons stay in view** at its bottom, under a thin line.
- **Nothing jumps.** Choosing something never changes the size or order of the action buttons.

A script can measure all of them, so they become one automatic test on every page and box, in every language, at 320, 360, 384, 412 and 1280 px: same width and edges, stacked with the main one on top, at least 24 px above, no row with a single choice, no chosen option in the action's green, action buttons inside the screen, same size and order before and after a choice. Whether a screen looks good as a whole stays for Pine and pictures.

### Every green in the app, checked against the rule
| Green | Where | Verdict |
|---|---|---|
| Solid | Start buttons, "Câu tiếp theo", "Làm đề khác", main button in each box | fine: the action |
| Solid | A chosen option today (topics, counts, Tự kiểm tra, theme, language) | **clash**: looks like the action. Becomes pale green |
| Solid | The question's road sign on the test page | fine: not a button, white inner edge |
| Solid, small | ✓ badge of the right answer, green dot (Ít sai), progress bar | fine: a mark, not a button |
| Pale with a green edge | "Hiện toàn bộ câu hỏi" today | **clash**: looks chosen. Becomes solid green |
| Pale with a green edge | The right answer | fine: always with a ✓, and never in a box |
| Pale, no edge | Topic pills in the filter | fine: they do show what is chosen |
| Pale, no edge, stronger | Language button in the header | fine: always in the same place, no edge (Pine, Dec 29) |
| Pale, no edge | Squares behind the icons on Luyện thi, hills | fine: a drawing |
| White with a green edge | A chosen chip on Câu hỏi, a chosen language on the language page | **clash**: a second look for "chosen". Both become pale green |
| White with a green edge | "Về mặc định" | fine once chips are pale: a quiet action |
| White with a green edge | An opened question, the open topic list | fine: a frame, not a choice |
| Green text | "→" lines, "Chọn", counts, tabs, links | fine |

## 2. Boxes and other screens
- The rules apply to all six boxes. All get the same width: 94% of the phone, at most 440 px.
- With the same width as a rule, "Dừng và chấm điểm" no longer fits beside "Làm tiếp" on a phone, so that box is stacked in every language and 64 px taller.
- The start button in Tự tạo đề says "Bắt đầu (20)" instead of "Bắt đầu (20 câu)". So the pair stays side by side in every language, also at 320 px. The line under Chọn số câu still says "20 trong 205 câu".
- Ôn câu yếu: 10, 20, 50 stand together, and Tất cả, Tự chọn stand together. One row where it fits, else two.
- **Found by measuring** 30 screens and states in three languages at five widths, light and dark, outside the boxes:
  - Result page: 24 px above its two buttons. In English and Spanish on phones, and in Vietnamese up to 360 px, a label takes two lines today, so the buttons stack. The green "Làm đề khác" moves to the right of "Làm lại câu sai" (on top when stacked), like the green button of every box (Pine, Dec 31).
  - "Xóa hết" and "Hủy" in Thống kê: same width, 24 px above.
  - The slow-network screen: 24 px above. On a computer its two buttons are unequal in English and run past the edge in Spanish today, so they stack there. It has its own small stylesheet, so the rule is written there once more.
  - Language page: the chosen language gets the pale green too (today only a green edge and a ✓).
  - Buttons under 48 px: Dừng (44), "Thống kê ›" (36), "‹ Luyện thi" on Thống kê and "Xóa thống kê" (47) become 48. The language and sun/moon buttons stay 44 px, because the header has no room.
  - Cài đặt: the language choice fits in Spanish at 320 px.
- **"Hiện toàn bộ câu hỏi" is solid green** (Pine), the one action on Câu hỏi while filtering.
- The special rules for "Bài thi đang mở ở nhiều tab" and for Spanish boxes on small phones go, because the general ones cover them. The two-column topic list in Spanish stays.

## 3. The shared filter
- Tự tạo đề loses its two checkboxes and gets "Loại câu hỏi", the same chips as Câu hỏi. Both get two new ones: "Có số cần nhớ" (58 questions) and "Xử lý tình huống" (56), which takes the place of "Hình tình huống".
- **"Xử lý tình huống"** (Pine: from the picture to the situation) finds questions where something is happening on the road or with your car right now, and you say what you do next or who goes first. The list, with the borderline ones: [xu-ly-tinh-huong.md](xu-ly-tinh-huong.md).
- **One picture icon.** The list, Ghi chú and the line under a picture all use the picture icon; the pencil stays only on "Chọn". "Hình chỉ để minh họa" and "Dựa theo mẫu chính thức" stay under the pictures. Ghi chú says just "Câu hỏi có hình".
- Order in both: Có hình, Thường gặp, Có số cần nhớ, Hay sai, Đề mẫu DMV, Xử lý tình huống. So they take two rows on a usual phone in Vietnamese; with "Có số cần nhớ" at the end they would take three.
- No chip chosen means all questions. Several chips narrow the list, together with the topics: Thường gặp + Có số cần nhớ gives 10 questions.
- "Hay sai" is gray with a short hint until there is a wrong answer, as on Câu hỏi. It means câu yếu, as everywhere.
- The box still opens on its defaults every time, and "Về mặc định" clears the chips too.

| Case | What happens |
|---|---|
| Nothing fits, such as Có hình + Có số cần nhớ | Today's line "Không có câu nào phù hợp…" and a gray Bắt đầu |
| Fewer questions than the chosen count | As today: the test takes what there is and says so |
| Làm đề khác after a test with Hay sai, and none is left | Tự tạo đề opens with that test's choices and says nothing fits (today only Ôn câu yếu needs this) |
| Stats change in another tab while the box is open | The box keeps its numbers, as Ôn câu yếu does; the test uses the latest stats |
| A test started in 1.34 with a checkbox on | Làm đề khác works the same after the update |

### Code: one place for each thing
- `src/js/kinds.js` (new): the six kinds, each with its key, label and check, and one function that says whether a question fits the chosen topics and kinds. Câu hỏi and `setups.js` both use it; their two own versions go.
- `kindPicker` in `question-view.js`, beside `topicPicker`: draws the chips, holds what is chosen, grays "Hay sai". Both pages call it, and the chips leave `index.html`.
- CSS: one rule for a pair of buttons, one for a chosen option.

### The mark in the bank
- `bank.json` gets `"situation": true` on those questions, beside `hot` and `number`. It holds for all languages. `bank.mjs` passes it to the page.
- The validator accepts only `true`, refuses it on a number question (they have their own chip), and prints the count. Its proof feeds both mistakes. Whether a question fits is for a person: the one-sentence test goes into QUESTIONS.

### "Thu gọn tất cả" and "Mở tất cả" (bug)
- Confirmed with a test in all three languages: with any search or filter on, "Thu gọn tất cả" leaves every topic open. A topic folded by hand opens again as soon as the list is drawn again, for example after a tap on "Xem đáp án". "Mở tất cả" is right: all questions listed, details closed.
- Cause: `draw()` in `questions.js` opens every topic while anything is filtered and ignores what is folded.
- Fix: "Thu gọn tất cả" always leaves only the topics. A new search or filter opens the topics with matches (Pine, Dec 23); after that, what is folded stays folded until the search or filter changes again. "Hiện toàn bộ câu hỏi" brings back the topics as they were before filtering.

### Saved data
- The saved settings already hold `common` and `nums`. They keep these names and get `img`, `weak`, `dmv` and `situation` beside them; a missing one means off. So old saves work with no conversion, and the format number stays 2, with a line in the format table.
- The other way is format 3. I advise against it: a tab still open on 1.34 couldn't read the new format, and answers given in that tab wouldn't be saved.

### Texts
| | Tiếng Việt | English | Español |
|---|---|---|---|
| New chip | Có số cần nhớ | With key number | Con números clave |
| New chip | Xử lý tình huống | Road situations | Situaciones de manejo |
| Ghi chú, picture icon | Câu hỏi có hình | Question with a picture | Pregunta con imagen |
| Start button | Bắt đầu (20) | Start (20) | Empezar (20) |
| Hint, nothing answered yet | "Hay sai" dùng được sau khi bạn làm bài. | "Often missed" works once you've answered some questions. | "Muchos errores" funciona después de contestar preguntas. |
| Hint, no wrong answer yet | Bạn chưa sai câu nào, nên "Hay sai" chưa dùng được. | You haven't missed any questions, so "Often missed" isn't available yet. | Todavía no tiene errores, así que "Muchos errores" no se puede usar. |
| Nothing fits | as today | No questions match. Add a topic or remove a choice. | Ninguna pregunta coincide. Agregue un tema o quite una opción. |

The texts of the two checkboxes go, and those of the pencil icon.

## 4. Rules that change in the docs
- **UI-UX:** the rules above; in Pieces, "chosen = green" becomes "chosen = pale green with a green edge".
- **BEHAVIOR:** Tự tạo đề has the Loại câu hỏi filter in place of the two "Chỉ câu…" boxes, and the last three cases above; Câu hỏi's list of kinds gets "Có số cần nhớ", and "Xử lý tình huống" in place of "Hình tình huống"; how topics fold while filtering; the format table gets the four new names.
- **QUESTIONS:** the one-sentence test for `situation`.

## 5. Checks that prove it's done
Automatic, in all three languages:
- **Layout:** the test in section 1.
- **One filter:** for every chip and every pair of chips, Câu hỏi and Tự tạo đề find the same questions, and the test holds only those. Same names, same order, same gray "Hay sai" in both.
- **Folding:** close all, open all and a topic folded by hand, with a search, with each kind of filter and with none, also after a redraw.
- **Each case in section 3**, with real tabs and a sample save from 1.34 with both checkboxes on.
- **Everything else:** all of today's tests; those that use the two checkboxes are rewritten for the chips.

Then pictures for Pine, and live only on Pine's word. No AI review.

## 6. Agreed by Pine (Dec 31)
Equal widths that fill the row, stacking when a label doesn't fit its half, at least 48 x 64 px; pale green for a chosen option, with no other use that could confuse; solid green "Hiện toàn bộ câu hỏi"; "Xử lý tình huống" in place of "Hình tình huống", with the list shown before it goes live; one picture icon; the folding bug fixed; "Làm đề khác" on the right on the result page.

## 7. Small choices: Claude's picks, seen by Pine
Pine had this list when saying to build, and named none of them. Each is built as picked.
1. **The list of 56 questions** for "Xử lý tình huống", with 3 borderline ones in and 16 out. Pick: as listed.
2. **Order of the chips**, with "Có số cần nhớ" third. Pick: yes, it saves a row.
3. **Buttons under 48 px** outside the boxes grow to 48; the two in the header stay 44. Pick: yes.
4. **Language page:** the chosen language is pale green too. Pick: yes.
5. **"Hiện toàn bộ câu hỏi"** brings back the topics as they were before filtering. Pick: yes.
6. **Space only** above the buttons in small boxes, no thin line. Pick: space only.
7. **Buttons stay in view** in Tự tạo đề. Pick: yes. At 384 x 720 px the box is 872 px high today and the phone shows 632 of it, so the buttons are hidden until you scroll.
8. **"Bắt đầu (20)"**, without "câu". Pick: yes.
9. **Title "Loại câu hỏi"** in Tự tạo đề, not "Chọn loại câu hỏi" like its neighbors. Pick: the same words as Câu hỏi.
10. **A chosen chip isn't wider** than before, so the others don't move. Pick: yes.
11. **The (i) on "Đề tự chọn"** still shows only the topics (Pine, Dec 22), not the kinds. Pick: leave it.
12. **All boxes the same width.** Pick: yes.
13. **Làm đề khác with no Hay sai left** opens the box. Pick: yes.
14. **Saved data** stays format 2. Pick: yes.

## 8. Version and usage
1.35.0. Usage of the build: $5 to $9. This is a low-confidence hypothesis, not a measured figure. It is more than the first guess ($4 to $7), because the situation mark, the folding fix and the screens outside the boxes came in. The tests run on GitHub for free.
