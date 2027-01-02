# Behavior: the rulebook

What each page must do and how pages connect. Tests check it; when a test fails, the code is fixed to match this file. Only Pine changes a rule (an agent may fix wording or add a rule Pine just gave). How it looks is in [UI-UX](UI-UX.md).

Contents: [Saved data](#saved-data) · [Test lock](#test-lock-one-tab-pine-dec-23) · [Stats between tabs](#stats-between-tabs-pine-dec-25) · [Loading](#loading-pine-dec-24) · [Languages](#languages-pine-dec-25-and-28) · [Pages and tabs](#pages-and-tabs) · [Luyện thi](#luyện-thi) · [Test page](#test-page) · [Result page](#result-page) · [Câu hỏi](#câu-hỏi) · [Số cần nhớ](#số-cần-nhớ) · [Thống kê](#thống-kê-from-tiến-độ) · [Cài đặt](#cài-đặt--thông-tin) · [Boxes and lists](#boxes-and-lists-pine-jan-1-2027) · [Moving between pages](#moving-between-pages-pine-dec-22) · [Map](#map-of-pages-and-moves)

## Saved data
Everything stays on the device (`localStorage`). Damaged data is ignored and never breaks the page.

| Key | Holds | Removed |
|---|---|---|
| `vndmv.stats.v2` | per question (hidden id): times seen, times wrong, last answer right or wrong, right answers in a row, time | "Xóa thống kê" |
| `vndmv.quiz.v2` | the unfinished test: questions, choice order, answers, position, kind, topics | when the test ends |
| `vndmv.lock.v1` | which tab holds the unfinished test | when the test ends |
| `vndmv.setup.v1` | the settings of the test started from Luyện thi | when its result page is left (not by its own buttons) |
| `vndmv.result.v1` | the result on screen, so a reload or new visit shows it again; only the latest one | when the result page is left |
| `vndmv.age.v1`, `vndmv.theme`, `vndmv.lang` | Thi thử age group, theme, language (`vi`, `en` or `es`) | never |

### Save formats
Agreed with Pine, Dec 28.
- Everything personal to a user is **one save by design**: stats, unfinished test, its settings, result, age group, theme and language. It has one format number, one table (below) and one conversion function per step.
- Its parts stay in separate entries, because the test lock and the stats rule between tabs depend on that. Each part carries `format`, a number apart from the app version, and is converted on its own number: an old tab can still write one part in format 1 beside newer ones. No number means format 1. The `v1` and `v2` in the key names are older and stay as they are.
- Age group, theme and language are single words, so they have no room for a number. The lock is not user data.
- An older part is converted silently when it's opened, one step at a time (1 to 2, then 2 to 3). The rest of the app knows only the newest format. Reading never writes: the new form is stored the next time the app saves it, so a tab without the test's key still saves nothing.
- Each step is one function in `src/js/save-formats.js`, never changed once released. A new form means a new number, a row here, one new function and one sample save in the tests.
- A part with a newer number than the app knows is neither read, changed nor deleted. The app goes on as if it weren't there; a new test replaces a test, and stats count in memory only. It can't happen before a format 3. A note asking to reload is on hold (Pine, Dec 28).

| Format | App versions | Stats | Unfinished test (`quiz`) | Settings (`setup`) | Result (`result`) | Age group, theme, language | To the next format |
|---|---|---|---|---|---|---|---|
| 1 | up to 1.27.3 | per question id: `s` tries, `w` wrong, `l` last right (1) or wrong (0), `k` right in a row, `t` time | `ids`, `alts`, `order`, `picks`, `i`, `instant`, `pass`, `kind`; `label` = name, `info` = settings line, both in Vietnamese | `kind`; `n` for câu yếu; `c` for Tự tạo đề: `topics` (Vietnamese names), `all`, `n`, `instant`, `common`, `nums` | as the unfinished test without `i` and `instant`, plus `early` (count before Dừng) | `adult` or `minor`; `light`, `dark` or empty | `from1to2`: topic names become keys (Tốc độ → `speed`), also those in `info`; `label` and `info` go; stats only get the number |
| 2 | from 1.28.0 | the same, plus `format` beside the ids | `format`; no `label` or `info`; `topics` (keys) for Tự tạo đề | `format`; `c.topics` holds keys; from 1.35.0 `c` also has `img`, `weak`, `dmv` and `situation` beside `common` and `nums`, and a missing one means off | `format`; same changes as the unfinished test | the same; language from 1.30.0, `vi` or `en`, and `es` from 1.31.0; missing beside other data = Vietnamese | newest |

### When the phone can't save
Agreed with Pine, Dec 28. Storage can be blocked from the start or fill up later. Only `src/js/storage.js` knows about it; everything else just saves, reads and removes, and works as usual for as long as the page stays open.
- **Save:** to the phone. If that fails, the tab keeps that piece in memory. The next save of that piece that works goes to the phone, and the copy in memory goes.
- **Read:** the piece in memory first, otherwise the phone. So an older copy still on the phone can't come back in "Làm tiếp bài dang dở". Removing a piece removes both.
- **Switching the language** hands what is only in memory to the page in the other language, once. Back right after that doesn't bring it along (Pine, Dec 29).
- **Reload or close:** what was only in memory is gone; the page opens with what the phone saved last, or with nothing.
- **Another tab** can't see this tab's memory. If it saves the same piece to the phone, that save is the latest and wins: tries that only this tab counted go, and stats cleared there are cleared here. If it removes the piece, this tab keeps its own.
- **Test lock:** a tab whose key can't be saved holds it in memory. Two such tabs each go on with their own test, and no note shows. Once another tab's new key is on the phone, the note shows as usual. A tab removes the key on the phone only if it's its own.
- **A save from a newer version** stays on the phone as it is, until a new test that can be saved replaces it or ends.

**Question levels** (dots), and the one meaning of "câu yếu" everywhere (Tiến độ, Ôn câu yếu, Thống kê, "Hay sai"; Pine, Dec 21): red = wrong half the time or more, or wrong last time with fewer than 3 tries; orange = wrong 20% or more; green = less; none = never tried. Câu yếu = red or orange.

## Test lock: one tab (Pine, Dec 23)
One unfinished test is saved, and one tab holds its key: the tab that last starts it, taps "Làm tiếp bài dang dở", or reloads on the test page.
- **A tab without the key** saves nothing to the test (no answer, grading or stats). On the test page it shows "Bài thi đang mở ở nhiều tab" / "Mỗi lúc chỉ nên làm bài ở một tab." with "Tiếp tục ở tab này" (takes the key, opens the test as saved now, or Luyện thi if it ended) and "Về Luyện thi".
- **Starting a test, Làm lại câu sai and Làm đề khác** read the saved test fresh at that moment and ask "Bỏ bài đang làm?" if one is there, also when another tab started it.
- **Leaving an old result page** while another tab has a test going (an unfinished test is saved, with another tab's key) keeps that tab's settings.
- **Everything else** has no lock: stats follow the next section, and for the rest (such as the Thi thử age group) the last change wins. Private tabs keep their own storage and aren't covered.

## Stats between tabs (Pine, Dec 25)
The key guards only the unfinished test. Stats have no lock and no pop-up; every try counts, in whichever tab.
- **Every change** (a test, Câu hỏi, "Xóa thống kê") reads the stats as saved now, changes them and saves, in one go. So #55 answered in a test in one tab and in Câu hỏi in another counts twice, and the test keeps its own pick. Cleared stats stay cleared.
- **Other open tabs** refresh their numbers at once, or when looked at again if the phone had frozen them. Nobody is moved: the page, the question and its shown answer, an open box, typed text, filters and scroll stay. In Câu hỏi the dots, "Bạn đã làm" lines and the "Hay sai" hint refresh; the list keeps its rows and order until the next filter, sort or visit.

## Loading (Pine, Dec 24)
Each language page is loaded by itself (Pine, Dec 28): own fingerprint, own download, own choice on the slow-network screen. The main address opens from the saved copy at once, with no check of its own, and is renewed with each release; `/vi` without the last slash goes on to `/vi/`. The phone saves all of them, so everything works offline.

Each open or reload of a language page first asks the site for the tiny `version.json` (the pages' fingerprints, made by the build, so any change counts). One 5-second clock runs from the open:
1. **Same version:** the saved page opens at once, with no page download.
2. **New version, downloaded within 5 s:** it opens.
3. **New version, not finished at 5 s:** a screen says "Mạng chậm, chưa tải được bản mới nhất." with "Dùng bản đã lưu (5)" (counts down; at 0, or on a tap, the saved page opens) and "Tiếp tục chờ" (waits for the new page already downloading). If it finishes during the countdown, it opens at once. A page that breaks off opens the saved page, also after "Tiếp tục chờ".
4. **No internet:** the saved page opens at once.
5. **No answer about the version at 5 s:** the saved page opens, with no screen. A late "new" answer still downloads the new page in the background for the next open.
6. **`version.json` missing or broken:** the page downloads as usual and the browser handles it, with no screen; the saved page if the download fails.
A server error counts as a failed download. The screen shows only when a new version is known for sure. The first visit has no saved page, so it just waits. A reload starts over.

## Languages (Pine, Dec 25 and 28)
All rules are the same for every language.
- **One page per language:** `/vi`, `/en`, `/es`. The main address leads to the saved language, or to the picker.
- **Picker:** only at the main address, on a first visit or with no saved data, always in the same order (Tiếng Việt, English, Español: a new one goes last; Pine, Dec 29), with the device's language already selected, or English when the app doesn't have it (Pine, Dec 29); "Tiếp tục" opens the app (choose, then continue: Pine, Dec 28). No hint about switching later: the language button shows it (Pine, Dec 29). People who already use the app stay in Vietnamese and see no picker.
- **Switching:** the language button at the top opens a list of the languages, and Cài đặt & Thông tin has the same choice. One tap switches at once, with no confirm (Pine, Dec 29).
- **The language button** (Pine, Dec 29) shows the page's language, and the names of all languages roll through it, so someone who can't read the page finds theirs. It does the same everywhere it is, the test and result pages included; the picker doesn't have it.
  - Each time the app is opened, the first change comes after 1.5 s; then each name stands 6 s and rolls away in 0.9 s, without end. Changing pages doesn't start it again.
  - A tap opens the list and stops the names on the page's language, until the app is opened again or reloaded. After a switch they stand still too.
  - With the app in the background or the button scrolled away they wait; back in view, the name stands its 6 s and they go on.
  - With "reduce motion" on in the phone, nothing rolls. A screen reader hears only "Đổi ngôn ngữ: Tiếng Việt".
- **A link to one language** (`/en`, `/es`, `/vi`; Pine, Dec 28) opens in that language with no picker. For someone new it becomes their language; for others the saved language stays until they switch.
- **The main address on Google, in shared links and in the title bar** while the picker shows (Pine, Dec 28): "California DMV Written Test Practice (Tiếng Việt, Español)", with the app's main icon as the picture. No "English" in it. `/vi`, `/en` and `/es` keep their own titles and pictures. The English name says "Practice" everywhere, never "Prep".
- **In the middle of a test,** switching keeps the test going. Stats and câu yếu carry over.
- **On Câu hỏi,** switching starts fresh, like a reload: the opened question closes, and search, filters and sorting clear (Pine, Dec 28).
- **On the result page,** switching shows the same result; while another tab has a test going, it closes, as with a reload.
- **Back and Forward** after a switch stay in the new language.
- **Offline:** the phone saves every language, so switching works without internet. In the first minutes of a first visit it may not have the others yet: then the page stays, with a short note.
- **A language goes live only when complete.** A new question waits until all languages have it.

## Pages and tabs
- Tabs: Luyện thi, Câu hỏi, Số cần nhớ. A tab always opens its own page and lights up. The test, result and "Cài đặt & Thông tin" pages light no tab; Thống kê lights Luyện thi.
- **"‹ Luyện thi"** stands on every page entered from Luyện thi: test, result, Thống kê, Cài đặt & Thông tin (Pine, Jan 1, 2027). The three tab pages don't have it.
- The phone's back button moves between pages (address `#bank`, `#nums`, …) instead of leaving the site, by the rules under "Moving between pages". Any open box closes when the page changes.
- Leaving an unfinished test for another page shows the saved note for 4 s; only "Làm tiếp bài dang dở" brings the test back.

## Luyện thi
- **Age-only questions (Pine's OK, Dec 23):** a question tagged for one age group (`age` in the bank) appears in that age's Thi thử only; every other test can show it.
- **Làm 20 câu ngẫu nhiên:** 20 random questions from all 205, answer shown after each. No dialog.
- **Làm 20 câu số cần nhớ:** 20 random from the 58 number questions, answer after each. No dialog.
- **Thi thử** is a preset like the others: a fixed count, answers hidden until the end (both also choosable in Tự tạo đề) and its own pass mark (the one thing Tự tạo đề can't set). Dialog with the age group (18+: 36 questions, pass 30; under 18: 46, pass 38), saved for next time. No answers until the end.
- **Ôn câu yếu:** dialog. 10 / 20 / 50 only when that many exist, "Tất cả (N)", "Tự chọn" (1 to N). Default: 20, else 10, else Tất cả. With none: a hint and Đóng.
- **Tự tạo đề:** topics (none = all), [Loại câu hỏi](#câu-hỏi) (the same buttons and the same questions as on Câu hỏi; Pine, Dec 31), count (default 20, or Tất cả; capped at what fits), answers after each or at the end. The box opens on the defaults every time; its choices aren't saved (Pine, Dec 25). "Về mặc định" resets them while it is open. When nothing fits, it says so and Bắt đầu is gray.
- **Starting anything while a test is unfinished** asks once, at the moment of the start ("Bỏ bài đang làm?"): on a press of the two "20 câu" buttons, and after Bắt đầu in the three boxes, which open without asking (Pine, Dec 25). "Đóng" keeps the old test and stays on the page, and the box's choices are gone; "Bắt đầu bài mới" drops the old test and starts with the choices made. What a dropped test leaves in the stats follows the stats rule under Test page.
- **Làm tiếp bài dang dở** shows only with an unfinished test, with its name and x/y answered.
- **Tiến độ:** before any answer "Chưa có lịch sử…"; after: one line with a small ring, "Tiến độ" and "x/205 câu", folded on phones and open on desktop; opening it shows % trả lời đúng, câu yếu (red/orange count), a bar, and "Thống kê ›". The fold stays as the user left it while the page is open.

## Test page
- Name from the fixed list; "Câu x/y"; a signal strip (a lane bar over 40 questions) lights each answered question: green with a drawn white ✓ when right, red with a drawn white ✕ when wrong (so colour is never the only sign), warm white with no mark when answers are hidden; the current one is yellow.
- **Stats follow answer visibility, not the test's kind (Pine, Dec 21).** Answer shown after each question: the first pick is final and counts at once (a dropped test keeps what was answered); the answer, explanation and reference show. Answers hidden until the end (Thi thử, or Tự tạo đề's choice): picks can change, nothing shows, and nothing counts until the test is graded at the end or by Dừng; a dropped one counts nothing.
- "Tài liệu tham khảo" under an answer shows three lines only (Pine, Dec 21-22): "Mở Sổ tay lái xe DMV 2025" (link), the part and section with "trang N", and "Trích dẫn: “…”" with the quote that holds the right answer.
- Keys: 1/2/3 or A/B/C pick, Enter goes on (on a focused button or link, Enter presses that instead). No key answers while a box is open or with Ctrl, Cmd or Alt held. "Câu tiếp theo" works only after a pick.
- **Dừng** always asks first. With no answer: "Bạn chưa trả lời câu nào, nên bài này sẽ bị bỏ." and "Dừng" drops the test. With answers: "yes" grades only the answered ones at an 80% mark.
- The test is saved after every pick and move, and survives a reload or closing the browser.

## Result page
- Score ring, name, "Cần đúng X/Y câu", Đạt / Chưa đạt. Pass mark: Thi thử uses its own number; every other test 80% (rounded up).
- "Câu sai (N)" open, "Câu đúng (N)" folded (open when nothing is wrong); each row has #number, your pick and the answer, explanation and reference.
- **Làm lại câu sai:** only this round's wrong ones, answer after each (also after Thi thử), name "Làm câu sai"; greyed when none. The saved settings stay.
- **Làm đề khác:** a new test from the saved settings (same kind and count), also when the test was started in another tab. After Ôn câu yếu with no câu yếu left, its box says so. After Tự tạo đề with "Hay sai" and none left, its box opens with the same choices and says that nothing fits (Pine, Dec 31).
- **‹ Luyện thi** or any tab: ends the test (saved settings and result cleared).

## Câu hỏi
- All questions by topic, each topic folds; Mở/Thu gọn tất cả icons. Topics start folded; a new search or filter opens the topics with matches (Pine's OK, Dec 23). "Thu gọn tất cả" leaves only the topics and "Mở tất cả" lists every question with its details closed, with or without a filter; what is folded stays folded until the search or filter changes, and "Hiện toàn bộ câu hỏi" brings the topics back as they were before it (Pine, Dec 31). Modes: Tự kiểm tra (answer hidden until a pick) and Xem đáp án (answer shown).
- Search by text or by number ("59" or "#59"). In every language, letters typed without marks also find those with them ("bung binh" finds "bùng binh", "senal" finds "señal"); a mark that is typed counts, so "đèn" finds only "đèn" (Pine, Dec 29). Curly and straight apostrophes and quotation marks are the same. Filters: Chủ đề chips, Sắp xếp theo (Số câu keeps topic groups; Sai nhiều nhất, by share of wrong answers, Chưa làm trước and Thường gặp trước give one list), Loại câu hỏi (Có hình, Thường gặp, Có số cần nhớ, Hay sai, Đề mẫu DMV, Xử lý tình huống; Pine, Dec 31). None chosen means all; several narrow the list, together with the topics.
- "Sai nhiều nhất" and "Hay sai" are greyed, with a hint, until there is a wrong answer.
- Count bar: "205 câu" with no filter; while filtering, "Hiện toàn bộ câu hỏi" on its own row above, then a filter icon and "x/205 câu" (screen readers hear "Đang lọc"). A sort alone is not filtering.
- Answering in Tự kiểm tra counts in the stats, like a test (Pine, Dec 21). The question's dot, its "Bạn đã làm" line and "Hay sai" follow at once; the list keeps its rows and order until the next filter, sort or visit (Pine, Jan 1, 2027).

## Số cần nhớ
- Every number question (58) by topic: what, value, #number. "Làm 20 câu số cần nhớ" from Luyện thi practises them.
- **Wrong-answer pools (Pine, Dec 20/22):** in any test, a number question shows its right answer and 2 wrong values drawn at random from its pool (4 to 7 values, same wording with only the numbers changed), so the number has to be remembered. A saved test, its result and a reload keep the same two; a retry or a new test draws again. Câu hỏi keeps each question's own fixed choices.

## Thống kê (from Tiến độ)
- Tổng quan (2x2 on a phone, one row on desktop): câu đã làm, lượt trả lời, % trả lời đúng, câu yếu (red and orange); the same measures and names as in Tiến độ. Topics never tried are not listed. Chủ đề hay sai: topics by % wrong.
- **Xem từng câu** (Pine, Dec 30): every question in four groups by level (Hay sai, Sai đôi khi, Ít sai, Chưa làm), closed at first; empty groups are not shown. In a group: most times wrong first, then the higher share wrong, then the number; Chưa làm by number. No sort, no filter.
- A row shows the number, the question, "Lần cuối đúng" or "Lần cuối sai" (from the second try on) and "Sai x/y lần". It opens that question in Câu hỏi. Groups stay as left during a visit.
- "Xóa thống kê" asks in a box ("Xóa thống kê?", with "Đóng" and "Xóa hết"; Pine, Jan 1, 2027), then clears all stats; the groups start closed again. A double tap on it never erases.

## Cài đặt & Thông tin
- Under the handbook note, the DMV's credit line as the license asks: "California Driver's Handbook, California Department of Motor Vehicles, licensed under CC BY-NC 4.0." (Pine, Dec 22).
- Language (also the language button), then theme (also the sun/moon icon; with "Theo máy" the icon follows the phone at once, Pine, Dec 28), handbook link, version.
- **Về bộ câu hỏi** (Pine, Jan 1, 2027): one section to read, nothing folds. The numbers and what "Thường gặp" means; the sources, those of the DMV and those of the community, each with its number of questions, most first; the pictures. Only sources that gave a question are listed. That the answers were checked stands once, with the handbook.

## Boxes and lists (Pine, Jan 1, 2027)
What opens on top of a page: the boxes, and two small lists, the languages and the topics of "Đề tự chọn".
- **A tap outside** closes it and changes nothing, like "Đóng" ("Làm tiếp" in "Dừng bài thi?"). Three stay open: Tự tạo đề, where the choices would be lost, and "Bài thi đang mở ở nhiều tab" and the slow-network screen, which need an answer. A press that began inside the box doesn't count.
- **The phone's Back and Esc** close only what is open, and the page stays. They also close Tự tạo đề and "nhiều tab".
- **On the first page of a visit** a browser without `CloseWatcher` can't tell the app about Back while a list is open, so Back leaves the app there.
- **A double tap** never answers or closes the box that its first tap opened, so it can't drop an unfinished test or erase the stats. Nor does it press anything on a page that its first tap opened.

## Moving between pages (Pine, Dec 22)
- **Back with a box or a small list open** closes only that ([Boxes and lists](#boxes-and-lists-pine-jan-1-2027)). A box closed by its own button leaves no extra Back step.
- **Back never reopens the test page** (only "Làm tiếp bài dang dở" does) and never brings back a result that was left; it skips them to the page before.
- **The result page stays** on a reload and on a new visit, until it is left.
- **Leaving the result page ends the test:** any tab or "‹ Luyện thi" clears its settings. Its own buttons (Làm lại câu sai, Làm đề khác) keep them, however many times.
- **A started test keeps its settings**, also after a reload, until it ends (its result page is left, or a new test is confirmed over it).
- **Back from a question opened in Thống kê** returns to the same place in the list, with its group open, also when the answer moved the question to another group (Pine, Dec 30).
- **Kept as is:** Câu hỏi search and filters stay while switching tabs (a reload or a Thống kê row clears them).

## Map of pages and moves
Not drawn, because it works the same everywhere: a tab opens its own page, sun/moon only switches the theme, the language button only the language, a reload stays on the page.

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
  state "Hỏi: xóa thống kê?" as Clear
  state "Câu hỏi" as Bank
  state "Số cần nhớ" as Nums
  state "Cài đặt & Thông tin" as About

  [*] --> Home: mở trang
  Home --> Busy: 20 câu ngẫu nhiên / 20 câu số cần nhớ khi có bài dở
  Pick --> Busy: Bắt đầu khi có bài dở
  Busy --> Home: Đóng
  Busy --> Test: Bắt đầu bài mới
  Home --> Pick: Thi thử / Ôn câu yếu / Tự tạo đề
  Home --> Test: 20 câu ngẫu nhiên / 20 câu số cần nhớ
  Pick --> Test: Bắt đầu
  Pick --> Home: Đóng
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
  Stats --> Home: ‹ Luyện thi
  Stats --> Bank: chạm một câu
  Stats --> Clear: Xóa thống kê
  Clear --> Stats: Đóng / Xóa hết
  Home --> About: Cài đặt & Thông tin
  About --> Home: ‹ Luyện thi
  Nums --> Busy: Làm 20 câu số cần nhớ
```
