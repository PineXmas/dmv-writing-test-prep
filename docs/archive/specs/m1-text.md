# Milestone 1: English and Spanish text

**Status: approved by Pine and done, Dec 27, 2026; released with 1.27.3.**
The five milestones: **1 text**, 2 code split and merge block, 3 English live, 4 Spanish live, 5 Android.

## Goal
Every text of the app exists in English and Spanish, is backed by the DMV handbook of that language, reads naturally, and is stored so the later milestones use it without rework.

**Not in this milestone:** any change to the page's code or look, a language picker, new pictures, new questions. The live site changes once: the corrections to the Vietnamese questions after step 2 (see Decided).

## What we found (checked Dec 25)

### The three handbooks are the same book
| | Vietnamese | English | Spanish |
|---|---|---|---|
| Edition (back cover) | DL 600, rev. 6/2025 | DL 600, rev. 6/2025 | DL 600, rev. 6/2025 |
| Pages, parts | 92 pages, 14 parts | same | same |
| Part start pages | in `partStarts` | same | same |
| License | CC BY-NC 4.0 | same | same |

- The printed page number of a rule was the same in all three wherever we compared.
- The DMV's **web version** of the English handbook is newer than its PDF (pages changed in April and September 2026) and has no page numbers. We use the PDF, the same edition as the Vietnamese one, and compare it with the web version once (step 2).
- The DMV says its English pages are "the official and accurate source".
- The DMV has the same 4 sample tests in English and Spanish. We compared test 1 and 2: the same topics, in another order. They are the best model for wording.
- Spanish text extraction can lose letters ("fn" for "fin", "fecha" for "flecha"). Step 1 handles it.
- The build session can't download from dmv.ca.gov, so **Pine sends the two PDFs**, as with the Vietnamese one.

### Sample: 56 questions checked in both languages
All 14 topics, 32 of the 59 number questions, 9 with pictures. For 53 the three books agree. Three need a decision:

| # | Vietnamese app | What the books say |
|---|---|---|
| 76 | 4 seconds behind a motorcycle; "3 giây" is one of the wrong answers | Vietnamese p. 44: four. English and Spanish p. 44: **three**. Removed in every language (Pine, Dec 25) |
| 193 | Refusing the alcohol test: license lost for 1 year | English and Spanish p. 72: **one year**. Vietnamese p. 72 and 74 have the same rule but leave the length out. 1 year stays (see Decided) |
| 135 | Roads are most slippery in the first few minutes of rain | Vietnamese p. 61 says so. English and Spanish p. 61 only say "when it starts to rain". The DMV's own sample test has this question and answer in all three languages, so it stays, with that quote |

In all three the Vietnamese handbook is the odd one out.

**Corrected Dec 25:** the first version said no PDF gives a length for #193. That was wrong. The rule is on two pages, and we had only read page 74, the one our Vietnamese question cites. Step 2 now searches whole books to catch this.

Three more hold a detail that we found in none of the books (English searched to p. 73, Spanish to p. 62, Vietnamese whole): #7 (yielding on a green arrow), #64 (the 100-feet view) and #181 (passenger rule only for the first 12 months). They go on the step 2 list too.

Step 2 found the full list: see [the odd cases](#the-odd-cases-of-step-2-dec-27-decided).

Also found: in 12 number questions (#61, 63, 67, 74, 119, 160, 161, 172, 182, 187, 201, 202) the Vietnamese quote doesn't show the whole number asked. The answer is right; the quote should be longer.

## Text to write, per language
| Kind | Count | Today |
|---|---|---|
| Questions, explanations | 206 + 206 | bank |
| Choices | 618 | bank |
| Wrong values for number questions (`pool`) | 355 | bank |
| Số cần nhớ rows (what, value) | 59 + 59 | bank |
| Handbook quotes, section titles, part titles | 206, 114, 14 | bank |
| Topic names | 14 | bank |
| Labels, buttons, messages, screen-reader names | about 190 | `src/index.html` |
| Picture descriptions | 42 | `ART` in `src/index.html` |
| Words drawn in pictures (Bạn, lề đất, Dải phân cách) | 3 | `ART` |
| Source names, removed claims, notes | about 40 | bank `meta`, `flags` |
| Page title, description, share text | about 7 | `<head>` |
| Slow-network screen, app name | 4 + 2 | `sw.js`, manifest |

About 2,100 texts per language. The DMV credit line stays in English everywhere, as the license asks. README stays Vietnamese (Pine).

## Files
```
data/
  bank.json                  the facts, no language
  locales/
    glossary.json            one term list for all languages
    vi/  en/  es/            one folder per language, same three files
      questions.json         text by question id
      ui.json                every other text, grouped by screen
      handbook.json          title, edition, link, part titles
  handbook/                  PDF and text by page, one pair per language
  question-bank.json         today's bank, still the source until milestone 2
```
A new language is one new folder and one handbook. Nothing else changes.

**No double upkeep.** Until milestone 2 the live app keeps reading `question-bank.json`. `scripts/split-bank.mjs` makes `bank.json` and `vi/questions.json` from it, so nobody edits those two by hand. Milestone 2 switches the app over and deletes the old file.

### Sample: question 73
`bank.json`
```json
{ "id": "q-c13918", "no": 73, "topic": "speed", "choices": ["a", "b", "c"], "answer": "a",
  "number": true, "pool": 5, "sources": ["HB"], "hot": false, "official": false, "status": "ok" }
```
`en/questions.json`
```json
"q-c13918": {
  "q": "On an icy road, you should drive no faster than:",
  "choices": { "a": "5 mph", "b": "15 mph", "c": "25 mph" },
  "explain": "Ice: slow down to no more than 5 mph.",
  "ref": { "page": 61, "section": "Slippery Roads", "quote": "Reduce your speed to no more than 5 mph" },
  "number": { "what": "Icy road: no more than", "value": "5 mph" },
  "pool": ["10 mph", "15 mph", "20 mph", "25 mph", "30 mph"]
}
```
`es/questions.json`
```json
"q-c13918": {
  "q": "En una vía con hielo, no debe manejar a más de:",
  "choices": { "a": "5 mph", "b": "15 mph", "c": "25 mph" },
  "explain": "Hielo: reduzca la velocidad a no más de 5 mph.",
  "ref": { "page": 61, "section": "Vías resbaladizas", "quote": "reduzca la velocidad a no más de 5 mph" },
  "number": { "what": "Vía con hielo: no más de", "value": "5 mph" },
  "pool": ["10 mph", "15 mph", "20 mph", "25 mph", "30 mph"]
}
```
`vi/questions.json`
```json
"q-c13918": {
  "q": "Trên mặt đường có băng, tốc độ không nên quá:",
  "choices": { "a": "5 dặm/giờ", "b": "15 dặm/giờ", "c": "25 dặm/giờ" },
  "explain": "Băng: giảm tốc độ xuống không quá 5 dặm/giờ.",
  "ref": { "page": 61, "section": "Bề mặt trơn trượt", "quote": "không quá 5 dặm/giờ" },
  "number": { "what": "Đường đóng băng: không quá", "value": "5 dặm/giờ" },
  "pool": ["10 dặm/giờ", "15 dặm/giờ", "20 dặm/giờ", "25 dặm/giờ", "30 dặm/giờ"]
}
```
### Sample: question 3, with a picture
| | English | Spanish |
|---|---|---|
| Question | What does a solid yellow light mean? | ¿Qué significa una luz amarilla fija? |
| a (right) | The light is about to turn red; stop if you can do so safely | El semáforo está por cambiar a rojo; pare si puede hacerlo de manera segura |
| b | Speed up to get through the intersection before it turns red | Acelere para pasar la intersección antes de que cambie a rojo |
| c | The light is about to turn green; get ready to go | El semáforo está por cambiar a verde; prepárese para avanzar |
| Quote, p. 33 | The light is about to turn red. | el semáforo está a punto de cambiar a rojo |

### Sample: `ui.json`
```json
{ "test": { "next": "Next question", "progress": "Question {i}/{n}" },
  "bank": { "count": { "one": "{n} question", "other": "{n} questions" } } }
```

### How things link
- `id` joins the bank to every language, and the saved stats. It never changes.
- Choice `a` means the same in every language. So does each place in `pool`: place 1 is the same number everywhere (`bank.json` only says how many there are). A saved test stores places, so a test can go on in another language.
- Topics get a fixed key (`speed`); the name is in `ui.json`.
- The part title comes from the page number, so it isn't repeated in each question.

## Wording
- Same meaning and same right answer. Translate or rewrite, whichever a native speaker would say.
- Terms come from that language's handbook, then the DMV sample tests. We follow their terms and don't copy their sentences.
- **English:** short, plain, "you". **Spanish:** the DMV's own, as used in California, always "usted".
- Units and numbers as in each handbook: "25 mph", "300 feet" / "300 pies", "$1,000", "0.08%".
- Sign words stay in English in pictures. In Spanish text: "señal de ALTO (STOP)", "señal de CEDER EL PASO (YIELD)".
- DUI is spelled out once per question, then "DUI", as in Vietnamese.

| Vietnamese | English | Spanish |
|---|---|---|
| Luyện thi | Practice | Practicar |
| Câu hỏi | Questions | Preguntas |
| Số cần nhớ | Key numbers | Números clave |
| Thi thử | Mock test | Examen de prueba |
| Ôn câu yếu | Weak spots | Preguntas para repasar |
| Tự tạo đề | Custom test | Crear examen |
| Thường gặp | Common | Frecuentes |
| Đề mẫu DMV | DMV sample | Muestra del DMV |
| Tài liệu tham khảo | Reference | Referencia |
| Đạt / Chưa đạt | Passed / Not passed | Aprobado / No aprobado |
| sổ tay lái xe | driver's handbook | manual del automovilista |
| bằng lái | driver's license | licencia de manejar |
| xa lộ | freeway | autopista |
| lối qua đường | crosswalk | cruce peatonal |
| lề đường | curb | borde de acera |
| quyền ưu tiên | right-of-way | preferencia de paso |
| bùng binh | roundabout | glorieta |
| quay đầu | U-turn | vuelta en U |
| va chạm | collision | choque |

The app names are ours to choose (see Decided); the driving terms are the DMV's. The full list goes in `glossary.json`, each with words to avoid (such as "conducir" for "manejar"), so a script can check it.

## Unusual cases
| Case | What we do |
|---|---|
| A handbook doesn't back a question, or says something else | Not written in English or Spanish yet. All cases go to Pine in one list, with our pick; it follows the English handbook, because the DMV calls English the official source |
| Handbook silent, but the DMV's own sample test has the question and answer | Kept, with the closest handbook quote (like #135), and shown on the same list |
| "1 question / 2 questions" | Count texts have a `one` and an `other` form. Vietnamese has only `other` |
| One Vietnamese label, two meanings ("Tất cả": Todos / Todas) | One key per place, never shared because the Vietnamese is the same |
| Sentences glued from pieces in today's code (about 20) | Each becomes one full sentence with `{n}` places |
| Longer Spanish | A length limit on tabs, buttons and chips, checked by script. Real screens are tested in milestones 3 and 4 |
| The right answer stands out by its length | Same rule as today, in each language; reword, never pad |
| An error in the Vietnamese found on the way | Listed for Pine; what Pine agrees to goes in the one release after step 2 |
| #179 points to #188 | Same number in every language |

## Steps
| Step | What | Batches |
|---|---|---|
| 0 | Pine approves this spec and sends the two PDFs (done Dec 27) | |
| 1 | Handbooks in: text by page, repair lost letters, both checked against the PDF | 1 |
| 2 | Find the page and quote for all 206 in both languages, with the two searches below. Compare with the web version once. **Pine decides the odd cases** | 10, by handbook part |
| 2b | Corrections to the Vietnamese questions, screenshots, release **on Pine's word** | 1 |
| 3 | Split script, glossary, checks. The checks must fail on broken samples first | 1 |
| 4 | First 10 questions in both languages, in the style of the four drafts Pine OK'd. No wait for Pine | 1 |
| 5 | The other 196, 10 at a time, English and Spanish together; checks after each | 20 |
| 6 | App texts, by screen | 3 |
| 7 | AI wording check, below | 48 |
| 8 | Spelling run, below. Full check, short report, Pine's OK | 1 |

**Two searches in step 2, by script.** They must find #76 and #193 before we trust them.
- *Numbers, page by page:* counts how often each number stands on each page of each handbook and lists every difference. A yes-or-no match isn't enough: Vietnamese p. 72 has "one year" too, but for another rule.
- *Whole book:* "not in the handbook" is allowed only after searching every page of that language, and the case lists every page that has the rule.

**AI wording check (Pine, Dec 25).** One language at a time, 10 questions per batch: 21 batches for each language and 3 each for the app texts. A fresh reader sees only that language, not the Vietnamese, and marks what a native speaker wouldn't say, what is unclear, and any choice that gives the answer away. Then each fix is compared with the handbook quote so the meaning stays. It reads text files only: no browser, no app. Changes are logged per batch.

**Spelling run (Pine, Dec 27).** `cspell`, a free spell checker, runs once by hand on the finished text in all three languages, buttons and labels included. It isn't added to the repo or the automatic tests. A trial on the Vietnamese bank (`@cspell/dict-vi-vn` 3.0.8) found no typos; it flagged only correct words: hòa, hóa, hỏa, khóa, tùy, túy, sạc, huốt and names. It misses a wrong but real syllable, like "ngả tư".

**Usage.** Checked after every batch; the estimate is corrected after step 4. We expect $15 to $40 of usage for both languages. *This is a low-confidence hypothesis to explore, not a confirmed fact.* Work can stop after any batch; each batch is committed.

## Checks that prove it's done
New `scripts/validate-text.mjs`, part of `npm run check`, with its own proof test like the bank check. No AI, no browser. A failure blocks the release.

1. **Complete:** every question, choice, pool value and label exists in all three languages, with no extra or empty text.
2. **Split is exact:** `bank.json` + `vi/questions.json` rebuild every question of today's `question-bank.json` with no difference.
3. **All app text is covered:** every Vietnamese text in `src/` is in `vi/ui.json`.
4. **Quotes:** each quote is on the cited page of that language's handbook, and the page is in the cited part. For a number question the quote shows the number; an exception is listed by number in the script, only on Pine's word. The one so far: #193 in Vietnamese.
5. **Same numbers:** the numbers in each question, choice and pool place are equal in all languages ("1.000" = "1,000", "ba" = "three" = "tres").
6. **Pools:** 4 to 7 values, same wording with only the number changed, never the right answer.
7. **Fair choices:** no two the same, the right one not much longer than the rest.
8. **Placeholders:** the same `{n}` in all languages; count texts have `one` and `other` where the language needs both.
9. **Language:** no Vietnamese letters in English or Spanish, "¿" and "¡" opened in Spanish, no word from the avoid list, no lost letters in the Spanish handbook text.
10. **Length:** short labels stay under their limit.
11. **The site didn't change:** from step 3 on, the built page has the same fingerprint as the live version (`version.json`).

**Done when** all checks pass, every odd case is decided, the wording log is in the repo and Pine says OK. The work stays on a `claude/...` branch; it reaches `main` only on Pine's word, and the page built there is the same as the live one.

## What later milestones rely on
- **2, code split:** the app reads `bank.json` and `vi/`. It must turn saved topic names and test names, now stored as Vietnamese text, into keys, and keep old saved data working.
- **3 and 4, languages live:** only the picker, layout and tests are left. Tests read their words from `ui.json`.
- **5, Android:** ships the same `data/` files.
- The page, title and share text per language, and its share picture, are wired in milestones 3 and 4.

## Decided
- **#76 is removed in every language** (Pine, Dec 25). It isn't written in English or Spanish. It leaves the Vietnamese app with the release after step 2, and its number goes to `retiredNos`; until then the checks skip it. 205 questions remain, 58 of them in Số cần nhớ. The counts above are today's, with #76.

- **#193 keeps "1 year" in every language** (Pine, Dec 25). The Vietnamese quote stays as it is, and the Vietnamese explanation says where the year comes from: "Từ chối thử: bị đình chỉ hoặc thu hồi bằng lái 1 năm. Thời hạn 1 năm được ghi trong sổ tay lái xe DMV tiếng Anh, trang 72." Plain text, no link (Pine), so no code changes. English and Spanish don't need this line: their own quote shows the year.
- **The live Vietnamese app changes once, after step 2** (Pine, Dec 25): one release with #76, #193, the 12 longer quotes and whatever step 2 finds. As always, it goes live only on Pine's word.
- **English and Spanish wording is ours to choose** (Pine, Dec 25): natural everyday language. We start from the names in the table under Wording; the AI wording check may still improve them.
- **Pine reads no batches and no Spanish** (Pine, Dec 25). The facts from the handbook matter most; the wording has to be understandable. Pine still decides every question that a handbook disagrees with or doesn't back.
- **The style is OK** (Pine, Dec 27), from four English drafts: #3 and #73 as in the samples above, and these two (right answer first):
  - #135: It starts to rain on a hot day. When is the road most slippery? In the first few minutes / After a few hours of rain / Right after the rain stops
  - #193: What happens if you refuse an alcohol test when you're suspected of DUI? DMV will suspend or revoke your license for one year / Nothing, if you later prove you weren't drunk / You only pay a $100 fine and keep your license
- **The Spanish gets the AI wording check only, for now** (Pine, Dec 27). No native reader.
- **The spell checker runs once, on the finished text** (Pine, Dec 27). It doesn't join the repo or the automatic tests.

- **The 12 odd cases** (Pine, Dec 27): changed as in the table below: #59, 64, 66, 74, 82, 110, 146, 196. Kept as they were: #7 (now with the p. 33 quote), #16, #48, #181.
- **English first** (Pine, Dec 27): from now on, where the handbooks disagree, the English one is the reference and the other two languages are adjusted to it. Decisions made so far stay.

## The odd cases of step 2 (Dec 27, decided)
All 205 questions have a page and a quote in the English and Spanish handbooks, checked by script. The DMV's web version has the same rules and numbers. Twelve questions hold a detail that a handbook doesn't have.

| # | Our question says | What the books say (same page in all three unless noted) | My pick (#48 and #181 were kept instead) |
|---|---|---|---|
| 7 | Green arrow: go, but yield to cars and people still in the intersection | p. 34, Green Arrow: only "GO in the direction the arrow is pointing". p. 33, for every signal: "yield to pedestrians, bicyclists, and other nearby vehicles that may have the right-of-way". Also in the DMV's 2014 booklet | Keep; use the p. 33 quote |
| 16 | Picture: arrow bent at a right angle = sharp turn ahead | p. 37 shows only the curved arrow, "Curve". Ours was seen by test takers (3 Quizlet sets) | Keep, with "Curve" as the closest quote |
| 48 | Move Over: change lanes if safe; if you can't, slow down | p. 49: "Drivers must move over **and** slow down" | Right answer becomes "Chuyển sang làn khác khi an toàn và giảm tốc độ" |
| 64 | Blind intersection, 15 mph: in the last 100 feet, when you can't see 100 feet to both sides | p. 51: "considered blind if it has no stop signs at any corner ... The speed limit for a blind intersection is 15 mph". No 100 feet | Drop both "100 feet": "Ở giao lộ không có biển STOP ở góc nào và bạn bị khuất tầm nhìn, tốc độ tối đa là:" |
| 82 | The **three most important** times to look behind: backing up, changing lanes, slowing suddenly | p. 59: a list of seven, none marked as most important; those three are in it | Ask "Khi nào bạn cần nhìn xe phía sau?": "Khi lùi xe, đổi làn hoặc giảm tốc độ" / "Chỉ khi lùi xe" / "Chỉ khi có xe bám sát phía sau" |
| 110 | White curb: pick up or drop off passengers **or mail** | p. 28, English and Spanish: passengers only. Vietnamese: "hoặc bỏ thư" | Drop the mail in every language |
| 146 | Police stop: signal, pull over to the right, **no hard braking** | p. 29: "Turn on your right turn signal ... Move completely onto the right shoulder". Nothing on braking | "Bật đèn báo rẽ phải và tấp hẳn vào lề phải" |
| 181 | No passengers under 20 **in the first 12 months** | p. 4: the 12 months stand only at the night rule, not at the passenger rule | Drop the 12 months: "Khi chưa đủ 18 tuổi, bạn không được chở ..." |
| 196 | DUI: jail up to 6 months **(first time)** | p. 74: "You may be sentenced to up to six months in jail". No "first time" | Drop "(lần đầu)" from the right answer and its pool |
| 74 | **Fog** or heavy rain, can't see 100 feet: 30 mph | p. 61 (English p. 62): "In a heavy rainstorm or snowstorm". No fog | "Mưa lớn hoặc bão tuyết" |
| 59 | Explanation: some freeways are posted 70 | p. 67: 65 mph "unless otherwise posted". No 70 | "Hầu hết xa lộ: 65 dặm/giờ, trừ khi có biển khác." |
| 66 | An alley is **under** 25 feet wide | p. 51, English and Spanish: "no wider than 25 feet". Vietnamese: "dưới" | "không quá" |

**Law findings (not decisions, Dec 27).** #181: Vehicle Code 12814.6(b)(1) puts the under-20 passenger rule inside the first 12 months, so the coordinator's pick is to keep "12 months". #48: Vehicle Code 21809(a) says change lanes, or slow down if that is unsafe or impracticable, so the pick is to keep today's answer.

**Quotes to fix in the same Vietnamese release, nothing to decide:** 12 longer quotes that show the whole number (#61, 63, 67, 74, 119, 160, 161, 172, 182, 187, 201, 202), two that stop in the middle of a word (#45, #139), and one that says too little (#136, now from p. 60: "Tránh rẽ gấp và dừng nhanh").
