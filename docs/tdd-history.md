# Complete TDD Development History

All cycles below are grounded in `prompts/antigravity/session-16e1d4d6-redacted.jsonl` and `docs/commit-history.md`.
- **CONFIRMED:** Direct transcript execution output (`step` index) and commit evidence both exist.
- **SUPPORTED:** Commit sequence and diffs support the TDD order, without a dedicated captured Red failure output.

---

### TDD Cycle 001 — Initial Database Setup & Test Guard (`CONFIRMED`)
- **Requirement:** Isolate test execution to a dedicated PostgreSQL database and expose `/api/health` verifying DB connectivity.
- **RED:** `tests/integration/health.test.ts` and `tests/integration/database.test.ts` (`3c64b15`, `969a005`).
- **GREEN:** `backend/src/config/prisma.ts`, `backend/src/config/databaseGuard.ts`, `backend/src/routes/health.routes.ts` (`81fa7bd`, `0e07143`; `step 157`: `1 passed`).
- **REFACTOR:** Shared guard enforced in `prisma.ts`.

### TDD Cycle 002 — User Registration (`CONFIRMED`)
- **Requirement:** `POST /api/auth/register` validates name, email, password (`>= 8` chars), hashes password with `bcryptjs`, and rejects duplicate emails (`409`).
- **RED:** `tests/unit/authService.test.ts`, `tests/integration/auth.register.test.ts` (`599e6df`; `step 229`: `11 failed, 7 passed, 18 total`).
- **GREEN:** `AuthService.register`, `PrismaUserRepository`, `auth.routes.ts` (`464a44b`; `step 251`: `25 passed`).
- **REFACTOR:** Kept password hashing isolated in `PasswordService`.

### TDD Cycle 003 — User Login & JWT Authentication (`CONFIRMED`)
- **Requirement:** `POST /api/auth/login` verifies credentials with timing equalization and issues signed JWT tokens.
- **RED:** `tests/unit/tokenService.test.ts`, `tests/integration/auth.login.test.ts` (`c5088a8`; `step 266`: `12 failed, 25 passed, 37 total`).
- **GREEN:** `TokenService`, `AuthService.login` (`b635ceb`; `step 284`: `45 passed`).
- **REFACTOR:** Added expiry tests in `tokenService.expiry.test.ts`.

### TDD Cycle 004 — Auth & Admin Authorization Middleware (`CONFIRMED`)
- **Requirement:** `authenticate` verifies Bearer JWT (`401`); `requireAdmin` enforces `ADMIN` role (`403`).
- **RED:** `tests/unit/authenticate.test.ts`, `tests/unit/requireAdmin.test.ts`, `tests/integration/auth.middleware.test.ts` (`b9b1abd`; `step 299`: `4 failed suites`).
- **GREEN:** `authenticate.ts`, `requireAdmin.ts` (`bd22634`; `step 319`: `13 suites, 66 passed`).
- **REFACTOR:** Extracted consistent `AppError` subclasses (`401`/`403`).

### TDD Cycle 005 — Event Creation, Update, Soft-Delete & Listing (`CONFIRMED`)
- **Requirement:** Admin CRUD (`POST`, `PUT`, `DELETE`) and authenticated `GET /api/events` sorted by `startsAt` asc, excluding soft-deleted rows.
- **RED:** `eventService.*.test.ts` and `events.*.test.ts` (`step 331`, `step 385`: `8 failed`, `step 416`: `9 failed`, `step 446`: `8 failed`).
- **GREEN:** `EventService`, `PrismaEventRepository`, `events.routes.ts` (`step 373`: `75 passed`, `step 404`: `122 passed`, `step 433`: `144 passed`, `step 466`: `159 passed`).
- **REFACTOR:** Unified `toPublicEvent` mapper omitting `deletedAt`.

### TDD Cycle 006 — Event Search (`CONFIRMED`)
- **Requirement:** `GET /api/events/search` registered before `/:id`, supporting `q` (literal `%`/`_`), `category`, `from`, `to`, `minPrice`, `maxPrice`.
- **RED:** `parseEventSearchCriteria.test.ts`, `eventService.search.test.ts`, `events.search.test.ts` (`step 532`: `12 failed, 159 passed, 171 total`).
- **GREEN:** `parseEventSearchCriteria.ts`, `EventService.searchEvents`, `PrismaEventRepository.findMany` (`step 553`: `24 suites, 175 passed`).
- **REFACTOR:** Documented boundary and wildcard semantics in `ADR-017`.

### TDD Cycle 007 — Ticket Booking & Concurrent Booking Protection (`CONFIRMED`)
- **Requirement:** `POST /api/events/:id/book` atomically decrements seats in a single transaction, rejects past/sold-out events, snapshots price, and prevents overselling.
- **RED:** `parseTicketCount.test.ts`, `bookingService.test.ts`, `bookings.create.test.ts`, `bookings.concurrency.test.ts` (`step 636`: `37 failed, 235 passed, 272 total`).
- **GREEN:** `PrismaBookingRepository.createConfirmedBooking` using conditional `updateMany` (`step 668`: `32 suites, 314 passed`).
- **REFACTOR / VERIFY:** Deliberately swapped to naive read-then-write in `step 683` (`12 failed` in `bookings.concurrency.test.ts`) to prove race detection, then restored (`step 688`: `12 passed`).

### TDD Cycle 008 — Booking Cancellation & My Bookings (`CONFIRMED`)
- **Requirement:** `POST /api/bookings/:id/cancel` atomically cancels before `startsAt` and restores seats once; `GET /api/bookings/me` returns user bookings newest-first.
- **RED:** Cancel suite (`step 701`: `26 failed, 314 passed`), My Bookings suite (`step 793`: `19 failed, 373 passed`).
- **GREEN:** `cancelConfirmedBooking` + `findByUserId` (`step 736`: `373 passed`; `step 823`: `401 passed`).
- **REFACTOR / VERIFY:** Deliberately tested naive cancel race (`step 751`: `9 failed, 6 passed`) and restored (`step 756`: `15 passed`).

### TDD Cycle 009 — Admin Add Seats & Concurrency (`CONFIRMED`)
- **Requirement:** `POST /api/events/:id/add-seats` atomically increments seats for non-started events up to `INT4` max.
- **RED:** `parseSeatCount.test.ts`, `eventService.addSeats.test.ts`, `events.addSeats*.test.ts` (`step 845`: `41 failed, 401 passed, 442 total`).
- **GREEN:** `PrismaEventRepository.addSeats` (`step 884`: `44 suites, 477 passed`).
- **REFACTOR:** Documented in `ADR-021`.

### TDD Cycle 010 — Frontend Foundation, Auth, Login, Events, Booking, My Bookings & Admin (`CONFIRMED`)
- **Requirement:** React + TypeScript + Tailwind SPA matching `docs/design-spec.md` for `/login`, `/events`, `/bookings`, `/admin`, toasts, and mobile filter sheet.
- **RED → GREEN:** Executed incrementally across `step 966`–`step 1646`:
  - Auth & Login (`step 1096`: `161 passed`)
  - Event filters & EventsPage (`step 1184`: `265 passed`)
  - BookingModal & MyBookings (`step 1312`: `369 passed`)
  - AdminEventsPage & EventForm/AddSeats dialogs (`step 1505`: `542 passed`)
  - ToastProvider & Mobile FilterSheet (`step 1646`: `599 passed`).

### TDD Cycle 011 — Event Code Validation Alignment (`CONFIRMED`)
- **Requirement:** Align frontend event code validation with backend (`^[A-Z0-9]{3,20}$`, rejecting hyphens/underscores).
- **RED:** Updated/added `eventForm.test.ts` & `EventFormDialog.test.tsx` (`step 1703`: **`9 failed, 66 passed (75)`**).
- **GREEN:** Updated `frontend/src/lib/eventForm.ts` (`step 1710`: **`75 passed (75)`**; full frontend `step 1738`: `602 passed`).
- **REFACTOR:** Preserved single regex constant `EVENT_CODE_PATTERN`.

### TDD Cycle 012 — Cancellation Overflow Capacity Prevention (`CONFIRMED`)
- **Requirement:** Enforce `seatsAvailable + SUM(CONFIRMED booking tickets) <= 2,147,483,647` in `addSeats` so eligible cancellations never hit PostgreSQL `INT4` overflow.
- **RED:** Created `backend/tests/integration/events.addSeats.capacity.test.ts` (`step 1933`: **`9 failed, 6 passed (15)`**, reproducing HTTP `200` on over-capacity `addSeats` and HTTP `500` on concurrent `cancel`).
- **GREEN:** Updated `PrismaEventRepository.addSeats` with `SELECT ... FOR UPDATE` on `Event(id)` + `tx.booking.aggregate` + `BigInt` check (`step 1939`: **`15 passed (15)`**).
- **REFACTOR:** Extracted shared `MAX_PG_INT32` into `backend/src/config/limits.ts`, updated `bookingRepository.ts` and `eventRepository.ts`, and recorded `ADR-031` (`step 1969`: full backend `45 suites, 492 passed`).

### TDD Cycle 013 — Frontend Browser-Discovered Regressions (`CONFIRMED`)
- **Requirement:** Fix (1) `Reset filters` restoring stale `debouncedQ`, (2) `FilterSheet` trapped inside `.glass` containing block, (3) toasts persisting across logout/account switch, and (4) `< 44px` mobile tap targets.
- **RED:** Created `EventsPage.reset.test.tsx`, `FilterSheet.portal.test.tsx`, and `ToastSessionIsolation.test.tsx` (`step 2166`: **`11 failed, 6 passed (17)`**).
- **GREEN:** Fixed `EventsPage.tsx`, `ModalShell.tsx` (`createPortal`), `ToastProvider.tsx` + `AppRoutes.tsx`, and tap targets in `EventCard.tsx`, `MyBookingsPage.tsx`, `AdminEventsPage.tsx` (`step 2193`: **`17 passed (17)`**; full frontend `51 files, 619 passed`, `tsc` + `vite build` green).
- **REFACTOR / VERIFY:** Re-verified all 4 fixes in live headless Chromium via Playwright (`docs/test-results/browser-verification.md`).
