# Luyện thi viết DMV California (tiếng Việt)

Trang luyện thi viết (thi lý thuyết) bằng lái xe hạng C của DMV California, hoàn toàn bằng tiếng Việt và miễn phí. Mọi câu hỏi đều được đối chiếu với Sổ tay hướng dẫn lái xe chính thức của DMV, có thi thử 36 câu như đề thật và giải thích cho từng câu. Không cần đăng ký, mở là làm được ngay trên điện thoại hoặc máy tính.

### [Vào trang luyện thi ngay](https://pinexmas.github.io/dmv-writing-test-prep/)

---

Free practice page for the California DMV written (knowledge) test, Class C, in Vietnamese.
One static HTML page, no server, no sign-in. Progress and stats stay in the browser on each device.

- **Live (GitHub Pages):** https://pinexmas.github.io/dmv-writing-test-prep/

<p>
<img src="docs/screenshots/1-home.png" width="150" alt="Trang chính">
<img src="docs/screenshots/2-options.png" width="150" alt="Tự tạo đề">
<img src="docs/screenshots/3-test.png" width="150" alt="Đang làm bài">
<img src="docs/screenshots/4-result.png" width="150" alt="Kết quả">
<img src="docs/screenshots/5-questions.png" width="150" alt="Tab Câu hỏi">
<img src="docs/screenshots/6-stats.png" width="150" alt="Thống kê">
</p>

Screenshots (and the link-preview picture `docs/og.png`) are made by `review/readme-shots.spec.mjs` and refreshed by CI on every release to `main`.

## For developers and AI agents

Start with [CLAUDE.md](CLAUDE.md): what to read, Pine's rules, and how to pick up work.
Current state and open tasks: [docs/STATE.md](docs/STATE.md). How to change, test and release: [docs/PROTOCOL.md](docs/PROTOCOL.md).

| Path | What it is |
|---|---|
| `src/index.html` | The page (HTML, CSS, JS, drawn pictures). |
| `src/static/` | Extra GitHub Pages files: offline worker, manifest, icon, robots.txt, sitemap.xml. |
| `src/fonts/` | The two web fonts, stored in the site so offline use keeps them (SIL Open Font License). |
| `data/question-bank.json` | The 206 questions, checked against the 2025 Vietnamese handbook. |
| `data/handbook/` | The 2025 Vietnamese handbook PDF and its text by printed page; the text is used to check every reference. California Driver's Handbook, California Department of Motor Vehicles, licensed under CC BY-NC 4.0. |
| `scripts/` | `build.mjs` (writes `dist/`), `validate-bank.mjs` and its proof test, `check.sh`. |
| `tests/` | Playwright tests: screens, rulebook, whole sessions, real-life cases, random-tap stress. |
| `review/` | Screenshot runs (README pictures and the debug tour). |
| `docs/` | State, protocol, UI/UX rules and style standard, behavior rulebook and page map, question ids, sources and method, AI review idea, screenshots, `archive/`. |
| `CHANGELOG.md` | Versions (SemVer). |

```
npm ci
npx playwright install chromium
npm run check        # build + bank check + browser tests, same as CI
```

`npm run build` alone writes `dist/index.html`, which opens straight from disk.

Built by PineXmas with Claude (AI).

## License
Code: [MIT](LICENSE). The handbook in `data/handbook/`, and the handbook quotes and DMV sample questions in the bank, stay under the DMV's CC BY-NC 4.0; the fonts in `src/fonts/` stay under the SIL Open Font License.

Unofficial practice page, not from the California DMV. The handbook and DMV are the authority.
