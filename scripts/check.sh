#!/usr/bin/env bash
# One command for every deterministic check: build, validate the bank, browser tests.
# Same as CI. No AI, no network after `npm ci` + `npx playwright install chromium`.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run check
