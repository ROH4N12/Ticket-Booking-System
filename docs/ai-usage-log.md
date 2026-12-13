# AI Usage Development Log

> Supplementary log summarizing AI tool roles, decisions, and compliance status. This does **not** replace original conversation exports in `prompts/`.

## Chronological AI Contribution Log

| Date | Tool | Task | AI Contribution | Outcome / Verification | Commit / Transcript Ref | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-12-11 – 2026-12-13 | ChatGPT | Requirements, planning, prompt prep & reviews | Requirement analysis, initial brainstorming, architecture discussions, development planning, Antigravity prompt preparation, report reviews, cancellation overflow scenario identification, accessibility/UI reviews, testing strategy, documentation planning | Guided TDD breakdown, caught overflow & UI review angles; verified via backend/frontend tests & Playwright | `prompts/chatgpt/chatgpt prompts.pdf` | Verified |
| 2026-12-11 | Claude | Architecture & requirements brainstorming | Explored domain model, endpoints, concurrency risks, and TDD plan | Captured requirements in `docs/requirements.md` and initial ADRs | `prompts/claude/claude prompts.pdf` | Verified |
| 2026-12-11 | Google Stitch | UI visual mockups | Generated 5 reference screenshots for login, events, booking, bookings, and admin | Saved in `design/`; later documented deviations in `docs/design-spec.md` | `prompts/stitch/STITCH PROMPTS REPORTS.docx` + 5 PNGs | Verified (converted DOCX) |
| 2026-12-11 | Google Antigravity | Repo scaffold, Auth, Events CRUD | Generated strict TS Express/Prisma layered backend + Jest/Supertest TDD suites | Verified by 159 passing backend tests by end of Day 1 | `f0229d5`..`894a8bb`, `day1.jsonl` | Verified |
| 2026-12-12 | Google Antigravity | Search, Booking, Cancel, My Bookings, Add Seats | Implemented atomic `updateMany` transactions and concurrency suites | Verified race detection via temporary naive-code failure proofs (`step 683`, `step 751`) | `3ea72f1`..`4218f2c`, `session-16e1d4d6` | Verified |
| 2026-12-12–13 | Google Antigravity | React + Tailwind frontend & UI polish | Built SPA pages, 6 dialogs (`ModalShell`), toast system, mobile `FilterSheet` | Visual fidelity passes + 602 Vitest tests; fixed native calendar icon visibility (`color-scheme: dark`) | `4468c82`..`ec23cb2`, `session-16e1d4d6` | Verified |
| 2026-12-13 | Google Antigravity | Pre-submission audit & overflow fix | Audit caught `addSeats` missing `CONFIRMED` booking headroom (`INT4` overflow on cancel) | Implemented `FOR UPDATE` + `BigInt` capacity invariant (`ADR-031`), verified by 15 new integration tests | Working tree + `session-16e1d4d6` | Verified |
| 2026-12-13 | Google Antigravity | Contrast fix + Playwright live verification | Fixed `soldout` contrast (`#FDA4AF` `4.4996:1` → `#FFB5BF` `4.9834:1`); Playwright caught 4 live UI regressions | Fixed search reset, `ModalShell` portal, toast session isolation, and 44px tap targets (`619` FE tests + Playwright pass) | Working tree + `session-16e1d4d6` | Verified |
| 2026-12-13 | ChatGPT | Render deployment configuration | Assisted with Render web service, Render PostgreSQL setup, startup migration/seed configuration, and live verification | Deployed commit `b0b2bc3` to `https://encore-roh4n12.onrender.com` without modifying source code | Render deployment (external UI; no repo export yet) | Verified (Live URL) |
| 2026-12-13 | Google Antigravity | Production smoke test & deployment docs | Ran non-destructive Playwright/HTTP smoke test against Render and updated docs + `ADR-032` | Verified health, `401` API protection, `/login` redirect, responsive layout, and zero console/asset errors | Working tree + `session-16e1d4d6` | Verified |

### Examples of Rejected / Corrected AI Output
- **Native calendar icon CSS filter:** Earlier CSS used `filter: invert(0.92) ...`, which rendered the native calendar indicator invisible on dark backgrounds in Chrome; replaced with `color-scheme: dark`.
- **Initial `addSeats` capacity check:** Checked only `seatsAvailable + seats <= MAX_PG_INT32`; corrected in `ADR-031` after audit.
- **Initial `EventsPage` reset & `FilterSheet` placement:** Caught during live Playwright verification and fixed with 17 new regression tests.

---

## Assessment Compliance Status

- **Available Original & Converted Exports:**
  - `prompts/chatgpt/chatgpt prompts.pdf` (ChatGPT PDF export)
  - `prompts/claude/claude prompts.pdf` (Claude PDF export)
  - `prompts/stitch/STITCH PROMPTS REPORTS.docx` + 5 PNGs (converted Stitch prompts report and mockup PNGs)
  - `prompts/day1.jsonl` (Day 1 morning Antigravity transcript, subset of full export)
  - `prompts/antigravity/session-16e1d4d6-redacted.jsonl` (Full Antigravity transcript with permitted secret/path redactions; original untouched locally)
  - `prompts/antigravity/subagent-97a9f7b0-browser.jsonl` (Browser subagent attempt #1)
- **Missing / Pending Exports:**
  - Native raw Google Stitch chat export (unavailable; documented via `STITCH PROMPTS REPORTS.docx` + 5 PNGs)
  - Browser subagent `a3dcf699` (`transcript.jsonl` unavailable on disk)
  - Final re-export of `session-16e1d4d6` after this closing documentation session finishes
- **Git Attribution Summary (80 commits on `HEAD`):**
  - **73** valid `Co-authored-by` trailers
  - **1** malformed trailer (`25bb200`, trailer placed in commit subject)
  - **6** commits without trailers: **4** confirmed AI-assisted (`f0229d5`, `1d7ad5b`, `510ce5d`, `df9494b` in `day1.jsonl`), **1** confirmed AI-assisted unpushed (`ec23cb2` in `session-16e1d4d6`), and **1** uncertain (`4468c82`)
  - **Remaining developer actions:** Commit uncommitted fixes/docs with `Co-authored-by` trailers, optionally amend unpushed `ec23cb2`, and export ChatGPT/Stitch/closing transcripts.
