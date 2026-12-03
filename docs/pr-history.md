# Pull request history

This repository was rebuilt from a cleaned copy of its Git history. The original pull request pages live in a private archive, so this file keeps the written trail: one entry per merged pull request, in order, with the stated reason for the change.

Merged pull requests: 6. Dependabot updates are left out.

## #2 test: Vitest, Apollo mocks, Playwright e2e and CI (2026-12-01)

The repo had no tests, no CI and no typecheck script, so nothing guarded the list, detail and theme flows.

## #3 refactor: strict TS flags, keyboard access, dead code removal (2026-12-01)

Strict typing gaps, dead code and keyboard/screen-reader problems in the flows already covered by tests.

## #4 docs: README rewrite, LICENSE, SECURITY, dependabot, llms.txt (2026-12-01)

The README had wrong claims (CSS Modules, a custom "SF Pro Display" font that is not loaded) and the repo lacked license, security, dependency-update and agent-readable files.

## #6 docs: demo GIF, screenshots and registry metadata (2026-12-02)

Add a demo GIF and two screenshots to the README, regenerable with one command.

## #12 docs: build-log finish run entry (2026-12-02)

Record the finish run before tagging v0.1.0.

## #13 fix(a11y): contrast, heading order and meta description (2026-12-03)

Mobile Lighthouse baseline: accessibility 93 (color-contrast, heading-order), SEO 90 (no meta description).
