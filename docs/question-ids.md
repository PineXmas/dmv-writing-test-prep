# Question ids and numbers

Each question has two fields, the usual split between a hidden key and a display number:

| Field | Example | Who sees it | Rule |
|---|---|---|---|
| `id` | `q-891b64` | nobody (code only) | Permanent key. Stats, saved tests and any reference use it. Never change or reuse it, even if the question text is edited. |
| `no` | `59` | people (`#59`) | Number to talk about a question. Assigned once, never changed, never reused. |

`meta.numbering` in `data/question-bank.json` holds `lastNo` (highest number ever given) and `retiredNos` (numbers of removed questions).

## Adding a question
1. Give it a new `id`: `q-` plus 6 lowercase letters/digits not used before (e.g. first 6 hex characters of a hash of the text).
2. Give it `no = lastNo + 1`, then raise `lastNo`. It shows up inside its topic group in the bank; numbers within a topic may then skip, which is fine.

## Removing a question
Delete it and add its `no` to `retiredNos`. Its `id` is simply gone; old stats for it are ignored.

## Editing a question
Change the text freely; keep `id` and `no`.

`npm run validate` checks that ids and numbers are unique, numbers are not above `lastNo` and retired numbers are not reused.

Numbers 1–185 were given in topic order on Dec 16, 2026 (1.5.0). Stats saved before 1.5.0 were reset because the key format changed.
