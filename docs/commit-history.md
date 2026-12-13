# Complete Git Commit History

## Section A — Repository Overview

> **Historical Snapshot Notice:** This report was generated on **2026-12-13** against audited `HEAD` revision `ec23cb229259dfb09aceed4a3ebf3388ebe591cb` (**80 commits**). Uncommitted backend/frontend fixes, regression tests, screenshots, and documentation existed in the working tree at generation time and are documented separately in **Section D** (they are **not** part of `HEAD`).

| Metric | Value |
| :--- | :--- |
| **Repository Name** | Ticket Booking App (Encore) |
| **Report Generation Date** | 2026-12-13 |
| **Current Branch** | `main` |
| **Audited `HEAD` Revision** | `ec23cb229259dfb09aceed4a3ebf3388ebe591cb` |
| **First Commit** | `f0229d5` (`f0229d5645788aeb2273caaadd8e27aea58d65d1`) |
| **First Commit Date** | `2026-12-11 11:40:07 +0530` |
| **Latest Commit** | `ec23cb2` (`ec23cb229259dfb09aceed4a3ebf3388ebe591cb`) |
| **Latest Commit Date** | `2026-12-13 15:22:19 +0530` |
| **Total Commits on `HEAD`** | **80** |
| **Development Date Range** | 2026-12-11 to 2026-12-13 |
| **Valid AI-Attributed Commits** | 73 |
| **Malformed AI Attribution Entries** | 1 (`25bb200`) |
| **Commits Without Attribution** | 6 |
| **Local Remote-Tracking Status** | `main` is ahead of local `origin/main` by **18 commits** (live remote network state not queried in this offline audit) |
| **Working Tree Status** | Dirty — uncommitted bug fixes, regression tests, and screenshots (see Section D) |

---

## Section B — Chronological Commit Summary

| # | Hash | Date & Time | Subject | Category | Files | +Lines | -Lines | AI Attribution |
| :-: | :--- | :--- | :--- | :--- | :-: | :-: | :-: | :--- |
| 001 | `f0229d5` | `2026-12-11 11:40:07 +0530` | chore: initialize repository structure | Repository setup | 4 | +79 | -0 | None |
| 002 | `1d7ad5b` | `2026-12-11 11:44:10 +0530` | chore: scaffold foundational directory structure and ADR template | Repository setup | 15 | +44 | -4 | None |
| 003 | `510ce5d` | `2026-12-11 11:46:31 +0530` | docs: document AI usage and design reference workflow | Documentation | 1 | +10 | -2 | None |
| 004 | `df9494b` | `2026-12-11 11:47:32 +0530` | docs: add AGENTS.md with permanent repository guidelines | Documentation | 1 | +71 | -0 | None |
| 005 | `857cde1` | `2026-12-11 12:05:16 +0530` | docs: expand AGENTS.md with TDD stages, project context, and security rules | Documentation | 1 | +32 | -0 | Valid |
| 006 | `280e1df` | `2026-12-11 12:05:25 +0530` | docs: add system requirements and initial architecture decisions | Documentation | 2 | +159 | -0 | Valid |
| 007 | `3397650` | `2026-12-11 12:05:33 +0530` | docs: update README with My AI Usage structure and prompt naming rule | Documentation | 1 | +20 | -10 | Valid |
| 008 | `482eae9` | `2026-12-11 12:39:00 +0530` | chore: scaffold backend with TypeScript, Express, Prisma, Jest and Docker Compose | Database | 12 | +8050 | -3 | Valid |
| 009 | `ca26b22` | `2026-12-11 12:39:07 +0530` | docs: add Windows setup and troubleshooting instructions | Documentation | 1 | +57 | -2 | Valid |
| 010 | `3c64b15` | `2026-12-11 12:42:13 +0530` | test: add failing health-check integration test | Testing | 1 | +14 | -0 | Valid |
| 011 | `e6a741c` | `2026-12-11 12:50:10 +0530` | chore: add init script that creates the test database | Configuration | 1 | +6 | -0 | Valid |
| 012 | `81fa7bd` | `2026-12-11 12:53:28 +0530` | feat: add health-check endpoint | Backend API | 3 | +15 | -0 | Valid |
| 013 | `969a005` | `2026-12-11 12:56:29 +0530` | test: add failing database connection and guard tests | Testing | 2 | +58 | -0 | Valid |
| 014 | `0e07143` | `2026-12-11 13:03:39 +0530` | feat: add shared Prisma client and test database guard | Backend API | 2 | +39 | -0 | Valid |
| 015 | `4fb00c9` | `2026-12-11 13:11:19 +0530` | chore: add User model, migration, auth dependencies and test database reset helper | Database | 10 | +472 | -5 | Valid |
| 016 | `599e6df` | `2026-12-11 13:14:11 +0530` | test: add failing user registration tests. | Testing | 3 | +322 | -0 | Valid |
| 017 | `464a44b` | `2026-12-11 13:16:30 +0530` | feat: implement user registration | Backend API | 10 | +234 | -0 | Valid |
| 018 | `c5088a8` | `2026-12-11 13:20:49 +0530` | test: add failing unit and integration tests for user login and JWT token service | Testing | 3 | +368 | -0 | Valid |
| 019 | `b635ceb` | `2026-12-11 13:23:58 +0530` | feat: implement POST /api/auth/login with JWT issuance and timing equalization | Authentication | 6 | +156 | -4 | Valid |
| 020 | `8aad729` | `2026-12-11 13:25:42 +0530` | Prompt file added | Documentation | 2 | +18 | -0 | Valid |
| 021 | `b9b1abd` | `2026-12-11 13:28:51 +0530` | test: add failing unit and integration tests for authenticate and requireAdmin middleware | Testing | 5 | +364 | -0 | Valid |
| 022 | `bd22634` | `2026-12-11 13:31:30 +0530` | feat: implement authenticate and requireAdmin middleware with JWT expiry handling | Authentication | 5 | +83 | -4 | Valid |
| 023 | `99a8a98` | `2026-12-11 13:33:37 +0530` | test: add failing unit and integration tests for admin seed | Testing | 2 | +252 | -0 | Valid |
| 024 | `e0c6705` | `2026-12-11 13:35:51 +0530` | feat: implement idempotent admin seed script and update setup docs | Authentication | 5 | +84 | -2 | Valid |
| 025 | `cc04bce` | `2026-12-11 13:47:06 +0530` | chore: add Event Prisma model, non-negative check constraints, and auth test helpers | Database | 3 | +92 | -0 | Valid |
| 026 | `5052731` | `2026-12-11 13:49:31 +0530` | test: add failing unit and integration tests for event creation | Testing | 2 | +358 | -0 | Valid |
| 027 | `8cd36b0` | `2026-12-11 13:52:13 +0530` | feat: implement POST /api/events with validation, admin guard, and unique code handling | Authentication | 7 | +245 | -0 | Valid |
| 028 | `9671e4c` | `2026-12-11 13:54:28 +0530` | test: add failing unit and integration tests for event updates | Testing | 2 | +408 | -0 | Valid |
| 029 | `f20bd2a` | `2026-12-11 13:57:28 +0530` | feat: implement PUT /api/events/:id partial update with validation and duplicate code handling | Backend API | 5 | +156 | -38 | Valid |
| 030 | `e894011` | `2026-12-11 13:59:40 +0530` | test: add failing unit and integration tests for event soft delete | Testing | 3 | +321 | -0 | Valid |
| 031 | `0ca9466` | `2026-12-11 14:02:20 +0530` | feat: implement DELETE /api/events/:id atomic soft delete with Clock injection | Backend API | 5 | +47 | -1 | Valid |
| 032 | `481746f` | `2026-12-11 14:04:58 +0530` | docs: add unmodified day 1 session transcript to prompts | Documentation | 4 | +532 | -3 | Valid |
| 033 | `7e3cb1f` | `2026-12-12 18:16:17 +0530` | test: add failing unit and integration tests for listing events | Testing | 3 | +327 | -0 | Valid |
| 034 | `c9e3715` | `2026-12-12 18:19:27 +0530` | feat: implement GET /api/events listing sorted by startsAt and id | Backend API | 4 | +35 | -0 | Valid |
| 035 | `6042b25` | `2026-12-12 18:21:45 +0530` | test: add failing unit and integration tests for event search | Testing | 3 | +607 | -0 | Valid |
| 036 | `0580cf3` | `2026-12-12 18:58:35 +0530` | feat: implement GET /api/events/search with query validation and literal LIKE escaping | Backend API | 5 | +159 | -2 | Valid |
| 037 | `ae7ff8b` | `2026-12-12 19:04:29 +0530` | chore: add Booking Prisma model, check constraints, Clock wiring, and booking test helpers | Database | 7 | +153 | -36 | Valid |
| 038 | `cc02024` | `2026-12-12 19:07:28 +0530` | test: add failing unit and integration tests for booking tickets | Testing | 4 | +832 | -0 | Valid |
| 039 | `9f158cd` | `2026-12-12 19:09:22 +0530` | test: add failing concurrency integration tests for booking tickets | Testing | 1 | +172 | -0 | Valid |
| 040 | `7ab7328` | `2026-12-12 19:13:28 +0530` | feat: implement POST /api/events/:id/book with atomic seat decrement and concurrency safety | Backend API | 6 | +268 | -0 | Valid |
| 041 | `9762c47` | `2026-12-12 19:24:33 +0530` | test: add failing unit and integration tests for cancelling bookings | Testing | 3 | +832 | -0 | Valid |
| 042 | `67d8edb` | `2026-12-12 19:26:53 +0530` | test: add failing concurrency integration tests for cancelling bookings | Testing | 1 | +163 | -0 | Valid |
| 043 | `ffb1bdc` | `2026-12-12 19:34:18 +0530` | feat: implement POST /api/bookings/:id/cancel with atomic seat restoration | Backend API | 6 | +194 | -1 | Valid |
| 044 | `ee765e7` | `2026-12-12 19:39:25 +0530` | docs: record ADR-018 and ADR-019 for booking and cancellation | Documentation | 1 | +52 | -0 | Valid |
| 045 | `5e00578` | `2026-12-12 20:22:48 +0530` | test: add failing unit and integration tests for GET /api/bookings/me | Testing | 3 | +628 | -0 | Valid |
| 046 | `c294ee7` | `2026-12-12 20:27:22 +0530` | feat: implement GET /api/bookings/me with user isolation and ADR-020 | Documentation | 4 | +43 | -0 | Valid |
| 047 | `67075f8` | `2026-12-12 20:31:06 +0530` | test: add failing unit, integration, and concurrency tests for add-seats | Testing | 5 | +835 | -0 | Valid |
| 048 | `197cef6` | `2026-12-12 20:48:41 +0530` | feat: implement POST /api/events/:id/add-seats with atomic increment and ADR-021 | Documentation | 6 | +115 | -2 | Valid |
| 049 | `54df68e` | `2026-12-12 21:00:06 +0530` | chore: scaffold React + Vite + Tailwind v4 + Vitest frontend | Repository setup | 15 | +3182 | -1 | Valid |
| 050 | `7fbb065` | `2026-12-12 21:02:10 +0530` | test: add failing frontend unit tests for lib, api client, and authStorage | Testing | 6 | +726 | -0 | Valid |
| 051 | `7684efd` | `2026-12-12 21:06:41 +0530` | feat: implement frontend API client, formatters, eventStatus, and authStorage | Testing | 8 | +549 | -1 | Valid |
| 052 | `8776b90` | `2026-12-12 21:08:49 +0530` | test: add failing tests for AuthProvider, route guards, and AppShell | Testing | 3 | +756 | -0 | Valid |
| 053 | `e62c1cd` | `2026-12-12 21:11:50 +0530` | feat: implement AuthProvider, route guards, AppShell, and AppRoutes | Frontend | 10 | +443 | -12 | Valid |
| 054 | `25bb200` | `2026-12-12 21:16:48 +0530` | Co-authored-by: Antigravity <noreply@antigravity.google> | Authentication | 1 | +15 | -0 | Malformed |
| 055 | `9c4ddd5` | `2026-12-12 21:21:57 +0530` | docs: add design specification from Stitch screenshots | Documentation | 7 | +163 | -2 | Valid |
| 056 | `d471dee` | `2026-12-12 21:30:46 +0530` | feat: implement LoginPage with Sign in, Register, validation, and redirects | Testing | 6 | +1013 | -16 | Valid |
| 057 | `738776d` | `2026-12-12 21:37:31 +0530` | style: polish LoginPage visual fidelity against design-spec | UI design | 1 | +53 | -20 | Valid |
| 058 | `3d05824` | `2026-12-12 21:39:44 +0530` | test: add failing tests for eventFilters and useDebouncedValue | Testing | 2 | +448 | -0 | Valid |
| 059 | `ef35370` | `2026-12-12 21:43:11 +0530` | feat: implement eventFilters and useDebouncedValue hook | Frontend | 2 | +163 | -0 | Valid |
| 060 | `9b0d32a` | `2026-12-12 21:45:43 +0530` | test: add failing tests for EventCard, EventFilterBar, categoryArt, and EventsPage | Testing | 5 | +1067 | -0 | Valid |
| 061 | `4218f2c` | `2026-12-12 21:50:33 +0530` | feat: implement EventsPage, EventCard, EventFilterBar, and ADR-023 | Documentation | 8 | +666 | -14 | Valid |
| 062 | `15b41d9` | `2026-12-12 22:01:24 +0530` | style: polish EventsPage, EventCard, and EventFilterBar visual fidelity | UI design | 4 | +41 | -29 | Valid |
| 063 | `4468c82` | `2026-12-13 12:27:12 +0530` | file added | Documentation | 1 | +15 | -0 | None |
| 064 | `df58c37` | `2026-12-13 12:36:10 +0530` | test: add failing tests for ticketCount, BookingModal, EventsPage reload, and EventsRoute | Testing | 4 | +1277 | -0 | Valid |
| 065 | `f65e52d` | `2026-12-13 12:40:53 +0530` | feat: implement BookingModal, EventsRoute, focus/scroll hooks, and ADR-024 | Documentation | 8 | +688 | -6 | Valid |
| 066 | `4edeb77` | `2026-12-13 12:42:19 +0530` | style: polish BookingModal visual fidelity against design-spec | UI design | 1 | +17 | -11 | Valid |
| 067 | `06c0474` | `2026-12-13 12:48:07 +0530` | test: add failing tests for bookingState, BookingCard, CancelBookingDialog, and MyBookingsPage | Testing | 6 | +1126 | -0 | Valid |
| 068 | `fc009fe` | `2026-12-13 12:52:00 +0530` | feat: implement MyBookingsPage, BookingCard, CancelBookingDialog, and ADR-025 | Documentation | 6 | +576 | -9 | Valid |
| 069 | `451baf0` | `2026-12-13 12:58:00 +0530` | style: align MyBookingsPage, BookingCard, and CancelBookingDialog with design spec | UI design | 4 | +23 | -23 | Valid |
| 070 | `965da9d` | `2026-12-13 13:03:52 +0530` | test: add failing tests for AdminEventsPage, AdminEventsTable, DeleteEventDialog, and /admin routing | Testing | 6 | +1477 | -0 | Valid |
| 071 | `5d3ecf4` | `2026-12-13 13:08:01 +0530` | feat: implement AdminEventsPage, AdminEventsTable, DeleteEventDialog, and ADR-026 | Documentation | 8 | +725 | -18 | Valid |
| 072 | `42141d2` | `2026-12-13 13:09:24 +0530` | style: align AdminEventsPage, AdminEventsTable, and DeleteEventDialog with design spec | UI design | 3 | +14 | -8 | Valid |
| 073 | `4f4082b` | `2026-12-13 13:14:08 +0530` | test: add failing tests for EventFormDialog, AddSeatsDialog, AdminEventsRoute, and form helpers | Testing | 6 | +1613 | -0 | Valid |
| 074 | `3c57e1c` | `2026-12-13 13:19:43 +0530` | feat: implement EventFormDialog, AddSeatsDialog, AdminEventsRoute, and ADR-027 | Documentation | 8 | +1146 | -3 | Valid |
| 075 | `c5448e0` | `2026-12-13 13:23:08 +0530` | style: align EventFormDialog and AddSeatsDialog with design spec | UI design | 2 | +30 | -21 | Valid |
| 076 | `470b720` | `2026-12-13 13:26:17 +0530` | test: add failing tests for ToastProvider, useDocumentTitle, and ErrorBoundary | Testing | 5 | +1069 | -0 | Valid |
| 077 | `db9fb8a` | `2026-12-13 13:30:55 +0530` | feat: add ToastProvider, useDocumentTitle, ErrorBoundary, and ADR-028 | Documentation | 16 | +330 | -24 | Valid |
| 078 | `241edbb` | `2026-12-13 13:34:29 +0530` | test: add failing tests for useMediaQuery, FilterSheet, and mobile EventFilterBar | Testing | 5 | +902 | -0 | Valid |
| 079 | `8ea5ae7` | `2026-12-13 13:37:15 +0530` | feat: add useMediaQuery, FilterSheet, mobile EventFilterBar, and ADR-029 | Documentation | 6 | +537 | -158 | Valid |
| 080 | `ec23cb2` | `2026-12-13 15:22:19 +0530` | docs: update README features heading and record ADR-030 | Documentation | 22 | +449 | -359 | None |

---

## Section C — Detailed Commit Log

### Commit 001 — chore: initialize repository structure

- **Full Hash:** `f0229d5645788aeb2273caaadd8e27aea58d65d1`
- **Author Date:** `2026-12-11 11:40:07 +0530` | **Committer Date:** `2026-12-11 11:40:07 +0530`
- **Parent Hash:** `(root)`
- **Original Message:** `chore: initialize repository structure`
- **Category / TDD Stage:** Repository setup | TDD: N/A
- **Diff Stats:** 4 file(s), +79 / -0 lines
- **Added:** `.gitignore`, `README.md`, `design/.gitkeep`, `prompts/.gitkeep`
- **Related ADR:** N/A
- **AI Attribution Status:** None (Undetermined / See Section E)

### Commit 002 — chore: scaffold foundational directory structure and ADR template

- **Full Hash:** `1d7ad5b31059741f5d94e1904d322943bd75fb5e`
- **Author Date:** `2026-12-11 11:44:10 +0530` | **Committer Date:** `2026-12-11 11:44:10 +0530`
- **Parent Hash:** `f0229d5645788aeb2273caaadd8e27aea58d65d1`
- **Original Message:** `chore: scaffold foundational directory structure and ADR template`
- **Category / TDD Stage:** Repository setup | TDD: N/A
- **Diff Stats:** 15 file(s), +44 / -4 lines
- **Added:** `backend/prisma/.gitkeep`, `backend/src/config/.gitkeep`, `backend/src/controllers/.gitkeep`, `backend/src/errors/.gitkeep`, `backend/src/middleware/.gitkeep`, `backend/src/repositories/.gitkeep`, `backend/src/routes/.gitkeep`, `backend/src/services/.gitkeep`, `backend/src/utils/.gitkeep`, `backend/tests/integration/.gitkeep`, `backend/tests/unit/.gitkeep`, `docker-compose.yml`, `docs/decisions.md`, `frontend/.gitkeep`
- **Modified:** `README.md`
- **Related ADR:** Updated `docs/decisions.md`
- **AI Attribution Status:** None (Undetermined / See Section E)

### Commit 003 — docs: document AI usage and design reference workflow

- **Full Hash:** `510ce5d00db2c95c2450d07d199407becee0fda3`
- **Author Date:** `2026-12-11 11:46:31 +0530` | **Committer Date:** `2026-12-11 11:46:31 +0530`
- **Parent Hash:** `1d7ad5b31059741f5d94e1904d322943bd75fb5e`
- **Original Message:** `docs: document AI usage and design reference workflow`
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 1 file(s), +10 / -2 lines
- **Modified:** `README.md`
- **Related ADR:** N/A
- **AI Attribution Status:** None (Undetermined / See Section E)

### Commit 004 — docs: add AGENTS.md with permanent repository guidelines

- **Full Hash:** `df9494b40646bfc98c12a0726f6ae08bae0eb518`
- **Author Date:** `2026-12-11 11:47:32 +0530` | **Committer Date:** `2026-12-11 11:47:32 +0530`
- **Parent Hash:** `510ce5d00db2c95c2450d07d199407becee0fda3`
- **Original Message:** `docs: add AGENTS.md with permanent repository guidelines`
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 1 file(s), +71 / -0 lines
- **Added:** `AGENTS.md`
- **Related ADR:** N/A
- **AI Attribution Status:** None (Undetermined / See Section E)

### Commit 005 — docs: expand AGENTS.md with TDD stages, project context, and security rules

- **Full Hash:** `857cde185d1919488d6eff2a21d7547201a60bd6`
- **Author Date:** `2026-12-11 12:05:16 +0530` | **Committer Date:** `2026-12-11 14:26:46 +0530`
- **Parent Hash:** `df9494b40646bfc98c12a0726f6ae08bae0eb518`
- **Original Message:** `docs: expand AGENTS.md with TDD stages, project context, and security rules` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 1 file(s), +32 / -0 lines
- **Modified:** `AGENTS.md`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 006 — docs: add system requirements and initial architecture decisions

- **Full Hash:** `280e1df572a8dae293289c697255320b99be5a9c`
- **Author Date:** `2026-12-11 12:05:25 +0530` | **Committer Date:** `2026-12-11 14:26:46 +0530`
- **Parent Hash:** `857cde185d1919488d6eff2a21d7547201a60bd6`
- **Original Message:** `docs: add system requirements and initial architecture decisions` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 2 file(s), +159 / -0 lines
- **Added:** `docs/requirements.md`
- **Modified:** `docs/decisions.md`
- **Related ADR:** Updated `docs/decisions.md`
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 007 — docs: update README with My AI Usage structure and prompt naming rule

- **Full Hash:** `3397650508ad23012b49845118b9b87d7923ba36`
- **Author Date:** `2026-12-11 12:05:33 +0530` | **Committer Date:** `2026-12-11 14:26:47 +0530`
- **Parent Hash:** `280e1df572a8dae293289c697255320b99be5a9c`
- **Original Message:** `docs: update README with My AI Usage structure and prompt naming rule` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 1 file(s), +20 / -10 lines
- **Modified:** `README.md`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 008 — chore: scaffold backend with TypeScript, Express, Prisma, Jest and Docker Compose

- **Full Hash:** `482eae9f229f24add6188acdb74820deacfa5e2a`
- **Author Date:** `2026-12-11 12:39:00 +0530` | **Committer Date:** `2026-12-11 14:26:47 +0530`
- **Parent Hash:** `3397650508ad23012b49845118b9b87d7923ba36`
- **Original Message:** `chore: scaffold backend with TypeScript, Express, Prisma, Jest and Docker Compose` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Database | TDD: N/A
- **Diff Stats:** 12 file(s), +8050 / -3 lines
- **Added:** `.env.example`, `backend/.env.example`, `backend/jest.config.js`, `backend/package-lock.json`, `backend/package.json`, `backend/prisma.config.ts`, `backend/prisma/schema.prisma`, `backend/src/app.ts`, `backend/src/config/env.ts`, `backend/src/server.ts`, `backend/tsconfig.json`
- **Modified:** `docker-compose.yml`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 009 — docs: add Windows setup and troubleshooting instructions

- **Full Hash:** `ca26b22fe8628ca13ebe8dcf6d479f3a3ee0c886`
- **Author Date:** `2026-12-11 12:39:07 +0530` | **Committer Date:** `2026-12-11 14:26:47 +0530`
- **Parent Hash:** `482eae9f229f24add6188acdb74820deacfa5e2a`
- **Original Message:** `docs: add Windows setup and troubleshooting instructions` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 1 file(s), +57 / -2 lines
- **Modified:** `README.md`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 010 — test: add failing health-check integration test

- **Full Hash:** `3c64b158a395673f10af376b8a2a7da6270501d3`
- **Author Date:** `2026-12-11 12:42:13 +0530` | **Committer Date:** `2026-12-11 14:26:47 +0530`
- **Parent Hash:** `ca26b22fe8628ca13ebe8dcf6d479f3a3ee0c886`
- **Original Message:** `test: add failing health-check integration test` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 1 file(s), +14 / -0 lines
- **Added:** `backend/tests/integration/health.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 011 — chore: add init script that creates the test database

- **Full Hash:** `e6a741c37e595d5b3dc51f0f114ad5b22fa44ff2`
- **Author Date:** `2026-12-11 12:50:10 +0530` | **Committer Date:** `2026-12-11 14:26:48 +0530`
- **Parent Hash:** `3c64b158a395673f10af376b8a2a7da6270501d3`
- **Original Message:** `chore: add init script that creates the test database` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Configuration | TDD: N/A
- **Diff Stats:** 1 file(s), +6 / -0 lines
- **Added:** `docker/postgres/init-test-db.sh`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 012 — feat: add health-check endpoint

- **Full Hash:** `81fa7bd96ad587cf02dbda0528a7957d8bf45a35`
- **Author Date:** `2026-12-11 12:53:28 +0530` | **Committer Date:** `2026-12-11 14:26:48 +0530`
- **Parent Hash:** `e6a741c37e595d5b3dc51f0f114ad5b22fa44ff2`
- **Original Message:** `feat: add health-check endpoint` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Backend API | TDD: Green
- **Diff Stats:** 3 file(s), +15 / -0 lines
- **Added:** `backend/src/controllers/health.controller.ts`, `backend/src/routes/health.routes.ts`
- **Modified:** `backend/src/app.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 013 — test: add failing database connection and guard tests

- **Full Hash:** `969a0051a71cc4a2f79b1ce93d7ab2177fd26a93`
- **Author Date:** `2026-12-11 12:56:29 +0530` | **Committer Date:** `2026-12-11 14:26:48 +0530`
- **Parent Hash:** `81fa7bd96ad587cf02dbda0528a7957d8bf45a35`
- **Original Message:** `test: add failing database connection and guard tests` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 2 file(s), +58 / -0 lines
- **Added:** `backend/tests/integration/database.test.ts`, `backend/tests/unit/databaseGuard.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 014 — feat: add shared Prisma client and test database guard

- **Full Hash:** `0e07143bdf6b2d84a9e9790777cf3b31a5feb9a1`
- **Author Date:** `2026-12-11 13:03:39 +0530` | **Committer Date:** `2026-12-11 14:26:48 +0530`
- **Parent Hash:** `969a0051a71cc4a2f79b1ce93d7ab2177fd26a93`
- **Original Message:** `feat: add shared Prisma client and test database guard` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Backend API | TDD: Green
- **Diff Stats:** 2 file(s), +39 / -0 lines
- **Added:** `backend/src/config/databaseGuard.ts`, `backend/src/config/prisma.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 015 — chore: add User model, migration, auth dependencies and test database reset helper

- **Full Hash:** `4fb00c9dd3055fb22d0c7933aa5102c7ed97091b`
- **Author Date:** `2026-12-11 13:11:19 +0530` | **Committer Date:** `2026-12-11 14:26:49 +0530`
- **Parent Hash:** `0e07143bdf6b2d84a9e9790777cf3b31a5feb9a1`
- **Original Message:** `chore: add User model, migration, auth dependencies and test database reset helper` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Database | TDD: N/A
- **Diff Stats:** 10 file(s), +472 / -5 lines
- **Added:** `backend/prisma/migrations/20261211073726_init_user/migration.sql`, `backend/prisma/migrations/migration_lock.toml`, `backend/tests/helpers/globalSetup.ts`, `backend/tests/helpers/resetDatabase.ts`
- **Modified:** `backend/.env.example`, `backend/jest.config.js`, `backend/package-lock.json`, `backend/package.json`, `backend/prisma/schema.prisma`, `backend/src/config/env.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 016 — test: add failing user registration tests.

- **Full Hash:** `599e6dff3e834dab1edde340ff9f0092e252d617`
- **Author Date:** `2026-12-11 13:14:11 +0530` | **Committer Date:** `2026-12-11 14:26:49 +0530`
- **Parent Hash:** `4fb00c9dd3055fb22d0c7933aa5102c7ed97091b`
- **Original Message:** `test: add failing user registration tests.` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 3 file(s), +322 / -0 lines
- **Added:** `backend/tests/integration/auth.register.test.ts`, `backend/tests/unit/authService.test.ts`, `backend/tests/unit/passwordService.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 017 — feat: implement user registration

- **Full Hash:** `464a44b521bae2b4a3e2089d775a251a55c4d6f3`
- **Author Date:** `2026-12-11 13:16:30 +0530` | **Committer Date:** `2026-12-11 14:26:49 +0530`
- **Parent Hash:** `599e6dff3e834dab1edde340ff9f0092e252d617`
- **Original Message:** `feat: implement user registration` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Backend API | TDD: Green
- **Diff Stats:** 10 file(s), +234 / -0 lines
- **Added:** `backend/src/controllers/auth.controller.ts`, `backend/src/errors/appError.ts`, `backend/src/errors/authErrors.ts`, `backend/src/middleware/errorHandler.ts`, `backend/src/repositories/userRepository.ts`, `backend/src/routes/auth.routes.ts`, `backend/src/services/authService.ts`, `backend/src/services/passwordService.ts`, `backend/src/utils/authValidation.ts`
- **Modified:** `backend/src/app.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 018 — test: add failing unit and integration tests for user login and JWT token service

- **Full Hash:** `c5088a81716ced6762d396536e1ee2d3a28b5ed2`
- **Author Date:** `2026-12-11 13:20:49 +0530` | **Committer Date:** `2026-12-11 14:26:49 +0530`
- **Parent Hash:** `464a44b521bae2b4a3e2089d775a251a55c4d6f3`
- **Original Message:** `test: add failing unit and integration tests for user login and JWT token service` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 3 file(s), +368 / -0 lines
- **Added:** `backend/tests/integration/auth.login.test.ts`, `backend/tests/unit/authService.login.test.ts`, `backend/tests/unit/tokenService.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 019 — feat: implement POST /api/auth/login with JWT issuance and timing equalization

- **Full Hash:** `b635ceb3e641495d015d7def975518d09287475f`
- **Author Date:** `2026-12-11 13:23:58 +0530` | **Committer Date:** `2026-12-11 14:26:50 +0530`
- **Parent Hash:** `c5088a81716ced6762d396536e1ee2d3a28b5ed2`
- **Original Message:** `feat: implement POST /api/auth/login with JWT issuance and timing equalization` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Authentication | TDD: Green
- **Diff Stats:** 6 file(s), +156 / -4 lines
- **Added:** `backend/src/services/tokenService.ts`
- **Modified:** `backend/src/controllers/auth.controller.ts`, `backend/src/errors/authErrors.ts`, `backend/src/routes/auth.routes.ts`, `backend/src/services/authService.ts`, `backend/src/utils/authValidation.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 020 — Prompt file added

- **Full Hash:** `8aad729355dc9768a6b91b4bb478b0a5a299b7db`
- **Author Date:** `2026-12-11 13:25:42 +0530` | **Committer Date:** `2026-12-11 14:26:50 +0530`
- **Parent Hash:** `b635ceb3e641495d015d7def975518d09287475f`
- **Original Message:** `Prompt file added` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 2 file(s), +18 / -0 lines
- **Added:** `prompts/Brainstorming session - Claude.pdf`
- **Modified:** `docs/decisions.md`
- **Related ADR:** Updated `docs/decisions.md`
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 021 — test: add failing unit and integration tests for authenticate and requireAdmin middleware

- **Full Hash:** `b9b1abd54d5674362609f902761090c84afac45c`
- **Author Date:** `2026-12-11 13:28:51 +0530` | **Committer Date:** `2026-12-11 14:26:51 +0530`
- **Parent Hash:** `8aad729355dc9768a6b91b4bb478b0a5a299b7db`
- **Original Message:** `test: add failing unit and integration tests for authenticate and requireAdmin middleware` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 5 file(s), +364 / -0 lines
- **Added:** `backend/tests/helpers/createTestApp.ts`, `backend/tests/integration/auth.middleware.test.ts`, `backend/tests/unit/authenticate.test.ts`, `backend/tests/unit/requireAdmin.test.ts`, `backend/tests/unit/tokenService.expiry.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 022 — feat: implement authenticate and requireAdmin middleware with JWT expiry handling

- **Full Hash:** `bd226347a170a0bbf107c2ef010c006a0991f587`
- **Author Date:** `2026-12-11 13:31:30 +0530` | **Committer Date:** `2026-12-11 14:26:51 +0530`
- **Parent Hash:** `b9b1abd54d5674362609f902761090c84afac45c`
- **Original Message:** `feat: implement authenticate and requireAdmin middleware with JWT expiry handling` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Authentication | TDD: Green
- **Diff Stats:** 5 file(s), +83 / -4 lines
- **Added:** `backend/src/middleware/authenticate.ts`, `backend/src/middleware/requireAdmin.ts`, `backend/src/types/express.d.ts`
- **Modified:** `backend/src/errors/authErrors.ts`, `backend/src/services/tokenService.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 023 — test: add failing unit and integration tests for admin seed

- **Full Hash:** `99a8a987927f3bbeb3d4c74d6614caee620e8be2`
- **Author Date:** `2026-12-11 13:33:37 +0530` | **Committer Date:** `2026-12-11 14:26:51 +0530`
- **Parent Hash:** `bd226347a170a0bbf107c2ef010c006a0991f587`
- **Original Message:** `test: add failing unit and integration tests for admin seed` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 2 file(s), +252 / -0 lines
- **Added:** `backend/tests/integration/seedAdmin.integration.test.ts`, `backend/tests/unit/seedAdmin.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 024 — feat: implement idempotent admin seed script and update setup docs

- **Full Hash:** `e0c670596c2a742fa948fbc8c72a03d7c62d433a`
- **Author Date:** `2026-12-11 13:35:51 +0530` | **Committer Date:** `2026-12-11 14:26:51 +0530`
- **Parent Hash:** `99a8a987927f3bbeb3d4c74d6614caee620e8be2`
- **Original Message:** `feat: implement idempotent admin seed script and update setup docs` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Authentication | TDD: Green
- **Diff Stats:** 5 file(s), +84 / -2 lines
- **Added:** `backend/src/seed/runSeed.ts`, `backend/src/seed/seedAdmin.ts`
- **Modified:** `backend/.env.example`, `backend/package.json`, `backend/src/repositories/userRepository.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 025 — chore: add Event Prisma model, non-negative check constraints, and auth test helpers

- **Full Hash:** `cc04bce1692a8ea1aa29bec2b5670cc7bc71f77e`
- **Author Date:** `2026-12-11 13:47:06 +0530` | **Committer Date:** `2026-12-11 14:26:52 +0530`
- **Parent Hash:** `e0c670596c2a742fa948fbc8c72a03d7c62d433a`
- **Original Message:** `chore: add Event Prisma model, non-negative check constraints, and auth test helpers` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Database | TDD: N/A
- **Diff Stats:** 3 file(s), +92 / -0 lines
- **Added:** `backend/prisma/migrations/20261211081451_add_event/migration.sql`, `backend/tests/helpers/authHelpers.ts`
- **Modified:** `backend/prisma/schema.prisma`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 026 — test: add failing unit and integration tests for event creation

- **Full Hash:** `50527310d2dd2285a6e68d80524d8fe28b1c22c9`
- **Author Date:** `2026-12-11 13:49:31 +0530` | **Committer Date:** `2026-12-11 14:26:52 +0530`
- **Parent Hash:** `cc04bce1692a8ea1aa29bec2b5670cc7bc71f77e`
- **Original Message:** `test: add failing unit and integration tests for event creation` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 2 file(s), +358 / -0 lines
- **Added:** `backend/tests/integration/events.create.test.ts`, `backend/tests/unit/eventService.create.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 027 — feat: implement POST /api/events with validation, admin guard, and unique code handling

- **Full Hash:** `8cd36b070fb29a8b40a20862c2311dece7483e71`
- **Author Date:** `2026-12-11 13:52:13 +0530` | **Committer Date:** `2026-12-11 14:26:52 +0530`
- **Parent Hash:** `50527310d2dd2285a6e68d80524d8fe28b1c22c9`
- **Original Message:** `feat: implement POST /api/events with validation, admin guard, and unique code handling` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Authentication | TDD: Green
- **Diff Stats:** 7 file(s), +245 / -0 lines
- **Added:** `backend/src/controllers/event.controller.ts`, `backend/src/errors/eventErrors.ts`, `backend/src/repositories/eventRepository.ts`, `backend/src/routes/event.routes.ts`, `backend/src/services/eventService.ts`, `backend/src/utils/eventValidation.ts`
- **Modified:** `backend/src/app.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 028 — test: add failing unit and integration tests for event updates

- **Full Hash:** `9671e4c59eeba1270276b154644092abf0e7bd07`
- **Author Date:** `2026-12-11 13:54:28 +0530` | **Committer Date:** `2026-12-11 14:26:52 +0530`
- **Parent Hash:** `8cd36b070fb29a8b40a20862c2311dece7483e71`
- **Original Message:** `test: add failing unit and integration tests for event updates` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 2 file(s), +408 / -0 lines
- **Added:** `backend/tests/integration/events.update.test.ts`, `backend/tests/unit/eventService.update.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 029 — feat: implement PUT /api/events/:id partial update with validation and duplicate code handling

- **Full Hash:** `f20bd2a80b3b062080533a879e9fe2f6a1b6a2ee`
- **Author Date:** `2026-12-11 13:57:28 +0530` | **Committer Date:** `2026-12-11 14:26:53 +0530`
- **Parent Hash:** `9671e4c59eeba1270276b154644092abf0e7bd07`
- **Original Message:** `feat: implement PUT /api/events/:id partial update with validation and duplicate code handling` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Backend API | TDD: Green
- **Diff Stats:** 5 file(s), +156 / -38 lines
- **Modified:** `backend/src/controllers/event.controller.ts`, `backend/src/repositories/eventRepository.ts`, `backend/src/routes/event.routes.ts`, `backend/src/services/eventService.ts`, `backend/src/utils/eventValidation.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 030 — test: add failing unit and integration tests for event soft delete

- **Full Hash:** `e894011e4f9a6eed7f28c2c9cbb63819f784f2ec`
- **Author Date:** `2026-12-11 13:59:40 +0530` | **Committer Date:** `2026-12-11 14:26:53 +0530`
- **Parent Hash:** `f20bd2a80b3b062080533a879e9fe2f6a1b6a2ee`
- **Original Message:** `test: add failing unit and integration tests for event soft delete` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 3 file(s), +321 / -0 lines
- **Added:** `backend/tests/integration/eventRepository.test.ts`, `backend/tests/integration/events.delete.test.ts`, `backend/tests/unit/eventService.delete.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 031 — feat: implement DELETE /api/events/:id atomic soft delete with Clock injection

- **Full Hash:** `0ca946634ae898e4d6331579c3b02fb718f16212`
- **Author Date:** `2026-12-11 14:02:20 +0530` | **Committer Date:** `2026-12-11 14:26:53 +0530`
- **Parent Hash:** `e894011e4f9a6eed7f28c2c9cbb63819f784f2ec`
- **Original Message:** `feat: implement DELETE /api/events/:id atomic soft delete with Clock injection` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Backend API | TDD: Green
- **Diff Stats:** 5 file(s), +47 / -1 lines
- **Added:** `backend/src/utils/clock.ts`
- **Modified:** `backend/src/controllers/event.controller.ts`, `backend/src/repositories/eventRepository.ts`, `backend/src/routes/event.routes.ts`, `backend/src/services/eventService.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 032 — docs: add unmodified day 1 session transcript to prompts

- **Full Hash:** `481746f87f1f846dbabd6eb3fb265bca2c7f48d6`
- **Author Date:** `2026-12-11 14:04:58 +0530` | **Committer Date:** `2026-12-11 14:26:56 +0530`
- **Parent Hash:** `0ca946634ae898e4d6331579c3b02fb718f16212`
- **Original Message:** `docs: add unmodified day 1 session transcript to prompts` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 4 file(s), +532 / -3 lines
- **Added:** `prompts/day1.jsonl`
- **Modified:** `README.md`, `docs/decisions.md`, `prompts/Brainstorming session - Claude.pdf`
- **Related ADR:** Updated `docs/decisions.md`
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 033 — test: add failing unit and integration tests for listing events

- **Full Hash:** `7e3cb1fd7f8a35dfd3df7b7b2c3eaf00e4f23d7d`
- **Author Date:** `2026-12-12 18:16:17 +0530` | **Committer Date:** `2026-12-12 18:16:17 +0530`
- **Parent Hash:** `481746f87f1f846dbabd6eb3fb265bca2c7f48d6`
- **Original Message:** `test: add failing unit and integration tests for listing events` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 3 file(s), +327 / -0 lines
- **Added:** `backend/tests/helpers/createEventInDb.ts`, `backend/tests/integration/events.list.test.ts`, `backend/tests/unit/eventService.list.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 034 — feat: implement GET /api/events listing sorted by startsAt and id

- **Full Hash:** `c9e3715a50b31410db62ced864600e2397cd6e75`
- **Author Date:** `2026-12-12 18:19:27 +0530` | **Committer Date:** `2026-12-12 18:19:27 +0530`
- **Parent Hash:** `7e3cb1fd7f8a35dfd3df7b7b2c3eaf00e4f23d7d`
- **Original Message:** `feat: implement GET /api/events listing sorted by startsAt and id` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Backend API | TDD: Green
- **Diff Stats:** 4 file(s), +35 / -0 lines
- **Modified:** `backend/src/controllers/event.controller.ts`, `backend/src/repositories/eventRepository.ts`, `backend/src/routes/event.routes.ts`, `backend/src/services/eventService.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 035 — test: add failing unit and integration tests for event search

- **Full Hash:** `6042b2512687a1e2bf1abfec00f3ba116e45e296`
- **Author Date:** `2026-12-12 18:21:45 +0530` | **Committer Date:** `2026-12-12 18:21:45 +0530`
- **Parent Hash:** `c9e3715a50b31410db62ced864600e2397cd6e75`
- **Original Message:** `test: add failing unit and integration tests for event search` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 3 file(s), +607 / -0 lines
- **Added:** `backend/tests/integration/events.search.test.ts`, `backend/tests/unit/eventService.search.test.ts`, `backend/tests/unit/parseEventSearchCriteria.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 036 — feat: implement GET /api/events/search with query validation and literal LIKE escaping

- **Full Hash:** `0580cf307c58c725a479f8925a6f7cbc3af2b7a1`
- **Author Date:** `2026-12-12 18:58:35 +0530` | **Committer Date:** `2026-12-12 18:58:35 +0530`
- **Parent Hash:** `6042b2512687a1e2bf1abfec00f3ba116e45e296`
- **Original Message:** `feat: implement GET /api/events/search with query validation and literal LIKE escaping` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Backend API | TDD: Green
- **Diff Stats:** 5 file(s), +159 / -2 lines
- **Added:** `backend/src/utils/parseEventSearchCriteria.ts`
- **Modified:** `backend/src/controllers/event.controller.ts`, `backend/src/repositories/eventRepository.ts`, `backend/src/routes/event.routes.ts`, `backend/src/services/eventService.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 037 — chore: add Booking Prisma model, check constraints, Clock wiring, and booking test helpers

- **Full Hash:** `ae7ff8b3fec223c4438cf3b4569306883a08ca87`
- **Author Date:** `2026-12-12 19:04:29 +0530` | **Committer Date:** `2026-12-12 19:04:29 +0530`
- **Parent Hash:** `0580cf307c58c725a479f8925a6f7cbc3af2b7a1`
- **Original Message:** `chore: add Booking Prisma model, check constraints, Clock wiring, and booking test helpers` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Database | TDD: N/A
- **Diff Stats:** 7 file(s), +153 / -36 lines
- **Added:** `backend/prisma/migrations/20261212133223_add_booking/migration.sql`, `backend/tests/helpers/createBookingInDb.ts`, `backend/tests/helpers/fakeClock.ts`
- **Modified:** `backend/prisma/schema.prisma`, `backend/src/app.ts`, `backend/src/routes/event.routes.ts`, `backend/tests/helpers/resetDatabase.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 038 — test: add failing unit and integration tests for booking tickets

- **Full Hash:** `cc02024841baa3cec4ca3203fa98d21b54a940b2`
- **Author Date:** `2026-12-12 19:07:28 +0530` | **Committer Date:** `2026-12-12 19:07:28 +0530`
- **Parent Hash:** `ae7ff8b3fec223c4438cf3b4569306883a08ca87`
- **Original Message:** `test: add failing unit and integration tests for booking tickets` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 4 file(s), +832 / -0 lines
- **Added:** `backend/tests/integration/bookingRepository.test.ts`, `backend/tests/integration/bookings.create.test.ts`, `backend/tests/unit/bookingService.test.ts`, `backend/tests/unit/parseTicketCount.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 039 — test: add failing concurrency integration tests for booking tickets

- **Full Hash:** `9f158cd2d20eb7b7a2f794545daefc711de3f2e5`
- **Author Date:** `2026-12-12 19:09:22 +0530` | **Committer Date:** `2026-12-12 19:09:22 +0530`
- **Parent Hash:** `cc02024841baa3cec4ca3203fa98d21b54a940b2`
- **Original Message:** `test: add failing concurrency integration tests for booking tickets` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 1 file(s), +172 / -0 lines
- **Added:** `backend/tests/integration/bookings.concurrency.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 040 — feat: implement POST /api/events/:id/book with atomic seat decrement and concurrency safety

- **Full Hash:** `7ab73289e60d0a153bfd8b94cc531e04380f0ad3`
- **Author Date:** `2026-12-12 19:13:28 +0530` | **Committer Date:** `2026-12-12 19:13:28 +0530`
- **Parent Hash:** `9f158cd2d20eb7b7a2f794545daefc711de3f2e5`
- **Original Message:** `feat: implement POST /api/events/:id/book with atomic seat decrement and concurrency safety` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Backend API | TDD: Green
- **Diff Stats:** 6 file(s), +268 / -0 lines
- **Added:** `backend/src/controllers/booking.controller.ts`, `backend/src/errors/bookingErrors.ts`, `backend/src/repositories/bookingRepository.ts`, `backend/src/services/bookingService.ts`, `backend/src/utils/parseTicketCount.ts`
- **Modified:** `backend/src/routes/event.routes.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 041 — test: add failing unit and integration tests for cancelling bookings

- **Full Hash:** `9762c4750083103d55b68ceabacfb22a3c1505ed`
- **Author Date:** `2026-12-12 19:24:33 +0530` | **Committer Date:** `2026-12-12 19:24:33 +0530`
- **Parent Hash:** `7ab73289e60d0a153bfd8b94cc531e04380f0ad3`
- **Original Message:** `test: add failing unit and integration tests for cancelling bookings` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 3 file(s), +832 / -0 lines
- **Added:** `backend/tests/integration/bookingRepository.cancel.test.ts`, `backend/tests/integration/bookings.cancel.test.ts`, `backend/tests/unit/bookingService.cancel.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 042 — test: add failing concurrency integration tests for cancelling bookings

- **Full Hash:** `67d8edbe9fb1238ea4a812964f367cc84aada629`
- **Author Date:** `2026-12-12 19:26:53 +0530` | **Committer Date:** `2026-12-12 19:26:53 +0530`
- **Parent Hash:** `9762c4750083103d55b68ceabacfb22a3c1505ed`
- **Original Message:** `test: add failing concurrency integration tests for cancelling bookings` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 1 file(s), +163 / -0 lines
- **Added:** `backend/tests/integration/bookings.cancel.concurrency.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 043 — feat: implement POST /api/bookings/:id/cancel with atomic seat restoration

- **Full Hash:** `ffb1bdc9fddb75d51bb60d92a0511f76a9eb7998`
- **Author Date:** `2026-12-12 19:34:18 +0530` | **Committer Date:** `2026-12-12 19:34:18 +0530`
- **Parent Hash:** `67d8edbe9fb1238ea4a812964f367cc84aada629`
- **Original Message:** `feat: implement POST /api/bookings/:id/cancel with atomic seat restoration` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Backend API | TDD: Green
- **Diff Stats:** 6 file(s), +194 / -1 lines
- **Added:** `backend/src/routes/booking.routes.ts`
- **Modified:** `backend/src/app.ts`, `backend/src/controllers/booking.controller.ts`, `backend/src/errors/bookingErrors.ts`, `backend/src/repositories/bookingRepository.ts`, `backend/src/services/bookingService.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 044 — docs: record ADR-018 and ADR-019 for booking and cancellation

- **Full Hash:** `ee765e71ed5dcf69ff282adc4828874c5cc6488c`
- **Author Date:** `2026-12-12 19:39:25 +0530` | **Committer Date:** `2026-12-12 19:39:25 +0530`
- **Parent Hash:** `ffb1bdc9fddb75d51bb60d92a0511f76a9eb7998`
- **Original Message:** `docs: record ADR-018 and ADR-019 for booking and cancellation` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.dev>`)
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 1 file(s), +52 / -0 lines
- **Modified:** `docs/decisions.md`
- **Related ADR:** ADR-018
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 045 — test: add failing unit and integration tests for GET /api/bookings/me

- **Full Hash:** `5e005782af435e87627b00d47e8dc219090cddf9`
- **Author Date:** `2026-12-12 20:22:48 +0530` | **Committer Date:** `2026-12-12 20:22:48 +0530`
- **Parent Hash:** `ee765e71ed5dcf69ff282adc4828874c5cc6488c`
- **Original Message:** `test: add failing unit and integration tests for GET /api/bookings/me` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 3 file(s), +628 / -0 lines
- **Added:** `backend/tests/integration/bookingRepository.list.test.ts`, `backend/tests/integration/bookings.me.test.ts`, `backend/tests/unit/bookingService.list.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 046 — feat: implement GET /api/bookings/me with user isolation and ADR-020

- **Full Hash:** `c294ee71ef8883ff2793abcb9b16accb4814b343`
- **Author Date:** `2026-12-12 20:27:22 +0530` | **Committer Date:** `2026-12-12 20:27:22 +0530`
- **Parent Hash:** `5e005782af435e87627b00d47e8dc219090cddf9`
- **Original Message:** `feat: implement GET /api/bookings/me with user isolation and ADR-020` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: Green
- **Diff Stats:** 4 file(s), +43 / -0 lines
- **Modified:** `backend/src/controllers/booking.controller.ts`, `backend/src/repositories/bookingRepository.ts`, `backend/src/routes/booking.routes.ts`, `backend/src/services/bookingService.ts`
- **Related ADR:** ADR-020
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 047 — test: add failing unit, integration, and concurrency tests for add-seats

- **Full Hash:** `67075f85d7beeaa75ebf315ab91a3d6abda1054d`
- **Author Date:** `2026-12-12 20:31:06 +0530` | **Committer Date:** `2026-12-12 20:31:06 +0530`
- **Parent Hash:** `c294ee71ef8883ff2793abcb9b16accb4814b343`
- **Original Message:** `test: add failing unit, integration, and concurrency tests for add-seats` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 5 file(s), +835 / -0 lines
- **Added:** `backend/tests/integration/eventRepository.addSeats.test.ts`, `backend/tests/integration/events.addSeats.concurrency.test.ts`, `backend/tests/integration/events.addSeats.test.ts`, `backend/tests/unit/eventService.addSeats.test.ts`, `backend/tests/unit/parseSeatCount.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 048 — feat: implement POST /api/events/:id/add-seats with atomic increment and ADR-021

- **Full Hash:** `197cef68e3f9b06aa37a8e77e660c970575f5648`
- **Author Date:** `2026-12-12 20:48:41 +0530` | **Committer Date:** `2026-12-12 20:48:41 +0530`
- **Parent Hash:** `67075f85d7beeaa75ebf315ab91a3d6abda1054d`
- **Original Message:** `feat: implement POST /api/events/:id/add-seats with atomic increment and ADR-021` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: Green
- **Diff Stats:** 6 file(s), +115 / -2 lines
- **Added:** `backend/src/utils/parseSeatCount.ts`
- **Modified:** `backend/src/controllers/event.controller.ts`, `backend/src/repositories/eventRepository.ts`, `backend/src/routes/event.routes.ts`, `backend/src/services/eventService.ts`, `backend/tests/unit/eventService.addSeats.test.ts`
- **Related ADR:** ADR-021
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 049 — chore: scaffold React + Vite + Tailwind v4 + Vitest frontend

- **Full Hash:** `54df68eca87db8d35d1817fbddfeca85d28ed926`
- **Author Date:** `2026-12-12 21:00:06 +0530` | **Committer Date:** `2026-12-12 21:00:06 +0530`
- **Parent Hash:** `197cef68e3f9b06aa37a8e77e660c970575f5648`
- **Original Message:** `chore: scaffold React + Vite + Tailwind v4 + Vitest frontend` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Repository setup | TDD: N/A
- **Diff Stats:** 15 file(s), +3182 / -1 lines
- **Added:** `frontend/.env.example`, `frontend/index.html`, `frontend/package-lock.json`, `frontend/package.json`, `frontend/src/App.tsx`, `frontend/src/components/GlowBackground.tsx`, `frontend/src/index.css`, `frontend/src/main.tsx`, `frontend/src/test/globalSetup.ts`, `frontend/src/test/setup.ts`, `frontend/tsconfig.json`, `frontend/vite.config.ts`
- **Modified:** `AGENTS.md`, `README.md`, `docs/decisions.md`
- **Related ADR:** Updated `docs/decisions.md`
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 050 — test: add failing frontend unit tests for lib, api client, and authStorage

- **Full Hash:** `7fbb06568e4b28f92b7bb5ec983a1045e28a223a`
- **Author Date:** `2026-12-12 21:02:10 +0530` | **Committer Date:** `2026-12-12 21:02:10 +0530`
- **Parent Hash:** `54df68eca87db8d35d1817fbddfeca85d28ed926`
- **Original Message:** `test: add failing frontend unit tests for lib, api client, and authStorage` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 6 file(s), +726 / -0 lines
- **Added:** `frontend/src/api/client.test.ts`, `frontend/src/auth/authStorage.test.ts`, `frontend/src/lib/categories.test.ts`, `frontend/src/lib/dates.test.ts`, `frontend/src/lib/eventStatus.test.ts`, `frontend/src/lib/money.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 051 — feat: implement frontend API client, formatters, eventStatus, and authStorage

- **Full Hash:** `7684efd1ba7eaf5ca9afacbde8ce17fd65155a57`
- **Author Date:** `2026-12-12 21:06:41 +0530` | **Committer Date:** `2026-12-12 21:06:41 +0530`
- **Parent Hash:** `7fbb06568e4b28f92b7bb5ec983a1045e28a223a`
- **Original Message:** `feat: implement frontend API client, formatters, eventStatus, and authStorage` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Green
- **Diff Stats:** 8 file(s), +549 / -1 lines
- **Added:** `frontend/src/api/client.ts`, `frontend/src/api/types.ts`, `frontend/src/auth/authStorage.ts`, `frontend/src/lib/categories.ts`, `frontend/src/lib/dates.ts`, `frontend/src/lib/eventStatus.ts`, `frontend/src/lib/money.ts`
- **Modified:** `frontend/src/api/client.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 052 — test: add failing tests for AuthProvider, route guards, and AppShell

- **Full Hash:** `8776b903ee86430f8dac8f214805cf2d93611b67`
- **Author Date:** `2026-12-12 21:08:49 +0530` | **Committer Date:** `2026-12-12 21:08:49 +0530`
- **Parent Hash:** `7684efd1ba7eaf5ca9afacbde8ce17fd65155a57`
- **Original Message:** `test: add failing tests for AuthProvider, route guards, and AppShell` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 3 file(s), +756 / -0 lines
- **Added:** `frontend/src/auth/AuthProvider.test.tsx`, `frontend/src/components/AppShell.test.tsx`, `frontend/src/routes/RouteGuards.test.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 053 — feat: implement AuthProvider, route guards, AppShell, and AppRoutes

- **Full Hash:** `e62c1cd2b0ed1571496d890e4dccf270f8a2e6ca`
- **Author Date:** `2026-12-12 21:11:50 +0530` | **Committer Date:** `2026-12-12 21:11:50 +0530`
- **Parent Hash:** `8776b903ee86430f8dac8f214805cf2d93611b67`
- **Original Message:** `feat: implement AuthProvider, route guards, AppShell, and AppRoutes` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Frontend | TDD: Green
- **Diff Stats:** 10 file(s), +443 / -12 lines
- **Added:** `frontend/src/AppRoutes.tsx`, `frontend/src/auth/AuthProvider.tsx`, `frontend/src/components/AppShell.tsx`, `frontend/src/components/ForbiddenState.tsx`, `frontend/src/routes/AdminRoute.tsx`, `frontend/src/routes/GuestRoute.tsx`, `frontend/src/routes/ProtectedRoute.tsx`
- **Modified:** `frontend/src/App.tsx`, `frontend/src/main.tsx`, `frontend/src/test/setup.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 054 — Co-authored-by: Antigravity <noreply@antigravity.google>

- **Full Hash:** `25bb2002a434237666013cde72396c5a80f6fe30`
- **Author Date:** `2026-12-12 21:16:48 +0530` | **Committer Date:** `2026-12-12 21:16:48 +0530`
- **Parent Hash:** `e62c1cd2b0ed1571496d890e4dccf270f8a2e6ca`
- **Original Message:** `Co-authored-by: Antigravity <noreply@antigravity.google>`
- **Category / TDD Stage:** Authentication | TDD: N/A
- **Diff Stats:** 1 file(s), +15 / -0 lines
- **Modified:** `docs/decisions.md`
- **Related ADR:** Updated `docs/decisions.md`
- **AI Attribution Status:** Malformed (Antigravity (`16e1d4d6`))

### Commit 055 — docs: add design specification from Stitch screenshots

- **Full Hash:** `9c4ddd53cdfc12d47a82b9be3d98801fcafd3d2f`
- **Author Date:** `2026-12-12 21:21:57 +0530` | **Committer Date:** `2026-12-12 21:21:57 +0530`
- **Parent Hash:** `25bb2002a434237666013cde72396c5a80f6fe30`
- **Original Message:** `docs: add design specification from Stitch screenshots` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 7 file(s), +163 / -2 lines
- **Added:** `design/Screenshot 2026-12-11 110130.png`, `design/Screenshot 2026-12-11 110137.png`, `design/Screenshot 2026-12-11 110144.png`, `design/Screenshot 2026-12-11 110150.png`, `design/Screenshot 2026-12-11 110157.png`, `docs/design-spec.md`
- **Modified:** `frontend/src/index.css`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 056 — feat: implement LoginPage with Sign in, Register, validation, and redirects

- **Full Hash:** `d471dee03155856f260550b5374fd1aecd793b68`
- **Author Date:** `2026-12-12 21:30:46 +0530` | **Committer Date:** `2026-12-12 21:30:46 +0530`
- **Parent Hash:** `9c4ddd53cdfc12d47a82b9be3d98801fcafd3d2f`
- **Original Message:** `feat: implement LoginPage with Sign in, Register, validation, and redirects` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Green
- **Diff Stats:** 6 file(s), +1013 / -16 lines
- **Added:** `frontend/src/pages/LoginPage.test.tsx`, `frontend/src/pages/LoginPage.tsx`, `frontend/src/test/authTestHelpers.ts`
- **Modified:** `frontend/src/AppRoutes.tsx`, `frontend/src/routes/GuestRoute.tsx`, `frontend/src/routes/RouteGuards.test.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 057 — style: polish LoginPage visual fidelity against design-spec

- **Full Hash:** `738776dcd97f125a7055950058ad45712487dcf9`
- **Author Date:** `2026-12-12 21:37:31 +0530` | **Committer Date:** `2026-12-12 21:37:31 +0530`
- **Parent Hash:** `d471dee03155856f260550b5374fd1aecd793b68`
- **Original Message:** `style: polish LoginPage visual fidelity against design-spec` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** UI design | TDD: Refactor
- **Diff Stats:** 1 file(s), +53 / -20 lines
- **Modified:** `frontend/src/pages/LoginPage.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 058 — test: add failing tests for eventFilters and useDebouncedValue

- **Full Hash:** `3d058247cdf40d3776a8086f271455d8aee20192`
- **Author Date:** `2026-12-12 21:39:44 +0530` | **Committer Date:** `2026-12-12 21:39:44 +0530`
- **Parent Hash:** `738776dcd97f125a7055950058ad45712487dcf9`
- **Original Message:** `test: add failing tests for eventFilters and useDebouncedValue` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 2 file(s), +448 / -0 lines
- **Added:** `frontend/src/hooks/useDebouncedValue.test.ts`, `frontend/src/lib/eventFilters.test.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 059 — feat: implement eventFilters and useDebouncedValue hook

- **Full Hash:** `ef353703e7cdbf75359856114aa6ada4932acfbd`
- **Author Date:** `2026-12-12 21:43:11 +0530` | **Committer Date:** `2026-12-12 21:43:11 +0530`
- **Parent Hash:** `3d058247cdf40d3776a8086f271455d8aee20192`
- **Original Message:** `feat: implement eventFilters and useDebouncedValue hook` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Frontend | TDD: Green
- **Diff Stats:** 2 file(s), +163 / -0 lines
- **Added:** `frontend/src/hooks/useDebouncedValue.ts`, `frontend/src/lib/eventFilters.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 060 — test: add failing tests for EventCard, EventFilterBar, categoryArt, and EventsPage

- **Full Hash:** `9b0d32a406832fb4dc304a15a28e47d77f144470`
- **Author Date:** `2026-12-12 21:45:43 +0530` | **Committer Date:** `2026-12-12 21:45:43 +0530`
- **Parent Hash:** `ef353703e7cdbf75359856114aa6ada4932acfbd`
- **Original Message:** `test: add failing tests for EventCard, EventFilterBar, categoryArt, and EventsPage` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 5 file(s), +1067 / -0 lines
- **Added:** `frontend/src/components/EventCard.test.tsx`, `frontend/src/components/EventCardSkeleton.test.tsx`, `frontend/src/components/EventFilterBar.test.tsx`, `frontend/src/lib/categoryArt.test.ts`, `frontend/src/pages/EventsPage.test.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 061 — feat: implement EventsPage, EventCard, EventFilterBar, and ADR-023

- **Full Hash:** `4218f2c9fad0e8eca938f3aaa40eaf7684f446c1`
- **Author Date:** `2026-12-12 21:50:33 +0530` | **Committer Date:** `2026-12-12 21:50:33 +0530`
- **Parent Hash:** `9b0d32a406832fb4dc304a15a28e47d77f144470`
- **Original Message:** `feat: implement EventsPage, EventCard, EventFilterBar, and ADR-023` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: Green
- **Diff Stats:** 8 file(s), +666 / -14 lines
- **Added:** `frontend/src/components/EventCard.tsx`, `frontend/src/components/EventCardSkeleton.tsx`, `frontend/src/components/EventFilterBar.tsx`, `frontend/src/hooks/useNow.ts`, `frontend/src/lib/categoryArt.ts`, `frontend/src/pages/EventsPage.tsx`
- **Modified:** `frontend/src/AppRoutes.tsx`, `frontend/src/pages/EventsPage.test.tsx`
- **Related ADR:** ADR-023
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 062 — style: polish EventsPage, EventCard, and EventFilterBar visual fidelity

- **Full Hash:** `15b41d9a7eb25992260fb1732846609fa75802fc`
- **Author Date:** `2026-12-12 22:01:24 +0530` | **Committer Date:** `2026-12-12 22:01:24 +0530`
- **Parent Hash:** `4218f2c9fad0e8eca938f3aaa40eaf7684f446c1`
- **Original Message:** `style: polish EventsPage, EventCard, and EventFilterBar visual fidelity` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** UI design | TDD: Refactor
- **Diff Stats:** 4 file(s), +41 / -29 lines
- **Modified:** `frontend/src/components/EventCard.tsx`, `frontend/src/components/EventCardSkeleton.tsx`, `frontend/src/components/EventFilterBar.tsx`, `frontend/src/pages/EventsPage.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 063 — file added

- **Full Hash:** `4468c82c58c6a78020ca28e777a19be02f4544b8`
- **Author Date:** `2026-12-13 12:27:12 +0530` | **Committer Date:** `2026-12-13 12:27:12 +0530`
- **Parent Hash:** `15b41d9a7eb25992260fb1732846609fa75802fc`
- **Original Message:** `file added`
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 1 file(s), +15 / -0 lines
- **Modified:** `docs/decisions.md`
- **Related ADR:** Updated `docs/decisions.md`
- **AI Attribution Status:** None (Undetermined / See Section E)

### Commit 064 — test: add failing tests for ticketCount, BookingModal, EventsPage reload, and EventsRoute

- **Full Hash:** `df58c375dd4655820f42badcaaf18f31dd872f26`
- **Author Date:** `2026-12-13 12:36:10 +0530` | **Committer Date:** `2026-12-13 12:36:10 +0530`
- **Parent Hash:** `4468c82c58c6a78020ca28e777a19be02f4544b8`
- **Original Message:** `test: add failing tests for ticketCount, BookingModal, EventsPage reload, and EventsRoute` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 4 file(s), +1277 / -0 lines
- **Added:** `frontend/src/components/BookingModal.test.tsx`, `frontend/src/lib/ticketCount.test.ts`, `frontend/src/pages/EventsPage.reload.test.tsx`, `frontend/src/pages/EventsRoute.test.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 065 — feat: implement BookingModal, EventsRoute, focus/scroll hooks, and ADR-024

- **Full Hash:** `f65e52d1116f164a578f9482b3e75bf46c64251c`
- **Author Date:** `2026-12-13 12:40:53 +0530` | **Committer Date:** `2026-12-13 12:40:53 +0530`
- **Parent Hash:** `df58c375dd4655820f42badcaaf18f31dd872f26`
- **Original Message:** `feat: implement BookingModal, EventsRoute, focus/scroll hooks, and ADR-024` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: Green
- **Diff Stats:** 8 file(s), +688 / -6 lines
- **Added:** `frontend/src/components/BookingModal.tsx`, `frontend/src/hooks/useFocusTrap.ts`, `frontend/src/hooks/useScrollLock.ts`, `frontend/src/lib/ticketCount.ts`, `frontend/src/pages/EventsRoute.tsx`
- **Modified:** `frontend/src/AppRoutes.tsx`, `frontend/src/components/BookingModal.test.tsx`, `frontend/src/pages/EventsPage.tsx`
- **Related ADR:** ADR-024
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 066 — style: polish BookingModal visual fidelity against design-spec

- **Full Hash:** `4edeb778be3b22f49282c2903d66c5a37d8b35f6`
- **Author Date:** `2026-12-13 12:42:19 +0530` | **Committer Date:** `2026-12-13 12:42:19 +0530`
- **Parent Hash:** `f65e52d1116f164a578f9482b3e75bf46c64251c`
- **Original Message:** `style: polish BookingModal visual fidelity against design-spec` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** UI design | TDD: Refactor
- **Diff Stats:** 1 file(s), +17 / -11 lines
- **Modified:** `frontend/src/components/BookingModal.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 067 — test: add failing tests for bookingState, BookingCard, CancelBookingDialog, and MyBookingsPage

- **Full Hash:** `06c0474c128db1323dd6793ae84ff58664ef9d48`
- **Author Date:** `2026-12-13 12:48:07 +0530` | **Committer Date:** `2026-12-13 12:48:07 +0530`
- **Parent Hash:** `4edeb778be3b22f49282c2903d66c5a37d8b35f6`
- **Original Message:** `test: add failing tests for bookingState, BookingCard, CancelBookingDialog, and MyBookingsPage` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 6 file(s), +1126 / -0 lines
- **Added:** `frontend/src/components/BookingCard.test.tsx`, `frontend/src/components/BookingCardSkeleton.test.tsx`, `frontend/src/components/CancelBookingDialog.test.tsx`, `frontend/src/lib/bookingState.test.ts`, `frontend/src/pages/MyBookingsPage.test.tsx`, `frontend/src/routes/BookingsRouting.test.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 068 — feat: implement MyBookingsPage, BookingCard, CancelBookingDialog, and ADR-025

- **Full Hash:** `fc009fefa56aeaef87b35e6ab5ca9c892e3b7e15`
- **Author Date:** `2026-12-13 12:52:00 +0530` | **Committer Date:** `2026-12-13 12:52:00 +0530`
- **Parent Hash:** `06c0474c128db1323dd6793ae84ff58664ef9d48`
- **Original Message:** `feat: implement MyBookingsPage, BookingCard, CancelBookingDialog, and ADR-025` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: Green
- **Diff Stats:** 6 file(s), +576 / -9 lines
- **Added:** `frontend/src/components/BookingCard.tsx`, `frontend/src/components/BookingCardSkeleton.tsx`, `frontend/src/components/CancelBookingDialog.tsx`, `frontend/src/lib/bookingState.ts`, `frontend/src/pages/MyBookingsPage.tsx`
- **Modified:** `frontend/src/AppRoutes.tsx`
- **Related ADR:** ADR-025
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 069 — style: align MyBookingsPage, BookingCard, and CancelBookingDialog with design spec

- **Full Hash:** `451baf03d36d248692a534ad781cf8e8a8ebc97c`
- **Author Date:** `2026-12-13 12:58:00 +0530` | **Committer Date:** `2026-12-13 12:58:00 +0530`
- **Parent Hash:** `fc009fefa56aeaef87b35e6ab5ca9c892e3b7e15`
- **Original Message:** `style: align MyBookingsPage, BookingCard, and CancelBookingDialog with design spec` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** UI design | TDD: Refactor
- **Diff Stats:** 4 file(s), +23 / -23 lines
- **Modified:** `frontend/src/components/BookingCard.tsx`, `frontend/src/components/BookingCardSkeleton.tsx`, `frontend/src/components/CancelBookingDialog.tsx`, `frontend/src/pages/MyBookingsPage.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 070 — test: add failing tests for AdminEventsPage, AdminEventsTable, DeleteEventDialog, and /admin routing

- **Full Hash:** `965da9db80998e4d61d30d3c34460735e2e7d597`
- **Author Date:** `2026-12-13 13:03:52 +0530` | **Committer Date:** `2026-12-13 13:03:52 +0530`
- **Parent Hash:** `451baf03d36d248692a534ad781cf8e8a8ebc97c`
- **Original Message:** `test: add failing tests for AdminEventsPage, AdminEventsTable, DeleteEventDialog, and /admin routing` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 6 file(s), +1477 / -0 lines
- **Added:** `frontend/src/components/AdminEventsTable.test.tsx`, `frontend/src/components/AdminEventsTableSkeleton.test.tsx`, `frontend/src/components/DeleteEventDialog.test.tsx`, `frontend/src/lib/adminEventFilter.test.ts`, `frontend/src/pages/AdminEventsPage.test.tsx`, `frontend/src/routes/AdminRouting.test.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 071 — feat: implement AdminEventsPage, AdminEventsTable, DeleteEventDialog, and ADR-026

- **Full Hash:** `5d3ecf4f29e91e2d0c77494399d2d9214a39a58d`
- **Author Date:** `2026-12-13 13:08:01 +0530` | **Committer Date:** `2026-12-13 13:08:01 +0530`
- **Parent Hash:** `965da9db80998e4d61d30d3c34460735e2e7d597`
- **Original Message:** `feat: implement AdminEventsPage, AdminEventsTable, DeleteEventDialog, and ADR-026` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: Green
- **Diff Stats:** 8 file(s), +725 / -18 lines
- **Added:** `frontend/src/components/AdminEventsTable.tsx`, `frontend/src/components/AdminEventsTableSkeleton.tsx`, `frontend/src/components/DeleteEventDialog.tsx`, `frontend/src/lib/adminEventFilter.ts`, `frontend/src/pages/AdminEventsPage.tsx`
- **Modified:** `frontend/src/AppRoutes.tsx`, `frontend/src/components/DeleteEventDialog.test.tsx`, `frontend/src/pages/AdminEventsPage.test.tsx`
- **Related ADR:** ADR-026
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 072 — style: align AdminEventsPage, AdminEventsTable, and DeleteEventDialog with design spec

- **Full Hash:** `42141d2cf59e1a52293ba7ec59de770bf2f563eb`
- **Author Date:** `2026-12-13 13:09:24 +0530` | **Committer Date:** `2026-12-13 13:09:24 +0530`
- **Parent Hash:** `5d3ecf4f29e91e2d0c77494399d2d9214a39a58d`
- **Original Message:** `style: align AdminEventsPage, AdminEventsTable, and DeleteEventDialog with design spec` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** UI design | TDD: Refactor
- **Diff Stats:** 3 file(s), +14 / -8 lines
- **Modified:** `frontend/src/components/AdminEventsTable.tsx`, `frontend/src/components/DeleteEventDialog.tsx`, `frontend/src/pages/AdminEventsPage.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 073 — test: add failing tests for EventFormDialog, AddSeatsDialog, AdminEventsRoute, and form helpers

- **Full Hash:** `4f4082b03fff3b0f6aecb0578273ece7c85ab100`
- **Author Date:** `2026-12-13 13:14:08 +0530` | **Committer Date:** `2026-12-13 13:14:08 +0530`
- **Parent Hash:** `42141d2cf59e1a52293ba7ec59de770bf2f563eb`
- **Original Message:** `test: add failing tests for EventFormDialog, AddSeatsDialog, AdminEventsRoute, and form helpers` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 6 file(s), +1613 / -0 lines
- **Added:** `frontend/src/components/AddSeatsDialog.test.tsx`, `frontend/src/components/EventFormDialog.test.tsx`, `frontend/src/lib/dates.localDateTime.test.ts`, `frontend/src/lib/eventForm.test.ts`, `frontend/src/lib/seatsToAdd.test.ts`, `frontend/src/pages/AdminEventsRoute.test.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 074 — feat: implement EventFormDialog, AddSeatsDialog, AdminEventsRoute, and ADR-027

- **Full Hash:** `3c57e1c1762a800cdfbdb671f4b3b018c47521d7`
- **Author Date:** `2026-12-13 13:19:43 +0530` | **Committer Date:** `2026-12-13 13:19:43 +0530`
- **Parent Hash:** `4f4082b03fff3b0f6aecb0578273ece7c85ab100`
- **Original Message:** `feat: implement EventFormDialog, AddSeatsDialog, AdminEventsRoute, and ADR-027` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: Green
- **Diff Stats:** 8 file(s), +1146 / -3 lines
- **Added:** `frontend/src/components/AddSeatsDialog.tsx`, `frontend/src/components/EventFormDialog.tsx`, `frontend/src/lib/eventForm.ts`, `frontend/src/lib/seatsToAdd.ts`, `frontend/src/pages/AdminEventsRoute.tsx`
- **Modified:** `frontend/src/AppRoutes.tsx`, `frontend/src/lib/dates.ts`, `frontend/src/pages/AdminEventsRoute.test.tsx`
- **Related ADR:** ADR-027
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 075 — style: align EventFormDialog and AddSeatsDialog with design spec

- **Full Hash:** `c5448e03c55a7e0ac477f80be61127d17f4b4642`
- **Author Date:** `2026-12-13 13:23:08 +0530` | **Committer Date:** `2026-12-13 13:23:08 +0530`
- **Parent Hash:** `3c57e1c1762a800cdfbdb671f4b3b018c47521d7`
- **Original Message:** `style: align EventFormDialog and AddSeatsDialog with design spec` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** UI design | TDD: Refactor
- **Diff Stats:** 2 file(s), +30 / -21 lines
- **Modified:** `frontend/src/components/AddSeatsDialog.tsx`, `frontend/src/components/EventFormDialog.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 076 — test: add failing tests for ToastProvider, useDocumentTitle, and ErrorBoundary

- **Full Hash:** `470b720271af87ced4207d27fef1d99613fc7331`
- **Author Date:** `2026-12-13 13:26:17 +0530` | **Committer Date:** `2026-12-13 13:26:17 +0530`
- **Parent Hash:** `c5448e03c55a7e0ac477f80be61127d17f4b4642`
- **Original Message:** `test: add failing tests for ToastProvider, useDocumentTitle, and ErrorBoundary` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 5 file(s), +1069 / -0 lines
- **Added:** `frontend/src/components/ErrorBoundary.test.tsx`, `frontend/src/components/toast/Toast.test.tsx`, `frontend/src/components/toast/ToastTriggers.test.tsx`, `frontend/src/hooks/useDocumentTitle.test.tsx`, `frontend/src/routes/DocumentTitleRouting.test.tsx`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 077 — feat: add ToastProvider, useDocumentTitle, ErrorBoundary, and ADR-028

- **Full Hash:** `db9fb8aa2d6e0e5ad7d9a44550b6186e0c32a367`
- **Author Date:** `2026-12-13 13:30:55 +0530` | **Committer Date:** `2026-12-13 13:30:55 +0530`
- **Parent Hash:** `470b720271af87ced4207d27fef1d99613fc7331`
- **Original Message:** `feat: add ToastProvider, useDocumentTitle, ErrorBoundary, and ADR-028` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: Green
- **Diff Stats:** 16 file(s), +330 / -24 lines
- **Added:** `frontend/src/components/ErrorBoundary.tsx`, `frontend/src/components/toast/ToastProvider.tsx`, `frontend/src/components/toast/ToastViewport.tsx`, `frontend/src/hooks/useDocumentTitle.ts`
- **Modified:** `frontend/index.html`, `frontend/src/App.tsx`, `frontend/src/AppRoutes.tsx`, `frontend/src/components/ForbiddenState.tsx`, `frontend/src/components/toast/Toast.test.tsx`, `frontend/src/index.css`, `frontend/src/main.tsx`, `frontend/src/pages/AdminEventsPage.tsx`, `frontend/src/pages/AdminEventsRoute.tsx`, `frontend/src/pages/EventsPage.tsx`, `frontend/src/pages/LoginPage.tsx`, `frontend/src/pages/MyBookingsPage.tsx`
- **Related ADR:** ADR-028
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 078 — test: add failing tests for useMediaQuery, FilterSheet, and mobile EventFilterBar

- **Full Hash:** `241edbb5ca850d6e3f0e8dfda058f2c9446c305e`
- **Author Date:** `2026-12-13 13:34:29 +0530` | **Committer Date:** `2026-12-13 13:34:29 +0530`
- **Parent Hash:** `db9fb8aa2d6e0e5ad7d9a44550b6186e0c32a367`
- **Original Message:** `test: add failing tests for useMediaQuery, FilterSheet, and mobile EventFilterBar` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Testing | TDD: Red
- **Diff Stats:** 5 file(s), +902 / -0 lines
- **Added:** `frontend/src/components/EventFilterBar.desktop.test.tsx`, `frontend/src/components/EventFilterBar.mobile.test.tsx`, `frontend/src/hooks/useMediaQuery.test.ts`, `frontend/src/pages/EventsPage.mobile.test.tsx`, `frontend/src/test/mockMatchMedia.ts`
- **Related ADR:** N/A
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 079 — feat: add useMediaQuery, FilterSheet, mobile EventFilterBar, and ADR-029

- **Full Hash:** `8ea5ae7979bb36eac87307214206fe4a5fa33e58`
- **Author Date:** `2026-12-13 13:37:15 +0530` | **Committer Date:** `2026-12-13 13:37:15 +0530`
- **Parent Hash:** `241edbb5ca850d6e3f0e8dfda058f2c9446c305e`
- **Original Message:** `feat: add useMediaQuery, FilterSheet, mobile EventFilterBar, and ADR-029` (Trailer/Body: `Co-authored-by: Antigravity <noreply@antigravity.google>`)
- **Category / TDD Stage:** Documentation | TDD: Green
- **Diff Stats:** 6 file(s), +537 / -158 lines
- **Added:** `frontend/src/components/FilterFields.tsx`, `frontend/src/components/FilterSheet.tsx`, `frontend/src/hooks/useMediaQuery.ts`
- **Modified:** `frontend/src/components/EventFilterBar.tsx`, `frontend/src/index.css`, `frontend/src/pages/EventsPage.tsx`
- **Related ADR:** ADR-029
- **AI Attribution Status:** Valid (Antigravity (`16e1d4d6`))

### Commit 080 — docs: update README features heading and record ADR-030

- **Full Hash:** `ec23cb229259dfb09aceed4a3ebf3388ebe591cb`
- **Author Date:** `2026-12-13 15:22:19 +0530` | **Committer Date:** `2026-12-13 15:22:19 +0530`
- **Parent Hash:** `8ea5ae7979bb36eac87307214206fe4a5fa33e58`
- **Original Message:** `docs: update README features heading and record ADR-030`
- **Category / TDD Stage:** Documentation | TDD: N/A
- **Diff Stats:** 22 file(s), +449 / -359 lines
- **Added:** `frontend/src/components/ModalShell.tsx`
- **Modified:** `README.md`, `docs/decisions.md`, `frontend/src/components/AddSeatsDialog.tsx`, `frontend/src/components/AdminEventsTable.tsx`, `frontend/src/components/AppShell.tsx`, `frontend/src/components/BookingCard.tsx`, `frontend/src/components/BookingModal.tsx`, `frontend/src/components/CancelBookingDialog.tsx`, `frontend/src/components/DeleteEventDialog.tsx`, `frontend/src/components/EventFilterBar.tsx`, `frontend/src/components/EventFormDialog.test.tsx`, `frontend/src/components/EventFormDialog.tsx`, `frontend/src/components/FilterFields.tsx`, `frontend/src/components/FilterSheet.tsx`, `frontend/src/components/GlowBackground.tsx`, `frontend/src/components/toast/ToastViewport.tsx`, `frontend/src/index.css`, `frontend/src/lib/eventForm.test.ts`, `frontend/src/lib/eventForm.ts`, `frontend/src/pages/AdminEventsPage.tsx`, `frontend/src/pages/LoginPage.tsx`
- **Related ADR:** ADR-030
- **AI Attribution Status:** None (Undetermined / See Section E)

---

## Section D — Working Tree Changes (Uncommitted)

The following uncommitted changes exist in the working tree on top of `ec23cb2`:

```text
 M backend/src/repositories/bookingRepository.ts
 M backend/src/repositories/eventRepository.ts
 M docs/decisions.md
 M frontend/src/AppRoutes.tsx
 M frontend/src/components/EventCard.tsx
 M frontend/src/components/ModalShell.tsx
 M frontend/src/components/toast/ToastProvider.tsx
 M frontend/src/index.css
 M frontend/src/pages/AdminEventsPage.tsx
 M frontend/src/pages/EventsPage.tsx
 M frontend/src/pages/MyBookingsPage.tsx
?? backend/src/config/limits.ts
?? backend/tests/integration/events.addSeats.capacity.test.ts
?? docs/ai-session-index.md
?? docs/screenshots/
?? frontend/src/components/FilterSheet.portal.test.tsx
?? frontend/src/components/toast/ToastSessionIsolation.test.tsx
?? frontend/src/pages/EventsPage.reset.test.tsx
?? prompts/antigravity/
```

- **Backend cancellation overflow fix:** `backend/src/config/limits.ts`, `backend/src/repositories/eventRepository.ts`, `backend/src/repositories/bookingRepository.ts`, `backend/tests/integration/events.addSeats.capacity.test.ts`
- **Frontend visual/contrast & bug fixes:** `frontend/src/index.css`, `frontend/src/pages/EventsPage.tsx`, `frontend/src/components/ModalShell.tsx`, `frontend/src/components/toast/ToastProvider.tsx`, `frontend/src/AppRoutes.tsx`, `frontend/src/components/EventCard.tsx`, `frontend/src/pages/MyBookingsPage.tsx`, `frontend/src/pages/AdminEventsPage.tsx`, plus 3 new regression test files
- **Documentation & artifacts:** `docs/decisions.md` (ADR-031), `docs/screenshots/` (15 screenshots), `prompts/antigravity/`, and generated documentation in `docs/`

---

## Section E — Git Attribution Audit

Out of **80** commits: **73** have valid `Co-authored-by` trailers (`Antigravity <noreply@antigravity.dev>` or `<noreply@antigravity.google>`), **1** is malformed, and **6** lack trailers.

| Hash | Subject | Evidence-Based Assessment |
| :--- | :--- | :--- |
| `f0229d5` | `chore: initialize repository structure` | **Missing trailer (AI-assisted).** `prompts/day1.jsonl` `step_index: 0` (`2026-12-11T06:04:41Z`) begins 5 minutes before this commit with an AI initialization prompt. |
| `1d7ad5b` | `chore: scaffold foundational directory structure and ADR template` | **Missing trailer (AI-assisted).** Created within the `day1.jsonl` initialization workflow. |
| `510ce5d` | `docs: document AI usage and design reference workflow` | **Missing trailer (AI-assisted).** Created within the `day1.jsonl` initialization workflow. |
| `df9494b` | `docs: add AGENTS.md with permanent repository guidelines` | **Missing trailer (AI-assisted).** Created within the `day1.jsonl` initialization workflow. |
| `25bb200` | `Co-authored-by: Antigravity <noreply@antigravity.google>` | **Malformed trailer.** The `Co-authored-by` line was pasted as the commit subject instead of a body trailer (`docs/decisions.md` +15 lines). |
| `4468c82` | `file added` | **Uncertain.** Modifies `docs/decisions.md` (+15 lines) with no trailer; no direct transcript instruction matches that exact subject. |
| `ec23cb2` | `docs: update README features heading and record ADR-030` | **Missing trailer (AI-assisted, unpushed).** Contains 22 files (`ModalShell.tsx`, `ADR-030`, UI polish) generated in Antigravity session `16e1d4d6`. Can be amended locally before pushing. |
