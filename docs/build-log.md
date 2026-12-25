# Build log

## 2026-12-01 Baseline (polish run, no PR)

- Stack from the lockfile: React 19.1.0, @apollo/client 3.13.8, graphql 16.11.0, Vite 6.4.6, TypeScript 5.8.3, ESLint 9.27.0. Package manager: npm.
- `npm ci` failed: a package curation policy on the build machine blocks the locked vite 6.3.5, postcss 8.5.3, rollup 4.41.1 and flatted 3.3.3 (critical CVEs). Fixed with `npm update vite postcss rollup flatted` (in-range patch/minor bumps; vite now 6.4.6). No major upgrades.
- Before this run: `npm run lint` clean, `npm run build` passes (388 kB JS, 118 kB gzip). No tests, no CI, no typecheck script.
- README claims checked against code: "CSS Modules" is wrong (plain `.css` files imported globally in `src/App.tsx`); "NPM" correct; "SF Pro Display" is not loaded anywhere in `src` or `index.html` (to verify in the docs PR); the preview image path exists. Dead code noted for the hygiene PR: `console.log` calls in `CharacterCard`, commented-out code in `main.tsx` and `utils`.

## 2026-12-02 Finish run

- PR #6 (demo GIF, screenshots, `demo:gif`) reviewed twice: round 1 requested changes (README URLs, lockfile name), round 2 approved. Merged as 9ab75f3.
- Gate at merge: typecheck, lint, format:check, 20 tests, build, e2e green locally.
- Dependabot PRs #5, #7 to #11 left open: they include major upgrades (ESLint 10, Apollo Client 4) that need an explicit task.

## Branch ledger

| Branch               | Task                                                                                 | PR  |
| -------------------- | ------------------------------------------------------------------------------------ | --- |
| polish/tests-ci      | Vitest, Testing Library, Apollo MockedProvider, Playwright e2e, CI                   | #2  |
| polish/types-hygiene | strict flags, a11y, dead code                                                        | #3  |
| polish/docs          | README, LICENSE, SECURITY, dependabot, llms.txt, CLAUDE.md                           | #4  |
| polish/demo-gif      | demo GIF (6.3 s, 0.04 MB), 2 screenshots, `npm run demo:gif`                         | #6  |
| fix/a11y-perf        | Lighthouse a11y 93 to 100, SEO 90 to 100 (contrast, heading order, meta description) | #13 |

## 2026-12-24 Audit fixes

- A failed next-page load was silent. It now shows a message with a Retry button.
- Several scroll events in one tick appended the same page more than once. A page is now requested once at a time.
- On small screens the list had about three visible rows. It now fills the page until a character is opened, then takes 40%.
- Defined colours for the episode list and the card arrow, which used missing or near-invisible variables.
- The e2e tests now intercept every request, not only the GraphQL URL, and fail on anything unmocked.
- Bundle: 388 kB (118 kB gzip) on 2026-12-01, 425 kB (129 kB gzip) now, after dependency updates.
- In-range dependency updates: `npm audit` went from 11 advisories to 0.
- `npm run demo:gif` failed since the heading change in #13; fixed, and the media were captured again.
- package.json version set to 0.1.0 to match the tag. Internal agent protocol files removed.

## 2026-12-24 Second audit pass, as a visitor

- The detail panel kept the scroll position of the previous character, so the next name could be cut off. Each character now opens from the top. A new e2e test covers it and failed before the fix (3 e2e flows, 22 unit tests).

## 2026-12-24 Accessibility fixes

- Choosing a character with the keyboard left focus on the card, 18 or more Tab stops from the details. Focus now moves to the character's name once it has loaded, unless the user has moved on; "Back to the list", visible only on focus, returns to the card.
- The details panel can take focus, so it scrolls by keyboard in every browser, and has a name.
- `<main>` now holds the list and the details. Before, it held only the details, which phones hide until a character is chosen.
- Contrast: species on the selected card (dark), the loading text (1.1:1 in the light theme), the end-of-list message (dark) and the error messages.
- New `e2e/a11y.spec.ts`: axe on five states in both themes at two widths, and keyboard walkthroughs. Six of its seven tests failed before the fixes; the seventh guards against stealing focus. Tests: 22 unit, 10 e2e. Not tested: screen readers, Safari and Firefox.

## 2026-12-24 Code review fixes

- On a window taller than about 1700 px the list stopped at 20 of 826 characters: only a scroll event loaded more, and a list that fits cannot scroll. It now also checks after each page and when the window changes size.
- The page was blank when the browser blocks storage. Reading and saving the theme no longer throws.
- A failed first page or character now has a "Try again" button; before, the message said to refresh the page.
- `src/apollo.test.ts` checked class names only; it now checks the address the client posts to and that the cache answers a repeat.
- Tests: 25 unit, 12 e2e. The new behaviour tests failed before the fixes.

## 2026-12-25 Missing origin or location

- The API schema allows null for a character's origin and location, but the types here did not, and a null blanked the page. Both now show "unknown". No character with a null was found; the case comes from the schema.
- Tests: 26 unit, 12 e2e. The new test failed before the fix.

## Decisions

See docs/decisions.md (ADR-001 keep design, ADR-002 keep npm, ADR-003 test mocking).
