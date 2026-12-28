# Milestone 2: code split and merge block

**Status: draft, Dec 28, 2026. Waits for Pine's answers to the [open questions](#open-questions) and Pine's OK. Nothing is built.**
The five milestones: 1 text (done), **2 code split and merge block**, 3 English live, 4 Spanish live, 5 Android.

## Goal
The app does and looks exactly the same as 1.27.3, but its text, facts, logic and screens live in separate small files, so English and Spanish can be added to the page without touching the logic. And GitHub refuses any release that hasn't passed the tests.

**Not in this milestone:** a language picker or icon, English or Spanish on the live page, any new address, new pictures, any new behavior, any style tidy-up.

## Decided
- **One page holds all three languages** (Pine, Dec 28: "One page for all"). Switching swaps the words in place, without loading another page. The address question that follows from it is [open](#open-questions).

## The code today (1.27.3)
| Part | Where | Size |
|---|---|---|
| Page parts, with their Vietnamese labels | `src/index.html` lines 500-629 | 17 KB |
| Styles | lines 23-498 | 47 KB |
| Program | one script, lines 632-1234 | 76 KB, 22 KB of it drawings |
| Questions | `data/question-bank.json`, placed in the page by the build | 189 KB |
| Offline worker, with the slow-network screen | `src/static/sw.js` | 8 KB |

What makes it hard to add a language:
- **136 names share one scope.** Any line can use or change any other. Three of them are changed from outside their own part, and nothing guards that: the current test (`quiz`), its settings (`setup`) and the stats (`S`).
- **Parts call each other in circles.** Changing page (`show`) knows every page, and every page calls `show`.
- **Vietnamese is inside the logic.** The (i) box finds its topics by looking for "Chủ đề: " in a sentence. Topics are recognized by their Vietnamese name.
- **Saved data holds Vietnamese** (see [Saved data](#saved-data)).

What helps: milestone 1's `vi/ui.json` already matches the page. Of its 308 texts, only 2 aren't in the code letter for letter, because the code builds those two sentences from pieces. And `bank.json` plus `vi/questions.json` rebuild all 205 questions exactly.

## New layout
```
src/
  index.html          page parts; data-text="home.random" where a text goes
  style.css           today's styles, same rules in the same order
  js/
    main.js           start-up, in order; offline worker
    config.js         numbers (20 questions, 80%, levels, note time) and saved-data names
    text.js           the language in use; t('test.position', { i, n }) gives its text; fills the marked places
    questions.js      joins the facts with the words of the language in use; the checks and tests use it too
    storage.js        safe read and write; understands the older saved data
    stats.js          tries, levels, weak questions
    session.js        the unfinished test: question ids, picks, saving, the one-tab lock, score
    setups.js         the kinds of test: which questions, name, pass mark
    dom.js            small helpers to make page elements
    art.js            the drawings; labels come from text.js
    question-view.js  choices, tags, reference, picture of one question
    nav.js            changing page, tabs, Back, theme, short note
    pages/            home, test, result, questions, numbers, stats, settings
    boxes/            weak, custom, exam, confirm (Dừng, Bỏ bài đó?, nhiều tab)
  static/  fonts/     as today; sw.js and the manifest get their texts from the build
data/
  bank.json           facts, no language: now the source, edited by hand
  locales/vi en es/   text: now the source for Vietnamese too
scripts/
  build.mjs           puts everything in one page, with a list of languages
```
`data/question-bank.json` and `scripts/split-bank.mjs` are deleted.

### How the parts talk
1. **One direction.** `config, text, questions, storage, dom` ← `stats, session, setups` ← `art, question-view, nav` ← `pages, boxes` ← `main`. A file only uses files to its left. A check stops circles.
2. **One owner.** Each piece of changing data (the current test, its settings, the stats, the page shown) is changed only in its own file. Others call its functions.
3. **Logic never touches the screen.** `stats`, `session` and `setups` don't know the page exists. This is what lets every language and the Android app share them.
4. **Pages sign up.** `main.js` tells `nav.js` which pages exist and what to do on opening or leaving one, so `nav.js` doesn't need to know them.
5. **No text in the code.** A label is always `t('key')`. Topics are `speed`, never "Tốc độ".
6. **Words are looked up when drawn, never kept.** Today the running test keeps whole questions with their words, its name in Vietnamese, and the topic buttons, info page and drawings are made once at the start. After: the test keeps ids and positions, and everything with words is drawn by a function that can run again. This is what makes swapping in place possible.

### Example
```js
// today
$('qpos').textContent = `Câu ${quiz.i + 1}/${n}`;
// after
$('qpos').textContent = t('test.position', { i: quiz.i + 1, n });
```

## Build, load, offline, update
- **Build.** `build.mjs` has a list of languages, only `vi` in this milestone. It puts the facts, the texts of the listed languages, `style.css` and all of `js/` into **one page**. `dist/` has the same files at the same addresses.
- **Labels in the page parts.** Each place carries its key (`data-text="home.random"`, and the same for hints and screen-reader names). The build writes the Vietnamese words in, so the page shows at once as today. `text.js` can refill all of them for another language. It also sets the language code of the page.
- **Why one file for code too.** The offline worker compares one fingerprint for one page. If the code were separate files on the site, a phone could open a new page with old code, because the worker serves saved files first. One page also still opens straight from disk, which the tests use.
- **Load.** Measured on today's files:

  | Page with | Size | Downloaded |
  |---|---|---|
  | today | 293 KB | 69 KB |
  | Vietnamese only (this milestone) | about 300 KB | about 74 KB |
  | all three (from milestone 4) | about 560 KB | about 140 KB |

  With all three, a first visit and every update download about twice as much as today. On a very slow line the slow-network screen will show up more often.
- **Offline.** `sw.js` keeps its six rules, code and file list; only its four texts come from `ui.json`. One page means one saved copy and one fingerprint, also with three languages, so switching works offline by itself.
- **Update.** For a phone with 1.27.3 this is a normal release: new fingerprint, new page, same address. Nothing to migrate in the worker.

## Saved data
The names in the browser (`vndmv.…`) don't change, so nothing gets lost. Stats, age group, theme and lock hold no language and stay as they are. Answers are saved by position, which is the same in every language, so a test can go on after a swap.

| Saved | Vietnamese in it today | After |
|---|---|---|
| Settings of the test (`setup.v1`) | topic names | adds `topicKeys` |
| Unfinished test (`quiz.v2`) | name, settings line | adds `topicKeys`; the name comes from the kind |
| Result on screen (`result.v1`) | name, settings line | the same |

```json
{ "kind": "custom", "c": { "topics": ["Tốc độ"], "topicKeys": ["speed"], "n": 10, "all": false, "instant": true, "common": false, "nums": false } }
```
- **Reading:** uses `topicKeys` if there; otherwise turns the 14 Vietnamese names into keys with a fixed list in `storage.js`. The names never changed since the first version, so the list is complete. It is the one place in the code where Vietnamese is allowed.
- **Writing:** both forms, until milestone 3. So version 1.27.3 can still read what the new version saved ([question 3](#open-questions)).

## Unusual cases
| Case | What happens |
|---|---|
| Half-finished test from 1.27.3 | Opens at the same question with the same choices, order and picks |
| An old tab still open next to an updated one | Both read each other's data, because both forms are written. The one-tab lock works across them |
| Offline during the update | The saved 1.27.3 opens; the update comes at the next visit online |
| Ôn câu yếu stopped early, then reloaded | The name keeps the full count ("Ôn 20 câu yếu"), rebuilt from the saved `early` number |
| Saved test of a kind the code doesn't know | Shows its saved name, else "Bài đang làm", as today |
| Damaged saved data, or storage that can't save | Ignored or kept in memory, as today |
| A label has `"`, `<` or `&` | The build escapes it; a test tries all three |
| A label or question is missing in a listed language | The build stops with its name; no empty label can go live |
| The random order | Drawn in the same order as today, so the comparison below can use fixed seeds |

## Steps
Each step ends with all tests green on GitHub and one commit. If a step can't get green, it's undone and nothing else is affected.

| Step | What | Proof |
|---|---|---|
| **A1** | README pictures move out of the robot ([question 5](#open-questions)); small release on Pine's word | page has the same fingerprint as 1.27.3 |
| **A2** | Pine turns on the block; I try it (below) | unchecked commit refused, checked one accepted |
| **B1** | Safety net, still on today's code: tests take their words from `ui.json`; comparison tool | tool finds no difference between 1.27.3 and itself, and catches planted ones |
| **B2** | Labels out of the page, styles into `style.css`, texts of `sw.js` and manifest | `sw.js` and manifest are **byte for byte** the same; so is the page once the key marks are taken out |
| **B3** | Page gets `bank.json` + `vi/` and joins them itself; checks move over; old bank deleted | page parts and styles unchanged, questions equal one by one |
| **B4** | Labels in the code become `t(…)`, topics become keys, the test keeps ids and positions, saved data in both forms | tests + comparison |
| **B5** | Code cut into the files above, one layer at a time | tests + comparison after each layer |
| **B6** | Swap test, docs, update and go-back test, full run, screenshots for Pine | Pine's word, then live as **1.28.0** |

About 190 lines in the tests hold Vietnamese words. The `check` job takes about 6 minutes today; its limit goes from 15 to 25 for the comparison. After B1 the tests are frozen: B2 to B5 may not change what a test expects, only where it finds the data file.

## Checks before and after
Automatic, on GitHub, no AI. Any difference stops the release.

1. **All of today's tests** (312 runs, phone and desktop size) pass before and after.
2. **Comparison with 1.27.3.** The tool builds 1.27.3 from its commit and opens old and new side by side in the same run, with the same clock and the same random numbers. So there are no stored pictures that go stale.
   - *Pictures:* every main screen, phone and desktop, light and dark. All pages, all boxes, results passed and failed, tests of 20, 36 and more than 40 questions, filters, folded and open parts, the short note, the many-tabs note, the slow-network screen. Every pixel must match.
   - *Every question:* all 205 opened with answer, reference and picture; the words and drawings must match.
   - *Random taps:* the three existing sequences of 220 taps run on both; after each tap the page's words and the saved data must match (except the added `topicKeys` and key marks).
   - The version number is set the same on both, as the one expected difference.
3. **Saved data.** 1.27.3 makes a half-finished test, a result and settings for each kind of test; the new version opens each. Then the other way round.
4. **Update.** A page installed from 1.27.3 with its offline worker gets the new version, with stats and a half-finished test kept. Then back to 1.27.3.
5. **New small checks:** no Vietnamese in `src/js` outside comments and the fixed list; every key used exists, every key in `ui.json` is used; no missing import; no circles.
6. **Swap test.** A test-only copy of the page, never published, holds Vietnamese and English. On every page and in the middle of a test it swaps to English: no Vietnamese word may be left, and the question, picks and place stay. Then back: everything must be as before. How a swap looks (icon, long words) is milestone 3.

**Done when** all of this is green on the exact commit that goes live.

## Merge block
**What it does:** GitHub refuses any change to `main` whose exact commit hasn't passed the `check` job. It applies to Pine and to me alike.

**What has to change first.** Today, after each release, a robot (`readme-shots` in `ci.yml`) takes six README pictures and the link preview and pushes them to `main`. That commit has no check, so the block would refuse it. With my pick for [question 5](#open-questions), the `check` job makes the pictures before publishing, the README links to them on the site, and the robot, `docs/screenshots/` and `docs/og.png` go away. The debug screenshots only touch the throwaway `review-shots` branch and stay.

**Pine's steps** (on github.com, signed in, about two minutes; from GitHub's help pages, so a label may differ slightly):
1. Open the repository, then **Settings**, then **Rules**, **Rulesets**.
2. **New ruleset**, **New branch ruleset**. Name: `main needs green tests`.
3. Enforcement status: **Active**. Leave the bypass list **empty**.
4. Target branches: **Add a target**, **Include default branch**.
5. Leave **Restrict deletions** and **Block force pushes** ticked.
6. Tick **Require status checks to pass**. Add the check named **check** (GitHub Actions). Tick **Require branches to be up to date**.
7. **Create**.

**Trial, by me:** push a small docs commit that has no check yet (must be refused), then the same commit after its check passed (must be accepted). The app doesn't change.

**A release then:** push the branch, wait for green (about 7 minutes today), Pine's word, push the same commit to `main`. The tests run once more there before it goes live.

**If a test fails by chance:** GitHub already retries each test once. If it still fails, I re-run the failed job; if it fails again it counts as real. In an emergency Pine can set the ruleset to **Disabled**.

## If something is wrong after the release
1. I undo the release commit (one command), as version 1.28.1. The tests run on the branch and again on `main`, so 1.27.3's code is live again about 15 minutes after the word.
2. Phones get it at the next open, like any update.
3. Stats, results and half-finished tests stay, because the new version also saved the old form (check 3 and 4 prove it).

## What later milestones get
- **3 and 4:** a language is a folder of texts plus its name in the build's list. Still to do there: picker, icon, layout for longer words, the address (below), the title in the browser tab, the slow-network screen in the chosen language, and no flash of Vietnamese at the start for someone who chose English. The writing of the old saved form ends there.
- **One name on the phone's home screen.** One page has one manifest, so the site has one app name for all languages. Pine already chose that for Android.
- **Pictures:** `art.js` takes its few words from `ui.json` and can draw again, so the shared base with a text layer is in place.
- **5:** the same `dist/`.

## Follows from earlier decisions
Plain JavaScript, no TypeScript; one shared bank with each language mapped onto it; handbook quote and page with the language; same tests before and after; "Block it" (all Pine, Dec 25).

## Small choices I made
Pine can change any of them.
- **Styles move as they are.** They grew in layers and could be tidier, but that risks the look and nothing needs it now.
- **The comparison tool stays in the repo but leaves the automatic check after 1.28.0**, because the next milestones change the look on purpose. It's there for any later "nothing should change" release.
- **English and Spanish aren't in the live page yet.** They would double the download with nothing to show for it. Each joins with its own milestone.
- **All of `ui.json` goes in the page**, not only the labels the code uses. Simpler, about 5 KB more to download.
- **`config.js` holds only numbers that decide behavior**, not every size or color.
- **Wrong values per number question:** the two bank checks allow different maximums (12 and 7). The stricter 7 stays.
- **Two notes in the old bank** (when the handbook was last checked, where 36/46 comes from) move to `QUESTIONS.md`.
- **A1 gets no new version number**, because the app doesn't change.
- Found on the way: `BEHAVIOR.md` still says 59 number questions in two places. It's 58 since #76 was removed. Fixed with B6.

## Usage
We expect $20 to $35 for the build, $5 more than before the one-page choice (rule 6 and the swap test). It is based on milestone 1 ($22, more text written but fewer test rounds) and the size of the code to move (about 76 KB of program, 190 test lines). *This is a low-confidence hypothesis to explore, not a confirmed fact.* I report after B2 and B4, and the work can stop after any step.

## Open questions
In the order to settle them. In 2 to 6 my pick is first.

1. **One address, or three that open the same page?** Follows from "one page for all"; `/vi`, `/en`, `/es` was the plan of Dec 25. Either way this milestone is built the same; the difference is work in milestone 3.
   - *One address:* the site stays where it is and the phone remembers the language. Nothing extra to build. A shared link opens in the reader's own language, or the picker. Google and link previews know only the Vietnamese title and text, so English and Spanish speakers will hardly find it by searching.
   - *Three addresses:* the build also writes the page to `/vi/`, `/en/` and `/es/`, each copy with its own title, description and link preview, and links that tell Google they belong together. The copies are needed because GitHub Pages can't show one file at several addresses. The address sets the language, and swapping changes the address without reloading. The offline worker must learn to use its one saved page at every address, with new tests for that.
   - *My pick:* three, if people should find the English and Spanish versions on Google; one, if they will mostly come from a shared link.
2. **Two free tools that only run while building?** The app itself gets nothing extra.
   - *Yes (pick):* `esbuild` packs the small files into one page; `oxlint` finds a file that forgot to name what it uses. In a small trial esbuild let such a mistake through and oxlint caught it. That is the most likely mistake in this milestone.
   - *No:* I write a small packing script myself. Fewer tools, but home-made and less familiar to the next developer.
3. **Save the old form too, until milestone 3?**
   - *Yes (pick):* going back to 1.27.3 loses nothing, and an old tab next to a new one keeps working. Costs a few lines.
   - *No:* cleaner now, but after going back, "Làm đề khác" does nothing for a test made from chosen topics, and the (i) box of such a test is gone.
4. **Turn the block on before the split?**
   - *Before (pick):* the big change is then the first one the block protects. It needs one extra small release first.
   - *After:* one release less, but the riskiest release goes without the block.
5. **Where do the README pictures go?**
   - *On the site (pick):* each release makes them and publishes them with the app; the README shows them from there. They always match the live version, and no robot touches `main`.
   - *In the repo, as now:* I add them to the branch before each release. One more step that can be forgotten.
6. **How does a release reach `main`?**
   - *As today (pick):* you say go here, I push the checked commit. Nothing to do on GitHub.
   - *Pull request:* the usual way in teams, with a page per release to look at. One more step each time, and with one owner nobody else reviews it.
