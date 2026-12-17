# Luyện thi viết DMV California (tiếng Việt)

Trang luyện thi viết (thi lý thuyết) bằng lái xe hạng C của DMV California, hoàn toàn bằng tiếng Việt và miễn phí. Mọi câu hỏi đều được đối chiếu với Sổ tay hướng dẫn lái xe chính thức của DMV, có thi thử 36 câu như đề thật và giải thích cho từng câu. Không cần đăng ký, mở là làm được ngay trên điện thoại hoặc máy tính.

### [Vào trang luyện thi ngay](https://pinexmas.github.io/dmv-writing-test-prep/)

---

Free practice page for the California DMV written (knowledge) test, Class C, in Vietnamese.
One static HTML page, no server, no sign-in. Progress and stats stay in the browser on each device.

- **Live (GitHub Pages):** https://pinexmas.github.io/dmv-writing-test-prep/

<p>
<img src="docs/screenshots/1-home.png" width="180" alt="Trang chính">
<img src="docs/screenshots/2-test.png" width="180" alt="Đang thi thử">
<img src="docs/screenshots/3-result.png" width="180" alt="Kết quả">
<img src="docs/screenshots/4-questions.png" width="180" alt="Tab Câu hỏi">
<img src="docs/screenshots/5-stats.png" width="180" alt="Thống kê">
</p>

Screenshots are made by `review/readme-shots.spec.mjs` and refreshed by CI on every release to `main`.

## What's here

| Path | What it is |
|---|---|
| `src/index.html` | The page (HTML, CSS, JS). `/*BANK*/` and `__VERSION__` are filled in by the build. |
| `data/question-bank.json` | The question bank: 185 questions checked against the 2025 Vietnamese handbook. |
| `docs/sources-and-method.md` | Where questions came from and how they were checked. |
| `docs/STATE.md` | Task list, decisions, handoff notes. Read this first when picking the work back up. |
| `CHANGELOG.md` | Versions (SemVer). |
| `scripts/build.mjs` | Builds `dist/index.html` (one file, bank inlined). |
| `scripts/validate-bank.mjs` | Checks the bank: hidden ids, shown numbers, answers, refs, sources, images, duplicates. |
| `scripts/validate-bank.test.mjs` | Proves the bank check catches each kind of mistake. |
| `src/static/` | Extra files for GitHub Pages: offline service worker, app manifest, icon. |
| `tests/` | Playwright browser tests at phone and desktop sizes. |
| `review/` | Screenshots. `readme-shots.spec.mjs` makes the README pictures in `docs/screenshots/` (CI commits them on `main`). `shots.spec.mjs` is the debug tour; the `review-screenshots` workflow pushes it to the throwaway `review-shots` branch, which `review-shots-cleanup` deletes after 7 days. |

## One edit, every copy

Edit `src/index.html` or `data/question-bank.json`, bump `version` in `package.json`, push to `main`.
GitHub Actions builds, validates, runs the browser tests and, only if all pass, deploys to GitHub Pages,
then refreshes the README screenshots. GitHub Pages is the only live copy.

## Run the checks

```
npm ci
npx playwright install chromium
npm run check        # build + bank validator + browser tests (same as CI)
```

`npm run build` alone writes `dist/index.html`, which you can open straight from disk.

## Tests and cost

- **Deterministic (free to run, every push):** bank validator + Playwright browser tests. They click through
  every flow like a person: tabs, random test, real 36-question test, stop early, under-18 test, keyboard,
  reload and resume, back button, bank modes, filters, search, every picture, stats, reset, dark mode, links,
  screen width. Public repo, so GitHub Actions minutes are free.
  The bank check has its own test (`scripts/validate-bank.test.mjs`) that feeds it broken copies to prove it catches each mistake.
- **Random-tap stress test (free, every push):** `tests/monkey.spec.mjs` taps, types and presses keys at random
  for 220 steps, three fixed seeds, phone and desktop. After every step it checks: no script errors, exactly one
  screen shown, the right bottom tab lit, nothing wider than the screen, saved data still readable, a sane question
  position during a test, and every control it picks can actually be tapped. Seeds are fixed, so a failure replays
  exactly, and the message lists the last steps.
- **AI review (costs Claude usage, never automatic):** see [docs/AI-REVIEW.md](docs/AI-REVIEW.md). It runs only when
  Pine asks for it.

**Rule (Pine, Dec 16 2026): anything that can be checked by a script goes into the automatic tests, never into AI review.**
That covers wording and labels, what shows or hides on each screen, numbering and ids, layout measurements
(widths, overflow, wrapping), saved settings and stats. AI review is only for judgment calls a script can't make
(does it look good, is the Vietnamese natural, is a flow confusing). Before asking an AI to look at something, first ask:
could a test check this? If yes, write the test.

Unofficial practice page, not from the California DMV. The handbook and DMV are the authority.

## Standards
- UI/UX rules every change follows: [docs/UI-UX.md](docs/UI-UX.md)
- Question ids vs shown numbers: [docs/question-ids.md](docs/question-ids.md)
