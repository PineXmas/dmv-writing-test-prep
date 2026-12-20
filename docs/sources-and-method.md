# Vietnamese CA DMV practice bank: sources and method (built 2026-12-16)

## Real test format (Class C, first-time applicant)
- DMV permit page: multiple choice from the handbook, pass mark 80%, testing must start before 4:30 p.m.
- Count of questions: not stated on the DMV page. A DMV research report (S2-221, 2006) has adults on a 36-item test with 6 errors allowed; minors (provisional) 8 errors allowed. Third-party sources (WOW Law Group, open-exam-prep) consistently say 18+ = 36 Qs / 30 correct, under 18 = 46 Qs / 38 correct. Treated as likely, not confirmed by a current DMV page.
- Handbook (Vietnamese PDF): © DMV 2025. 3 tries per application; minors wait 7 days after a failed knowledge test. 3 options per question (DMV sample tests).

## Sources and verdicts
| Source | What it offers | Current? | Reliability | Readable here |
|---|---|---|---|---|
| Vietnamese handbook PDF (DMV) | Authoritative text | © 2025 | Official | Yes up to p. 72; text past p. 72 (Parts 9–14) not extracted, so English online handbook used for those |
| English online handbook (DMV) | Sections 9–11 | modified 2025–2026 | Official | Yes |
| DMV Vietnamese sample tests 1–4 | 40 Qs, 3 options, no answer key on page | Current | Official | Yes (answers set from handbook) |
| DL 5S VI (DMV) | 16 Qs with key | 2014 | Official but old; all 16 still match handbook | Yes |
| Quizlet "Full - Lý Thuyết Thi Lái Xe Ở California" (hngocj) | 146 cards, old-DMV-style | ~2020 | Community; some outdated answers | Partly (≈30 cards visible in cloud browser; WebFetch blocked) |
| Other Quizlet VI sets (DMV Tiếng Việt 222, Lý Thuyết… đáp án 88, Permit Test Vietnamese 171, 2021 VI/EN) | Similar old banks | 2017–2021 | Community | Not opened (time/credit) |
| WOW Law Group blog (Garden Grove law office) | 150 Q&A + 14 tests, Vietnamese | May 2026 | Mixed: several outdated/incorrect items | Yes |
| dmvcalifornia.us | VI practice tests with explanations | © 2026 | Third-party, "not DMV affiliated"; answers checked matched handbook | Yes (test 1) |
| Wayground "CA DMV practice questions" | 40 Qs English, teacher-made | unknown | Community; mirrors DMV sample 1 | Partly (10 of 40 visible, no key) |
| driving-tests.org, docsity, autoviatest, YouTube, Facebook, Nguoi Viet | — | — | — | Not found usable / not read |

## Method
1. Collected questions from the sources above as signals of what gets asked.
2. Kept only items whose answer the handbook supports; recorded Part, section and printed page. Since 1.10.0 every page is checked against the handbook PDF's text: each reference has a short quote that the bank check finds on that exact page (`data/handbook/vi-2025-pages.json`).
3. Rewrote third-party items in our own Vietnamese wording (no verbatim copying of Quizlet/WOW/Wayground/dmvcalifornia.us). DMV wording reused lightly where helpful.
4. `sources` lists every source that carries a similar question; `sourceCount` ≥ 2 → tagged "thường gặp". `official` = appears in a DMV sample test.
5. Items that conflict with the current handbook or are not in it are listed under `flags`, not used in tests.

## Counts
- 206 kept (numbers in this line are from before the 1.18.0 renumbering: #207–#209 sign questions added in 1.16.0; #186 added in 1.13.0: the one DMV sample question that was missing; #187–#206 added in 1.14.0 from the handbook, the coverage check and four Quizlet sets shared by test takers), every one with a handbook page checked against the PDF (1.10.0); 56 seen in 2+ sources; 51 official; 54 Thường gặp (1.14.0 rule: DMV sample test or 2014 booklet, or 2+ Quizlet sets from test takers). #47, #77, #83 were removed in 1.12.0 because the handbook doesn't cover them (Pine's call).
- Flags: 3 outdated, 4 conflicting, 3 groups not in handbook.
