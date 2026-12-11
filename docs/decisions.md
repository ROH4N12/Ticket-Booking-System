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
