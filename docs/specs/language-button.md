# The language button

**Status: approved by Pine on Dec 29, 2026, with its small choices. Its own release, 1.32.0.**

## Goal
Someone who missed the language screen and can't read the page finds the way to their language. A green button with the language's name takes the globe's place, and the names roll through it: Tiếng Việt, English, Español.

**Not in this change:** the list that opens, how switching works, the language setting, saved data.

## Decided (Pine, Dec 29)
| What | Decision |
|---|---|
| Look | The name itself on a pale green fill. No globe, no arrow |
| Narrow phones, under 400 px wide | Its own third line, under the small line, on every page that shows the title: Luyện thi, Câu hỏi, Số cần nhớ, Thống kê, Cài đặt & Thông tin |
| Everywhere else: wider phones, computers, test and result pages | Left of the sun/moon, where the globe is today |
| Movement | The names keep rolling up. Each stands still for 6 seconds, one roll takes 0.9 |
| Where they roll | Everywhere the button is: it's the button's one default behavior. That includes the test page and the result page |
| Language picker, the page a new person sees first | It has no language button, so nothing rolls there. Its hint at the bottom goes ("Đổi lúc nào cũng được bằng biểu tượng này.", its English and Spanish lines and the globe), because the rolling names already show where to switch |
| Small line | The language's name goes: "Hạng C. Sổ tay lái xe 2025" |

Pictures: project files, `vietnamese-dmv/review/language-banner/`, all that start with `round8`; `round8.html` moves. It is older than two decisions: it still shows the test page standing still, and the hint on the picker.

## Small choices (Pine: 1 to 5 yes, and told of 6)
| # | Case | Decided |
|---|---|---|
| 1 | Opening the app | The names roll at every opening, not only on the first visits. The first change comes after 1.5 seconds, so a lost person sees it soon; after that every 6 |
| 2 | Tap on the button | The names stop on the current language and the list opens. They stay still until the app is opened again or reloaded. Accessibility guidance asks for a way to stop text that keeps moving |
| 3 | After switching language | It stands still, until the next opening |
| 4 | App in the background, or button scrolled away | The names wait. Back in view, the same name stands its 6 seconds, then they go on. Changing pages inside the app doesn't restart them |
| 5 | "Reduce motion" on in the phone | It stands still everywhere |
| 6 | Screen reader | It says "Đổi ngôn ngữ: Tiếng Việt" once. The rolling names are hidden from it |

## Does it fit?
Measured on a mockup made of the app's own styles, fonts and texts, in light and dark.

| Phone width | Title | Top of the page |
|---|---|---|
| 320 to 399 px, third line | One line in all three languages, also at 320, where it takes two today | 90 px in Vietnamese, 87 in English and Spanish. Today 62, but 77 to 99 where the title takes two lines |
| 400 to 430 px, beside the sun/moon | One line in all three languages | 62 px, as today |

- **400 px is the right limit.** In one row the English title needs about 399 px, the Spanish one 397 and the Vietnamese one 364. At exactly 400 px the English title ends 5 px before the button; at 412 px it's 17.
- **When it doesn't fit,** as with very large text in the browser, the title takes a second line and the buttons stay whole, as today.
- **On narrow phones the page starts up to 28 px lower,** so the settings link at the bottom of Luyện thi can need a small scroll.
- **Tap areas:** 76 x 44 px or more, none overlap. Text on the fill: contrast 4.8 to 1 in light, 5.3 in dark (4.5 is the usual minimum).
- **Nothing shifts:** the button is always as wide as the longest name.

## Texts
| Where | Vietnamese | English | Spanish |
|---|---|---|---|
| Small line | Hạng C. Sổ tay lái xe 2025 | Class C. Driver's Handbook 2025 | Clase C. Manual del DMV 2025 |
| Screen reader: today's label and the name | Đổi ngôn ngữ: Tiếng Việt | Change language: English | Cambiar idioma: Español |

The picker's hint leaves all three languages.

## Files
No new saved data and nothing more to download.
- `src/index.html`, `scripts/build.mjs`: the button holds every live language's name, from the same list as today's menu. A new language joins by itself.
- `src/js/language-button.js`, new and small: only the rolling, the same for every place. No page has a setting for it. `language.js` keeps the list and the switch.
- `src/style.css`: one place for the button's look, two color variables with a light and a dark value, one rule for the third line under 400 px. On the third line the list opens under the button, at the left.
- `src/main-page.html`, `src/js/main-page.js`: the picker loses its hint. The globe drawing leaves both pages.
- `data/locales/*/ui.json`: the small line, and the hint's text goes.
- `docs/BEHAVIOR.md` (Languages with the picker, Cài đặt, page map) and `docs/UI-UX.md` (Header): the globe becomes this button. Today they ask for it on the title's line in every width.

## Steps
1. The button, its places and texts, not moving yet. Tests in all three languages.
2. The rolling and all cases in the table above, with tests.
3. The picker without its hint, docs, every test on GitHub.
4. Pictures for Pine, then live on Pine's word.

## Checks that prove it's done
Automatic, on GitHub, no AI.
- **Place:** at 320, 360, 384, 399, 400, 412 px and on a computer, on every page, in each language: right place, title and small line on one line, no overlap, tap areas of at least 44 px.
- **Movement, with a test clock:** 1.5, 6 and 0.9 seconds; the order; nothing beside it shifts.
- **It rolls in every place:** each page with the title, a test and the result page, on a phone and on a computer.
- **Stops and waits:** cases 2 to 6, each with its own test.
- **The picker:** no hint, no globe and no language button; the rest works and looks as today.
- **During a test:** the rolling moves nothing else on the page, and the test's pictures stay the same in every run, because the names are frozen for them.
- **The list** opens, closes and switches as today, from both places. A test in progress keeps its question and answers.
- **Everything else looks the same:** pictures before and after differ only in the top of the page and the picker's hint.

If something is wrong after the release, the globe comes back as a new version. Nothing saved depends on this change.

## Usage
$5 to $12 for steps 1 to 4. *This is a low-confidence hypothesis to explore, not a confirmed fact.*
