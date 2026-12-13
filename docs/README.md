# Encore Documentation Index

Navigation hub for specifications, architecture decisions, development history, AI session records, and test reports for the **Incubyte Event Ticket Booking System (Encore)**.

## Structure & Documents

- [requirements.md](requirements.md) — Core assessment requirements, API contracts, data models, and business rules.
- [design-spec.md](design-spec.md) — UI design tokens, glassmorphism rules, and component specifications derived from `design/`.
- [decisions.md](decisions.md) — Architecture Decision Records (`ADR-001` through `ADR-031`).
- [commit-history.md](commit-history.md) — Complete 80-commit Git history, diffs, uncommitted working tree status, and attribution audit.
- [tdd-history.md](tdd-history.md) — Chronological Red → Green → Refactor cycles with transcript and commit evidence.
- [ai-session-index.md](ai-session-index.md) — Inventory of available and missing AI conversation exports in `prompts/`.
- [ai-usage-log.md](ai-usage-log.md) — Supplementary chronological log of AI tool usage, corrections, and compliance status.
- [test-report.md](test-report.md) — Primary consolidated test report (1,111 passing automated tests + live Playwright verification).
- [Encore_Day_Wise_Test_Report.pdf](Encore_Day_Wise_Test_Report.pdf) — Detailed Day-wise Test Report (PDF).
- [Encore_Day_Wise_Test_Report.docx](Encore_Day_Wise_Test_Report.docx) — Editable Day-wise Test Report (Word).

### Detailed Test Reports (`docs/test-results/`)
- [test-results/backend-tests.md](test-results/backend-tests.md) — Individual results for all 492 backend Jest tests across 45 suites.
- [test-results/frontend-tests.md](test-results/frontend-tests.md) — Individual results for all 619 frontend Vitest tests across 51 files.
- [test-results/concurrency-tests.md](test-results/concurrency-tests.md) — Detailed analysis of the 52 concurrency and `MAX_PG_INT32` capacity scenarios.
- [test-results/execution-history.md](test-results/execution-history.md) — Chronological record of 45 historical test/build milestones from Day 1 to final audit.
- [test-results/browser-verification.md](test-results/browser-verification.md) — Live Playwright workflow, 8-viewport responsive, and defect-fix verification report.

### Application Screenshots (`docs/screenshots/`)
- `01-login.png` through `15-mobile-booking.png` — Live Chromium screenshots at `1440×900` (desktop) and `390×844` (mobile).
