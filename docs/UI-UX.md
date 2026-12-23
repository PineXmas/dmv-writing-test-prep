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
- Groups look like groups: a topic heading is bold, and its questions sit inside a bordered section under it. Checked by tests.
- Confirm a step that ends or throws away work with a regular dialog (title as a question, what happens, "keep going" and "do it" buttons), never a hidden second tap.

## Look (from 1.9.0)
- Borrowed from California freeway guide signs: sign green (`--sign`) with a white inner edge marks the one main action and the question during a test; everything else stays quiet, as rows in one bordered list.
- Fonts are stored in the site (`src/fonts/`, SIL Open Font License): **Overpass** for headings, **Be Vietnam Pro** for text, drawn for Vietnamese marks. Never load fonts or anything else from another site: a test checks that no request leaves the page.
- A question's tags (topic, "Thường gặp") stay hidden behind a tag icon at the bottom right of the question, never inside the green box. Tag chips are white with a border, so they stand out from the page in light and dark.
- Selection chips (pills) are one style everywhere: same size in a grid, chosen = green fill; "Tất cả" is the same size, in bold.
- A line that gives a result (how many questions fit, what the test will have) starts with a green "→", not bold, so it never looks like a section title.
- A setting's reset ("Về mặc định") sits at the right end of its section header and shows only when something differs from the default.
- A choice that changes what a test is (like the age group for Thi thử) is made in the short check before it starts, never by a tap on the home screen that could start the wrong test.

## Style standard (shared styles, T-012, Dec 22)
Use these; don't invent a new size or colour for one screen. All live in `src/index.html` `<style>`.
- **Colours** are CSS variables with a light and a dark value (`light-dark()`): `--bg` page, `--surface` cards and boxes, `--soft` quiet fills, `--line` borders, `--ink` text, `--mute` secondary text, `--signtx` green for text, links and icons (lighter in dark mode so it reads at 4.5:1 or better, review item 24), `--sign` the freeway-sign green (main action, the question box, the lit tab), `--ok`/`--okbg` right, `--bad`/`--badbg` wrong, `--warn` road-sign yellow, `--focus` keyboard ring. Never a fixed colour for text or backgrounds.
- **Theme A "Biển xa lộ" (Pine, Dec 22):** guide-sign green (`--sign`) with a white inner edge on the main button and the question; reflective yellow (`--warn`) only as an edge or glow, never for text; asphalt (`--road`) with a dashed white centre line (`--stripe`) for progress bars; dark mode is asphalt grey, not black. Road signs drawn only from official figures. Decided with Pine (Dec 22): "Làm tiếp bài dang dở" keeps its slow breathing glow, in yellow; the lane look is only for progress bars (Tiến độ, the bar on tests over 40 questions), not the Thống kê wrong-rate bars; corners stay 12px; the current question in the lane bar is white.
- **Type:** Overpass (`--cond`) for headings, test names and big numbers; Be Vietnam Pro for everything else. Body 1rem; secondary text .88rem; small notes .8rem; nothing under .74rem.
- **Corners:** 12px cards, choices and list rows; 10px buttons; 14px boxes (dialogs); 999px pills (filter chips, the toast's ×); 50% round icon buttons.
- **Spacing:** steps of 4px (4, 6, 8, 10, 12, 14). 8px between items in a group, 12–14px inside cards.
- **Tap size:** 48px main buttons, 44px other buttons and rows, 36–40px chips; never under 36px.
- **Pieces:** `.btn` (white, line border), `.btn.primary` (sign green, white text, one per screen), `.btn.quiet` (no border, muted); `.opt` answer choice (letter key + text, green or red when answered); `.fchips`/`.tchips` pills (chosen = green fill or green border); `dialog.ask` boxes (title as a question, then the buttons, main one on the right); `.toast` (dark, bottom centre, × to close).
- **One rule per piece.** A selector is written once; a later rule for the same selector is allowed only inside a screen-size (`@media`) or state block, or where it must come after a related rule. 16 such base-plus-override pairs remain on purpose (`nav.tabs`, `.opt`, `.seg button`, `.qtop`, …); merging them changed the desktop layout in the screenshot compare.

## Visual cues
- **Sparse icons**: only for main actions, sections and often-used controls.
- **Opened items read as their own card.** When several questions are open, each has an accent edge, a tinted header that stays in view while you scroll it, and a clear gap before the next. Check: test "opened questions in the bank read as separate cards".
- **Legends are visible.** Any colour or symbol code (status dots, image marks) is explained on the same screen without opening a menu.
- **Colour never carries meaning alone**: pair it with a word, icon or position.
- **Dark mode** must look right; use the CSS colour variables, never fixed colours for text or backgrounds.

## Pictures
- **Self-drawn pictures follow an official figure** (CA handbook, or federal MUTCD for signs). Invent nothing. If no official figure is found, keep the current picture and list it for Pine; never drop it on your own. Pine may choose to drop one when nothing shows the real DMV test uses a picture for that question (done for #101, Dec 17 2026). Which scenes are checked: [STATE](STATE.md).
- **Labels never cover the thing they label** (e.g. "Bạn" beside the car, not on it), and no text runs past the picture's edge. Checked by tests.

## Pages (live design, 1.24.1)
- **Header:** title with "Hạng C, …" right under it as one group; sun/moon theme icon alone at the top right.
- **3 tabs:** Luyện thi, Câu hỏi, Số cần nhớ ("123" icon). Phone: bottom bar, centred. Desktop (760 px+): one underlined row lined up with the page.
- **A tab always opens its own page.** The test, result and "Cài đặt & Thông tin" pages are pages of their own: no tab is lit there, and they have no back button except "‹ Luyện thi" on test and result.
- **Settings:** the footer line "Cài đặt & Thông tin · Phiên bản x.y.z" at the very bottom of Luyện thi (gear icon). The page has a heading, no back button. New settings go there.
- **Luyện thi:** preset rows, no subtitles (details live in each one's dialog), in this order: Làm 20 câu ngẫu nhiên (strongest, starts at once), Làm tiếp bài dang dở (only with an unfinished test; soft breathing glow, off with reduced motion), then the other four in a 2x2 grid: Làm 20 câu số cần nhớ (starts at once), Thi thử (short check first), Ôn câu yếu (10 / 20 / 50 / Tất cả (N) / Tự chọn; unavailable ones greyed, no explanation), Tự tạo đề (dialog: "Chọn chủ đề" in 3 columns, "Chọn số câu", "Chọn cách hiện đáp án"). Then "Tiến độ" (one line with a small progress ring and "x/206 câu", folded on phones; open in a right-hand column on desktop; "Thống kê" inside), then the settings line.
- **Starting a test while one is unfinished** asks first: "Bạn đang làm dở một bài" / "Bỏ bài đó để bắt đầu bài mới?" / "Bắt đầu bài mới" · "Quay lại".
- **Test page top (stays put while the rest scrolls, soft edge under it):** row 1 "‹ Luyện thi" and sun/moon (on desktop "‹ Luyện thi" sits under the tab row instead); row 2 test name (bold) and Dừng spanning rows 2–3; row 3 "Câu x/y"; then progress marks: up to 40 questions a dark signal strip with one lamp per question (glowing green = right, red = wrong, warm white = answered while answers are hidden, a bigger yellow lamp = the question on screen; 2 rows at most, no legend line, the strip dark in light mode too; Pine picked D and OK'd these, Dec 22), over 40 the lane bar. Then the question, the choices, the result and reference, and a floating "Câu tiếp theo".
- **Test names are fixed** so they stay short: "20 câu ngẫu nhiên", "20 câu số cần nhớ", "Thi thử", "Ôn X câu yếu", "Đề tự chọn" (with an (i) that shows its settings in a small popup closing on any tap outside; it shows only the chosen topics, as pills), "Làm câu sai".
- **Leaving an unfinished test** keeps it and shows a toast, always the same words: "Bài thi đã được lưu. Vào mục Luyện thi để làm tiếp." It has an ×, closes itself after 4 seconds, and never blocks a tap. Only "Làm tiếp bài dang dở" brings the test back.
- **Result:** text on the left (test name / "Cần đúng X/Y câu" / big Đạt or Chưa đạt), score ring on the right; buttons "Làm lại câu sai" and "Làm đề khác" side by side; then "Câu sai (N)" open and "Câu đúng (N)" folded, with question numbers. A test's settings are fixed when it starts from Luyện thi: retrying wrong ones never changes them, and "Làm đề khác" always reuses them.
- **Colour is never the only sign (Pine, Dec 22):** signal-strip lamps carry a drawn white ✓ or ✕ with a soft shadow, set into the lamp (an SVG, not a text symbol; white is Pine's pick); question levels have shapes: ring chưa làm, circle ít sai, triangle sai đôi khi, square hay sai. The lane bar over 40 stays colour only (Pine).
- **Câu hỏi:** top block with search, Lọc and the "Ghi chú" legend, folded to one line whose dots and icons sit by the arrow; a tap opens it (Pine's call, Dec 22, the one exception to visible legends; icons only on questions). Filter groups with titles: Chủ đề (chosen topics as chips across the full width, up to 3 rows then scroll; a flat green "✎ Chọn" at the right of the title line), Sắp xếp theo (dropdown; only "Số câu" keeps topic groups, other sorts give one flat list), Loại câu hỏi. "Sai nhiều nhất" and "Hay sai" are greyed with a short hint until there is a wrong answer. Under the top block, one count bar: plain "206 câu" with no filter, with a filter, the same white box holds a full-width "↺ Hiện toàn bộ câu hỏi" button (pale green, thick green border) on top, then a filter icon and "x/206 câu" in bold green; expand-all and collapse-all icons sit in it. Every topic in the list folds.

## Settings and structure
- **Question numbers** (#59) show in the bank, stats and result review so people can talk about a question, and never during a test.
- Long grouped lists (like topics in Câu hỏi) fold and start folded: one tap on the whole heading (at least 44 px tall) opens or closes it, the heading shows an arrow and the item count, and a search or filter opens every group with a match.

## Making mockups
A mockup is the real page, built on a `claude/...` branch and screenshotted; nothing goes live until Pine OKs the pictures.
1. Build the design in `src/index.html` on the branch (keep anything not yet agreed easy to remove).
2. Add the screens to `review/shots.spec.mjs` with `shot(page, 'F02-test-page')`. Names: `F<nn>[letter]-<what>` for the Luyện thi/test flow, `B<nn>[letter]-<what>` for Câu hỏi; a comment says what tap leads there. Show every state that changes the look: empty/first visit, in progress, filtered, greyed choices, light and dark (`page.emulateMedia({ colorScheme: 'dark' })` or the theme icon).
3. Sizes come from `review/playwright.config.mjs`: phone 390×844 and desktop 1280×800 (files start `phone-` / `desktop-`). Phone first; desktop only when the layout differs.
4. Run locally with `npx playwright test -c review/playwright.config.mjs` (output `review/out/`), or push: the `review-shots` workflow puts them on the `review-shots` branch (`git fetch origin review-shots && git show FETCH_HEAD:phone-F02-test-page.png > file`).
5. Copy the pictures, with a short `FLOW.md` (one line per picture: what it shows and what's open for Pine), to `/mnt/project-files/vietnamese-dmv/review/<round>/` and attach them in the chat: Pine can't see thread attachments.
6. Write Pine's answers into [STATE](STATE.md) first, then the next round.
