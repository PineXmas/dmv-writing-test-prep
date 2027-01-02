# Question bank

205 questions in 14 topics, each with 3 choices, an explanation and a reference to the 2025 handbook (the current one as of Dec 16, 2026; [the English one online](https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/) was last updated Sep 18, 2025). The bank is done (Pine, Dec 20): no more Quizlet reading. `npm run validate` enforces the rules marked ✓.

## Content rules (Pine)
- **The handbook decides.** Every question has a part, section, printed page (PDF page minus 6) and a short quote that is on that page ✓. Claims that contradict the handbook or aren't in it are never asked; the 10 found are [below](#left-out-claims). Kept by Pine, though a handbook lacks a detail of them: #7, #16, #48, #135, #181 and #193 ([why](archive/specs/m1-text.md)).
- **English first** (Pine, Dec 27): where the handbooks disagree, the English one is the reference, and Vietnamese and Spanish are adjusted to it. Decisions made before that stay.
- **Thường gặp** (`hot`, 54 questions) ✓: in a current DMV sample test, or the DMV 2014 booklet (DL 5S), or in 2 or more Quizlet sets shared by real test takers. Other practice sites don't count.
- **Đề mẫu DMV** (`official`, 51) ✓: in one of the DMV's 4 current sample tests for class C (all 40 questions are in) or DL 5S.
- **Số cần nhớ** (`number`, 58) ✓: each row of the numbers table maps to the one question that asks it.
- **Xử lý tình huống** (`situation`, 56) (Pine, Dec 31): something is happening on the road or with your car right now, and the question asks what you do next or who goes first. Not what a sign or line means, when something is allowed, or how to do a normal turn, lane change or parking. Never on a Số cần nhớ question ✓. Each pick, with the borderline ones, is [in the archive](archive/specs/xu-ly-tinh-huong.md).
- **Wrong-answer pools** ✓: each number question has 4 to 7 wrong values in the right answer's exact wording with only the numbers changed. Câu hỏi keeps the fixed choices.
- **Age** (`age`): #174 is asked only in the 18+ Thi thử, and #180, #181, #182 and #186 only in the under-18 one; other tests can show them.
- **The right answer must not stand out** ✓: never more than 1.6 times (and 15+ letters) longer than every wrong one. The one exception is #198.
- **Wording:** natural Vietnamese ([UI-UX](UI-UX.md#content-and-wording)). Missing an exit or turn = "lỡ (huốt)"; missing a step = "lỡ" or "quên". Exceptions in general = "(trừ trường hợp ngoại lệ)"; one that is named = "trừ khi ...". The first mention in a question is "DUI (lái xe dưới ảnh hưởng của rượu bia, ma túy hoặc thuốc)", then plain "DUI".

## Files
| File in `data/` | Holds |
|---|---|
| `bank.json` | the facts, with no language: ids, numbers, topic key, choice letters, the right one, picture, sources, tags |
| `locales/<vi, en, es>/questions.json` | each question's text by id: question, choices by letter, explanation, handbook page, section and quote, number and wrong values |
| `locales/<lang>/ui.json` | every label of the app, topic names, sources |
| `locales/<lang>/handbook.json` | the handbook's name, edition, link and part titles |
| `locales/glossary.json`, `limits.json` | agreed terms and words to avoid; the longest a label may be |

`scripts/lib/bank.mjs` joins them into the questions the page shows. All three are live. Every change to a question or label is made in all three languages ✓. A choice letter, and a place among the wrong values, means the same in each of them, because a saved test stores those ✓ (numbers).

## Ids and numbers
| Field | Example | Who sees it | Rule |
|---|---|---|---|
| `id` | `q-891b64` | code only | Permanent. Stats and saved tests use it. Never change or reuse it |
| `no` | `59` | people ("#59") | For talking about a question. Never reused ✓ |

`numbering` in `bank.json` holds `lastNo` (highest number given) and `retiredNos` (numbers of removed questions). Numbers run 1 to 206 in topic order since 1.18.0, the only renumbering; #76 is retired.

- **Add:** a new `id` (`q-` plus 6 unused lowercase letters or digits) and `no` = `lastNo` + 1, then raise `lastNo`. It shows inside its topic group.
- **Remove:** delete it and add its `no` to `retiredNos`.
- **Edit:** change the text freely; keep `id` and `no`.

## Sources
| Source | Used for |
|---|---|
| DMV Vietnamese handbook 2025 (PDF and text by page in `data/handbook/`) | the answer to every question |
| DMV sample tests 1 to 4, class C, in English | 40 questions; the DMV gives no answer key, so answers come from the handbook. 39 are the same in English, Vietnamese and Spanish (compared Jan 1, 2027), so the English ones are the reference (Pine). In test 1 the parallel parking question differs: Vietnamese and Spanish ask for the 18 inches (#113), English for the steps. #113 counts for it, and the English one isn't added (Pine) |
| DMV DL 5S VI (2014) | 16 questions, all still right by the 2025 handbook |
| WOW Law Group, dmvcalifornia.us, Wayground, Quizlet sets | what gets asked; some of their answers were outdated or wrong |

**When the DMV publishes a new edition:** check every question against it, then change `data/handbook/`, each `handbook.json` and the year in the README's three languages. The README's tag says "latest edition", so until that is done, put the year there instead.

Community questions were rewritten in our own words, never copied; DMV wording is reused lightly. `sources` lists every source with a similar question; `dmvSources` in `bank.json` says which are the DMV's own, and `ui.json` gives each a `name` and, where needed, a line `about` it. A source that no question has is removed everywhere ✓. If the survey is ever reopened: California sets only, any language, matched by the rule tested; the list of sets already seen is in project files.

## Left-out claims
From older or community sets, checked in 2026. Don't add them back. The app showed this list until 1.30.0.

| Claim | Why it's out |
|---|---|
| Minimum insurance 15/30/5 | outdated: $30,000/$60,000/$15,000 (p. 76, #201) |
| Fleeing the police with a serious injury: 5 years | outdated: up to 7 years (p. 53, #188) |
| Child seat only for a 5-year-old under 60 pounds | outdated: under 8 years or under 4'9" (p. 66, #169) |
| Move Over: 20 mph under the limit | the handbook gives no figure (p. 49, #48) |
| Tailgated: tap the brakes | wrong in DMV sample test 4: change lanes (#80) |
| Thick fog: fog lights or low beams | low beams, never only parking or fog lights (p. 64, #129) |
| Two vehicles turning left from opposite sides; 15 mph in parking lots | not in the handbook |
| Traffic school every 18 months; a ticket affects insurance for 3 years | the insurance part isn't in the handbook |
| Temporary permit 60 days; DUI fine $390 to $1,000; disabled-parking fine $250 to $1,000 | not in the handbook |
| Life jackets on ferries, pumping gas, 6 inches or 2 feet of floodwater | not in the handbook |

**Test format:** the DMV states the 80% pass mark and 3 tries per application. The counts (18+: 36 questions, 30 to pass; under 18: 46, 38 to pass) come from a 2006 DMV report and several third-party sites, not from a current DMV page. So "Bài thi thật" gives the counts as what is usual ("thường là 36 câu"; Pine, Jan 1, 2027), and the 80% and the 3 tries as facts.
