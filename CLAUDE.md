# Project rules

TypeScript strict, npm, tests with every change, conventional commits, one PR per task.
PRIVACY: this repo is PRIVATE and must stay private. Never run `gh repo edit --visibility public`, never publish anything externally. Never commit secrets.
Definition of done: typecheck, lint, format:check, tests, build, e2e on touched flows, reviewer approved, docs updated, build-log entry.
Keep the original design (ADR-001). No major-version upgrades without an explicit task.
Log phases in docs/build-log.md; record decisions in docs/decisions.md (ADR, 3-6 lines).

## Operating protocol (always on)

@docs/operating-protocol.md
Token efficiency: keep reports short (at most 15 lines), delegate heavy reading to subagents, test the affected scope per task and the full suite once per wave, do not re-plan on resume (rebuild state from the branch ledger and docs/decision-log.tsv).
