# Rick and Morty Registry

A responsive Rick and Morty character registry built with React, TypeScript and Apollo Client against the public Rick and Morty GraphQL API.

> The media below was captured from the production build with every network call mocked.

![Demo: the character list scrolls to the end of the second page, Morty Smith opens in the detail panel, the theme switches to dark, then Summer Smith opens.](docs/media/demo.gif)

> **Portfolio:** this is one of ten projects. Case studies, architecture diagrams and proof for all of them: https://juanescobar.vercel.app

![Screenshot in light theme: Morty Smith selected in the character list, with portrait, general information, origin and location, and episodes in the detail panel.](docs/media/screenshot-light.png)
![Screenshot in dark theme: the same view with the dark palette.](docs/media/screenshot-dark.png)

Public repository: https://github.com/juanescobarsv/rick-and-morty-registry. Live demo (public): https://graph-ql-challenge.vercel.app. Regenerate the media with `npm run demo:gif`.

## At a glance

- **What it is:** a single-page character browser with an infinite-scrolling list and a detail panel.
- **Problem it solves:** shows how to consume a paginated GraphQL API with Apollo Client, including loading, empty and error states.
- **Key capabilities:** infinite scroll pagination with `fetchMore`, character detail (status, species, gender, origin, location, first 5 episodes), persisted light/dark theme, keyboard-operable list.
- **Tech stack:** React 19, TypeScript (strict), Vite 6, Apollo Client 3.13, GraphQL 16, plain CSS, Vitest, Testing Library, Playwright, ESLint, Prettier, npm.
- **Results (measured, 2026-12-01):** 20 unit/component tests pass; coverage 95.8% statements, 90.8% branches, 98.4% lines (floor 80%); 1 Playwright e2e flow with the API fully mocked; production build 388 kB JS (118 kB gzip). Reproduce: `npm run test:coverage`, `npm run e2e`, `npm run build`.
- **Status and version:** 0.0.0 (package version unchanged), polish pass 2026-12-01.
- **Data:** real, from the public Rick and Morty API at runtime; tests use mocked data only.
- **Where to look:** [Decisions](docs/decisions.md) · [Build log](docs/build-log.md)

## Contents

[Features](#features) · [Architecture](#architecture) · [Key decisions](#key-decisions-why-x-over-y) · [Quality](#quality) · [Run locally](#run-locally-in-under-5-minutes) · [Trade-offs](#trade-offs-and-what-i-would-do-next) · [Author](#author)

## Origin

I built this by hand as the GraphQL challenge of Ravn's React training program. Claude Code later polished it: tests, accessibility and type fixes, documentation and the demo capture (see [Built with agents](#built-with-agents)). The original commit history is kept, so the by-hand version is visible in the log.

## Features

- Infinite scroll: the next page is requested when the sidebar is within 100 px of the bottom.
- Detail panel with status, species, gender, origin, last known location and up to 5 episodes.
- Loading, empty, not-found and error states.
- Light/dark theme saved in `localStorage`.
- Cards can be focused and activated with Enter or Space.

## Architecture

```mermaid
flowchart LR
  UI[React components] --> AC[Apollo Client + InMemoryCache]
  AC -->|GetCharacters page, GetCharacterDetails id| API[rickandmortyapi.com/graphql]
```

`CharacterList` owns pagination (`fetchMore` merges pages in the cache update), `CharacterDetail` fetches one character by id, `App` owns the selected id and the theme. Operations and their types live in `src/graphql/queries.tsx`.

## Key decisions: why X over Y

- Keep the original design instead of adopting a new design system: it follows an external design brief ([ADR-001](docs/decisions.md)).
- Keep npm instead of switching package manager: the repo already uses it ([ADR-002](docs/decisions.md)).
- Apollo `MockedProvider` and Playwright route interception instead of hitting the live API in tests: deterministic and offline ([ADR-003](docs/decisions.md)).

## Tech stack

- App: React 19.1, TypeScript 5.8 (strict, `noUncheckedIndexedAccess`), Vite 6.4, Apollo Client 3.13, GraphQL 16.
- Styling: plain `.css` files in `src/styles` (not CSS Modules); system font stack.
- Quality: Vitest, Testing Library, Playwright, ESLint 9, Prettier 3.

## Quality

| Metric                     | Value (from real runs, 2026-12-01)                                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Tests / coverage           | 20 tests; 95.8% statements, 90.8% branches, 95% functions, 98.4% lines                                                                       |
| E2E                        | 1 flow (browse, paginate, open, theme persistence), zero unmocked network calls                                                              |
| CI                         | `.github/workflows/ci.yml` (lint, format, typecheck, coverage, build, e2e); not yet run because GitHub Actions is unavailable on the account |
| Lighthouse / accessibility | not measured                                                                                                                                 |

## Built with agents

This polish pass was produced by an unattended agent run; two reviewer agents reviewed the PRs. Details in [docs/build-log.md](docs/build-log.md).

## Run locally in under 5 minutes

```bash
git clone <this repo> && cd rick-and-morty-registry
npm ci
npm run dev          # http://localhost:5173
npm run lint && npm run typecheck && npm run format:check
npm run test:coverage
npx playwright install chromium   # first time only
npm run e2e                       # builds, previews and tests with a mocked API
```

There is no zero-config demo script and no walkthrough recording yet.

## Trade-offs and what I would do next

- Apollo Client 3 is kept; moving to 4 is a separate, reviewed upgrade (estimate: about half a day).
- No search or filter; search by name is supported by the API (`characters(filter: {name})`) and would be a small addition.
- The detail panel shows at most 5 episodes by design.
- Selected state and focus ring rely on the existing CSS and browser defaults.
- GraphQL types are hand-written and verified by tests, not generated.

## Pull request history

The written trail of every merged pull request is in [docs/pr-history.md](docs/pr-history.md).

## Author

**Juan Escobar**

- Portfolio: https://juanescobar.vercel.app
- GitHub: https://github.com/juanescobarSV
- LinkedIn: https://www.linkedin.com/in/juanescobarsv/
- Other projects (all public):
  - https://github.com/juanescobarsv/agent-orchestrator
  - https://github.com/juanescobarsv/pr-review-copilot
  - https://github.com/juanescobarsv/churn-radar
  - https://github.com/juanescobarsv/field-copilot-mobile
  - https://github.com/juanescobarsv/mcp-gateway
  - https://github.com/juanescobarsv/teamboard-saas
  - https://github.com/juanescobarsv/storefront-fake-checkout
  - https://github.com/juanescobarsv/validated-todo-list
  - https://github.com/juanescobarsv/kanban-graphql-board
