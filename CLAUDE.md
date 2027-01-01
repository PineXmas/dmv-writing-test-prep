# Entry doc: read this first

**In a new clone, run `git config core.hooksPath .githooks` first.** It switches on the check that stops untested code from going to `main` ([PROTOCOL](docs/PROTOCOL.md#release-only-on-pines-word-a-push-to-main-goes-live)). Claude Code does it by itself when it starts in this folder.

Free practice site for the California DMV written test (Class C) in Vietnamese, English and Spanish. One static page per language, built from
`src/` + `data/`, deployed to https://pinexmas.github.io/dmv-writing-test-prep/ by GitHub Actions.
Owner: Pine. Works for any developer or AI agent; nothing here needs a special tool.

## Docs
| Read | For |
|---|---|
| [docs/STATE.md](docs/STATE.md) | open tasks and what waits on Pine; start here |
| [CONTRIBUTING.md](CONTRIBUTING.md) | setup and commands |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | folder layout, code rules, names in the code |
| [docs/PROTOCOL.md](docs/PROTOCOL.md) | how to change, test and release; the AI review |
| [docs/BEHAVIOR.md](docs/BEHAVIOR.md) | the rulebook: what each page does and how pages connect |
| [docs/UI-UX.md](docs/UI-UX.md) | any screen, wording or picture change; mockups |
| [docs/QUESTIONS.md](docs/QUESTIONS.md) | the question bank: content rules, ids, sources |

Beyond STATE and PROTOCOL, read only the one your work needs. `docs/archive/` is history: skip it unless Pine asks or you truly need a past detail.

## Pine's hard rules
- **One source of truth.** Edit `src/` and `data/` only; `dist/` is built. The version lives only in `package.json`. One place per fact in the docs too.
- **A release needs Pine's word.** A push to `main` goes live. SemVer, with a CHANGELOG entry. ([PROTOCOL](docs/PROTOCOL.md#release-only-on-pines-word-a-push-to-main-goes-live))
- **Every check a script can do is an automatic test**, never an AI review. ([PROTOCOL](docs/PROTOCOL.md#testing))
- **No AI review and no AI-driven browser on the app** without Pine's yes first. ([PROTOCOL](docs/PROTOCOL.md#ai-user-review-only-on-pines-word))
- **Only Pine changes a behavior rule.** For new behavior, propose the cases first and build after Pine agrees. ([BEHAVIOR](docs/BEHAVIOR.md))
- **UI/UX and wording standards**, including natural Vietnamese and the handbook's name. ([UI-UX](docs/UI-UX.md))
- **Self-drawn pictures follow official figures**; only Pine drops one. ([UI-UX](docs/UI-UX.md#pictures))
- **Choices made without Pine's clear OK** go on the list in [STATE](docs/STATE.md#waiting-on-pine), one line each with why.
- **Mind usage.** Read only what the task needs; for big AI passes, work in batches and check usage between them.

## Way of working
Single agent, one task at a time. Pine talks to a coordinating Claude session, which hands work to one build session
in this repo. Develop on a `claude/...` branch.
