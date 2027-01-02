# Architecture

How the code is put together, for anyone who changes it. Setup and commands are in [CONTRIBUTING](../CONTRIBUTING.md).

The site is one static HTML page per language, with no framework and no server. A small Node script builds it from `src/` and `data/`, and GitHub Pages serves it.

## Project layout

| Path | What it holds |
|---|---|
| `src/index.html`, `src/main-page.html` | the app's page parts, the same for every language; the main address, which leads to a language or offers the picker |
| `src/js/` | the program, in small files: [how it's cut](#how-the-code-is-cut) |
| `src/style.css` | the styles |
| `src/static/`, `src/fonts/` | the offline worker and its slow-network screen, manifest, the app icon (`app-icon.svg`) and its small form (`tab-icon.svg`), `robots.txt` and sitemap; the web fonts |
| `data/bank.json`, `data/locales/` | the questions without text, and all text in Vietnamese, English and Spanish; see [QUESTIONS](QUESTIONS.md#files) |
| `data/handbook/` | the DMV handbook in the three languages, as PDFs and as text by page |
| `scripts/` | the build and the checks of the question bank and the texts |
| `tests/` | the browser tests |
| `review/` | the scripts that take the screenshots, and the comparison with an earlier release |
| `docs/` | how the site works, looks and is changed |

`dist/` is built, so never edit it.

## How the code is cut

`src/js/main.js` starts the app and `main-page.js` the main address; the first line of each file says what it does. Three tools help, only while building: [esbuild](https://esbuild.github.io/) puts the files together into the one page, [oxlint](https://oxc.rs/docs/guide/usage/linter) finds names that don't exist and imports in circles, and [Prettier](https://prettier.io/) lays out the code, one step per line.

1. **One direction.** `config, text, questions, save-formats, storage, saved-language, dom` ← `stats, kinds, session, setups` ← `art, question-view, nav, note, theme, language, language-button, offline` ← `boxes/` ← `pages/` ← `main`, `main-page`. A file uses its own group and the ones to its left.
2. **One owner.** Each piece of changing data (the test, its settings, the stats, the page shown) is changed only in its own file. Others call its functions.
3. **Logic never touches the screen.** `stats`, `session` and `setups` don't know the page exists.
4. **Pages sign up.** `main.js` hands each page to `nav.js`, with what to do on opening and leaving it.
5. **Shared parts once, each language swapped in**. Page parts, styles, logic, facts and ids are written once. Whatever belongs to one language is a value in `data/locales/<language>/`: labels, questions, the handbook's name, link and pages. So the code has no words: a label is always `t('key')`, and a topic is `speed`, never its name.

`npm run check` stops a change that breaks 1, 3 (as far as a script can see) or 5.

## Names

The docs and comments use the names on the Vietnamese page. The code's names stay as they are, because addresses and people's saved data depend on some of them.

| On screen | In English | In the code | Main file |
|---|---|---|---|
| Luyện thi | Practice | `home` | `pages/home.js` |
| the test page | Test | `quiz` (also the unfinished test) | `pages/test.js`, `session.js` |
| Câu hỏi | Questions | `bank` | `pages/questions.js` |
| Số cần nhớ | Key numbers | `nums`; in the data `number`, `fact` | `pages/numbers.js` |
| Thống kê; Tiến độ | Stats; Progress | `stats` | `pages/stats.js`; `pages/home.js` |
| Cài đặt & Thông tin | Settings & Info | `about` | `pages/settings.js` |
| Làm 20 câu ngẫu nhiên | 20 random questions | kind `rand` | `setups.js` |
| Thi thử | Mock test | kinds `adult`, `minor` | `boxes/exam.js` |
| Ôn câu yếu; câu yếu | Weak spots | kind `weak`; level `r` or `y` | `boxes/weak.js`; `stats.js` |
| Tự tạo đề, Đề tự chọn | Custom test | kind `custom` | `boxes/custom.js` |
| Làm lại câu sai | Redo missed questions | kind `wrong` | `pages/result.js` |
| Dừng | Stop | `stopEarly`, `early` | `boxes/confirm.js` |
| Bỏ bài đang làm? | the question before a new test | `busy` | `boxes/confirm.js` |
| Bài thi đang mở ở nhiều tab | the one-tab lock | `lock` | `boxes/confirm.js`, `session.js` |
| Thường gặp | Common | `hot`; sort `freq` | `data/bank.json` |
| Đề mẫu DMV | DMV sample | `official`; filter `dmv` | `data/bank.json` |
| Chọn ngôn ngữ | Choose your language (the picker) | `picker` | `main-page.js` |
| Ngôn ngữ; the language button | Language | `lang` | `language.js`, `language-button.js`, `nav.js` |
| Loại câu hỏi | Question type | `KINDS`: `img`, `common`, `nums`, `weak`, `dmv`, `situation` | `kinds.js` |
| Tài liệu tham khảo | Reference | `ref` | `question-view.js` |
