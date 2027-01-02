# Milestone 2: code split and merge block

**Status: approved (Pine, Dec 28, 2026: "Spec OK, start"), with two changes: all user data is one save, and no reload note in this milestone. Live as 1.28.0 since Dec 28, 2026; only the [merge block](#merge-block) is still open.**
The five milestones: 1 text (done), **2 code split and merge block**, 3 English live, 4 Spanish live, 5 Android.

## Goal
The app does and looks exactly the same as 1.27.3, but its text, facts, logic and screens live in separate small files, so English and Spanish can be added without touching the logic. After it, GitHub also keeps code that hasn't passed the tests out of `main`.

**Not in this milestone:** a language picker or icon, `/vi` `/en` `/es` addresses, English or Spanish on screen, new pictures, any new behavior, any style tidy-up. A note that asks to reload for a save from a newer version is on hold until the split is proven (Pine, Dec 28); the conversion runs silently.

## Decided
- **One page per language** (Pine, Dec 28, after briefly choosing one page for all three). So `/vi`, `/en` and `/es` (Pine, Dec 25) stand. Each language gets its own page, title and link preview. Switching opens the other page; a test goes on, because it's saved on the phone.
- **Two free tools, only while building** (Pine, Dec 28: "Ok 2 tools"): `esbuild` packs the small files into one page, `oxlint` finds a name that a file uses but doesn't have. In a small trial esbuild let that mistake through and oxlint caught it.
- **All of a user's data is one save, with one format number, and old ones are converted step by step** (Pine's design, Dec 28). Stats, unfinished test, its settings, result, age group and theme share one table and one conversion function per step; on the phone the parts stay separate entries, because the test lock and the stats rule between tabs need that. The app saves only the new form. The rules and the table of formats are in [BEHAVIOR](../../BEHAVIOR.md#save-formats). No function for going back; it's written if we ever need it.
- **The merge block goes on after the split** (Pine, Dec 28). The site is already safe today: the `deploy` job in `ci.yml` runs only after `check` passed. The block adds that `main` itself always works. Turning it on later saves an extra release.
- **README pictures are published with the site** (Pine, Dec 28: "On the website"). Each release makes them, so they always match the live version, and the robot that pushed them to `main` goes.
- **Releases go as today** (Pine, Dec 28: "Yes, as today"): Pine says go, I push the tested commit to `main`. No pull request.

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
  index.html          page parts; {{home.random}} where a text goes
  style.css           today's styles, same rules in the same order
  js/
    main.js           start-up, in order; offline worker
    config.js         numbers (20 questions, 80%, levels, note time) and saved-data names
    text.js           t('test.position', { i, n }) gives the text, with "one"/"other"
    questions.js      the questions, topics and test formats the build put in the page
    storage.js        safe read and write
    save-formats.js   one conversion per format to the next, run in steps
    stats.js          tries, levels, weak questions
    session.js        the unfinished test: questions, picks, saving, the one-tab lock, score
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
  build.mjs           makes the page for one language
  lib/bank.mjs        joins bank.json with one language; used by the build, the checks and the tests
```
`data/question-bank.json` and `scripts/split-bank.mjs` are deleted.

### How the parts talk
1. **One direction.** `config, text, questions, save-formats, storage, dom` ← `stats, session, setups` ← `art, question-view, nav` ← `pages, boxes` ← `main`. A file only uses files to its left. A check stops circles.
2. **One owner.** Each piece of changing data (the current test, its settings, the stats, the page shown) is changed only in its own file. Others call its functions.
3. **Logic never touches the screen.** `stats`, `session` and `setups` don't know the page exists. This is what lets every language and the Android app share them.
4. **Pages sign up.** `main.js` tells `nav.js` which pages exist and what to do on opening or leaving one, so `nav.js` doesn't need to know them.
5. **No text in the code.** A label is always `t('key')`. Topics are `speed`, never "Tốc độ".

### Example
```js
// today
$('qpos').textContent = `Câu ${quiz.i + 1}/${n}`;
// after
$('qpos').textContent = t('test.position', { i: quiz.i + 1, n });
```

## Build, load, offline, update
- **Build.** `build.mjs` takes a language (only `vi` in this milestone). It fills `{{…}}` in the page, joins the questions, and packs `style.css` and all of `js/` into **one page**, as today. It also sets the language codes (`vi`, `vi_VN`), which are fixed in the page now. `dist/` has the same files at the same addresses, plus a `readme/` folder with the README pictures, which the offline worker doesn't save.
- **Why still one page.** The offline worker compares one fingerprint for one page. If the code were separate files on the site, a phone could open a new page with old code, because the worker serves saved files first. One page also still opens straight from disk, which the tests use.
- **Load.** Same as today, plus the labels inside the page: about 300 KB, 74 KB as downloaded (293 and 69 today).
- **Offline.** `sw.js` keeps its six rules and code. Only its four texts come from `ui.json`.
- **Update.** For a phone with 1.27.3 this is a normal release: new fingerprint, new page, same address. Nothing to migrate in the worker.
- **Later.** Milestone 3 runs the same build three times. Each language then gets its own page with its own title, and links that tell Google the three belong together. The worker's list and fingerprint file grow to three, about 220 KB of download for all three offline. Android packs the same `dist/`.

## Saved data
The rules and what each format looks like: [BEHAVIOR, Save formats](../../BEHAVIOR.md#save-formats). The names in the browser (`vndmv.…`) don't change, so nothing gets lost.

| Saved | Vietnamese in it today | Number? |
|---|---|---|
| Unfinished test (`quiz.v2`) | name, settings line | yes |
| Settings of the test (`setup.v1`) | topic names | yes |
| Result on screen (`result.v1`) | name, settings line | yes |
| Stats | none | yes: only the number is new. 1.27.3 skips it, because it keeps only rows of known questions, and drops it at its next save, which then counts as format 1 (checked in its code) |
| Age group, theme | none | part of the save, but a single word each, with no room for a number |
| Lock | none | no: not user data |

```json
{ "format": 2, "kind": "custom", "c": { "topics": ["speed"], "n": 10, "all": false, "instant": true, "common": false, "nums": false } }
```
- **Topics:** `save-formats.js` holds a fixed list of the 14 Vietnamese names and their keys. The names never changed since the first version, so it's complete. It is the one place in the code where Vietnamese is allowed.
- **Names of tests** come from the kind and the count, so they aren't saved any more.
- **Reading never writes.** Any tab may read the unfinished test, but only the tab with the key may save it. So a save is converted in memory and stored in the new form when the app next saves it anyway.
- **Each part converts on its own number,** because an old tab can write one part in format 1 beside newer ones.

**Can 1.27.3 open the new form?** Checked in its code. This matters in an old tab, and if we go back.
| Opens as before | Doesn't |
|---|---|
| Stats, age group, theme, lock | "Làm đề khác" does nothing after a test made from chosen topics (with all topics it works) |
| Unfinished tests: question, order, picks, name | The (i) box is gone for a test from Tự tạo đề |
| Result: score, list, Làm lại câu sai | The result page shows no test name, until it's left |

Pine accepted the first two (Dec 28) and was told of the third, which was found while checking.

## Unusual cases
| Case | What happens |
|---|---|
| Half-finished test from 1.27.3 | Opens at the same question with the same choices, order and picks |
| An old tab still open next to an updated one | The one-tab lock works across them: its form doesn't change. A test continued in the old tab is saved as format 1 and converted again in the new one; only its (i) box is lost. Other gaps as in the table above |
| Offline during the update | The saved 1.27.3 opens; the update comes at the next visit online |
| Ôn câu yếu stopped early, then reloaded | The name keeps the full count ("Ôn 20 câu yếu"), counted from the saved `early` number |
| Saved test of a kind the code doesn't know | Shows as "Bài đang làm". Only possible for a test left unfinished since before Dec 21 |
| A part with a newer number than the app knows | Can't happen before a format 3 exists. Silent: not read, changed or deleted. A test counts as no saved test, and the next one replaces it; stats count in memory only, so the newer ones aren't lost |
| An old tab saves stats after a new one | They lose the number and count as format 1 again; no try is lost |
| Damaged saved data, or storage that can't save | Ignored or kept in memory, as today |
| A label has `"`, `<` or `&` | The build escapes it; a test tries all three |
| A label or question is missing | The build stops with its name; no empty label can go live |
| The random order | Drawn in the same order as today, so the comparison below can use fixed seeds |

## Steps
Each step ends with all tests green on GitHub and its own commit on the branch. If a step can't get green, it's undone and nothing else is affected.

| Step | What | Proof |
|---|---|---|
| **1** | Safety net, still on today's code: tests take their words from `ui.json`; comparison tool | tool finds no difference between 1.27.3 and itself, and catches planted ones |
| **2** | Labels out of the page, styles into `style.css`, texts of `sw.js` and manifest | built files are **byte for byte** the same |
| **3** | Build reads `bank.json` + `vi/`; checks move over; old bank deleted | page and styles byte for byte the same, questions equal one by one |
| **4** | Labels in the code become `t(…)`, topics become keys, save format 2 with its conversion | tests + comparison, one sample save per format |
| **5** | Code cut into the files above, one layer at a time | tests + comparison after each layer |
| **6** | README pictures move to the site, the robot goes | the page doesn't change; pictures are in `dist/readme/` |
| **7** | Docs, update and go-back test, full run, screenshots for Pine | Pine's word, then live as **1.28.0** |
| **8** | Pine turns on the merge block; I try it | unchecked commit refused, checked one accepted |

**Why the pictures can go in the same release:** they never touch the page, which the comparison looks at, and they are their own commit, so undoing the split wouldn't bring the robot back. If making them fails, the release stops before it goes live.

About 190 lines in the tests hold Vietnamese words. After step 1 the tests are frozen: steps 2 to 5 may not change what a test expects, only where it finds the data file. In step 1 they also learn to skip a `format` among the stats. One exception in step 4: the test that expects the saved settings to be exactly `{ kind: 'rand' }` gets the format number. The `check` job takes about 6 minutes today; its limit goes from 15 to 25 for the comparison.

## Checks before and after
Automatic, on GitHub, no AI. Any difference stops the release.

1. **All of today's tests** (312 runs, phone and desktop size) pass before and after.
2. **Comparison with 1.27.3.** The tool builds 1.27.3 from its commit and opens old and new side by side in the same run, with the same clock and the same random numbers. So there are no stored pictures that go stale.
   - *Pictures:* every main screen, phone and desktop, light and dark. All pages, all boxes, results passed and failed, tests of 20, 36 and more than 40 questions, filters, folded and open parts, the short note, the many-tabs note, the slow-network screen. Every pixel must match.
   - *Every question:* all 205 opened with answer, reference and picture; the words and drawings must match.
   - *Random taps:* the three existing sequences of 220 taps run on both; after each tap the page's words and the saved data must match. For the saved data, 1.27.3's save run through the conversion must equal the new one.
   - The version number is set the same on both, as the one expected difference.
3. **Saved data.** 1.27.3 makes a half-finished test, a result and settings for each kind of test; the new version opens each, at the same place with the same picks. These saves stay in the tests as the samples of format 1. The other way round, 1.27.3 opens the new saves with only the gaps listed under [Saved data](#saved-data), and no script error. A made-up save with format 3 stays untouched, and the page works as if it weren't there.
4. **Update.** A page installed from 1.27.3 with its offline worker gets the new version, with stats and a half-finished test kept. Then back to 1.27.3: stats and the half-finished test are still there.
5. **New small checks:** no Vietnamese in `src/js` outside comments and the list of old topic names; every key used exists, every key in `ui.json` is used; no missing import; no circles.

**Done when** all of this is green on the exact commit that goes live.

## Merge block
**What it does:** GitHub refuses any change to `main` whose exact commit hasn't passed the `check` job, from Pine and from me alike. The site is already protected without it; the block makes sure `main` is always a working version to build on or go back to.

**What has to change first (step 6).** Today, after each release, a robot (`readme-shots` in `ci.yml`) takes six README pictures and the link preview and pushes them to `main`. That commit has no check, so the block would refuse it. After: the `check` job makes the pictures before publishing, the README links to them on the site, and the robot, `docs/screenshots/` and `docs/og.png` go away. The link preview keeps its address. The debug screenshots only touch the throwaway `review-shots` branch and stay.

**Pine's steps, after 1.28.0 is live** (on github.com, signed in, about two minutes; from GitHub's help pages, so a label may differ slightly):
1. Open the repository, then **Settings**, then **Rules**, **Rulesets**.
2. **New ruleset**, **New branch ruleset**. Name: `main needs green tests`.
3. Enforcement status: **Active**. Leave the bypass list **empty**.
4. Target branches: **Add a target**, **Include default branch**.
5. Leave **Restrict deletions** and **Block force pushes** ticked.
6. Tick **Require status checks to pass**. Add the check named **check** (GitHub Actions). Tick **Require branches to be up to date**.
7. **Create**.

**Trial, by me:** push a small docs commit that has no check yet (must be refused), then the same commit after its check passed (must be accepted). The app doesn't change. GitHub's help says a checked commit may be pushed directly, but on the page about an older kind of block, so this trial has to confirm it. If the checked commit is refused too, Pine sets the ruleset to **Disabled** and we decide again.

**A release then:** push the branch, wait for green (about 7 minutes today), Pine's word, push the same commit to `main`. The tests run once more there before it goes live.

**If a test fails by chance:** GitHub already retries each test once. If it still fails, I re-run the failed job; if it fails again it counts as real. In an emergency Pine can set the ruleset to **Disabled**.

## If something is wrong after the release
1. I undo the split's commits (the README pictures stay as they are), as version 1.28.1. The tests run on the branch and again on `main`, so 1.27.3's code is live again about 15 minutes after the word.
2. Phones get it at the next open, like any update.
3. The old code comes from git history; the data on people's phones stays in the new form. Stats and half-finished tests open (checks 3 and 4 prove it), with the three small gaps under [Saved data](#saved-data). If those matter then, we write the reverse conversion at that point.

## What later milestones get
- **3 and 4:** a language is a folder of texts plus one more build run. Picker, icon, addresses and layout for longer words are still to do.
- **3 and 4, pictures:** `art.js` already takes its few words from `ui.json`, so the shared base with a text layer is in place.
- **5:** the same `dist/`.

## Follows from earlier decisions
Plain JavaScript, no TypeScript; one shared bank with each language mapped onto it; handbook quote and page with the language; same tests before and after; "Block it" (all Pine, Dec 25).

## Small choices
Made by me; Pine OK'd them on Dec 28 ("Others are ok"), with 1 and 6 changed as shown.

**On screen or in how it's used**
1. **Note for a save from a newer version:** on hold (Pine): only a convenience, decided before a format 3 exists. Until then such a save is handled silently.
2. **A very old unfinished test** (from before Dec 21) whose kind the code doesn't know is called "Bài đang làm" instead of its saved name.
3. **Version number:** 1.28.0, because the inside changes a lot although nothing visible does.
4. **The README pictures go in the same release** as the split.
5. **The merge block has no exceptions**, not even for Pine; Pine can switch it off in an emergency.

**Inside**

6. **Stats carry the format number too** (Pine: all user data is one save).
7. **Opening an old save doesn't rewrite it.** The new form is stored the next time the app saves it.
8. **Styles move as they are.** They grew in layers and could be tidier, but that risks the look and nothing needs it now.
9. **The comparison tool stays in the repo but leaves the automatic check after 1.28.0**, because the next milestones change the look on purpose.
10. **All labels go in the page**, not only those the code uses: simpler, about 5 KB more to download.
11. **`config.js` holds only numbers that decide behavior**, not every size or color.
12. **Wrong values per number question:** the two bank checks allow 12 and 7. The stricter 7 stays.
13. **Leftovers of the old bank:** when the handbook was last checked, where 36/46 comes from and the link to the online handbook move to `QUESTIONS.md`. The bank's build date and page note, which nothing uses, go.
14. **One existing test changes what it expects:** the saved settings now include the format number.
15. **File names and layout** as listed under [New layout](#new-layout).

## Docs
Rules go to their permanent place, one place each. What describes the code after the split is written in the step that builds it, so no doc describes an app we don't have.

| Rule | Place | When |
|---|---|---|
| Save formats, conversions, the format table | [BEHAVIOR](../../BEHAVIOR.md#save-formats) | written |
| The five rules under [How the parts talk](#how-the-parts-talk); file layout; the two tools | ARCHITECTURE, Project layout (in CONTRIBUTING until 1.35.0) | step 5 |
| What to edit, how the build fills texts, new checks and the comparison tool | PROTOCOL, Make a change and Testing | steps 2 to 5 |
| The bank and the texts as sources; the split script goes | QUESTIONS, Languages | step 3 |
| Where the styles live | UI-UX, style standard | step 2 |
| One page per language, `/vi` `/en` `/es` | BEHAVIOR, Pages and tabs | milestone 3 |
| README pictures | PROTOCOL, Screenshots | step 6 |
| Merge block. The way a release goes is there already and stays | PROTOCOL, Release | step 8 |

After that this spec is history, like milestone 1's.

## Usage
We expect $15 to $30 for the build. It is based on milestone 1 ($22, more text written but fewer test rounds) and the size of the code to move (about 76 KB of program, 190 test lines). *This is a low-confidence hypothesis to explore, not a confirmed fact.* I report after steps 2 and 4, and the work can stop after any step.
