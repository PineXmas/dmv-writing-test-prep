# One look: the same thing looks and works the same everywhere

**Status: approved by Pine on Jan 1, 2027** ("All the pictures show with new solution is good … B: new option 1"), and built as 1.35.2 on top of 1.35.1. The arrows (section 4) and the sources (section 2) were settled the same evening. Going live needs its own yes.

Pictures: project files, `vietnamese-dmv/review/1.35.2/`, sheets A to E. The 10 numbers are those of the list Pine answered on Jan 1, 2027.

## Goal
Pine, Jan 1: things with the same purpose come from one shared place, so one change shows everywhere. They are joined only when it is "exactly same situation, use cases" (Pine, Dec 28).

## 1. The rules

| # | Rule | Pine | One shared place | Proof |
|---|---|---|---|---|
| 1 | The second tap of a double tap never answers a box that the first tap opened. New for "Bắt đầu bài mới" | do it if it is common; it is for steps that can't be undone | one guard in `dom.js` for every box that `openBox` opens; `onFirstTap(button, f)` for the buttons outside a box (answers, Làm lại câu sai, Làm đề khác) | double tap on all five ways to start, at 320 to 1280 px: the unfinished test is still there and the box is open |
| 2 | A tap outside closes what is open, like its "Đóng" ("Làm tiếp" in "Dừng bài thi?"). Not Tự tạo đề (the choices would be lost), not "Bài thi đang mở ở nhiều tab" and not the slow-network screen (they need a choice) | ok, everywhere | one listener in `dom.js`; only the two named boxes carry `data-keep` in `index.html` | every box: outside closes it and changes nothing; the two stay; see "Taps that must not close" |
| 3 | The phone's Back closes only what is open: a box, the language list, the topic bubble of "Đề tự chọn" | yes, with the pictures | `listUnder(button, list)` in `dom.js`: open, close, tap outside, Esc. `nav.js` calls `closeTop()` for boxes and lists alike | Back with each one open: it closes, same page, same question; the next Back leaves |
| 4 | "Nguồn câu hỏi" and "Về bộ câu hỏi" become one section (A). Every question that opens has a small arrow at the right, down when closed, up when open (D) | combine them, nice groups | one CSS rule for all arrows: class `opens` on a heading, `arrows` on a list of questions | every question row on both pages has it; text width |
| 5 | "‹ Luyện thi" has one look: green, top left, on every page entered from Luyện thi (B) | follow the standards, everywhere applicable | the one button `#h-back`; a page that says `inner` in `nav.js` gets it. The second button on Thống kê goes | same place, color, size and font on every such page; absent on the tab pages |
| 6 | A page you enter has its title on top, in one style. The three tab pages have none, because the lit tab names them (C) | asked if it is consistent; it isn't today | `.ptitle`, filled by `nav.js` from the page's `title` | one visible title, same place, on each entered page; none on tab pages |
| 7 | A box that asks before a step has a question as its title; the line under it says what happens | yes, consistent | n/a: each box has its own text | title of the three ask boxes ends with "?" |
| 8 | The left button that only closes is "Đóng" | yes, with the pictures | `common.cancel` | no box has another word for it |
| 9 | "Bắt đầu" in Thi thử too | ok | `common.start` | the three boxes use it |
| 10 | "Câu yếu" everywhere | ok, same term everywhere | one label per number, for Tiến độ and Thống kê | both pages show the same words and numbers |

### Taps that must not close (number 2)
- The second tap of the double tap that opened the box: it often lands outside it.
- A press that starts inside the box and ends outside, such as selecting text.

"Nhiều tab" and Tự tạo đề still close with Esc or the phone's Back, as today.

### Limit of number 3
On the first page of a visit there is no earlier page in the app to go back to. A browser that hands the phone's Back to open boxes closes a box there by itself ([dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)); the two small lists need [`CloseWatcher`](https://developer.mozilla.org/en-US/docs/Web/API/CloseWatcher) for it, which older phones don't have. The app uses it where it exists; a test proves that an open list asks for it, and that without it Back leaves the app from the first page, as before. The Back of a real Android phone can't be pressed by the tests.

## 2. A: "Về bộ câu hỏi"
To read, nothing to fold. Groups with a thin line between them, as in the boxes:
1. **Tổng quan:** five numbers, drawn like those of Thống kê (`numberBoxes`): 205 câu hỏi, 14 chủ đề, 43 có hình, 51 đề mẫu DMV, 54 thường gặp; under them, what "Thường gặp" means.
2. **Nguồn câu hỏi:** name at the left, number of questions at the right edge, most first. "Tài liệu của DMV" (6) and "Bộ đề cộng đồng" (7). What a source is stands on a small line under its name. Links stay.
3. **Hình vẽ:** today's text.

Pine, Jan 1, evening: "check sources, remove ones we don't use anymore. About DMV sample tests, if the same in all 3 languages, then use the English as the reference ones", and check the page for what is no longer valid. So the group "Đáp án" went (the handbook's own line says it), the Quizlet set without a question went, and the four sample tests stand by their English versions.

No fact is lost: the sentence "Câu hỏi dựa trên…" is now the two groups of sources. New: "Một câu có thể có ở nhiều nguồn.", because the numbers add up to more than 205. The section is about 1,250 px high at 384 px, and the whole page about 450 px longer than today with "Về bộ câu hỏi" folded.

In the data each source has a `name` and, where needed, `about`; the group is a fact (`dmvSources` in `bank.json`), the words are per language. The names under the numbers are the ones of the filter on Câu hỏi.

## 3. B and C: the top of a page you enter
- The top of today's test page becomes the top of all of them: "‹ Luyện thi", language, sun/moon; the title under it. The app's own title shows on the tab pages only. Measured in the mockup: button 28 px and title 76 px from the top on all of them.
- **Test:** nothing changes; its name is the title. **Result:** the test's name moves out of the white box to the title, so it stays where it was during the test. **Thống kê:** gets its title and the green button. **Số cần nhớ:** loses the title in its box.
- Title: Overpass 800, 1.45 rem, as the test's name today. In Spanish at 320 px "Configuración e información" takes two lines.
- The button gets 44 px of height (36 today).
- On a computer the button stays under the tab row, as on the test page today, with the title under it.
- Screen readers: the tab pages keep a title that only they hear.
- **Cài đặt:** with the button (Pine, Jan 1: option 1; replaces "none" of Dec 21).

What the guides say (read Jan 1, 2027):
- Android: the Up button stands in the bar at the top and is missing only on the start page ([Principles of navigation](https://developer.android.com/guide/navigation/principles)).
- Material: the back arrow is the leading button; the headline can describe the current page, and a long one may take two lines in the taller bars ([App bars](https://m3.material.io/components/app-bars/guidelines)).
- Apple: the back control is at the far leading edge, followed by the title; make a custom Back "consistently … throughout your app"; where a title "seems redundant", leave it out ([Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)). The label of Back can name the page it leads to ([WWDC22](https://developer.apple.com/videos/play/wwdc2022/10001/)).

Apple now prefers the bare symbol "‹"; ours keeps the page's name beside it, as today.

## 4. D: the arrows
Pine, Jan 1: "will doing so make the page look busy or not?" So the arrow became quieter: 6 px instead of 8, a thinner line, a lighter gray that still has 3:1 on the card in light and dark. Pine picked the quiet one, and one shared arrow for all headings that open: they had five different ones.

To keep room for the question, the gaps in the row get 2 px smaller and the number's column a little narrower. The text has 60% of the screen at 384 px (63% before) and 55% at 320 px (55% before; the first drawing had 51%).

## 5. Words
| | Vietnamese | English | Spanish |
|---|---|---|---|
| 7, title | Bỏ bài đang làm? | Discard your test? | ¿Descartar el examen? |
| 7, text | Bài "{name}" đã làm {i}/{n} câu sẽ bị bỏ để bắt đầu bài mới. | "{name}" ({i} of {n} answered) will be discarded to start a new one. | Se descartará "{name}" ({i} de {n} contestadas) para empezar uno nuevo. |
| 8 | Đóng | Cancel | Cancelar |
| 9 | Bắt đầu | Start | Empezar |
| 10 | câu yếu | weak spots | para repasar |
| Tiến độ and Thống kê, tried | câu đã làm | answered | contestadas |
| A, groups | Tổng quan · Nguồn câu hỏi · Hình vẽ | Overview · Question sources · Pictures | Resumen · Fuentes de las preguntas · Imágenes |
| A, sources | Tài liệu của DMV · Bộ đề cộng đồng | DMV materials · Community sets | Materiales del DMV · Series de la comunidad |
| A, new line | Một câu có thể có ở nhiều nguồn. | A question can come from several sources. | Una pregunta puede venir de varias fuentes. |

### Texts that exist more than once today
Searched all labels. Joined, because they name the same thing:
- câu yếu, câu đã làm, trả lời đúng (Tiến độ and Thống kê); Bắt đầu (`exam.start`); Quay lại (`busy.back`)
- the name of Thi thử (three copies), Ôn câu yếu and Tự tạo đề (two each): the button, its box and the test
- "‹ Luyện thi" and "Thống kê ›": the page's name plus the arrow, so renaming a page is one change
- "Tất cả" for topics, on Câu hỏi and in Tự tạo đề
- "Tổng quan", on Thống kê and here

Not joined, because they only look alike: Đóng of a question and Đóng of a note (Cancel and Close in English), "Số câu" as a sort and as an amount, "Tất cả" for topics and for questions (Todos and Todas in Spanish), "Chọn chủ đề" of the filter and of Tự tạo đề.

`check-code.mjs` gets one more check: two labels with the same text in all three languages stop the build, unless they are on a short list with the reason. So a second copy can't come back unseen.

## 6. Rulebook lines that changed
- **BEHAVIOR, Luyện thi:** "asks once…" gets the new words; "Quay lại" becomes "Đóng".
- **BEHAVIOR, Moving between pages:** numbers 1, 2 and 3; the map: Quay lại → Đóng, and Cài đặt → Luyện thi.
- **BEHAVIOR, Thống kê:** "câu đang yếu" → "câu yếu". **Cài đặt:** the merged section.
- **UI-UX:** back button, titles, arrow; the result page's name; "one shared place" as a rule.

## 7. Small choices (Claude's picks, for Pine)
1. The result page's name moves to the title. Otherwise it is the only entered page with no title on top.
2. In "Về bộ câu hỏi" everything is open, so the page is longer.
3. DMV sources first, then the community ones; in each group most questions first.
4. "Sổ tay lái xe" is listed under DMV's materials.
5. At 320 px the cards on Câu hỏi are a little wider than elsewhere, so that the question keeps 55% of the width beside the arrow.
6. Topics on Câu hỏi keep their arrow at the left: they are headings, not questions.
7. Thống kê still lights the Luyện thi tab; test, result and Cài đặt light none (Pine, Dec 21).
8. A tap outside "Dừng bài thi?" means "Làm tiếp".

## 8. Settled by Pine, Jan 1, 2027
"‹ Luyện thi" on Cài đặt: yes. Back closes only the list: yes. "Đóng" in "Bỏ bài đang làm?": yes. In the evening: no new question for the English parallel parking one ("no, just 205"), and "thường là 36 câu" in "Bài thi thật".

## 9. Steps of the build
Labels and shared functions first (no visible change but the words), then boxes and lists, then the page tops, then "Về bộ câu hỏi" and the arrows; tests with each step, then pictures in three languages at 320, 384 and 1280 px, light and dark. The code review has its own release.
