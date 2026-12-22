# Entry doc: read this first

Free Vietnamese practice site for the California DMV written test (Class C). One static page built from
`src/index.html` + `data/question-bank.json`, deployed to https://pinexmas.github.io/dmv-writing-test-prep/ by GitHub Actions.
Owner: Pine. Works for any developer or AI agent; nothing here needs a special tool.

## Read in this order
1. [docs/STATE.md](docs/STATE.md): where things stand, open tasks, what waits on Pine. Start here for "next task".
2. [docs/PROTOCOL.md](docs/PROTOCOL.md): how to make a change, test it and release it.
3. Only for the kind of work you're doing: [docs/UI-UX.md](docs/UI-UX.md) (any screen or wording change), [docs/BEHAVIOR.md](docs/BEHAVIOR.md) and [NAVIGATION](docs/NAVIGATION.md) (what each page does; NAVIGATION is a DRAFT map of how pages connect; tests follow them),
   [docs/question-ids.md](docs/question-ids.md) (adding or removing questions),
   [docs/sources-and-method.md](docs/sources-and-method.md) (where questions come from), [docs/AI-REVIEW.md](docs/AI-REVIEW.md).
4. `docs/archive/` is cold storage. Don't read it unless Pine asks or you truly need a past detail.

## Pine's hard rules (each links to where it's spelled out)
- **One source of truth.** Edit `src/` and `data/` only; `dist/` is built. The version lives only in `package.json`. ([PROTOCOL](docs/PROTOCOL.md))
- **Every check a script can do is an automatic test**, never an AI review. ([PROTOCOL](docs/PROTOCOL.md#testing))
- **AI real-user review never runs automatically.** Only when Pine asks. ([AI-REVIEW](docs/AI-REVIEW.md))
- **UI/UX and wording standards**, including natural Vietnamese (never word by word) and the handbook name
  "Sổ tay hướng dẫn lái xe" / "sổ tay lái xe". ([UI-UX](docs/UI-UX.md))
- **Self-drawn pictures follow official figures** (handbook, or federal MUTCD for signs); invent nothing. No official
  figure: keep the current picture and list it for Pine; only Pine drops one (as for #101). ([UI-UX](docs/UI-UX.md#pictures))
- **Choices made without Pine's clear OK** go on the list in [STATE](docs/STATE.md#waiting-on-pine), one line each with why.
- **SemVer** for every release, with a CHANGELOG entry. The page shows its version in Cài đặt.
- **Mind usage.** Read only what the task needs; for big AI passes, work in batches and check usage between them.

## Way of working
Single agent, one task at a time. Pine talks to a coordinating Claude session, which hands work to one build session
in this repo. Develop on a `claude/...` branch; release by pushing to `main` once CI is green.
