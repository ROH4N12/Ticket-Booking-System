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
- **Decision:** Provision the admin account through a database seed script configured with an environment variable for the admin email.
- **Consequences:** Admin privileges are controlled outside public registration endpoints and no admin credentials are hardcoded in source control.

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
