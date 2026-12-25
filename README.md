<div align="center">

# Luyện thi viết DMV California

**Ôn thi lý thuyết bằng lái xe California hạng C bằng tiếng Việt, miễn phí**

### [▶ Vào trang luyện thi](https://pinexmas.github.io/dmv-writing-test-prep/)

Không cần đăng ký. Mở trên điện thoại hay máy tính đều làm được ngay.

[![Checks](https://github.com/PineXmas/dmv-writing-test-prep/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/PineXmas/dmv-writing-test-prep/actions/workflows/ci.yml)
[![Code: MIT](https://img.shields.io/badge/code-MIT-0b6a3e)](LICENSE)

[Tiếng Việt](#trang-này-có-gì) · [English](#english) · [For developers](#for-developers)

</div>

<table>
<tr>
<td align="center"><img width="250" src="docs/screenshots/1-home.png" alt="Trang chính với các kiểu đề"><br><b>Chọn kiểu đề</b></td>
<td align="center"><img width="250" src="docs/screenshots/3-test.png" alt="Một câu hỏi vừa trả lời, có đáp án và giải thích"><br><b>Làm bài, xem giải thích</b></td>
<td align="center"><img width="250" src="docs/screenshots/4-result.png" alt="Kết quả bài thi và các câu sai"><br><b>Xem kết quả, làm lại câu sai</b></td>
</tr>
</table>

## Trang này có gì

- **206 câu hỏi, 14 chủ đề**, gồm đủ 40 câu trong 4 đề mẫu tiếng Việt của DMV. Câu nào cũng có giải thích, kèm số trang và trích dẫn từ Sổ tay hướng dẫn lái xe 2025.
- **Thi thử** theo độ tuổi: từ 18 tuổi làm 36 câu, đúng 30 câu là đạt; dưới 18 tuổi làm 46 câu, đúng 38 câu là đạt.
- **Luyện nhanh 20 câu**, có đáp án ngay sau mỗi câu.
- **Số cần nhớ:** 59 con số cần thuộc (tốc độ, khoảng cách, thời hạn, mức phạt), có bảng để học và đề riêng để luyện.
- **Ôn câu yếu:** trang tự nhớ những câu bạn hay sai để bạn ôn lại.
- **Tự tạo đề:** tự chọn chủ đề, số câu và lúc nào hiện đáp án.
- **Dùng được khi không có mạng** sau lần mở đầu tiên. Có giao diện sáng và tối.
- **Riêng tư:** không quảng cáo, không tài khoản. Bài làm và thống kê chỉ lưu trên máy của bạn.

<table>
<tr>
<td align="center"><img width="250" src="docs/screenshots/2-options.png" alt="Hộp tự tạo đề: chủ đề, số câu, cách hiện đáp án"><br><b>Tự tạo đề theo ý mình</b></td>
<td align="center"><img width="250" src="docs/screenshots/5-questions.png" alt="Danh sách câu hỏi theo chủ đề"><br><b>Tra cứu mọi câu hỏi</b></td>
<td align="center"><img width="250" src="docs/screenshots/6-stats.png" alt="Thống kê câu đã làm và chủ đề hay sai"><br><b>Biết mình hay sai ở đâu</b></td>
</tr>
</table>

> [!NOTE]
> Đây là trang luyện tập không chính thức, không thuộc DMV California. Khi có khác biệt, hãy theo sổ tay lái xe và DMV.

## English

A free practice site for the California DMV written (knowledge) test, Class C, entirely in Vietnamese: **[open the site](https://pinexmas.github.io/dmv-writing-test-prep/)**.

- 206 questions in 14 topics, including all 40 from the DMV's four Vietnamese sample tests. Each has an explanation and a quote with its page number from the 2025 Vietnamese Driver's Handbook.
- Mock tests for both age groups (18 and over: 36 questions, 30 to pass; under 18: 46 questions, 38 to pass), quick 20-question rounds, custom tests, and review of the questions you often miss.
- A table of 59 numbers to remember, with its own practice test.
- Works offline after the first visit, on phone and desktop, in light and dark mode.
- No sign-up, no ads. Answers and stats stay in your browser.

This is an unofficial practice site, not affiliated with the California DMV. The handbook and the DMV are the authority.

## For developers

One static HTML page with no framework and no server, built by a small Node script and deployed to GitHub Pages by GitHub Actions. You need Node 22.

```bash
npm ci
npx playwright install chromium
npm run build    # writes dist/index.html, which opens straight from disk
npm run check    # build, question bank check and browser tests, same as CI
```

| Path | What it holds |
|---|---|
| `src/` | the page (`index.html`), the offline worker and other site files (`static/`), the fonts |
| `data/` | the question bank, and the handbook as a PDF and as text by page |
| `scripts/` | the build and the question bank check |
| `tests/` | Playwright tests on phone and desktop sizes |
| `review/` | the scripts that take the screenshots |
| `docs/` | how the site behaves, how it looks, and how to change it |

The question bank check confirms that every quote really is on the handbook page it cites. To contribute or to work with an AI agent, start with [CLAUDE.md](CLAUDE.md). Releases are in the [changelog](CHANGELOG.md).

## License and credits

- **Code:** [MIT](LICENSE).
- **Handbook, its quotes and the DMV sample questions:** California Driver's Handbook, California Department of Motor Vehicles, licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
- **Fonts** (Overpass, Be Vietnam Pro): SIL Open Font License.

Built by PineXmas with Claude (AI).
