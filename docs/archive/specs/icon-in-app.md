# The app icon, and its look inside the app

**Status: live as 1.33.0 since Dec 30, 2026. Approved by Pine that day, with its small choices.**

## Goal
The new app icon goes live, and a few of its drawings show up in the app, so both feel like one suite. The test stays the focus: questions, answers, texts, saved data and every behavior stay as they are. Pictures: project files, `vietnamese-dmv/review/icon-in-app/`.

## 1. Touches in the app (Pine, Dec 30)
| Where | What changes |
|---|---|
| Title | The small icon (traffic light), 40 px, left of the title and its small line, only on screens 460 px or wider. Narrower, so on phones held upright, the header stays exactly as today |
| Language page | The icon without the year, 104 px (70 on phones under 620 px high), takes the place of the speech bubbles |
| Lamps in tests of 40 questions or fewer | The icon's red, green and yellow, a thin yellow edge, no glow except on the current one. Same size |
| Luyện thi, phones | Pale hills and a road above Tiến độ, only where 64 px or more is free. Never on computers |
| Result | A small traffic light in place of ✓ or ✕: green lamp with ✓ for Đạt, red lamp with ✕ for Chưa đạt. The words stay; the box grows about 10 px |
| "Làm 20 câu ngẫu nhiên" | The big pencil in the right corner, in place of the play sign |
| "Tự tạo đề" | A sliders icon in place of the pencil, in the same line style |

The other play signs ("Làm tiếp bài dang dở", the Luyện thi tab) stay.

## 2. The app icon
| Where | Which one |
|---|---|
| Browser tab | Small, the traffic light alone |
| Home screen, and the app list on a computer | Medium, without the year |
| Android, where the phone cuts the icon to its own shape | Medium with more room around it. The drawing must stay inside a circle of 40% of the width, and the round file reaches 48%, so it gets a wider frame |
| iPhone home screen | Medium as a PNG, new: today the site offers iPhones only an SVG |
| Shared link of the main address, README | Medium. `/vi`, `/en` and `/es` keep their picture of the home page, retaken by itself |
| With 2026 | Nowhere on the website: the year would be wrong each January. It waits for Google Play |

## 3. People who already use it
- **In the browser:** the new look comes with the usual update. Tabs may show the old icon for a while.
- **Android home screen, installed with Chrome:** since version 144, Chrome offers a big icon change under ⋮ as "Review app update", and the person can ignore it. It only notices when the icon's address changes, so the new files get new names.
- **iPhone, or a plain bookmark:** the old icon most likely stays until they add it again (not checked on a phone).
- **Offline:** the new icon files join the saved copy: about 21 KB, 6 KB to download. Saved tests and stats aren't touched.

## 4. Rules that change
BEHAVIOR.md: none. UI-UX.md gets these words:
- **Few icons**, added: "Drawings from the app icon stand only in these places (Pine, Dec 30): title, language page, lamps, Luyện thi, green start buttons, result. Never in the question or its answers. A new place needs Pine's pick."
- **Theme**, "reflective yellow only as an edge or glow, never for text" becomes: "reflective yellow only as an edge, a glow or inside a drawing from the app icon, never for text".
- **Header**, added: "From 460 px wide the small app icon stands left of the title and its small line. Narrower, there is no icon."
- **Languages**, added: "The picker has the app icon on top."
- **Luyện thi**, added: "The main button has the big pencil in its right corner instead of a play sign. On phones, pale hills and a road stand above Tiến độ when 64 px is free."
- **Test page**, "a dark signal strip" becomes: "a dark signal strip with a thin yellow edge, its lamps in the app icon's colours".
- **Result**, "a big Đạt or Chưa đạt" becomes: "a big Đạt or Chưa đạt beside a small traffic light with its green or red lamp on".

STATE.md loses "design a real app icon".

## 5. Files
- `src/static/app-icon.svg` and `src/static/tab-icon.svg`: the only two sources. The build makes the Android icon from `app-icon.svg`; it differs only in its frame. The step that takes the README pictures also makes the PNGs. The old `icon.svg` goes.
- The title and the browser tab use the same file, and so do the language page and the home screen. No drawing is kept twice or per language.
- Pencil, hills, traffic light and sliders: one drawing each in `src/index.html`, beside today's icons. The lamps' colors are variables in `src/style.css`; the hills have a light and a dark value there; the pencil and the light look the same in both.
- `src/js/pages/result.js` picks the lamp. The green start button is one style for every place that has it.
- `scripts/build.mjs`, `manifest.webmanifest`, `main-page.html`, `sw.js` list: the new file names.

## 6. Checks that prove it's done
Automatic, in all three languages, light and dark:
- **Header:** no icon under 460 px and the same height as 1.32.2 at 320 to 459 px; from 460 px, title and small line on one line each.
- **Green buttons:** no more lines of text than in 1.32.2 at 320, 360, 384 and 412 px, and the pencil never touches the text. (At 320 px the text already takes two lines today in every language.)
- **Hills:** hidden when less than 64 px is free, never over a button or text, no extra scrolling.
- **Contrast:** the mark in a lamp at least 3 to 1 against the lamp's middle, icons 4.5 to 1. The icon's own green gives about 2.4, so the lamps use a slightly deeper one.
- **Movement:** nothing new moves, so "reduce motion" needs nothing new.
- **Screen readers:** the drawings are silent; Đạt and Chưa đạt are still read.
- **Icons:** every file named in the pages, the manifest and the offline list exists; the Android drawing is inside its safe circle; no file holds a year.
- **Everything else:** all of today's tests, with those on the old lamps, play sign and icon file updated.

Then pictures for Pine, and live only on Pine's word. No AI review.

## 7. Small choices (Pine: yes to all)
1. **Green button on Số cần nhớ:** the big pencil too, so both green start buttons look the same. Pick: yes.
2. **Icon beside the title:** from 460 px in every language, though Vietnamese alone would fit from 413. Pick: one width for all.
3. **The icon with 2026:** not on the website. Pick: yes, keep it for Google Play.
4. **iPhone icon:** add the PNG. Pick: yes.
5. **Lamp green:** slightly deeper than the icon's, so the white ✓ reads better. Pick: yes.
6. **Left as they are:** the slow-network screen, the README's start buttons, the browser bar's green. Pick: yes.

## 8. Version and usage
1.33.0. Usage: $4 to $8. This is a low-confidence hypothesis, not a measured figure. The tests run on GitHub for free.

Sources: [Chrome, web app updates](https://developer.chrome.com/blog/improvements-to-web-app-updates), [web.dev, maskable icons](https://web.dev/articles/maskable-icon).
