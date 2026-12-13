# Architecture Decision Records

This document records architectural and technical decisions for the Event Ticket Booking System.

## ADR Template

```markdown
## ADR-XXX: <Decision title>

- **Date:** YYYY-MM-DD
- **Status:** Proposed | Accepted | Deprecated | Superseded
- **Context:** Describe the problem, constraints, and requirements driving this decision.
- **Decision:** State the decision clearly and concisely.
- **Alternatives considered:**
  - Option A: Brief description
  - Option B: Brief description
- **Reasoning:** Explain why the chosen decision best fits the context.
- **Trade-offs:** Document known downsides, limitations, or follow-up implications.
```


## ADR-001: Soft Delete for Events

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Admins need to delete events, while existing user bookings must remain intact for history and auditability.
- **Decision:** Use a nullable `deletedAt` timestamp for soft deletes on events. Deleted events are excluded from all event listings and searches, while existing bookings retain their associated event data.
- **Consequences:** Queries for active events must filter out records with a non-null `deletedAt`. Historical bookings can still display event details without foreign-key breakage.

## ADR-002: Reject Add-Seats on Started Events

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Admins can add seats to events via `POST /api/events/:id/add-seats`, but adding seats to an event that has already started is operationally invalid.
- **Decision:** Reject `add-seats` requests for events whose start time has already passed, returning a clear validation/domain error.
- **Consequences:** Seat capacity can only be increased before an event begins, keeping seat availability consistent with the rule that started events cannot be booked.

## ADR-003: Integer Minor Units for Prices

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Floating-point arithmetic can introduce rounding errors in monetary calculations, and free events should be supported.
- **Decision:** Store ticket prices and booking totals as integer minor units (e.g., cents/paise). A price of `0` or greater is valid.
- **Consequences:** Exact arithmetic is guaranteed for `ticketPrice * tickets`. The frontend is responsible for formatting minor units for display.

## ADR-004: Upcoming and Started Events in Listing

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** The frontend needs to display events and visually indicate when an event has already started by disabling its booking controls.
- **Decision:** `GET /api/events` returns both upcoming and started (non-deleted) events sorted by start time ascending.
- **Consequences:** The UI receives started events directly from the listing endpoint so it can render them in a disabled state rather than silently omitting them.

## ADR-005: Allow Past Dates on Event Create and Update

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Automated and manual tests need a straightforward way to exercise the rule that past events cannot be booked.
- **Decision:** Allow admins to create and update events with past dates and times.
- **Consequences:** Integration tests and QA workflows can set up past-dated events directly via the API without manipulating system clocks or database rows manually.

## ADR-006: Seeded Admin User via Environment Variable

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Certain endpoints are restricted to admin users, and public registration should not allow arbitrary self-promotion to admin.
- **Decision:** Provision the admin account through an idempotent seed script (`npm run seed:admin`) configured via `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optional `ADMIN_NAME` (default `"Administrator"`). These variables are required only when running the seed script, not when starting the server. If an existing user with the same email has role `USER`, the seed script refuses to promote or modify that account and exits with an error for the operator to resolve manually.
- **Consequences:** Admin privileges are controlled outside public registration endpoints, no admin credentials are hardcoded in source control, and existing regular user accounts cannot be silently escalated to admin.

## ADR-007: Authentication and Password Policy

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** User accounts require secure credential storage, predictable email matching, and bounded token lifetimes.
- **Decision:** Hash passwords with `bcrypt`, enforce a minimum password length of 8 characters, normalize and store emails in lowercase, and issue JWTs with a 1-hour expiry.
- **Consequences:** Case differences in email input do not create duplicate accounts, tokens expire automatically after 1 hour, and plaintext passwords are never persisted or returned.

## ADR-008: Injectable Clock for Time Comparisons

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Event start checks, booking cutoffs, and cancellation windows depend on the current time, which causes flakiness if coupled to `new Date()` in services.
- **Decision:** Inject a `Clock` abstraction into time-dependent services for all current-time lookups and comparisons (in UTC).
- **Consequences:** Unit and integration tests can control time deterministically without sleeps or system-clock hacks.

## ADR-009: PostgreSQL via Docker Compose with Separate Test Database

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** The backend requires a real relational database for development and integration testing without tests clobbering development data.
- **Decision:** Run PostgreSQL via `docker-compose.yml` and configure a separate test database for automated test runs.
- **Consequences:** Development and test environments share the same database engine while keeping test state isolated and safely resettable between tests.


## ADR-010: Error Response Format and bcryptjs Selection

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** All API endpoints need a consistent, machine-readable error payload, and password hashing must install and run reliably on Windows without native C++ build tools.
- **Decision:** Standardize error responses as `{ "error": { "code": "<UPPER_SNAKE_CASE>", "message": "<clear message>" } }`, and use `bcryptjs` (pure JavaScript implementation of bcrypt) for password hashing and verification.
- **Consequences:** Clients and tests can assert stable error codes (`VALIDATION_ERROR`, `EMAIL_ALREADY_REGISTERED`, etc.) across all endpoints, and `bcryptjs` installs cleanly on Windows and Linux with identical bcrypt compatibility.


## ADR-011: JWT Claims, Expiry, Login Errors, and Timing Equalization

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Authenticated users receive a JWT on login, and login failures must not leak whether an email address is registered through either error payloads or response timing.
- **Decision:** Issue JWTs with `sub` set to the user's numeric ID serialized as a string and `role` set to the user's `Role` (`USER` or `ADMIN`), using `JWT_SECRET` and `JWT_EXPIRES_IN` (default `1h`) from validated environment config. Return `400 VALIDATION_ERROR` for malformed login input and an identical `401 INVALID_CREDENTIALS` response for both unknown emails and wrong passwords. When an email is not found, still execute one `bcrypt` comparison against a fixed dummy hash so response timing matches the wrong-password path.
- **Consequences:** Token verification can extract `userId` and `role` without extra database lookups, expired tokens fail automatically after 1 hour, and account enumeration via error messages or timing side channels is mitigated.


## ADR-012: Authentication Middleware, Error Codes, and Stateless Role Trust

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Protected and admin-only routes require consistent authentication and authorization enforcement without adding unnecessary database lookups on every request.
- **Decision:** Require the `Authorization: Bearer <token>` scheme only. Return `401 UNAUTHENTICATED` when the header is missing, non-Bearer, or empty; `401 TOKEN_EXPIRED` when a JWT is expired (`TokenExpiredError`, subclassing `InvalidTokenError`); `401 INVALID_TOKEN` for malformed, tampered, or invalid-claim tokens; and `403 FORBIDDEN` when an authenticated user lacks the `ADMIN` role. Trust the `role` claim embedded in the signed JWT for its 1-hour lifetime rather than querying the database per request, and do not add an unrequested `/api/auth/me` endpoint.
- **Consequences:** Route protection is stateless and fast, all auth failures follow the standard `{ error: { code, message } }` payload, and role changes take effect once the 1-hour token expires or the user logs in again.


## ADR-013: Event Field Rules, Reserved Soft-Deleted Codes, Pricing, and Date Format

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Event creation requires strict input validation, case-insensitive uniqueness on event codes even under concurrent requests, safe monetary representation, and unambiguous UTC timestamps.
- **Decision:** Enforce the following rules for events:
  - `code`: trimmed, uppercased, 3–20 alphanumeric characters (`/^[A-Z0-9]{3,20}$/`), backed by a database `UNIQUE` constraint so concurrent creates map `P2002` to `409 DUPLICATE_EVENT_CODE`. Soft-deleted events keep their `code` reserved rather than allowing reuse.
  - `name`: trimmed, 1–120 characters; `venue`: trimmed, 1–200 characters.
  - `category`: trimmed, lowercased, restricted to `concert`, `conference`, `sports`, or `theatre`.
  - `priceCents` and `seatsAvailable`: non-negative integers (`>= 0`); prices are stored as integer minor units.
  - `startsAt`: ISO-8601 datetime string with an explicit timezone offset (`Z` or `±HH:MM`), parsed and stored in UTC.
- **Consequences:** All event timestamps are normalized to UTC regardless of client timezone, monetary calculations avoid floating-point rounding, and historical booking references to soft-deleted event codes remain unambiguous.


## ADR-014: Excluding seatsAvailable from PUT /api/events/:id

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Admins can edit event metadata via `PUT /api/events/:id` while users concurrently book or cancel tickets that atomically decrement or increment `seatsAvailable`.
- **Decision:** Exclude `seatsAvailable` from `PUT /api/events/:id` and reject any update request containing `seatsAvailable` with `400 VALIDATION_ERROR` directing callers to `POST /api/events/:id/add-seats`.
- **Consequences:** Concurrent bookings and cancellations cannot be accidentally overwritten by a stale `PUT` payload, and all seat capacity additions go through the dedicated transactional `add-seats` endpoint.


## ADR-015: Atomic Event Soft Delete and Booking Data Retention

- **Date:** 2026-12-11
- **Status:** Accepted
- **Context:** Admins must be able to delete events via `DELETE /api/events/:id` without breaking historical bookings, and repeated or concurrent delete calls must not succeed twice.
- **Decision:** Implement `DELETE /api/events/:id` as an atomic conditional soft delete (`UPDATE "Event" SET "deletedAt" = $2 WHERE id = $1 AND "deletedAt" IS NULL`), returning `204` with an empty body on first deletion and `404 EVENT_NOT_FOUND` if the row does not exist or is already deleted. Keep the row in PostgreSQL with its `code` still reserved under the `UNIQUE` constraint, exclude soft-deleted rows from `findById` and event listings, and retain the event record so existing bookings preserve their event details.
- **Consequences:** Concurrent or repeated delete requests cannot both succeed, deleted event codes cannot be accidentally reused, and user booking history remains intact.


## ADR-016: Event Listing Response Shape, Ordering, and Non-Pagination

- **Date:** 2026-12-12
- **Status:** Accepted
- **Context:** Authenticated users and admins need a predictable event listing endpoint (`GET /api/events`) that supports the events dashboard, including rendering already-started and sold-out events in a disabled booking state.
- **Decision:** Return `{ "events": [...] }` containing all non-deleted (`deletedAt IS NULL`) events—including started and sold-out events—with `deletedAt` omitted, sorted by `startsAt` ascending and `id` ascending for deterministic tie-breaking. Do not paginate `GET /api/events` for the current assessment scope.
- **Consequences:** Clients receive a consistent object envelope, deterministic ordering across runs, and full visibility of started/sold-out events without extra requests; if event volume grows significantly later, cursor or offset pagination can be added as an optional query parameter.


## ADR-017: Event Search Parameters, Boundaries, Wildcards, and Validation

- **Date:** 2026-12-12
- **Status:** Accepted
- **Context:** Authenticated users need to search and filter events by keyword, category, date range, and price range via `GET /api/events/search` without SQL injection risks, wildcard surprises, or timezone ambiguity.
- **Decision:**
  - Support optional query parameters `q`, `category`, `from`, `to`, `minPrice`, and `maxPrice` combined with logical `AND`, ignoring unknown parameters and blank `q` values while rejecting repeated parameters with `400 VALIDATION_ERROR`.
  - Match `q` case-insensitively against `name` or `venue` using Prisma's `contains` (`mode: 'insensitive'`), which escapes `%` and `_` so wildcard characters match literally.
  - Normalize `category` to lowercase and restrict it to `concert`, `conference`, `sports`, or `theatre`.
  - Require ISO-8601 datetimes with explicit timezone offsets for `from` and `to`, and non-negative integer minor units for `minPrice` and `maxPrice` (mapped to `minPriceCents` / `maxPriceCents`).
  - Use inclusive bounds (`from <= startsAt <= to`, `minPriceCents <= priceCents <= maxPriceCents`) and reject `from > to` or `minPrice > maxPrice` with `400 VALIDATION_ERROR`.
  - Register `GET /api/events/search` before `/:id` routes.
- **Consequences:** All search filtering executes safely via Prisma's parameterized query API, literal `%` and `_` queries work without manual SQL escaping, and boundary comparisons are exact to the millisecond and minor unit.


## ADR-018: Atomic Ticket Booking Transaction, Error Precedence, and Overflow Guard

- **Date:** 2026-12-12
- **Status:** Accepted
- **Context:** Concurrent booking requests must never oversell seats, booking totals must reflect the event price at booking time without overflowing 32-bit PostgreSQL integers, and error responses must follow a deterministic precedence.
- **Decision:**
  - Expose `POST /api/events/:id/book` behind `authenticate` only (both `USER` and `ADMIN` roles may book), accepting `{ "tickets": n }` and returning `201` with `{ id, eventId, tickets, totalPriceCents, status, bookedAt, event }` (omitting `userId`).
  - Enforce error precedence: `400 VALIDATION_ERROR` (invalid `:id`, invalid `tickets`, or `totalPriceCents > 2147483647`), then `404 EVENT_NOT_FOUND` (missing or soft-deleted), then `409 EVENT_STARTED` (`startsAt <= now`), then `409 INSUFFICIENT_SEATS` (stating remaining seats).
  - Execute booking inside a single `prisma.$transaction`: perform an atomic conditional `updateMany` (`id`, `deletedAt: null`, `startsAt > now`, `seatsAvailable >= tickets`) decrementing `seatsAvailable`.
  - When `count === 1`, the `UPDATE` has locked the event row, so read `priceCents` inside the same transaction, check `totalPriceCents <= 2147483647` (rolling back the transaction if exceeded), and insert the `CONFIRMED` booking with `bookedAt = clock.now()`.
  - When `count === 0`, read the event inside the transaction to classify `event_not_found`, `event_started`, or `insufficient_seats` without modifying any row.
- **Consequences:** Seat counts can never go below zero under parallel load, price changes cannot race with booking insertion, and failed bookings leave all tables unchanged.


## ADR-019: Atomic Booking Cancellation, Ownership Enforcement, and Soft-Deleted Events

- **Date:** 2026-12-12
- **Status:** Accepted
- **Context:** Booking owners must be able to cancel confirmed bookings before the event starts, restoring seats atomically even under concurrent cancel or booking requests, without leaking other users' bookings.
- **Decision:**
  - Expose `POST /api/bookings/:id/cancel` behind `authenticate` only, returning `200` with `{ id, eventId, tickets, totalPriceCents, status: "CANCELLED", bookedAt, cancelledAt, event }` (omitting `userId`) and leaving `totalPriceCents` unchanged.
  - Enforce error precedence: `400 VALIDATION_ERROR` (invalid `:id`), then `404 BOOKING_NOT_FOUND` (missing booking or owned by another user—including when called by an `ADMIN`), then `409 BOOKING_ALREADY_CANCELLED`, then `409 EVENT_STARTED` (`startsAt <= now`).
  - Execute cancellation inside a single `prisma.$transaction`: perform an atomic conditional `updateMany` (`id`, `userId`, `status: CONFIRMED`, `event: { startsAt: { gt: now } }`) setting `status = CANCELLED` and `cancelledAt = now`.
  - When `count === 1`, read the locked booking's `tickets` and atomically increment `event.seatsAvailable` (even if the event was soft-deleted) inside the same transaction.
  - When `count === 0`, read the booking inside the transaction to classify `booking_not_found`, `already_cancelled`, or `event_started` without modifying any row.
- **Consequences:** Duplicate or concurrent cancel requests restore seats at most once, non-owners (including admins) cannot discover or cancel others' bookings, and cancellations on soft-deleted unstarted events still restore event capacity cleanly.

### ADR-020: My-Bookings Listing Contract (`GET /api/bookings/me`)
- **Date:** 2026-12-12
- **Status:** Accepted
- **Context:** Authenticated users need a view of their own booking history (`GET /api/bookings/me`), including past bookings, cancelled bookings, and bookings for soft-deleted events.
- **Decision:**
  - `GET /api/bookings/me` is registered on the bookings router before any `/:id` route, behind `authenticate` only, and derives `userId` exclusively from the verified JWT token.
  - The response is `{ bookings: [...] }`, where each item includes `id`, `eventId`, `tickets`, `totalPriceCents`, `status`, `bookedAt` (ISO UTC), `cancelledAt` (`null` while confirmed, ISO UTC when cancelled), and a nested `event` summary (`id`, `code`, `name`, `venue`, `category`, `startsAt`) without `priceCents`, `seatsAvailable`, or `deletedAt`, and never includes `userId`.
  - Bookings are fetched in a single Prisma query with the event included, ordered newest-first by `bookedAt` descending then `id` descending.
  - Both `CONFIRMED` and `CANCELLED` bookings, as well as bookings for soft-deleted events, are included.
  - No pagination is implemented; all matching bookings for the user are returned and any query parameters are ignored.
  - Admins calling `GET /api/bookings/me` see only their own bookings, matching regular users.
- **Alternatives considered:** Paginated responses, omitting cancelled bookings or soft-deleted events, or returning a bare JSON array.
- **Reasoning:** Wrapping in `{ bookings }` matches `{ events }` on `GET /api/events` and `GET /api/events/search`. Keeping cancelled and soft-deleted-event bookings preserves accurate user history.
- **Trade-offs:** Returning all bookings without pagination keeps the API and client simple for the assessment scope, though a high-volume production system would later add cursor or page pagination.

### ADR-021: Add-Seats Endpoint (`POST /api/events/:id/add-seats`)
- **Date:** 2026-12-12
- **Status:** Accepted
- **Context:** Admins need a dedicated, concurrency-safe endpoint to increase `seatsAvailable` on an upcoming event without risking lost updates against parallel seat additions or ticket bookings.
- **Decision:**
  - `POST /api/events/:id/add-seats` is registered behind `authenticate` and `requireAdmin`, accepting `{ "seats": <positive safe integer> }` and returning `200` with the public event representation (excluding `deletedAt`). Extra body fields such as `priceCents`, `seatsAvailable`, or `code` are ignored.
  - Error precedence is `401` (`UNAUTHENTICATED` / `TOKEN_EXPIRED` / `INVALID_TOKEN`), then `403` (`FORBIDDEN`), then `400` (`VALIDATION_ERROR`), then `404` (`EVENT_NOT_FOUND` for missing or soft-deleted events), then `409` (`EVENT_STARTED`).
  - Per ADR-002, adding seats is rejected with `409 EVENT_STARTED` when `startsAt <= now`.
  - Seat counts are capped at PostgreSQL 32-bit signed integer maximum (`2147483647`); additions that would exceed this limit fail with `400 VALIDATION_ERROR` (`seat_limit_exceeded`).
  - `PrismaEventRepository.addSeats` executes inside a single database transaction using an atomic conditional `updateMany` (`id`, `deletedAt: null`, `startsAt > now`, `seatsAvailable <= 2147483647 - seats`) that increments `seatsAvailable` without a read-modify-write cycle. If 0 rows are updated, it reads the event within the transaction to classify `event_not_found`, `event_started`, or `seat_limit_exceeded`.
- **Alternatives considered:** Read-modify-write in application code, or allowing seat additions on started events.
- **Reasoning:** Atomic conditional increment prevents lost updates under concurrent `add-seats` and `book` traffic while enforcing the 32-bit integer boundary in the same statement.
- **Trade-offs:** Returning `400 VALIDATION_ERROR` for `seat_limit_exceeded` keeps the error catalog minimal without introducing an extra 4xx code.

### ADR-022: Frontend Foundation — Session Storage, Auth Errors, Formatting & Event States
- **Date:** 2026-12-12
- **Status:** Accepted
- **Context:** The React SPA needs consistent client-side conventions for storing JWT sessions, handling `401` responses, formatting prices and timestamps, deriving event availability states, and completing user registration.
- **Decision:**
  - **Session Storage (`sessionStorage`):** JWT tokens and user profiles are stored in `sessionStorage` rather than `localStorage` so sessions automatically clear when the browser tab closes, reducing persistent XSS exposure. `loadSession` decodes the JWT `exp` claim locally to discard expired sessions without verifying the signature.
  - **401 Handling:** The API client triggers `onUnauthorized` (logging the user out) only for `UNAUTHENTICATED`, `TOKEN_EXPIRED`, and `INVALID_TOKEN`. `401 INVALID_CREDENTIALS` from `POST /api/auth/login` does not call `onUnauthorized` because it represents wrong form credentials rather than an expired session.
  - **Money Formatting & Input:** All prices remain integer minor units (`priceCents`, `totalPriceCents`) and are formatted as USD (`$85.00`) via `Intl.NumberFormat`; admin dollar inputs are converted strictly to integer cents before submission.
  - **Local-Time Display:** UTC ISO timestamps from the API are formatted in the user's local timezone using `Intl` (`18 Dec 2026, 8:00 PM` with uppercase `AM`/`PM`), and search date filters convert local `YYYY-MM-DD` boundaries into UTC ISO instants.
  - **Derived Event States:** Events are classified in precedence order as `started` (`startsAt <= now`), `sold_out` (`seatsAvailable <= 0`), `few_seats` (`seatsAvailable < 10`, `FEW_SEATS_THRESHOLD = 10`), or `available`. Booking is enabled only for `available` and `few_seats`.
  - **Registration Flow:** Because `POST /api/auth/register` returns only the created `User` without a JWT, the frontend follows successful registration with a `POST /api/auth/login` call to establish the session.
- **Alternatives considered:** Storing tokens in `localStorage`, returning a JWT from `/register`, or adding date/money libraries (`dayjs`, `big.js`).
- **Reasoning:** Built-in `Intl` and `sessionStorage` avoid extra dependencies while keeping all monetary math in integer cents and session boundaries clean.
- **Trade-offs:** Users must sign in again when opening a new tab, and client-side `exp` checks rely on the browser clock (the server remains authoritative).

### ADR-023: Events Dashboard — URL Filter State, Debounced Search & Client Status
- **Date:** 2026-12-12
- **Status:** Accepted
- **Context:** The Events page needs shareable/bookmarkable filter state, responsive search without spamming the API on invalid inputs or stale responses, live status transitions as start times pass, and a clean hook for the upcoming booking modal.
- **Decision:**
  - **URL Query String State:** Applied filters (`q`, `category`, `from` as local `YYYY-MM-DD`, `to` as local `YYYY-MM-DD`, `min` and `max` as dollar strings) live in URL search parameters (`useSearchParams`), while local draft state drives form inputs. Invalid URL parameters are silently sanitized to empty values.
  - **Debounce & Validation Gate:** Only `q` is debounced (`300ms` via `useDebouncedValue`); category, date, and price changes apply immediately when valid. Invalid filter values display inline errors and never trigger API requests.
  - **Request Selection & Stale Response Guard:** Empty filters call `GET /api/events`; non-empty valid filters call `GET /api/events/search` via `toApiSearchParams`. An incrementing request counter ignores responses/errors from superseded requests and unmounted components.
  - **Client-Side Status & Refreshing Clock:** `useNow` refreshes every `30s` (with an injectable `now` override for tests) and feeds `getEventStatus` so cards transition to `Started` without a page reload.
  - **`onBook` Callback:** `EventsPage` accepts an optional `onBook(event)` prop so the booking modal can be integrated in the next slice without coupling modal state prematurely.
  - **Category Art Module:** `src/lib/categoryArt.ts` isolates category gradients, badges, and icons from `lucide-react` so licensed imagery can replace them later without touching card components.
- **Alternatives considered:** Storing filters only in component state, or fetching with a `setInterval` poll.
- **Reasoning:** URL-backed filters survive navigation and refresh; a local 30s clock updates `Started` state without unnecessary network traffic.
- **Trade-offs:** Search queries wait up to `300ms` after typing stops, and seat counts only refresh on navigation/search/booking rather than background polling.

### ADR-024: Booking Modal & EventsRoute Composition
- **Date:** 2026-12-13
- **Status:** Accepted
- **Context:** Users need an accessible modal/bottom-sheet flow to book tickets from the Events page, keep seat counts synchronized after bookings or conflicts, and preserve existing `EventsPage` tests without rewriting them.
- **Decision:**
  - **`EventsRoute` Composition:** `EventsRoute` wraps `EventsPage` and `BookingModal`, keeping `EventsPage` decoupled from modal state so existing `EventsPage` tests remain untouched. `EventsPage` exposes optional `reloadToken` and `onEventsLoaded` props.
  - **Reload Flow & Fresh Event Data:** `EventsRoute` stores the selected event snapshot plus the latest `events` list from `onEventsLoaded`. Both `onBooked` and `onStale` increment `reloadToken`, reloading `EventsPage` with active URL filters intact; `BookingModal` receives the freshest matching event from `latestEvents` or falls back to its snapshot if the event disappears.
  - **Focus & Scroll Management:** Reusable `useFocusTrap` and `useScrollLock` hooks trap Tab navigation, lock body scroll while open, and return focus to the triggering Book button on close (falling back to the `Upcoming events` `h1` with `tabIndex={-1}` if disabled or removed).
  - **Ticket Input Rules & Messages:** `parseTicketInput` and `stepTickets` enforce whole numbers `>= 1` (`"Enter a whole number of at least 1"`) and `<= seatsAvailable` (`"Only N seats left"` / `"Only 1 seat left"`).
  - **Error-to-View Mapping & Pending State:** While submitting, inputs/stepper/Close/Escape/overlay clicks are disabled and the button shows `"Booking…"`. `INSUFFICIENT_SEATS` shows the server message inline and triggers `onStale`; `EVENT_STARTED` switches to the started view and triggers `onStale`; `EVENT_NOT_FOUND` switches to `"This event is no longer available."` and triggers `onStale`; `NETWORK_ERROR` / `VALIDATION_ERROR` / unknown errors keep the form open for retry.
- **Alternatives considered:** Embedding modal state inside `EventsPage` or adding an external modal/focus-trap library.
- **Reasoning:** Wrapper composition keeps components small and preserves existing test isolation without extra dependencies.
- **Trade-offs:** Booking requests do not currently send a client-generated idempotency key; double-submits are guarded in UI state via `isSubmitting` while the request is in flight.

### ADR-025: My Bookings Page & Cancellation Flow
- **Date:** 2026-12-13
- **Status:** Accepted
- **Context:** Authenticated users need to view their confirmed and cancelled bookings in server order, see live status transitions when events start, and cancel upcoming bookings safely.
- **Decision:**
  - **Row States & Cancel Rule:** `getBookingRowState` derives `cancelled` (`status === 'CANCELLED'`), `cancellable` (`CONFIRMED` and `startsAt > now`), or `event_started` (`CONFIRMED` and `startsAt <= now`). Only `cancellable` rows render the `Cancel` button; `event_started` rows show an `Event started` chip; `cancelled` rows retain `totalPriceCents` without any refund wording.
  - **In-Place Cancellation Update:** On a successful `POST /api/bookings/:id/cancel`, `MyBookingsPage` replaces the updated booking in local state without re-fetching `GET /api/bookings/me`, announces `"Booking #<id> cancelled"` in a `role="status"` region, and moves focus to that row's heading (`tabIndex={-1}`).
  - **State-Changed Errors (`BOOKING_ALREADY_CANCELLED`, `EVENT_STARTED`, `BOOKING_NOT_FOUND`):** `CancelBookingDialog` displays the error in `role="alert"` with a single `Close` button and calls `onStale()` to reload the list immediately.
  - **Focus Restoration:** Dismissing the dialog with `Keep booking` returns focus to the triggering `Cancel` button; closing after a stale-state reload moves focus to the `"My Bookings"` page heading (`tabIndex={-1}`).
- **Alternatives considered:** Always re-fetching `GET /api/bookings/me` after every cancel, or showing refund copy on cancelled bookings.
- **Reasoning:** In-place replacement avoids an extra network round trip on the happy path while stale-error reloads reconcile concurrent changes. Omitting refund copy matches `docs/requirements.md`.
- **Trade-offs:** In-place cancellation assumes no external seat-count display on the My Bookings page itself.

---

## ADR-026: Admin Events Page, Table, Filter & Delete Flow

- **Status:** Accepted
- **Date:** 2026-12-13
- **Context:** The `/admin` route requires a desktop-first event management workspace with a table of all events (including started and sold-out listings), client-side filtering, and a soft-delete confirmation flow.
- **Decision:**
  1. **Data Source & Ordering:** `AdminEventsPage` calls `GET /api/events` (`listEvents`) once on mount and on `reloadToken` changes, rendering rows in the exact order returned by the server without client-side re-sorting.
  2. **Client-Side Filter:** Filtering by event name, venue, or code is performed client-side via literal case-insensitive substring matching (`filterEvents`), avoiding extra search requests and regex errors on special characters.
  3. **Started Event `Add seats` Disabled (ADR-002):** Because the backend rejects `add-seats` on started events (`EVENT_STARTED`), `AdminEventsTable` disables the `Add seats` action when `getEventStatus` returns `started`, while keeping `Edit` and `Delete` enabled.
  4. **In-Place Delete & Stale Reload:** Successful deletion removes the row from local state and announces `Event <code> deleted` without refetching `listEvents`. If `DELETE /api/events/:id` returns `EVENT_NOT_FOUND`, the dialog calls `onStale` to reload the list.
  5. **Focus Management:** Opening `DeleteEventDialog` captures the active element (`openerRef`); cancelling returns focus to that row's `Delete` button, while deleting or closing after `EVENT_NOT_FOUND` moves focus to the `"Event Management"` heading (`tabIndex={-1}`).
  6. **Optional Callbacks & Desktop-First Layout:** `onAddEvent`, `onEdit`, `onAddSeats`, `reloadToken`, and `onEventsLoaded` are exposed as optional props so the create/edit/add-seats dialogs can be wired in the next stage without placeholder UI. The admin table is desktop-first and wrapped in a keyboard-focusable horizontal scroll region (`role="region"`, `tabIndex={0}`) for smaller screens.
- **Trade-offs:** Client-side filtering assumes the unpaginated event list fits comfortably in memory (consistent with ADR-016).

---

## ADR-027: Admin Event Form, Add Seats Dialog & Route Orchestration

- **Status:** Accepted
- **Date:** 2026-12-13
- **Context:** Admins need dialogs to create events, edit existing events, and add seats, wired cleanly into `/admin` without resetting form state during background reloads or losing focus.
- **Decision:**
  1. **Route-Level Dialog Composition:** `AdminEventsRoute` owns the active dialog state, the `reloadToken` counter, `events` loaded via `onEventsLoaded`, a visually hidden (`sr-only`) `role="status"` announcement (until toast notifications are added), and focus restoration. Cancelling returns focus to the triggering button (falling back to `"Event Management"` `h1`), while saving or closing after stale errors moves focus to `"Event Management"` `h1` (`tabIndex={-1}`). Closing never prompts for confirmation.
  2. **Form Rules & Local Time Conversion:** `EventFormDialog` validates on submit (not per keystroke), focuses the first invalid field, and converts `datetime-local` values (`YYYY-MM-DDTHH:mm`) to UTC ISO instants via `localDateTimeToIso`. Past dates and `$0.00` prices are allowed (ADR-005).
  3. **Changed-Fields-Only PUT & Read-Only Seats (ADR-014):** In edit mode, `toUpdateInput` compares normalized values against the original event and sends only changed fields. `seatsAvailable` is rendered read-only with an explanatory note and is never sent in `PUT /api/events/:id`.
  4. **Duplicate Code Field Error:** `DUPLICATE_EVENT_CODE` maps to an inline field error under `Event code` (`Event code <CODE> already exists`), focuses the input, and clears when the user edits the code field.
  5. **Reload on Mutation:** Creating, editing, or adding seats increments `reloadToken` so the server-ordered list (ADR-016) stays authoritative instead of inserting rows client-side.
- **Trade-offs:** Client-side code validation uses `[A-Z0-9]{3,20}` to match the backend `EVENT_CODE_REGEX` (`ADR-013`).

---

## ADR-028: Toast Notifications, Document Titles & Error Boundary

- **Status:** Accepted
- **Date:** 2026-12-13
- **Context:** Users need non-blocking visual confirmation after mutations across routes, clear browser tab titles per page/mode, and a safe fallback if an unexpected render error occurs.
- **Decision:**
  1. **Success Toasts Only:** Only completed mutations (`cancelBooking`, `deleteEvent`, `createEvent`, `updateEvent`, `addSeats`) trigger toasts. Errors stay inline inside their dialog/page banner so users can read and act on them without auto-dismissal; the design sheet's decorative error toast is omitted.
  2. **Visual-Only Toast Beside Hidden Announcements:** `ToastViewport` renders inside `role="region" aria-label="Notifications"` with no `role="status"`, `role="alert"`, or `aria-live` inside it. Pages continue to render their single `role="status"` announcement using the exact same message variable passed to `showToast(message)` so screen readers never hear duplicate announcements.
  3. **Timing, Limit & Deduplication:** Toasts auto-dismiss after `5000 ms`, pause while hovered or focused and restart a full `5000 ms` on leave/blur, cap at `3` visible items (evicting the oldest), ignore blank messages, and deduplicate identical visible messages by restarting their timer.
  4. **Provider Placement & Safe No-Op:** `ToastProvider` mounts in `App.tsx` above `AuthProvider` and `AppRoutes` so toasts persist across navigation. `useToast()` defaults to a no-op outside a provider so isolated component tests do not require wrapping.
  5. **Document Titles:** `index.html` defaults to `Encore`, and `useDocumentTitle(title)` sets `<title> · Encore` across `LoginPage` (`Sign in` / `Register`), `EventsPage`, `MyBookingsPage`, `AdminEventsPage`, `ForbiddenState` (`No access`), and `NotFoundPage` (`Page not found`).
  6. **Error Boundary:** `ErrorBoundary` wraps `<BrowserRouter><App /></BrowserRouter>` in `main.tsx`, catches render errors without exposing error messages or stacks in the UI, and offers a `Reload page` button.
- **Trade-offs:** Keeping `role="status"` announcements in individual pages means toast-only triggers outside those pages would need their own live region if added later.

---

## ADR-029: Responsive Mobile Filter Sheet (`useMediaQuery` & `FilterSheet`)

- **Status:** Accepted
- **Date:** 2026-12-13
- **Context:** On narrow mobile viewports (`<= 639px`), the 5-column filter bar and category chip strip take excessive vertical space above the event list.
- **Decision:**
  1. **640px Breakpoint & Single-Layout Rendering:** `EventFilterBar` subscribes to `(max-width: 639px)` via `useMediaQuery` (returning `false` when `window.matchMedia` is unavailable) and renders either the compact mobile bar or the full desktop bar—never both in the DOM simultaneously.
  2. **Immediate Sheet Application & Live Count:** Opening `FilterSheet` renders the shared `CategoryChips`, `FilterDateFields`, and `FilterPriceFields` components inside a `.glass-strong` bottom sheet (`max-h-dvh`, safe-area padding, `>= 44px` tap targets). Edits apply immediately via `onChange`, updating the primary brass button label live (`Show N events` / `Show 1 event`, or `Show results` while initial loading is pending).
  3. **Focus & Scroll Behavior:** Opening `FilterSheet` locks body scroll (`useScrollLock`) and moves focus to the `"Filters"` `h2` (`tabIndex={-1}`) with a focus trap (`useFocusTrap`). Closing via `Escape`, overlay click, `"Close filters"`, or the primary button restores scroll and returns focus to the `"Filters"` trigger button. If the viewport widens above `639px` while open, the sheet closes automatically.
  4. **Design Deviation:** The mobile filter bottom sheet itself is not shown in the `design/` screenshots (`110157.png` shows only the collapsed bar) and is styled using the `.glass-strong` bottom-sheet tokens from `docs/design-spec.md`.
- **Trade-offs:** Switching layouts via `matchMedia` rather than CSS-only hiding avoids duplicate form IDs and duplicate accessibility landmarks, assuming JS media-query support in modern browsers.

---

## ADR-030: Shared `ModalShell` Dialog Container

- **Status:** Accepted
- **Date:** 2026-12-13
- **Context:** Six modal dialogs (`BookingModal`, `CancelBookingDialog`, `DeleteEventDialog`, `EventFormDialog`, `AddSeatsDialog`, `FilterSheet`) duplicated `useScrollLock`, `useFocusTrap`, `Escape` key handling, backdrop dismissal, `role="dialog"` / `aria-modal="true"` attributes, and scrollable `.glass-strong` bottom-sheet/dialog framing.
- **Decision:** Extract a lightweight composition wrapper `ModalShell` (`children` + `labelledBy`, `initialFocusRef`, `disableDismiss`, `onClose`, and optional class overrides) while keeping all domain logic, validation, and submission state inside each dialog component.
- **Trade-offs:** Keeps shared accessibility and scroll-lock behavior in one place without coupling form or mutation semantics to the shell.

---

## ADR-031: Event Capacity Invariant & Concurrency-Safe `addSeats` Locking

- **Status:** Accepted
- **Date:** 2026-12-13
- **Context:** `PrismaEventRepository.addSeats` previously checked only `seatsAvailable <= MAX_PG_INT32 - seats`. If an event had outstanding `CONFIRMED` bookings, an admin could raise `seatsAvailable` up to `2,147,483,647` (`INT4` max), causing a subsequent eligible booking cancellation (`seatsAvailable + booking.tickets`) to overflow PostgreSQL `INT4` and fail with HTTP `500 INTERNAL_SERVER_ERROR`.
- **Decision:**
  1. **Total Capacity Invariant:** For every event, `seatsAvailable + SUM(tickets of CONFIRMED bookings) <= 2,147,483,647` (`MAX_PG_INT32`, shared in `backend/src/config/limits.ts`). `CANCELLED` bookings do not contribute to the sum.
  2. **Lock Ordering & Atomicity:** Inside `addSeats`'s `$transaction`, acquire a row-level `FOR UPDATE` lock on the target `Event` row first (`SELECT ... FROM "Event" WHERE id = $1 FOR UPDATE`), then validate existence/not-deleted/not-started, aggregate `CONFIRMED` booking tickets via `tx.booking.aggregate`, and check `BigInt(seatsAvailable) + BigInt(confirmedTickets) + BigInt(seats) <= BigInt(MAX_PG_INT32)` before incrementing `seatsAvailable`.
  3. **Deadlock Avoidance:** `createConfirmedBooking` locks `Event` then inserts `Booking`; `addSeats` locks `Event` then performs a lock-free `SELECT SUM(tickets)` on `Booking`; `cancelConfirmedBooking` locks `Booking` then `Event`. Because `addSeats` never acquires row locks on `Booking`, no lock cycle can form. Concurrent `createConfirmedBooking` transactions serialize on the `Event` row lock before `addSeats` reads the aggregate; concurrent `cancelConfirmedBooking` transactions either commit before `addSeats` locks `Event` or remain uncommitted so `addSeats` still sees their tickets as `CONFIRMED` and preserves headroom for the impending seat restoration.
  4. **Pre-existing Invalid State:** If an event already violates the invariant, any `addSeats` call returns `seat_limit_exceeded` (`400 VALIDATION_ERROR`) without mutating existing user or booking data.
- **Trade-offs:** `addSeats` serializes with concurrent bookings/cancellations on the same event row via `SELECT ... FOR UPDATE`, which is negligible for an admin-only operation and avoids `SERIALIZABLE` retry complexity.

---

## ADR-032: Production Deployment on Render (Same-Origin Serving & Ephemeral PostgreSQL)

- **Status:** Accepted
- **Date:** 2026-12-13
- **Context:** After completing all local TDD cycles, concurrency fixes (`ADR-031`), and fresh-clone verification, the Encore application was deployed publicly for assessment evaluation without altering application source code (`b0b2bc3`).
- **Decision:**
  1. **Hosting & Same-Origin Architecture:** Deploy the React/Vite production bundle and Express/Prisma backend together on Render (Singapore region, Free plan, Node.js `22.22.2`) at `https://encore-roh4n12.onrender.com`, served through a single origin so relative `/api` requests work without cross-origin CORS configuration.
  2. **Database & Startup Lifecycle:** Provision Render PostgreSQL (Free plan, **expires `12 January 2027`**). Execute Prisma migrations and idempotent administrator seeding (`seed:admin`) during startup using Render-managed environment variables (no secrets committed to Git).
  3. **Deployment Assistance Transparency:** Render dashboard configuration and deployment troubleshooting were assisted using ChatGPT browser guidance without modifying repository application code.
- **Trade-offs:** Free-tier web services sleep after inactivity (`30–60s` cold start) and the Free-tier PostgreSQL instance expires on `12 January 2027`. Same-origin serving via external Render configuration works for deployment, though adding an explicit Express static-file/SPA fallback in `backend/src/app.ts` is recommended for repository self-containment (see post-deployment review).
