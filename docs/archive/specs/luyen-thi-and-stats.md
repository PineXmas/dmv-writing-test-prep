# Compact Luyện thi buttons, and "Xem từng câu" in groups

**Status: live as 1.34.0 since Dec 30, 2026. Approved by Pine that day, with its small choices and the Spanish fix.**

## Goal
Luyện thi takes less height, and the question list in Thống kê is easy to skim. Tests, questions, saved data and the other pages stay as they are. Pictures: project files, `vietnamese-dmv/review/luyen-thi-and-stats/`: 1 (A) and 6 (E3).

## 1. Luyện thi (Pine picked A)
- In the four small buttons the icon stands left of the text, in today's size. The block goes from 225 to 131 px high on a 384 px phone. Same change on a computer.
- The green button with its pencil, "Làm tiếp bài dang dở", Tiến độ and the hills stay.
- Known and accepted with A: "Làm 20 câu số cần nhớ" takes 2 lines at 384 px and 3 at 360. The Spanish label takes 4 at 384 px and 5 at 360 and 320. Nothing is cut off, and the block is still shorter than today. Under 360 px the icon is a little smaller (30 px instead of 38), so the longest Spanish words fit.

## 2. Thống kê, "Xem từng câu" (Pine picked E with E3's row)
- One box with four groups: Hay sai, Sai đôi khi, Ít sai, Chưa làm. Each heading has its shape and color, its name, its count and an arrow, and the whole heading is the button. The headings are the legend, so the separate legend line goes.
- A row: gray #number, then the full question. Under it, small: "Lần cuối đúng" or "Lần cuối sai" on the left, "Sai 5/7 lần" in bold at the right edge. Chưa làm has no small line.
- A tap on a row opens the question in Câu hỏi, as today. The note and "Xóa thống kê" stay below the groups.
- Same on a computer.

## 3. Unusual cases
| Case | What happens |
|---|---|
| No stats yet, or just cleared | Only Chưa làm (205), closed |
| A group with no question | Not shown |
| Answered only once | Just "Sai 1/1 lần" or "Sai 0/1 lần": "Lần cuối" would say the same thing |
| Old saved data without the last answer | "Lần cuối" is left out (today it says "đúng") |
| Back from a question | Its group is still open, at the same place. That also holds when the answer moved the question to another group (changed while building: the top of the list would be far from the next question) |
| Leaving Thống kê another way and coming back | Groups stay as left; a reload closes them all |
| Another tab changes the stats | Counts, groups and scores refresh; open groups stay open and the page doesn't jump. A question may move to another group |

## 4. Rules that change
- **BEHAVIOR, Thống kê:** "Per-question list with sort and filter" becomes: "Every question in four groups by level, closed at first; empty groups are not shown. In a group: most times wrong first, then the higher share wrong, then number; Chưa làm by number. Groups stay as left during a visit, and Back from a question returns to it." The Moving between pages section gets the same last point.
- **UI-UX:** the Luyện thi grid gets "icon left of the text". New line for Thống kê: "The group headings are the legend. A row has the number in front of the question and the score at the right edge of the small line."

## 5. Files
- `src/style.css`: the four buttons and the rows, changed in their existing rules. `src/index.html`: the two menus and the legend line go.
- `src/js/pages/stats.js`: groups and one order in place of the sort and filter lists. `src/js/nav.js`: a small addition for Back.
- `data/locales/`: the texts of the menus go, three short ones come in, in all three languages. The Spanish "Lần cuối" text gets shorter so it fits the smallest phone.
- Leftover from 1.33.0: the unused old `icon.svg` goes, as that spec already says.
- README and shared-link pictures show Luyện thi: they are retaken by themselves.

## 6. Checks that prove it's done
Automatic, in all three languages:
- **Buttons:** icon left of the text, nothing cut off or too wide at 320, 360, 384, 412 and 1280 px, tap size at least 44 px, block shorter than in 1.33.0.
- **Groups:** right questions and counts in each (they add up to 205), right order, empty ones hidden, all closed at first.
- **Row:** score at the right edge, small line on one line at 320 px, the question keeps at least 55% of the width.
- **Each case in section 3**, the other-tab one with two real tabs.
- **Keyboard and screen readers:** a heading opens with Enter, says its name, count and open or closed; focus stays in place on a refresh.
- **Everything else:** all of today's tests; those that use the two menus are rewritten for the groups.

Then pictures for Pine, and live only on Pine's word. No AI review.

## 7. Small choices (Pine: yes to all)
1. **No sort menu.** Pick: yes.
2. **No filter.** The groups replace it, and the single list "Câu từng sai" goes. Pick: yes.
3. **Order in a group:** most times wrong, then the higher share; Chưa làm by number. Pick: yes.
4. **"Đúng liên tiếp"** leaves the list. Pick: yes.
5. **Groups closed** when the page opens. Pick: yes.
6. **Empty groups** are hidden, not shown with 0. Pick: yes.
7. **Back from a question** returns to that place in the list. Pick: yes, as most apps do.
8. **"Sai nhiều nhất" on Câu hỏi** keeps its own order, by share. Pick: leave it.

**The Spanish fix (Pine: yes):** two spots on the smallest phones (320 px). The two answer buttons on Preguntas were cut off, and Practicar was 2 px too wide because of the Progreso line.

## 8. Version and usage
1.34.0. Usage: $3 to $6 plus about $1 for the Spanish fix. This is a low-confidence hypothesis, not a measured figure; the build of 1.33.0 came to about $3.60. The tests run on GitHub for free.
