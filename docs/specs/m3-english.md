# Milestone 3: the English version

**Status: written Dec 28, 2026. All 8 questions are answered. Open: the English name (9), the small choices and Pine's OK. Nothing is built.**
The five milestones: 1 text (done), 2 code split (done), **3 English live**, 4 Spanish live, 5 Android.

## Goal
People can use the whole app in English, with the same questions, pages and rules as in Vietnamese, and switch between the two at any moment without losing a test or stats. Spanish can later be added the same way.

**Not in this milestone:** Spanish on screen, Android, the README and title review (after Spanish), a real app icon (later, before Android), search without accents (Spanish step), the merge block (its own step).

## Decided (Pine)
- One page per language: `/vi`, `/en`, later `/es`. The main address leads to the saved language, or to the picker.
- The picker shows at the main address, on a first visit or with no saved data, with the device's language highlighted. People who already use the app stay in Vietnamese and see no picker.
- A language icon at the top right beside the sun/moon icon, and the choice in settings too.
- Switching in the middle of a test keeps the test going. Stats and weak questions carry over.
- The phone saves every language, so switching works offline.
- A language goes live only when complete; a new question waits until all languages have it.
- Shared parts once, each language's values swapped in. A release goes live only on Pine's word.

## Pine's answers (Dec 28)
Pictures: project files, `vietnamese-dmv/review/m3-english/`.

| # | Question | Answer |
|---|---|---|
| 1 | Picker (pictures 1, 1b) | Choose, then Continue. Above the title: two speech bubbles, "ă" and "A" |
| 2 | Language icon (picture 2) | The globe alone. It opens a short list with a ✓ at the current language. No flags |
| 3 | English title beside two icons (picture 5) | A little smaller, on one line; two lines on narrow phones |
| 4 | Someone who uses Vietnamese opens an `/en` link | English opens; their own language stays Vietnamese until they switch themselves |
| 5 | Someone new opens an `/en` or `/vi` link | Straight into that language, no picker; it becomes their language |
| 6 | Switching on Câu hỏi | Starts fresh, like a reload: the opened question closes, and search, filters and sorting clear |
| 7 | The main address on Google and when shared | Title "California DMV Written Test Prep (Tiếng Việt)"; Español joins the parentheses when it's live. Picture: the app's main icon, today's green check until a real one is designed |
| 8 | One release or two | Two: first the new addresses and the offline worker, Vietnamese only; then English |

**Open, found while checking the answers against each other:**

| # | Question | Choices, my pick first | Why |
|---|---|---|---|
| 9 | **The English name.** Question 7 says "Test **Prep**"; the English app says "DMV Written Test **Practice**" in its top bar, title and link preview | **A** "Prep" everywhere. **B** keep "Practice" inside the app | One name for one app. "DMV Written Test Prep" is shorter too: at the smaller size of question 3 it stays on one line on narrow phones as well (221 px wide, 242 px of room on a 360 px phone) |

The rules among these are in [BEHAVIOR, Languages](../BEHAVIOR.md#languages-pine-dec-25-and-28).

## What changes for people
**New person, main address.** The picker: the device's language is already selected, a tap on another selects that one, and "Tiếp tục" / "Continue" opens the app. The title and the button follow the selected language. The language is saved on that button, not before.

**Someone new with an `/en` or `/vi` link.** Straight into the app in that language, which becomes theirs. For someone who already has a language, the link changes nothing saved.

**Person who uses the app today.** Opens it as always, from the same link or home-screen icon, in Vietnamese. New for them: the language icon, and "Ngôn ngữ" above "Giao diện" in Cài đặt.

**Switching** (icon or setting). The same page opens in the other language: same question, choice order and answers in a test; the same result; the same tab. Câu hỏi starts fresh, like a reload. It asks nothing. The choice is saved, so the main address and the home-screen icon open that language from then on.

**Back after switching** goes to the page before, in the language they're in now.

## Addresses and files
| Address | What it is |
|---|---|
| `…/dmv-writing-test-prep/` | small page: goes to the saved language at once, or shows the picker |
| `…/vi/`, `…/en/` | the app, one page each, as today |

```
src/main-page.html     the main address: picker and the jump to a language
src/js/language.js     saved language, switching, the icon's list, the setting; beside theme.js
src/static/slow.html   the slow-network screen, out of the worker's code

dist/
  index.html  version.json  sw.js  sitemap.xml  robots.txt  icon.svg  fonts/  readme/  og.png
  vi/   index.html  slow.html  manifest.webmanifest  og.png
  en/   index.html  slow.html  manifest.webmanifest  og.png
```
The list of languages stays in one place (`scripts/lib/bank.mjs`) and gets each language's own name and whether it's live. A language that isn't live is built and checked, but not published: English until step 7, Spanish until milestone 4.

**Google and link previews.** Each language page names its own address, title, text and picture, as today. The main address has the title and icon of question 7, also in the browser's title bar while the picker shows. They come in with the picker (step 5); in 1.29.0 the main address keeps today's. The pages point to each other as translations, and the main address is the one for "any other language". The sitemap lists all three. Google has to learn the `/vi` address, so the place in the results may move for a while; GitHub Pages can't send it a permanent redirect.

## Build
`npm run build` makes every live language, then the shared files. The Vietnamese page must come out as in 1.28.2, except for the lines that name its address, the path to the fonts and the new parts. `node scripts/build.mjs es` still builds one language alone, for its tests.

## Offline worker
One worker at the main address serves all pages.
- **Saves** the main page, every live language with its slow-network screen, fonts, icon. English adds about 75 KB to download, once per release.
- **The six loading rules stay** ([BEHAVIOR](../BEHAVIOR.md#loading-pine-dec-24)), for each language page by itself: own fingerprint in `version.json`, own download, own choice on the slow screen. Today there's one of each for the whole site, so English could be handed the Vietnamese page.
- **The main page opens from the saved copy at once**, with no check of its own. Otherwise a slow phone would wait up to 5 seconds twice. It's renewed with each release.
- **`/en` without the last slash** is sent on to `/en/`, also offline.
- **Deletes only its own old copies.** Today it deletes every saved copy under pinexmas.github.io, also of another site of yours.

## Saved data
One new entry, `vndmv.lang`: `vi` or `en`. A single word like the theme, so no number and no new format; it gets a place in the table of [save formats](../BEHAVIOR.md#save-formats). Everything else is already without language since format 2.

**Who counts as someone who already uses the app?** Anyone with any `vndmv.…` entry but no saved language. Today's app leaves two on the first visit, before any answer, so nobody who opened it before gets the picker. That includes people who first come between the two releases. The exceptions: they cleared their browser or use another one.

## Unusual cases
"Tried" = I ran it on a scratch copy: the real pages of 1.28.2 in the new addresses, with a small trial worker.

| Case | What happens | |
|---|---|---|
| Old link or home-screen icon to the main address, also `#bank` | Opens `/vi/` at the same page | tried |
| Update arrives in the middle of a test | The test goes on at `/vi/`, same question and answers | tried |
| Update while offline | 1.28.2 opens as before; the update comes at the next visit online | tried |
| Update on a slow network | Today's slow screen shows once, then the app opens at `/vi/` | tried |
| Tab of 1.28.2 still open beside a new one | The one-tab lock and stats work across them, because their saved form doesn't change. A reload moves it to `/vi/` | from the code |
| Two tabs, two languages | Each keeps its language. A test in both: the lock note shows, each in its own language. The main address opens the one chosen last | tried |
| Switching offline | Works, in a test too | tried |
| Switching offline before the phone saved the other language (first minutes of a first visit) | Stays on the page, with the short note "Chưa tải được English. Thử lại khi có mạng." | the page can tell: tried |
| Phone that can't save anything | The picker shows on every visit to the main address. In a trial, a switch lost the test. To keep your rule, the page hands over what it holds in memory through the tab itself | tried that it gets through |
| Back after switching | Today's pages behind it are still Vietnamese. The first try went back to Vietnamese; with one more check the tab stays in the chosen language, and Back still skips a left test | tried |
| Switching on the result page | The same result in English; Làm đề khác works | tried |
| The same, while another tab has a test going | As with a reload today: the result closes and Luyện thi opens | from the code |
| A box is open (Dừng, Tự tạo đề) | The icon can't be tapped until it's closed, like sun/moon | from the code |
| Phone in a third language | Both languages show, English first and selected | |
| Saved language that isn't live (after going back a version) | Counts as none saved | |
| iPhone home-screen icon | It keeps its own data, apart from Safari (as far as I know; no iPhone to try). Old icons stay in Vietnamese; a new one asks once more | not tried |
| `/es` before Spanish is live | "Not found", as for any wrong address | |

## English texts that don't fit yet
| Text | Fix |
|---|---|
| Title beside two icons (phone) | a little smaller (question 3); the icons never drop to a second line, in any language |
| "Dirt shoulder" runs over the edge of its picture (picture 7) | long words go on two lines; Vietnamese doesn't change |
| "1/205 questions" breaks in the Progress box (desktop) | stays on one line |
| Search text, 248 letters, limit 220 | "Free practice in English for the California Class C written test: a 36-question mock test like the real one and 205 questions checked against the California Driver's Handbook, with explanations and stats. No sign-up." (216) |
| Handbook note says "the newest PDF" | "the newest the DMV offers", as in Vietnamese |

## Steps
Each step is its own commit on the branch, all tests green before the next.

| Step | What | Proof |
|---|---|---|
| **1** | Build: one folder per language; the main page only jumps to `/vi/` | Vietnamese page same as 1.28.2 but for the listed lines |
| **2** | Worker: per page, slow screen in its own file, only its own copies | all offline tests, with two languages on a test copy; update from 1.28.2 |
| **3** | Addresses for Google and previews, manifest | tests |
| | ***1.29.0** goes live, on Pine's word: Vietnamese only, nothing new on screen* | screens same as 1.28.2, picture by picture; update test from 1.28.2 |
| **4** | `language.js`, icon, setting, switching, Back | new tests for every case above |
| **5** | Picker, with the main address's own title and icon picture | tests |
| **6** | English texts that don't fit | all tests in English |
| **7** | Docs, full run, screenshots for Pine | Pine's word, then live as **1.30.0** |

**If something is wrong after a release:** I undo it as a new version. `/vi/` and `/en/` stay as small pages that lead to the main address, so no link breaks. Saved data needs nothing: older versions ignore the saved language.

## Checks that prove it's done
Automatic, on GitHub, no AI.
1. **Every browser test in both languages**, phone and desktop. They run side by side, so a release takes about as long as today. The `check` that the push check asks for turns green only when both are.
2. **Vietnamese looks and works as in 1.28.2** in the first release: the comparison tool, picture by picture. In the second, only the icon and the setting are new.
3. **Update from the real 1.28.2** to 1.29.0, and from both to 1.30.0, with stats and a half-finished test: online, offline, slow; then back to the version before.
4. **Switching**: in each kind of test, on every page, there and back, offline, two tabs, no storage, Back and Forward.
5. **Main address**: new, old user, each saved language, old links with `#…`, no storage.
6. **Complete**: a missing text or a label that doesn't fit stops the build, in every live language.
7. **Google and previews**: own title, address and picture per language, each within the length limits.

## Small choices
Mine, for Pine to check.
1. The device's language comes first in the picker, already selected. Tapping another one doesn't move the rows. In the icon's list and the setting the order is always Tiếng Việt, English.
2. Languages are written in their own name, with no flags: a flag is a country, not a language.
3. The setting looks like Giao diện and sits above it in the same box (picture 4).
4. A home-screen icon always opens the last chosen language. A new one is named in the language it's added from.
5. No message to today's users that English exists; the icon is enough.
6. The worker stops deleting other sites' copies (found in the code review; your call then).
7. The README stays Vietnamese and keeps its link to the main address.
8. New words: "Đổi ngôn ngữ" / "Change language" (icon), "Ngôn ngữ" / "Language" (setting), "Chọn ngôn ngữ" / "Choose your language", "Đổi lúc nào cũng được bằng biểu tượng này." / "Change it any time with this icon." (picker); "Tiếp tục" / "Continue"; "Chưa tải được English. Thử lại khi có mạng." / "Couldn't load Tiếng Việt. Try again when you're online." (note).
9. The main address's text under its title, in both languages: "Luyện thi viết bằng lái xe California bằng tiếng Việt. Free practice for the California Class C written test, in Vietnamese and English."
10. Its preview picture is the icon in the middle of a plain card, 1200 x 630, because chat apps cut a square one.

## Usage
$15 to $30 for the build, based on milestone 2 (about $17) plus the worker and running everything in two languages. *This is a low-confidence hypothesis to explore, not a confirmed fact.* An independent code review like last time isn't in it (about $10 to $20 then). I report after steps 3 and 5.
