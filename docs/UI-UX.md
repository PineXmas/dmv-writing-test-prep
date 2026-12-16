# UI/UX standards

Every UI change follows these rules. Pine set them (Dec 16, 2026); keep this file short and add to it when Pine adds a rule.
Checks that enforce a rule live in `tests/page.spec.mjs` (section "UI/UX standards"). Every rule that a script can measure gets a test; AI review is only for taste (see README, "Tests and cost").

## Content and wording
- **Natural Vietnamese.** Write how a Vietnamese speaker would say it, never a word-by-word translation. Short labels, plain words.
- **Essentials first, details on tap.** Show the answer or action; put sources, explanations and options behind a tap (`details`).
- **Say what a link does.** A label names what you get, e.g. "Tài liệu tham khảo", not a list of nouns.
- **No marketing words** in labels ("như thật", "tuyệt vời"). The button says what it is: "Thi thử".

## Layout (mobile first, ~390 px wide)
- **No cramped tables on phones.** Long text never sits in a narrow table column. Use card rows: number + full text on top, small stats line below. Check: list text keeps at least 55% of the screen width.
- **No sideways scrolling** at any width.
- **Tap targets at least 44 px** high.
- **One main action per screen**, visually strongest; secondary actions quieter.

## Visual cues
- **Sparse icons**: only for main actions, sections and often-used controls.
- **Legends are visible.** Any colour or symbol code (status dots, image marks) is explained on the same screen without opening a menu.
- **Colour never carries meaning alone**: pair it with a word, icon or position.
- **Dark mode** must look right; use the CSS colour variables, never fixed colours for text or backgrounds.

## Settings and structure
- **Settings live under the gear** in the header (Cài đặt), not inside content tabs. New settings go there.
- **Tabs are for content**: Luyện thi, Câu hỏi, Thống kê, Nguồn.
- **Question numbers** (#59) show in the bank, stats and result review so people can talk about a question, and never during a test.
