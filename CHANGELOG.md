# Changelog

Versions follow SemVer: MAJOR.MINOR.PATCH.

## 1.35.3 — 2027-01-02
Fixes from a code review of everything since 1.28.2 (Pine, Jan 1). Each has a test that failed before. Questions, answers and saved data stay as they were.
- Câu hỏi: your own answer updates the question's dot, its "Bạn đã làm" line and "Hay sai" at once, not only after visiting another page.
- Two tabs: "Làm đề khác" repeats the test you just did, also when it was started in the other tab. Luyện thi shows "Làm tiếp bài dang dở" for a test of the other tab, also after this tab finished one.
- Search finds words with the curly ’ that phones may type: "can’t" found nothing in English.
- Dark mode by "Theo máy": the number of wrong answers on the result page is easy to read, as with "Tối".
- The second tap of a double tap presses nothing on the page that the first one opened, such as "Dừng" in a new test.
- The chosen theme is there from the first moment, also on a slow phone.
- The text for Google no longer says that the mock test is like the real one.
- For developers: finished specs move to `docs/archive/specs/`, and their last rules to the permanent docs. Unused styles and a field of the bank are gone. The boxes' "Đóng", the colours of the slow-network screen and the 36 in the texts for Google each have one source. A check refuses dark colours that "Theo máy" never gets.

## 1.35.2 — 2027-01-01
The same thing looks, works and is called the same everywhere (Pine, Jan 1; [spec](docs/archive/specs/one-look.md)). Questions, answers and saved data stay as they were.
- Every page entered from Luyện thi has the green "‹ Luyện thi" at the top left and its title under it: test, result, Thống kê, and now Cài đặt & Thông tin. On the result page the test's name is the title. Số cần nhớ no longer repeats its name.
- Cài đặt & Thông tin: "Nguồn câu hỏi" and "Về bộ câu hỏi" are one section, with the numbers on top, the sources of the DMV and of the community in two groups, and the pictures. What was said twice or no longer used is gone: the second line about checked answers, and a Quizlet set that gave no question.
- "Bài thi thật" says that the test usually has 36 or 46 questions, because no current DMV page gives these counts. The 80% and the three tries stay as they were.
- The DMV's sample tests are listed by their English versions, each with a link to its own page; two links led to the general list before. The link to dmvcalifornia.us opens its Vietnamese test again.
- A tap outside closes every box, except Tự tạo đề and the one about several tabs. The phone's Back closes the language list or the topics of "Đề tự chọn" without leaving the page.
- A double tap can't drop an unfinished test any more: the second tap never answers a box that the first one opened.
- What opens has one arrow: the normal one on headings, which had five different ones, and a quiet one on each question, now also on Câu hỏi.
- "Bỏ bài đang làm?" is a question like in the other boxes, with "Đóng" instead of "Quay lại". "Bắt đầu" in Thi thử and "câu yếu" in Thống kê, as everywhere else.
- For developers: one shared place for each label and for the behavior of boxes and lists; a check stops a second copy of a label.

## 1.35.1 — 2027-01-01
- The Vietnamese Cancel button says "Đóng" instead of "Hủy", which also means "destroy": in Thi thử, Ôn câu yếu, Tự tạo đề and Xóa thống kê (Pine, Jan 1). English and Spanish stay as they were.
- "Xóa thống kê" is a clear button with red words, and it asks in a box like the other questions of the app, instead of in its own place. A double tap can't erase the stats (Pine, Jan 1).

## 1.35.0 — 2027-01-01
Neater boxes, and one "Loại câu hỏi" filter for Câu hỏi and Tự tạo đề (Pine, Dec 31; [spec](docs/archive/specs/boxes-and-filter.md)). Saved data stays as it was.
- Layout rules for every box and page, checked by a test in every language: two action buttons have the same width, or stack with the green one on top; more space above them; everything ends at the same edge.
- A chosen option is pale green with a green edge; solid green is only for the action. "Hiện toàn bộ câu hỏi" is solid green.
- Tự tạo đề: the "Loại câu hỏi" buttons of Câu hỏi take the place of the two checkboxes. Hủy and Bắt đầu stay in view while the box scrolls.
- Two new kinds in both places: "Có số cần nhớ" (58 questions) and "Xử lý tình huống" (56), which replaces "Hình tình huống".
- One picture icon for every picture.
- The result page has "Làm đề khác" on the right, where every box has its main button.
- Fixed: "Thu gọn tất cả" on Câu hỏi did nothing while a search or filter was on.
- For developers: a shorter [CONTRIBUTING](CONTRIBUTING.md), with the folders, code rules and names now in [ARCHITECTURE](docs/ARCHITECTURE.md). LICENSE holds only the MIT text; what it doesn't cover is in the README.

## 1.34.1 — 2026-12-31
Spanish on the smallest phones, 320 px (Pine, Dec 30): the boxes "Examen de prueba", "Preguntas para repasar" and "Crear examen" and the topic list on Preguntas no longer run off the screen. A test now measures every page and box at this width in every language.

## 1.34.0 — 2026-12-30
A more compact Luyện thi, and a question list in Thống kê that is easy to skim (Pine, Dec 30; [spec](docs/archive/specs/luyen-thi-and-stats.md)). Saved data stays as it was.
- Luyện thi: the four small buttons have the icon left of the text, so they take about 40% less height.
- Thống kê, "Xem từng câu": four groups, Hay sai, Sai đôi khi, Ít sai and Chưa làm, each with its count, in place of the sort and filter menus. The questions missed most come first, with the score at the right edge.
- Back from a question opened there returns to the same place in the list.
- Spanish on the smallest phones (320 px): the two answer buttons on Preguntas are no longer cut off, and Practicar no longer runs off the screen.
- The old, unused icon file is gone.

## 1.33.0 — 2026-12-30
The app has its real icon, and a few of its drawings show up inside (Pine, Dec 30; [spec](docs/archive/specs/icon-in-app.md)). Questions, answers and saved data stay as they were.
- The icon: a DMV pencil and a traffic light on a road through green hills. The browser tab shows the traffic light alone. iPhones get an icon of their own for the home screen.
- Luyện thi: a big pencil on the green button, pale hills and a road in the free space on phones, sliders on "Tự tạo đề". The green button on Số cần nhớ has the pencil too.
- Tests of up to 40 questions: the lamps have the icon's colours and a thin yellow edge, with less glow.
- The result has a small traffic light: green for Đạt, red for Chưa đạt.
- The icon stands beside the title on screens 460 px or wider, and on top of the page where someone new chooses a language.

## 1.32.2 — 2026-12-30
The README on GitHub in Vietnamese, English and Spanish on one page (Pine, Dec 29 and 30). Nothing changes in the app.
- At the top: a start button and a picture for each language. Below, a closed box per language with what the site offers, three screens and the note that it isn't the DMV's.
- The number of key numbers is right again: 58, not 59.
- For developers: the README pictures are made in every language, and tests check each language's part, its numbers and its pictures.

## 1.32.1 — 2026-12-30
The small line under the title names the state: "Bằng lái hạng C, bang California", "Class C license, State of California", "Licencia Clase C, estado de California" (Pine, Dec 30). The handbook and its year leave it; they stay in Cài đặt & Thông tin and in every answer's reference.

## 1.32.0 — 2026-12-30
A green language button takes the globe's place, for people who can't read the page (Pine, Dec 29; [spec](docs/archive/specs/language-button.md)).
- It shows the language's name, and the names of all languages roll through it: Tiếng Việt, English, Español. A tap stops them and opens the same list as before. They stand still with "reduce motion" on.
- On phones under 400 px wide it has a line of its own under the title; everywhere else it stands beside the sun/moon icon.
- The small line under the title no longer names the language: "Hạng C. Sổ tay lái xe 2025".
- The page where someone new chooses a language loses its hint at the bottom.
- For developers: `npm run compare` compares with 1.31.0.

## 1.31.0 — 2026-12-30
The app in Spanish beside Vietnamese and English, with the same questions, pages and rules (Pine, Dec 29; [spec](docs/archive/specs/m4-spanish.md)).
- Español joins the globe's list, Ngôn ngữ in Cài đặt and the picker, and has its own address, `/es/`. People who already use the app stay in their language.
- Search on Câu hỏi finds words with marks when they are typed without, in every language: "bung binh" finds "bùng binh", "senal" finds "señal". A mark that is typed counts, so "đèn" finds only "đèn".
- Spanish texts: "examen escrito" for the written test, labels in the words of common apps, and shorter ones where they didn't fit.
- The main address is called "California DMV Written Test Practice (Tiếng Việt, Español)".
- For developers: a test measures every page and box in every language against the phone's real width; no language can go live without its own test run; `npm run compare` compares with 1.30.1.

## 1.30.1 — 2026-12-29
Texts that read like notes from the makers are now written for the person using the app, in every language (Pine, Dec 29). No fact and no right answer changes.
- Pictures: "Hình tình huống chỉ để minh họa, không phải hình chính thức của DMV" and "Dựa theo mẫu chính thức" in place of "tự vẽ" and "vẽ lại". The filter is called "Hình tình huống".
- Cài đặt & Thông tin: shorter texts about the handbook, the sources and the questions. The list of left-out claims moves to [QUESTIONS](docs/QUESTIONS.md#left-out-claims).
- Vietnamese explanations without shortcuts such as "≥21" or "CA", and no "(#188)" in an explanation. Exceptions read "trường hợp ngoại lệ" (#180, #181).
- 29 Vietnamese handbook quotes now show the right answer (such as #48, from p. 49, and #154), and three Vietnamese texts (#46, #160, #194) a detail that was missing.
- Xóa thống kê is cancelled with "Hủy"; clearer hints in Ôn câu yếu, Tự tạo đề and Thi thử.
- For developers: the text check refuses words of a work note; the comparison with 1.28.2 leaves CI.

## 1.30.0 — 2026-12-29
The app in English beside Vietnamese, with the same questions, pages and rules (Pine, Dec 28; [spec](docs/archive/specs/m3-english.md)).
- A globe at the top right, beside the sun/moon icon, switches the language at any moment, also offline; so does Ngôn ngữ in Cài đặt. A test goes on at the same question with its answers, and stats and câu yếu carry over. Câu hỏi starts fresh.
- Someone new chooses the language at the main address, with the phone's own already selected. People who already use the app stay in Vietnamese. A link to `/en/` or `/vi/` opens straight in that language.
- The main address has its own title and picture on Google and in shared links: "California DMV Written Test Practice (Tiếng Việt)".
- English texts that didn't fit: the title, "Dirt shoulder" in its picture, the question count in Progress, the text for search engines, the handbook note, the hint in the search box.
- In the folded Ghi chú on Câu hỏi, all the symbols, the label and the arrow now share one middle line; the dots sat lower (Pine, Dec 29).
- For developers: the browser tests run once per language, side by side.

## 1.29.0 — 2026-12-28
Nothing new on screen. The site gets the addresses and the offline part that English and Spanish need (Pine, Dec 28; [spec](docs/archive/specs/m3-english.md)).
- The app is now at `/vi/`. The main address leads there, also from old links and home-screen icons, and offline.
- One offline worker serves every language, each with its own version check and slow-network screen. It removes only this app's older copies, no longer those of other sites under pinexmas.github.io.
- For Google and shared links, `/vi/` names its own address and picture, and the sitemap lists it.

## 1.28.2 — 2026-12-28
- With the theme on "Theo máy", the sun/moon icon changes at once when the phone turns dark or light while the page is open; before, only after a tap or a reload (Pine, Dec 28).
- For developers: a code cleanup before English and Spanish, with nothing else visible ([ARCHITECTURE](docs/ARCHITECTURE.md#how-the-code-is-cut)). One step per line, laid out by Prettier; repeated pieces written once; the short note, the theme and the offline start in their own files; the handbook link follows the language; the tests can run on the page of any language; the checks find words of any language in the code, and hold every text rule in all three languages; a table of names.

## 1.28.1 — 2026-12-28
- A phone that can't save (full, or storage blocked) no longer loses the unfinished test when you leave its page: "Làm tiếp bài dang dở" brings it back, with every answer, until the page is closed. One place in the code now handles this for everything that is saved ([BEHAVIOR](docs/BEHAVIOR.md#when-the-phone-cant-save); Pine, Dec 28). On phones that can save, nothing changes.
- For developers: a push check refuses a push to `main` whose commit hasn't passed the tests ([PROTOCOL](docs/PROTOCOL.md#release-only-on-pines-word-a-push-to-main-goes-live)).

## 1.28.0 — 2026-12-28
Nothing visible changes. The app is rebuilt inside so that English, Spanish and Android can share its logic (Pine, Dec 28); an automatic comparison with 1.27.3 found the same words, pictures and behavior.
- The page's text and questions come from the language files, the styles and the program from their own files, and the program is cut into small parts with fixed rules ([ARCHITECTURE](docs/ARCHITECTURE.md#how-the-code-is-cut)).
- Saved data has a format number and no Vietnamese in it ([BEHAVIOR](docs/BEHAVIOR.md#save-formats)). Stats, an unfinished test, its settings and a result from 1.27.3 are converted silently.
- The README pictures are published with the site.

## 1.27.3 — 2026-12-27
Corrections found while checking all questions against the Vietnamese, English and Spanish handbooks (Pine, Dec 25 and 27).
- #76 (distance behind a motorcycle) is removed: the handbooks disagree. 205 questions, 58 in Số cần nhớ. An unfinished test that holds #76 is dropped once; stats stay.
- Details that no handbook has are gone: "70" in #59, "100 feet" in #64, fog in #74, "the three most important times" in #82, mail in #110, "no hard braking" in #146, "first time" in #196. #66 says "no wider than 25 feet".
- #193 says where the "1 year" comes from: the English handbook, page 72.
- References: 15 quotes that were cut off or didn't show the number are longer (#45, 61, 63, 67, 74, 119, 136, 139, 160, 161, 172, 182, 187, 201, 202), and #7 quotes page 33. Three page numbers in Cài đặt are corrected. Wrong answers say "1 foot", not "1 feet".
- Not visible yet: all text in English and Spanish, with its own check in `npm run check`.

## 1.27.2 — 2026-12-25
- Stats with two tabs open (Pine, Dec 25): every answer and "Xóa thống kê" now changes the stats as saved at that moment, not the tab's older copy, so no answers are lost and cleared stats stay cleared. Other open tabs refresh their numbers and stay where they are. The test key and its pop-up are unchanged.
- Tự tạo đề opens on its defaults every time; its choices are no longer saved (Pine, Dec 25). Làm đề khác still repeats the test you just did.
- Tự tạo đề, Thi thử and Ôn câu yếu open at once; "Bỏ bài đó?" is asked once, after Bắt đầu (Pine, Dec 25). A test started in another tab while the box was open is no longer dropped without asking.

## 1.27.1 — 2026-12-25
Fixes from a full code review, each with a test that failed before.
- Keyboard on the test page: copying text with Ctrl+C or Cmd+C no longer answers the question; Enter presses the button in focus; no key reaches the test behind an open box.
- Opening the site: a server error at GitHub opens the saved page instead of an error page, and so does a download that breaks off after "Tiếp tục chờ". A new version opens even when the browser still keeps its own copy of the old page. Links with extra parts (such as Facebook's ?fbclid=…) share one saved page. Two tabs that both wait for a new version both get it.
- Đề tự chọn (i): the topic "Xa lộ, vượt & rẽ" shows as one pill, not two.
- After Ôn câu yếu with no weak question left, "Làm đề khác" says so instead of doing nothing.
- Unused code removed. The debug screenshot run works again (it still expected the slow screen's older rule).
- Docs merged and shortened: BEHAVIOR now holds the page map, QUESTIONS the bank rules, ids and sources, PROTOCOL the AI review. New README in Vietnamese only, with the developer part in its own CONTRIBUTING file.

## 1.27.0 — 2026-12-24
- Opening the site (Pine, Dec 24): a tiny version check comes first (the build writes the page's fingerprint, so every change counts). Same version: the saved page at once, no download. No internet, or no answer within 5 seconds: the saved page. New version: it downloads, and if that takes over 5 seconds a short screen offers "Dùng bản đã lưu" (taken by itself after a 5-second countdown) or "Tiếp tục chờ"; it opens at once if it finishes during the countdown. Replaces the silent switch after 3 seconds.
- Fonts, icon and app info open from the saved copy of this version at once.

## 1.26.0 — 2026-12-23
- Slow connection: the page waits about 3 seconds for the network, then opens the saved copy; the newer copy is saved in the background for next time.

## 1.25.0 — 2026-12-23
- The test is locked to one tab (Pine, Dec 23): the tab that last starts or continues the test saves it; another tab saves nothing to it and shows "Bài thi đang mở ở nhiều tab" with "Tiếp tục ở tab này" or "Về Luyện thi". Câu hỏi and stats keep "the last change wins". Replaces the unreleased two-tab stats fix.
- README: "Built by PineXmas with Claude (AI)."
- Docs tidied (finished review list to the archive, test table, counts line).
- MIT license for the code; the handbook and its quotes keep the DMV's CC BY-NC 4.0, the fonts the SIL Open Font License.

## 1.24.1 — 2026-12-23
- Picture #29 (bike lane) redrawn after the sổ tay lái xe page 18 right-turn figure: no turn path across the solid bike-lane line; the line turns dashed before the corner (MUTCD) and your car shows its right blinker. The other 9 pictures checked against the handbook figures (T-007): matched or no figure.

## 1.24.0 — 2026-12-23
Fixes from the AI user review (docs/archive/ai-review-2026-12.md, Pine's picks):
- Answer choices: the right answer is the longest choice in 21% of non-number questions, down from 73% (76 questions reworded; DMV sample questions untouched). The bank check reports the share.
- Thi thử: under-18-only questions stay out of the 18+ test, and the 18+-only question out of the under-18 one (`age` tag).
- Test page: the ~ of "ngẫu" no longer gets cut off by the top bar when scrolling.
- Câu hỏi: topics start folded; a search or filter opens the ones with matches.
- Arrows show that Tài liệu tham khảo and the wrong rows on the result page open.
- Thống kê: Tổng quan 2x2 on a phone, "% trả lời đúng" like Tiến độ.
- Dark mode: lighter green for text, links and icons (4.5:1 contrast or better).
- Wording: "Đèn pha chiếu xa", "Bật đèn pha (đèn cốt)", "chế độ giữ tốc độ (cruise control)", digits in Số cần nhớ ("3 giây"), clearer snow and fine lines.
- Pictures #40 and #44 fixed; Cài đặt no longer lists a source with 0 questions.
- New tests for the age rule, contrast and the test-name accents.

## 1.23.0 — 2026-12-22
- Colour is never the only sign: each lit lamp in the signal strip carries a drawn white ✓ (right) or ✕ (wrong) set into it; the lamps are a little bigger (12px) and 20 still fit one row. Question levels have shapes: ring chưa làm, circle ít sai, triangle sai đôi khi, square hay sai. The lane bar over 40 is unchanged (Pine's picks).
- Cài đặt: the DMV's full credit line for the handbook, as its CC BY-NC 4.0 license asks.
- New tests for the marks and the level shapes.

## 1.22.0 — 2026-12-22
- Số cần nhớ: in every test, a number question shows the right answer and 2 wrong values picked at random from its own pool (4 to 7 values, the same wording with only the numbers changed), so the number has to be remembered, not guessed. A saved test, its result and a reload keep the same two. Câu hỏi keeps each question's fixed choices (Pine's design and OK).
- Bank check: every Số cần nhớ question has a pool; a pool never holds the right answer, never repeats, has 4 to 12 values and keeps the right answer's wording. New page tests for the pools.

## 1.21.0 — 2026-12-22
- Tests of 40 questions or fewer show a signal strip instead of dots: one lamp per question, glowing green for right and red for wrong, warm white once answered while answers are hidden (Thi thử), and a bigger yellow lamp for the question on screen. Tests over 40 keep the lane bar. No legend line, as the lamps use traffic-light colours (Pine's OK).
- New automatic tests for each lamp state; one test fixed that sometimes re-planted broken saved data on a reload.

## 1.20.0 — 2026-12-22
Clearer pages and the "Biển xa lộ" road look (Pine approved every item from screenshots).
- Luyện thi: the four other tests in a 2x2 grid. Tiến độ folds to one line with a small ring and "x/206 câu" on phones; it's open in a right column on desktop, with "Thống kê" inside.
- Câu hỏi: "Ghi chú" folds to one line that previews its dots and icons. While filtering, one white box holds a full-width "↺ Hiện toàn bộ câu hỏi" button (pale green, thick green border) and the count in bold green. "Chọn" sits flat on the Chủ đề title line; chosen topics use the full width.
- Tài liệu tham khảo: three lines only, "Mở Sổ tay lái xe DMV 2025", the part and page, and "Trích dẫn:" with the quote. "Cũng có trong" is gone.
- Đề tự chọn (i) shows only the chosen topics. Số cần nhớ's button reads "Làm 20 câu số cần nhớ", the same as on Luyện thi. The handbook note in Cài đặt is shorter. On desktop, "‹ Luyện thi" sits under the tab row on the test and result pages. The saved-test note closes after 4 seconds.
- Theme A "Biển xa lộ": a reflective yellow edge and slow yellow glow on "Làm tiếp bài dang dở"; progress bars look like a road lane (asphalt, dashed white centre line); dark mode is asphalt grey; colours slightly cooler.
- One meaning of "câu yếu" everywhere (red/orange); Dừng always asks first; stats follow whether answers are shown.
- Moving between pages (Pine's rules): Back closes an open box first, never reopens a left test page or an ended result; the result survives a reload until you leave it; Tự tạo đề choices are remembered.
- Fixes: odd saved numbers no longer show "NaN%"; a fast double tap no longer answers the next question.
- Many new automatic tests: the rulebook, moving between pages, 20 real-life cases (broken saved data, reloads, double taps), the layout of each item above, and text contrast in light and dark.

## 1.19.1 — 2026-12-21
- Fix (Pine's report): with a test unfinished, tapping the Luyện thi tab from Câu hỏi or Số cần nhớ reopened the test. The tab now always opens Luyện thi; the test comes back only through "Làm tiếp bài dang dở". New flow test for this.

## 1.19.0 — 2026-12-21
Smaller fixes after using 1.18.0 (Pine approved the screenshots).
- A test's settings stay fixed from the moment it starts on Luyện thi. "Làm lại câu sai" only repeats the last round's wrong questions; "Làm đề khác" always uses the saved settings (a 36-question Thi thử stays 36). The test name always matches the test: 20 câu ngẫu nhiên, 20 câu số cần nhớ, Thi thử, Ôn X câu yếu, Đề tự chọn, Làm câu sai.
- Test page top: "‹ Luyện thi" and the sun/moon on row 1, the test name and Dừng on row 2, "Câu x/y" on row 3. Đề tự chọn has an (i) that shows its settings in a small popup.
- "‹ Luyện thi" on the test and result pages. Leaving an unfinished test shows a short note, "Bài thi đã được lưu. Vào mục Luyện thi để làm tiếp.", that closes by itself. "Làm tiếp bài dang dở" glows softly (off when the phone asks for less motion).
- Test, result and Cài đặt & Thông tin are pages of their own: no bottom tab is lit there. Cài đặt & Thông tin has a heading and no back button.
- Desktop: the 3 tabs sit in one underlined row lined up with the page.
- Câu hỏi: one list grouped by topic, each topic folds; expand-all and collapse-all icons. Filter in groups: Chủ đề (chosen topics as chips, tap to change), Sắp xếp theo (a dropdown; only "Số câu" keeps the topic groups), Loại câu hỏi. "Sai nhiều nhất" and "Hay sai" are greyed with a hint until you have a wrong answer. One count bar: plain without a filter, green with "Hiện toàn bộ câu hỏi" when filtering. A "Ghi chú" legend explains the picture icons.
- New automatic flow tests click through whole test sessions (retry, another test, leaving and coming back, reload, Dừng) and check the count, name and saved settings at each step.

## 1.18.0 — 2026-12-21
- Questions renumbered once (Pine's call): #1–#206 in topic order, no gaps. 187 numbers changed (e.g. #36 → #41, #177 → #198, #207 → #20, #209 → #55). Saved progress, stats and tests in progress are kept (they use the hidden id). Old-to-new list in project files.
- Bank check: every number up to the highest is used or retired, and a "#N" inside a question points to another question. New page test: saved progress follows the hidden id.

## 1.17.0 — 2026-12-20
- DUI is spelled out the first time in each question that uses it (#171, #172, #175, #176, #177, #179): "DUI (lái xe dưới ảnh hưởng của rượu bia, ma túy hoặc thuốc)" (Pine's wording). #171's wrong answers are a little longer so the right one doesn't stand out; #177 is the one question where Pine accepted a longer right answer (exception in the bank check).

## 1.16.0 — 2026-12-20
- 3 new sign questions with pictures drawn from the handbook p36 figures: #207 no U-turn, #208 no left turn, #209 yield to uphill traffic (mountain-road rule, p42). Bank: 206 questions.

## 1.15.0 — 2026-12-20
Redesign for easier use, especially for older drivers (Pine approved after 6 rounds of mockups).
- 3 bottom tabs: Luyện thi, Câu hỏi, Số cần nhớ. The sun/moon icon at the top right switches light and dark.
- Số cần nhớ: every number on the test (59), grouped by topic, each tied to the question that asks it; "Làm 20 câu số cần nhớ" practises only those.
- Luyện thi lists ready-made tests: Làm 20 câu ngẫu nhiên (starts at once), Làm tiếp bài dang dở (when a test is unfinished), Làm 20 câu số cần nhớ, Thi thử, Ôn câu yếu (10, 20, 50, Tất cả or your own number) and Tự tạo đề (the old Tùy chỉnh đề, now in a box, with a "Chỉ câu số cần nhớ" choice). Starting a new test while one is unfinished asks first.
- The test has its own page: test name, "Câu x/y", Dừng, progress dots (a thin bar for tests over 40), the question with a tag button for its topic, and a floating "Câu tiếp theo".
- Result: score ring, "Cần đúng X/Y câu", a big Đạt or Chưa đạt; wrong answers open and right ones folded, with question numbers.
- Thống kê is reached from the small "Tiến độ" box on Luyện thi; settings and sources from the "Cài đặt & Thông tin" line at the bottom, next to the version. The English handbook link is gone (Pine's call).
- Test page: the top part (test name, Câu x/y, Dừng, progress) stays in place while you scroll, with a soft edge under it.
- Tự tạo đề: topics in 3 columns, sections "Chọn chủ đề", "Chọn số câu", "Chọn cách hiện đáp án"; a green "→" line under each tells how many questions fit and what the test will have (Pine's wording); counts bigger than what fits are greyed out.

## 1.14.0 — 2026-12-19
- 20 new questions (#187–#206), approved by Pine: warning drivers behind you, lane-end and yield lines, double white lines, bike lanes and cyclists, the dedicated right-turn lane, wheels straight while waiting to turn left, roundabouts, animals, the slow-moving triangle, hazmat trucks at tracks, reckless driving, evading police, stuck in snow, overheating. Each has a handbook page and quote. The bank has 203 questions.
- "Thường gặp" has a new, stricter rule (Pine's choice): the question is in a current DMV sample test or the DMV 2014 booklet, or in 2+ Quizlet sets shared by people who took the test. 54 questions qualify (was 54 under the old "2+ sources" rule, a different set). Each question stores the label as `hot`, and the bank check enforces the rule.
- Four Quizlet sets shared by test takers are now sources (QS1–QS4), recorded where they matter for the label.
- Missing a turn or exit now reads "lỡ (huốt)" (#94 and the new roundabout question), Pine's wording.

## 1.13.0 — 2026-12-19
- Checked all 4 current Vietnamese DMV sample tests (10 questions each) against the bank. 39 of 40 were in. The missing one, sample test 1 question 1 (never drive off the paved road to pass), is now #186.
- #85 (passing on the right) had been tagged as that DMV question; it now counts as a handbook question.
- The bank check now fails unless each DMV sample test has exactly 10 tagged questions.

## 1.12.0 — 2026-12-19
- Removed #47, #77 and #83, the three questions the handbook doesn't cover (Pine's call). Their numbers are retired, so every other question keeps its number. The bank now has 182 questions.
- 1.11.0 (keeping them as a marked overview in Câu hỏi) was undone with a git revert; history is kept.

## 1.11.0 — 2026-12-19 (undone in 1.12.0)
- The three questions stayed in Câu hỏi, marked "Ngoài sổ tay lái xe", and were left out of tests, stats and counts.

## 1.10.0 — 2026-12-19
- Handbook references checked against the Vietnamese handbook PDF (DL 600 V R6/2025), page by page: 96 page numbers fixed (for example #36 is page 41, not 42), 8 part names fixed, and the 27 alcohol, insurance and DMV questions that had no page now have one. Pages are the numbers printed on the pages.
- Every reference carries a short quote from its page, and the bank check fails if the quote isn't on the cited page or the part doesn't match the page. The check reads `data/handbook/vi-2025-pages.json`, the handbook's text by page (CC BY-NC 4.0, DMV).
- Three questions the handbook doesn't cover (#47, #77, #83) say so in their reference box instead of citing a page. Pine decides whether they stay.
- #169 and #170 now say "nồng độ cồn trong máu (BAC)" like #168 (Pine's OK).

## 1.9.2 — 2026-12-19
- Câu hỏi > Lọc: the default sort is now called "Theo số câu", so it no longer shares a name with the "Theo chủ đề" view (Pine's OK). The order is the same.

## 1.9.1 — 2026-12-19
Clean-up, nothing changes on screen.
- CSS: the 1.9.0 look was a second layer of rules on top of the old ones; merged into one set (about 1.3 KB smaller). Removed a leftover no-op in the topic list code.
- README: six screenshots now, adding Tùy chỉnh đề. The link-preview picture (`docs/og.png`) is made by the same screenshot run instead of by hand, so it always shows the current home screen.
- Docs: STATE, PROTOCOL and README brought up to date (fonts folder, build tokens, where CSS rules go).

## 1.9.0 — 2026-12-17
New look and clearer controls, from Pine's four rounds of mockups.
- Look: freeway guide-sign style. Sign green with a white edge for the main button and the question; Overpass headings and Be Vietnam Pro text, both stored in the site so offline use keeps them.
- Luyện thi: the main button says what it will start ("Làm 20 câu ngẫu nhiên", "Làm 9 câu thường gặp về 2 chủ đề") and how answers show. Default is 20 random questions from all topics.
- Tùy chỉnh đề: pick one or more topics or "Tất cả", "Chỉ câu thường gặp", 10 / 20 / 36 / Tất cả or your own number, and answers after each question or at the end. A line says how many questions match, and says so when you ask for more than there are. The header lists what you changed, with a "Về mặc định" button at its right end.
- Thi thử opens a short check first: "Từ 18 tuổi trở lên" (36 câu) or "Dưới 18 tuổi" (46 câu), remembered, then "Bắt đầu thi". Nothing starts by accident.
- Tiến độ trên máy này has a border and an empty-state line before the first test.
- During a test: only the question sits in the green box; the tags sit right-aligned above it. The progress dots are centered, with more room around the question.
- Câu hỏi: search and Lọc on one line, a full-width "Tự kiểm tra | Xem đáp án" switch, and two views with icons: "Danh sách" (default, every question in one scroll with topic dividers) and "Theo chủ đề" (every topic starts closed).

## 1.8.4 — 2026-12-17
- Câu hỏi tab: a "Hiện toàn bộ câu hỏi" button (Pine's wording) appears while a search, topic, sort or filter is on; one tap clears them all.

## 1.8.3 — 2026-12-17
- #95 (blocked view at an intersection) is now text only. Nothing shows the real DMV test using a picture for it: it isn't a DMV sample question, the handbook's "Các giao lộ bị khuất" part has no figure, and its only source is a community flashcard set. Pine's call.

## Docs only (page unchanged, still 1.8.2) — 2026-12-17
- New entry doc `CLAUDE.md` (what to read, Pine's rules, how to pick up work) and `docs/PROTOCOL.md` (change, test, release).
- `docs/STATE.md` cut to current facts, open tasks and what waits on Pine; past decisions and the 1.6.0 wording log moved to `docs/archive/`.
- README: developer part shortened to a pointer, file map and commands; rules live in one place each.

## 1.8.2 — 2026-12-17
- New random-tap stress test in the automatic checks: 220 random taps, typing and key presses per run, three fixed seeds, on phone and desktop, checking after every step that the page still works (no errors, one screen shown, the right tab lit, nothing wider than the screen, saved data readable).
- The handbook is now named the way the DMV names it in Vietnamese: "Sổ tay hướng dẫn lái xe" where there's room (reference box: "Sổ tay hướng dẫn lái xe 2025 - Tài liệu chính thức", Nguồn heading, page description), "sổ tay lái xe" on short labels and buttons. A test stops a bare "sổ tay" from coming back.
- Docs: the AI real-user review idea is written down in docs/AI-REVIEW.md. It never runs automatically, only when Pine asks.

## 1.8.1 — 2026-12-16
- Basic search-engine setup: clearer Vietnamese page title and description (question count taken from the bank), canonical link, link-preview tags with a 1200x630 preview picture, structured data (free web app, Vietnamese), robots.txt and sitemap.xml at the site root.
- Home screen: one short line at the bottom saying what the page is.

## 1.8.0 — 2026-12-16
- Câu hỏi tab: each topic now opens and closes with one tap on its heading (arrow + question count). Topics start closed, the page remembers which ones you opened, and a search or filter opens every topic that has a match.
- README opens with a short Vietnamese introduction and a link straight to the practice page.
- #46 picture: bushes and trees on the median, like planted medians on US roads (Pine's pick).

## 1.7.1 — 2026-12-16
- #46 picture redrawn: a divided highway with two lanes each way and a labelled grass median ("Dải phân cách"), yellow edge lines beside the median, and the school bus with flashing red lights on the far side.
- #109: right answer now says P for automatic cars, or in gear (not N) for manual cars; explanation notes the handbook names no gear.
- Roundabout picture: the "Bạn" label was cut off at the bottom; moved the car up. New automatic check that no text in any picture runs past its edge.
- Docs: removed the remaining mentions of the old Claude page, which was deleted.

## 1.7.0 — 2026-12-16
- Stopping a test now asks in a regular confirm dialog ("Dừng bài thi?" with "Làm tiếp" / "Dừng và chấm điểm") instead of the 4-second second tap.
- GitHub Pages is now the only live copy; the Claude page is no longer updated.
- README shows five phone screenshots, made by the tests and refreshed by CI on each release.
- Câu hỏi tab: each topic is a headed group (bold accent heading, bordered section), and an opened question shows its text in bold with the choices under "Chọn một đáp án".
- #33: right answer reworded as Pine chose ("đường chạy xuyên suốt (đường không bị cắt ngang)"); the two wrong choices lengthened a little so lengths stay balanced.
- Debug screenshots: the `review-shots` branch now holds one set only and deletes itself 7 days after the last run.

## 1.6.1 — 2026-12-16
- Pictures redrawn from the official handbook figures (checked on dmv.ca.gov):
  - #89 one-way left turn: two one-way streets with three lanes each, crosswalks and a ONE WAY sign at every corner, as in the handbook's turn figure. No car in a lane, so the picture doesn't give away the starting lane.
  - #106-#108 hill parking: now seen from above like the handbook's "Parking on a Hill" figure, so the curb and sidewalk (or the dirt shoulder when there is no curb) and the slope direction are clear. Wheels are drawn straight so the picture doesn't answer the question.
- #46 and #95 kept as they were: the handbook has no figure for a school bus across a divided road or for a blind intersection.
- New automatic check that these pictures keep the handbook's parts (4 ONE WAY signs, curb or no curb, straight wheels).

## 1.6.0 — 2026-12-16
- Question bank: natural Vietnamese wording pass over every question, choice and explanation (142 questions changed, meaning kept). Full old/new list: docs/archive/wording-review-1.6.0.md. Starts with #35 ("Nhường xe ngược chiều đang tới gần, chỉ rẽ khi đủ an toàn").
- The right answer no longer gives itself away by being much longer; the bank check now fails if it does.
- Câu hỏi tab: each opened question is its own card (accent edge, tinted header that stays in view, gap between cards).
- Pictures: the "Bạn" label no longer covers the car.
- Standards doc: rules for natural wording, balanced choices, separate cards, labels off the drawing, and pictures that follow official figures.

## 1.5.1 — 2026-12-16
- Version number also shown in Cài đặt (gear), not only at the bottom of Nguồn. Both come from one place (package.json).

## 1.5.0 — 2026-12-16
- Câu hỏi tab: questions grouped by topic (handbook order) and each has a fixed number (#59) you can search for. Numbers never show during a test.
- Câu hỏi tab: the colour-dot legend is always visible.
- Thống kê "Xem từng câu": readable card rows (number and full question, stats on a small line below) with a sort menu, in place of the cramped table.
- Settings moved to a gear button in the header (Cài đặt); theme lives there.
- "Sổ tay và nguồn" is now "Tài liệu tham khảo"; it opens with "Sổ tay DMV 2025 - Tài liệu chính thức". "Thi thử như thật" is now "Thi thử".
- Each question now has a hidden permanent id plus the shown number (docs/question-ids.md). Stats saved before this version are reset.
- New: docs/UI-UX.md standards, with automatic checks.

## 1.4.1 — 2026-12-16
- GitHub Pages site is live. Offline mode now has a real automatic test (page served over http, then reloaded with the network off).

## 1.4.0 — 2026-12-16
- GitHub Pages copy works offline after the first visit (handy at the DMV office), always fetching the newest version when online.
- GitHub Pages copy can be added to the phone home screen as an app ("Thi DMV").

## 1.3.1 — 2026-12-16
- "Dừng" now needs a second tap within 4 seconds once you've answered something, so a stray tap can't end a test.
- Stats boxes sit in an even grid on phones.
- Page description, theme colour and icon (for sharing and home-screen bookmarks).
- Number of questions can go up to the whole bank, whatever its size.

## 1.3.0 — 2026-12-16
- Fixed: the bottom tab bar now highlights the tab you're on after every switch (it only worked on first load).
- New: an unfinished test is saved; after a reload or coming back to the page, a "Tiếp tục" button picks it up.
- New: the phone back button moves between tabs instead of leaving the page.
- Fixed: stopping a real test early no longer says you needed 30 right out of the few you answered.
- Fixed: the start button shows the real number of questions when a topic has fewer than you asked for.
- "Làm đề khác" after retrying wrong answers retries them again instead of going home.
- Version number shown at the bottom of the Nguồn tab.
- Project: repo setup, one-file build from `src/` + `data/`, bank validator, Playwright tests, GitHub Pages deploy.

## 1.2.0 — 2026-12-16
- Redesign (progressive disclosure, bottom tabs), 41 drawn images, answers only in learn mode, shuffled choices.

## 1.1.0 — 2026-12-16
- Real test 36 questions / 30 to pass is the main button; under-18 46/38 kept as a smaller option.

## 1.0.0 — 2026-12-16
- First version: 185 handbook-checked questions, random test, bank, stats.
