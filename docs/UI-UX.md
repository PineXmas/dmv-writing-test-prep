# UI/UX standards

Every UI change follows these rules. Pine set them (Dec 16, 2026); keep this file short and add to it when Pine adds a rule.
Every rule that a script can measure gets a test in `tests/page.spec.mjs` (testing rule: [PROTOCOL](PROTOCOL.md#testing)).

## Content and wording
- **Natural Vietnamese.** Write how a Vietnamese speaker would say it, never a word-by-word translation. Short labels, plain words.
- **Essentials first, details on tap.** Show the answer or action; put sources, explanations and options behind a tap (`details`).
- **Say what a link does.** A label names what you get, e.g. "Tài liệu tham khảo", not a list of nouns.
- **Natural Vietnamese in the question bank too.** Questions, choices and explanations read the way a Vietnamese driver would say them, not translated word by word from English ("nhường xe ngược chiều đang tới gần", not "đang đến gần đủ để gây nguy hiểm"). Keep the handbook meaning exactly. Log every wording change for Pine (example: [archive/wording-review-1.6.0.md](archive/wording-review-1.6.0.md)).
- **The right answer must not stand out.** The three choices are alike in length and style; a wrong choice is a believable mistake, not a joke. Check: the bank check fails if the right answer is more than 1.6× (and 15+ letters) longer than every wrong one.
- **No marketing words** in labels ("như thật", "tuyệt vời"). The button says what it is: "Thi thử".
- **Naming the handbook (Pine, Dec 17 2026).** The DMV's own Vietnamese name is "Sổ tay hướng dẫn lái xe": use it wherever there's room (headings, reference box, page title and description, README). Where space is tight (buttons, chips, short labels) use "sổ tay lái xe". Never a bare "sổ tay". Checked by a test.

## Layout (mobile first, ~390 px wide)
- **No cramped tables on phones.** Long text never sits in a narrow table column. Use card rows: number + full text on top, small stats line below. Check: list text keeps at least 55% of the screen width.
- **No sideways scrolling** at any width.
- **Tap targets at least 44 px** high.
- **One main action per screen**, visually strongest; secondary actions quieter.
- A question never looks like one of its choices: the question text is bold, the choices sit in their own boxes under a small caption ("Chọn một đáp án" / "Các lựa chọn"). Checked by a test.
- Groups look like groups: a topic heading is bold, and its questions sit inside a bordered section under it. In the full list, a topic starts with a divider line (name and count), with no collapsing. Checked by tests.
- Confirm a step that ends or throws away work with a regular dialog (title as a question, what happens, "keep going" and "do it" buttons), never a hidden second tap.

## Look (from 1.9.0)
- Borrowed from California freeway guide signs: sign green (`--sign`) with a white inner edge marks the one main action and the question during a test; everything else stays quiet, as rows in one bordered list.
- Fonts are stored in the site (`src/fonts/`, SIL Open Font License): **Overpass** for headings, **Be Vietnam Pro** for text, drawn for Vietnamese marks. Never load fonts or anything else from another site: a test checks that no request leaves the page.
- Tags (topic, "Thường gặp") sit right-aligned above the question, never inside the green box.
- A question the handbook doesn't cover is labeled "Ngoài sổ tay lái xe" wherever it is listed, says so in its reference box, and is never put in a test. Checked by a test.
- A setting's reset ("Về mặc định") sits at the right end of its section header and shows only when something differs from the default.
- A choice that changes what a test is (like the age group for Thi thử) is made in the short check before it starts, never by a tap on the home screen that could start the wrong test.

## Visual cues
- **Sparse icons**: only for main actions, sections and often-used controls.
- **Opened items read as their own card.** When several questions are open, each has an accent edge, a tinted header that stays in view while you scroll it, and a clear gap before the next. Check: test "opened questions in the bank read as separate cards".
- **Legends are visible.** Any colour or symbol code (status dots, image marks) is explained on the same screen without opening a menu.
- **Colour never carries meaning alone**: pair it with a word, icon or position.
- **Dark mode** must look right; use the CSS colour variables, never fixed colours for text or backgrounds.

## Pictures
- **Self-drawn pictures follow an official figure** (CA handbook, or federal MUTCD for signs). Invent nothing. If no official figure is found, keep the current picture and list it for Pine; never drop it on your own. Pine may choose to drop one when nothing shows the real DMV test uses a picture for that question (done for #95, Dec 17 2026). Which scenes are checked: [STATE](STATE.md).
- **Labels never cover the thing they label** (e.g. "Bạn" beside the car, not on it), and no text runs past the picture's edge. Checked by tests.

## Settings and structure
- **Settings live under the gear** in the header (Cài đặt), not inside content tabs. New settings go there.
- **Tabs are for content**: Luyện thi, Câu hỏi, Thống kê, Nguồn.
- **Question numbers** (#59) show in the bank, stats and result review so people can talk about a question, and never during a test.
- Long grouped lists (like topics in Câu hỏi) collapse: one tap on the whole heading (at least 44 px tall) opens or closes it, the heading shows an arrow and the item count, and a search or filter opens every group with a match.
