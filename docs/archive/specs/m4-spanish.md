# Milestone 4: the Spanish version

**Status: live as 1.31.0 since Dec 29, 2026; the README as 1.32.2. Approved by Pine on Dec 29, with its small choices.**
The five milestones: 1 text (done), 2 code split (done), 3 English live (done), **4 Spanish live**, 5 Android.

## Goal
Everything that works in Vietnamese and English works in Spanish too, beside them. At the end, the README and titles are reviewed for all three languages.

**Not in this milestone:** new features or questions, Android, a real app icon, the merge block.

## Decided (Pine)
All rules of the [English version](m3-english.md) hold for Spanish as they are: own address, picker, globe and setting, switching in a test, links, offline ([BEHAVIOR, Languages](../../BEHAVIOR.md#languages-pine-dec-25-and-28)). Also:
- "Español" and a Spanish phrase join the parentheses at the main address (Dec 28).
- Always "usted", natural wording, no native reader for now (Dec 25 and 27). The search hint is what common apps use (Dec 29).
- **All Spanish wording is ours to choose** (Dec 29): common terms that Spanish speakers know from common apps. Pine comments on visuals and behavior only, so no Spanish wording goes to Pine as a question.
- After all three are live: a review of the README and titles. The repo name stays (Dec 28).

## Pine's answers (Dec 29)
Pictures: project files, `vietnamese-dmv/review/m4-spanish/`.

| # | Question | Answer |
|---|---|---|
| 1 | "Written test" in Spanish | "Examen escrito" (written test), as the DMV titles its Spanish sample tests. The handbook's quotes keep its own "examen teórico" (theory test) |
| 2 | Title at the top of the app on a phone (picture 1) | One line: "Práctica del examen DMV" (DMV test practice). Google, the picker and the home-screen icon's full name use a full name |
| 3 | Search without accent marks | In every language: "senal" finds "señal", "bung binh" finds "bùng binh". A mark that is typed counts, so "đèn" finds only "đèn" |
| 4 | An AI reader for the Spanish texts written or changed since the wording check of Dec 27 (74 so far) | Yes, once, and only when all Spanish wording is final. Text only, no browser, about $1 (a guess) |

For answer 3: today "senal" finds 0 questions and would find 34; "bung binh" 0 and 3. A short word finds more than one meaning: "den" would find 59 (đèn, đến, đen).

## What changes for people
- **New person, main address:** three languages in the picker (picture 2). A phone in Spanish has Español selected.
- **People who use the app today:** "Español" in the globe's list and in the setting (picture 3), no message. Their language stays. A page that was already open shows it after a reload.
- **`/es`:** opens the app in Spanish; today it's "not found".

## Texts that don't fit
I switched Spanish on in a trial and ran every browser test in it: 434 passed and 8 failed. One cause was the test itself (it expects two languages in the picker); the others are the last five rows below. The pictures showed the first two. With the fixes below, all tests pass in all three languages, on phone and desktop.

| Text | Problem | Fix |
|---|---|---|
| Topic "Estacionamiento" (parking) | Too long: the topic list in Crear examen and Preguntas runs off a phone's screen (picture 4) | "Estacionar" (to park) |
| Line under the title | Two lines on a phone | "Clase C, español. Manual del DMV 2025" (Class C, Spanish. DMV handbook 2025) |
| Search hint | Cut off | "Buscar" (Search) |
| Page title for Google, 77 letters, limit 70 | Too long | "Práctica del examen escrito del DMV de California en español, gratis" (California DMV written test practice in Spanish, free), 68 |
| Text for Google, 273 letters, limit 220 | Too long | The English one in Spanish, without the stats: "Práctica gratis en español para el examen escrito Clase C de California: un examen de prueba de 36 preguntas como el real y 205 preguntas verificadas con el Manual del automovilista, con explicaciones. Sin registro." (215) |
| Handbook note on the settings page, limit 140 | Too long; "PDF" is already gone since 1.30.1 | "Respuestas verificadas con la edición en español más reciente, © DMV 2025. Los números de página son los del manual impreso." (Answers checked against the latest Spanish edition. Page numbers are those of the printed handbook.) |
| Note about a test open in several tabs, on a computer | Its two buttons had different widths | "Continuar aquí" (Continue here) in place of "Continuar en esta pestaña" (Continue in this tab): both 206 px |

The main address becomes "California DMV Written Test Practice (Tiếng Việt, Español)", with the text "California DMV written test practice (Luyện thi viết bằng lái xe California, Práctica del examen escrito del DMV de California)".

## Labels in the words of common apps
From reading every Spanish label (Pine's standard of Dec 29). The words marked * are the ones that the company named uses in its own Spanish pages; the others are my judgment. All of them were in the trial.

| Where | Now | New |
|---|---|---|
| Settings page and its texts | Ajustes (settings, as in Spain) | **Configuración** (settings, as on phones in Latin America: Apple*, Google*) |
| Theme that follows the phone | Como el dispositivo (like the device) | **Automático** (automatic; Apple*) |
| Unfinished test, on the home page | Continuar el examen pendiente | **Continuar examen** (continue test) |
| End a test early | Parar, "¿Parar el examen?", Parar y calificar (stop) | **Terminar**, "¿Terminar el examen?", Terminar y calificar (finish, finish and grade; Moodle*) |
| Questions, answers hidden | Ponerme a prueba (put me to the test) | **Ocultar respuestas** (hide answers), beside "Ver respuestas" (see answers) |
| Result: wrong ones | Falladas (missed) | **Incorrectas** (incorrect), beside "Correctas" |
| Result: do the wrong ones again | Repetir las falladas; test name "Preguntas falladas" | **Repasar errores** (review mistakes); "Repaso de errores". Duolingo calls its review of mistakes "Errores"* |
| Question levels | Falla poco, Falla a veces, Falla seguido (you miss it often) | **Pocos errores, Algunos errores, Muchos errores** (few, some, many mistakes) |
| Sorting and stats | Más falladas, Falladas alguna vez, Temas en los que falla seguido | **Más errores, Con errores, Temas con más errores** (most mistakes, with mistakes, topics with the most mistakes) |
| Lines of history | "Contestada 5 · Fallada 2 (40%) · Última vez fallada" | "Contestada: 5 · Errores: 2 (40%) · Última vez: incorrecta" |
| Test names at the top of a test | 20 preguntas al azar; 20 preguntas de números clave | **20 aleatorias** (20 random); **20 de números clave** (20 on key numbers), so they fit beside "Terminar" |
| Slow-network screen | "La conexión está lenta. Todavía no carga…" | "Conexión lenta. Aún no se pudo cargar la versión más reciente." (Slow connection. The latest version couldn't be loaded yet.) |

The hints that repeat these words change with them. "Examen de prueba" (mock test), "Crear examen", "Filtrar", "Restablecer", "Listo", "Borrar" and the rest already read like common apps and stay.

Other labels take one more line than in English, inside their box. The pictures with Spanish words fit. The handbook link and all quotes are the Spanish 2025 edition's.

## Files and data
Most is ready since milestone 3; no new part and no new saved data (`vndmv.lang` can also be `es`).
- `scripts/lib/bank.mjs`: Spanish is live. The build then makes `/es/`, the picker, the lists, the sitemap and the Google lines by itself.
- `data/locales/es/`: the texts above; `glossary.json` gets the agreed app words, so the text check guards them.
- `src/js/pages/questions.js`: search without marks (answer 3), one small function for all languages.
- `.github/workflows/ci.yml` and `npm test`: Spanish beside the other two.
- Tests: see below.

**Offline:** the phone saves all three. Spanish adds about 80 KB to download, once per release.

## Unusual cases
Only what is new; the rest is in the [English spec](m3-english.md#unusual-cases).

| Case | What happens | |
|---|---|---|
| Phone in a fourth language | All three show, English selected | tried |
| A test going through all three languages | Same question, order and answers | tried between Spanish and Vietnamese; all three in a row becomes a test |
| Small phone, picker | At 320 x 568 "Continuar" is still on the first screen; only the last line needs a scroll | tried |
| Two tabs, two languages; offline; a phone that can't save | As in English | tried |
| Spanish taken back after a release | See "If something is wrong" | from the code |

## Steps
Each step is its own commit on the branch, all tests green before the next.

| Step | What | Proof |
|---|---|---|
| **1** | Tests first: the gap below, Spanish in the automatic run | the new screen-width test fails on "Estacionamiento" |
| **2** | Spanish texts (both tables), so the wording is final. If it's easy, "Mal tiempo y emergencias" no longer leaves "y" alone on a line in the topic list (picture 4) | text checks, every browser test in Spanish |
| **3** | Search without marks | new tests, in each language |
| **4** | Spanish switched on; main address; docs | all tests in three languages; an update from the real 1.30.1 |
| **5** | The AI reader, once, over all new and changed Spanish texts together. Its fixes go in with a log, and it isn't repeated without Pine's yes | the text checks and all tests again |
| **6** | Pictures for Pine | Pine's word, then live as **1.31.0** |
| **7** | **README and title review**, when Spanish is live: I bring proposals with your choices, such as whether the README stays Vietnamese only | Pine's OK, then its own small release |

**If something is wrong after a release:** I undo it as a new version. `/es/` stays as a small page that leads to the main address. One thing needs care: today's code would send someone with Spanish saved to Vietnamese, so that version shows them the picker.

## Checks that prove it's done
Automatic, on GitHub, no AI but the one reading in step 5.
1. **Every browser test in all three languages**, side by side: a release still takes about 8 to 10 minutes.
2. **No screen wider than the phone.** Today's tests missed the topic list, because they compare with a width that grows with the page. They will compare with the phone's real width, on every screen and in every open box.
3. **Vietnamese and English stay as they are:** their texts don't change, and pictures before and after differ only in the language list, the picker and search results.
4. **Update from 1.30.1** with stats and a half-finished test: online, offline, slow; and back.
5. **The three languages in a row** in a test; the picker, its keyboard and the main address with three.
6. **The list of languages in the automatic run is the list of live languages**, so none can go live untested.
7. **Main address:** its exact title and text, within the limits.

## Small choices
1. The order is Tiếng Việt, English, Español everywhere: the new one last.
2. The picker's title and its last line show in all three languages, as they do in two today (picture 2). The speech bubbles stay "ă" and "A".
3. One release for Spanish, because the parts under it are live already.
4. The questions about the test itself (tries, waiting time) say "examen escrito" too; the handbook's quotes keep "teórico".
5. The seven fixes in the table above, "Estacionar" to "Continuar aquí".

## Built differently
- On a phone 360 px wide, "Ocultar respuestas" was cut off by a few pixels; its two buttons have less empty space at their sides now, and look the same in Vietnamese and English.
- "Clima y emergencias" is the topic's name, so it takes two lines.
- The AI reader read the 76 Spanish texts new or changed since the check of Dec 27 and flagged 8. Seven are changed (one wrong gender, "Basada en el modelo oficial"; one unclear explanation, #118; five only more natural). "Terminar y calificar" stays as approved: it is Moodle's word.

## Usage
$6 to $15 for steps 1 to 6, and $3 to $8 for step 7: milestone 3 used about $21 to $30, and most of its parts are reused. *This is a low-confidence hypothesis to explore, not a confirmed fact.* I report after step 4.
