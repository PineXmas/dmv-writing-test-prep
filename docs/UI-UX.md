# UI/UX standards

How every screen looks and reads. Pine set these rules; add to them when Pine adds one. What the pages do is in [BEHAVIOR](BEHAVIOR.md). A rule that a script can measure has a test.

## Content and wording
- **Natural Vietnamese**, on screens and in the question bank: write it the way a Vietnamese speaker would say it, never word by word from English ("nhường xe ngược chiều đang tới gần", not "đang đến gần đủ để gây nguy hiểm"). Short labels, plain words. In the bank, keep the handbook's meaning exactly and log each wording change for Pine (example: [archive/wording-review-1.6.0.md](archive/wording-review-1.6.0.md)).
- **Essentials first, details on tap.** Show the answer or action; sources, explanations and options sit behind a tap.
- **Written for the person using the app** (Pine, Dec 29): say what a thing is or does for them, never how it was made, who made it or why we chose it; that goes in these docs. No "we", "tự vẽ", "trang này" or "nosotros", no excuses, no work notes, no question numbers inside a text. Full words, not "/", "≥" or "CA". A picture that isn't official says so plainly. `validate-text.mjs` catches these words and marks; whether a line reads like a note is for a person.
- **Labels say what you get** ("Tài liệu tham khảo", not a list of nouns), with no marketing words ("như thật", "tuyệt vời").
- **The handbook's name** (Pine, Dec 17): "Sổ tay hướng dẫn lái xe" wherever there's room (headings, page title and description, README), "sổ tay lái xe" where space is tight. Never a bare "sổ tay".
- **Cancel is "Đóng"** in Vietnamese, on every button and with no exceptions (Pine, Jan 1, 2027). Never "Hủy", which also means "destroy".
- **Choices look alike** in length and style; a wrong one is a believable mistake, not a joke.
- **Spanish** (Pine, Dec 25 to 29): always "usted", in the words Spanish speakers know from common apps ("Configuración", "Ocultar respuestas", "Terminar"). The wording is ours to choose; Pine comments on visuals and behavior only. "Written test" is "examen escrito", as on the DMV's Spanish sample tests; the handbook's quotes keep their "examen teórico". The agreed words are in `data/locales/glossary.json`, and the text check guards them.
- **Fixed test names**, so they stay short: "20 câu ngẫu nhiên", "20 câu số cần nhớ", "Thi thử", "Ôn X câu yếu", "Đề tự chọn", "Làm câu sai".
- **The same thing has one name and one place in the code** (Pine, Jan 1, 2027: "for things that the same purpose, then link to the same variable"): one label, button or function, so one change shows everywhere. Only for "exactly same situation, use cases": words that merely look alike stay apart. `check-code.mjs` stops a label that repeats another one in every language.

## Layout (phone first, about 390 px wide)
- **No cramped tables on phones.** Long text goes in card rows: number and full text on top, a small stats line below (list text keeps at least 55% of the screen width).
- **No sideways scrolling** at any width. The test measures every page and box, in every language, against the phone's real width: the page's own width grows with what is too wide.
- **Two action buttons are a pair** (`.pair`; Pine, Dec 31), in every box and on every page. Each is at least 48px high and 64px wide. Side by side they have the same width and fill the row, the green one on the right. If a label doesn't fit its half on one line, both take the full width, stacked, the green one on top. A red one that erases stands where the green one would. The words decide, never the language.
- **Space shows what belongs together** (Pine, Dec 31): 8px inside a group, 24px above the action buttons. A box with several groups has a thin line between them.
- **Same edges in a box:** everything starts at the same left edge; buttons and rows of choices end at the same right edge. All boxes have one width.
- **No choice left alone:** a joined row that doesn't fit breaks into balanced rows (3 + 2, never 4 + 1). Loose pills wrap as they come.
- **Solid green is the action; pale green with a green edge is chosen** (Pine, Dec 31). Nothing else looks like either. Kept: the question's road sign (white inner edge, not a button), the right answer (always with a ✓), an answer picked while answers are hidden (blue).
- **In a box taller than the screen the action buttons stay in view**, under a thin line. Choosing something never changes their size or order.
- **Tap size:** 48px action buttons (the two in the header have 44px of room), 44px other buttons and rows, 36 to 40px chips, never under 36px.
- **One main action per screen**, visually strongest; secondary actions quieter.
- **A question never looks like one of its choices:** bold question, choices in their own boxes under a small caption ("Chọn một đáp án" / "Các lựa chọn").
- **Groups look like groups:** a bold topic heading with its questions in a bordered section under it. Long grouped lists fold: the whole heading is the button and shows an arrow and the count.
- **Opened questions read as separate cards:** an accent edge, a tinted header that stays in view, a clear gap before the next.
- **A step that ends, throws away or erases work** asks in a regular dialog (title as a question, a line that says what happens, "keep going" and "do it"), never a hidden second tap.
- **A choice that changes what a test is** (like the age group for Thi thử) is made in a short check before it starts, never by a tap that could start the wrong test.
- **A reset** ("Về mặc định") sits at the right end of its section header, only when something differs from the default.
- **Question numbers** (#59) show in the bank, stats and result review, never during a test.

## Visual cues
- **What opens has one arrow**, down when closed and up when open, in two strengths (Pine, Jan 1, 2027). A heading has the normal one (class `opens`): Tiến độ, Ghi chú, Câu sai and Câu đúng, the groups in Thống kê, Tài liệu tham khảo. Each question in a list has the quiet one, smaller and lighter (class `arrows` on the list): Câu hỏi and the result page. So the stronger arrow marks a section and the lighter one a question in it. Both are at least 3:1 and come from one rule in `style.css`. The one exception: the topics on Câu hỏi have theirs at the left.
- **Few icons:** only for main actions, sections and often-used controls. Drawings from the app icon stand only in these places (Pine, Dec 30): title, language page, lamps, Luyện thi, green start buttons, result. Never in the question or its answers. A new place needs Pine's pick.
- **Legends are visible:** a colour or symbol code is explained on the same screen. The one exception is "Ghi chú" on Câu hỏi, folded to a line that previews its dots and icon (Pine, Dec 22). Every picture has the same picture icon; the pencil means "choose" (Pine, Dec 31).
- **Colour is never the only sign** (Pine, Dec 22). Signal-strip lamps carry a drawn white ✓ or ✕ set into the lamp. Question levels have shapes: ring chưa làm, circle ít sai, triangle sai đôi khi, square hay sai. The lane bar over 40 questions stays colour only (Pine).
- **The app icon** (Pine, Dec 30): the traffic light alone in the browser tab, the whole icon without a year everywhere else. The one with the year is only for Google Play. A changed icon gets a new file name, or phones keep the old one.
- **Dark mode** must look right everywhere; it is asphalt grey, not black.

## Style standard
Use these; don't invent a size or colour for one screen. All live in `src/style.css`.
- **Theme "Biển xa lộ"** (Pine, Dec 22), after California freeway guide signs: sign green with a white inner edge on the main button and the question; reflective yellow only as an edge, a glow or inside a drawing from the app icon, never for text; asphalt with a dashed white centre line for progress bars (Tiến độ and tests over 40 questions, not the Thống kê bars). Everything else stays quiet.
- **Colours** are variables with a light and a dark value, never fixed colours: `--bg` page, `--surface` cards, `--soft` quiet fills, `--line` borders, `--ink` text, `--mute` secondary text, `--sign` sign green (main action, question box, lit tab), `--faint` arrows, `--signtx` green text, links and icons (at least 4.5:1), `--ok`/`--okbg` right, `--bad`/`--badbg` wrong, `--warn` yellow, `--road`/`--stripe` asphalt and lane line, `--focus` keyboard ring.
- **Type:** Overpass (`--cond`) for headings, test names and big numbers; Be Vietnam Pro for the rest. Body 1rem, secondary .88rem, small notes .8rem, nothing under .74rem. Fonts are stored in `src/fonts/`; nothing loads from another site.
- **Corners:** 12px cards, choices and rows; 10px buttons; 14px dialogs; 999px pills; 50% round icon buttons.
- **Spacing:** steps of 4px (4, 6, 8, 10, 12, 14): 8px between items in a group, 12 to 14px inside cards, 24px above action buttons.
- **Pieces:** `.btn`, `.btn.primary` (green, one per screen), `.btn.danger` (red words and edge: it erases something), `.btn.quiet`; `.opt` answer choice; `.fchips`/`.tchips` pills ("Tất cả" in bold; a chosen kind gets bolder but no wider, so the others stay in place); chosen = `--pick` with a `--sign` edge everywhere; `.pair` action buttons; `dialog.ask` boxes; `.toast` (dark, bottom centre, × to close). A line that gives a result starts with a green "→", not bold.
- **One rule per selector.** Add to the existing rule. A second one is allowed only in a screen-size or state block, or for the 16 base-plus-override pairs kept on purpose (`nav.tabs`, `.opt`, `.seg button`, `.qtop`, …), because merging them changed the desktop layout.

## Pictures
- **Self-drawn pictures follow an official figure** (CA handbook, or federal MUTCD for signs). Invent nothing. With no official figure, keep the current picture and list it for Pine; only Pine drops one (done for #101, which nothing shows the real test draws).
- **Labels never cover the thing they label** ("Bạn" beside the car), and no text runs past the picture's edge.
- **The 15 scenes, all compared with the handbook** (Dec 23): match a figure: #27 (p16), #29 (p18 and MUTCD), #39 (p40), #95, #115, #116, #117. No handbook figure, kept as drawn: #36, #37, #38, #40, #44, #50, #51 (planted median, Pine's pick), #102.

## Pages
Desktop starts at 760 px.
- **Header:** title with the small line "Bằng lái hạng C, bang California" right under it (the state after a comma, no handbook or year, so nothing there goes out of date; Pine, Dec 30), and at the top right the language button, then the sun/moon icon. Under 400 px the language button takes a third line, under the small line, on every page with the title (Pine, Dec 29). A long title is a little smaller on phones (Pine, Dec 28). From 460 px wide the small app icon stands left of the title and its small line. Narrower, there is no icon (Pine, Dec 30).
- **A page entered from Luyện thi** (test, result, Thống kê, Cài đặt & Thông tin; Pine, Jan 1, 2027) has "‹ Luyện thi" in green at the top left in place of the app's title, and its own title under it (`.ptitle`), at the same height on all of them. On desktop the button stands under the tab row. The three tab pages have neither: the lit tab names them, and only screen readers hear their title.
- **Language button** (Pine, Dec 29): the language's own name on a pale green fill (`--lang`, text `--langtx`), with no globe and no arrow, the same everywhere. As wide as the longest name, so nothing moves beside it.
- **Title:** it takes one line, so Spanish uses the short "Práctica del examen DMV" there and its full name on Google, in the picker and under the home-screen icon (Pine, Dec 29).
- **Languages** are written in their own name (Tiếng Việt, English, Español), always in the same order, with no flags: a flag is a country, not a language (Pine, Dec 28). In the picker the phone's own language is already chosen, in its usual place (Pine, Dec 29). The picker has the app icon on top.
- **Tabs:** Luyện thi, Câu hỏi, Số cần nhớ. A bottom bar on phones, one underlined row on desktop.
- **Luyện thi:** "Làm tiếp bài dang dở" (when there is one; slow yellow glow, off with reduced motion), "Làm 20 câu ngẫu nhiên" as the main button, then a 2x2 grid with the icon left of the text (Pine, Dec 30): Làm 20 câu số cần nhớ, Thi thử, Ôn câu yếu, Tự tạo đề. No subtitles; details live in each dialog. The main button has the big pencil in its right corner instead of a play sign, and so has the green button on Số cần nhớ. On phones, pale hills and a road stand above Tiến độ when 64 px is free (Pine, Dec 30). Then Tiến độ (a right column on desktop) and the line "Cài đặt & Thông tin · Phiên bản x.y.z". New settings go on that page.
- **Test page:** the top stays put while the rest scrolls: "‹ Luyện thi" (under the tab row on desktop), the test name with Dừng, "Câu x/y", then the progress marks. Up to 40 questions: a dark signal strip with a thin yellow edge, dark in light mode too, its lamps in the app icon's colours, one per question, 2 rows at most, no legend; the current lamp is bigger and yellow. Over 40: the lane bar, with the current question in white. A question's tags sit behind the tag icon at its bottom right, never inside the green box. "Câu tiếp theo" floats at the bottom.
- **"Đề tự chọn"** has an (i) that shows only the chosen topics, as pills.
- **Result:** the test's name is the page's title; "Cần đúng X/Y câu" and a big Đạt or Chưa đạt beside a small traffic light with its green or red lamp on, on the left, the score ring on the right; "Làm lại câu sai" and "Làm đề khác" as a pair, the green "Làm đề khác" on the right (Pine, Dec 31).
- **Thống kê, "Xem từng câu"** (Pine, Dec 30): the group headings, with shape, name and count, are the legend. A row has the gray number in front of the full question; on the small line under it, the last time on the left and the score in bold at the right edge.
- **Câu hỏi:** search, Lọc and "Ghi chú" on top. Filter groups with titles: Chủ đề (chosen topics as chips, up to 3 rows then scroll, a flat green "✎ Chọn" on the title line), Sắp xếp theo, Loại câu hỏi. Under it one count bar with the expand-all and collapse-all icons; while filtering, a full-width "↺ Hiện toàn bộ câu hỏi" in solid green (Pine, Dec 31) above the count in bold green.

## Making mockups
A mockup is the real page, built on a `claude/...` branch and screenshotted by CI. Nothing goes live until Pine OKs the pictures.
1. Build the design in `src/index.html`; keep anything not yet agreed easy to remove.
2. Add the screens to `review/shots.spec.mjs` with `shot(page, 'F02-test-page')`: `F<nn>` for Luyện thi and tests, `B<nn>` for Câu hỏi. Show every state that changes the look (empty, in progress, filtered, greyed, light and dark), on the phone first, on desktop only when the layout differs.
3. Push. The `review-shots` workflow puts the pictures on the `review-shots` branch (`git fetch origin review-shots && git show FETCH_HEAD:phone-F02-test-page.png > file`).
4. Copy them with a short `FLOW.md` (one line per picture) to project files, `vietnamese-dmv/review/<round>/`; the coordinating session shows them to Pine.
5. Write Pine's answers into these docs first, then start the next round.
