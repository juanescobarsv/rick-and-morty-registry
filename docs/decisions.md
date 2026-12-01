# Decisions

- **ADR-001: keep the original design.** The look follows an external design brief; the Precision Console design system is not adopted. Polish only.
- **ADR-002: keep npm.** The repo already has `package-lock.json`; switching package manager adds churn with no benefit here.
- **ADR-003: Apollo `MockedProvider` for component tests, Playwright route interception for e2e.** No test touches the live Rick and Morty API.
