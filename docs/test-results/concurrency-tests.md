# Concurrency & Capacity Test Report

> **Note:** All concurrency and capacity tests documented here are a **subset** of the 45 backend Jest suites (492 tests) reported in [backend-tests.md](backend-tests.md) and are **not** double-counted in the overall test total.

## Overview

| Suite File | Scenarios / Cases | Rounds | Status |
| :--- | :---: | :---: | :---: |
| `backend/tests/integration/bookings.concurrency.test.ts` | 13 | 5 rounds for contention scenarios | **PASS (13/13)** |
| `backend/tests/integration/bookings.cancel.concurrency.test.ts` | 13 | 5 rounds for contention scenarios | **PASS (13/13)** |
| `backend/tests/integration/events.addSeats.concurrency.test.ts` | 11 | 5 rounds for contention scenarios | **PASS (11/11)** |
| `backend/tests/integration/events.addSeats.capacity.test.ts` | 15 | 3 rounds for near-`INT4` max contention | **PASS (15/15)** |
| **Total Concurrency Subset** | **52** | — | **PASS (52/52)** |

---

## Database Transaction & Concurrency Strategy

1. **Booking Creation (`PrismaBookingRepository.createConfirmedBooking`):**
   - Runs inside `prisma.$transaction`.
   - Executes an atomic conditional `updateMany` on `Event` (`WHERE id = eventId AND deletedAt IS NULL AND startsAt > now AND seatsAvailable >= tickets`, decrementing `seatsAvailable` by `tickets`).
   - Acquires a PostgreSQL row-level exclusive lock on `Event(id)` first, then computes `totalPriceCents` (rolling back via `TotalTooLargeRollbackError` if `> 2,147,483,647`) and inserts the `Booking` row (`status = 'CONFIRMED'`).
   - Database `CHECK` constraints enforce `seatsAvailable >= 0`, `tickets >= 1`, and `totalPriceCents >= 0`.

2. **Booking Cancellation (`PrismaBookingRepository.cancelConfirmedBooking`):**
   - Runs inside `prisma.$transaction`.
   - Executes an atomic conditional `updateMany` on `Booking` (`WHERE id = bookingId AND userId = userId AND status = 'CONFIRMED' AND event.startsAt > now`), setting `status = 'CANCELLED'` and `cancelledAt = now`.
   - Only if `count === 1` does it increment `Event.seatsAvailable` by `booking.tickets`.

3. **Seat Addition & Total Capacity Invariant (`PrismaEventRepository.addSeats`):**
   - **Invariant:** `Event.seatsAvailable + SUM(tickets of CONFIRMED bookings) <= 2,147,483,647` (`MAX_PG_INT32` in `backend/src/config/limits.ts`).
   - Runs inside `prisma.$transaction` and acquires a PostgreSQL row lock on `Event(id)` first (`SELECT id, "seatsAvailable", "startsAt", "deletedAt" FROM "Event" WHERE id = $1 FOR UPDATE`).
   - Reads `SUM(tickets)` for `status = 'CONFIRMED'` via `tx.booking.aggregate` (lock-free `READ COMMITTED` read, avoiding any lock cycle with `cancelConfirmedBooking` which locks `Booking` then `Event`).
   - Evaluates `BigInt(seatsAvailable) + BigInt(confirmedTickets) + BigInt(seats) <= BigInt(MAX_PG_INT32)` before incrementing `seatsAvailable`. Because `addSeats` reserves headroom for all `CONFIRMED` tickets, a subsequent or concurrent eligible cancellation can never overflow PostgreSQL `INT4`.

---

## Individual Concurrency Scenarios

### `backend/tests/integration/bookings.concurrency.test.ts`

| Scenario ID | Actual Test Name | Business Problem | Initial State | Concurrent Requests | Expected Outcome | Rounds | Status |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| CONC-01..05 | `round 1..5: sells at most 8 seats across 20 parallel 1-ticket requests without overselling` | Final-seat contention / oversell prevention | `seatsAvailable = 8` | 20 × `1` ticket across 5 users | Exactly 8 × `201`, 12 × `409 INSUFFICIENT_SEATS`, 0 × `5xx`; final `seatsAvailable = 0`, 8 confirmed bookings totaling 8 tickets | 5 | PASS |
| CONC-06..10 | `round 1..5: preserves seat conservation across parallel mixed-size ticket requests` | Mixed-size atomic decrements | `seatsAvailable = 10` | 9 parallel (`[3,3,3,3,2,2,1,1,1]`) | All `201` or `409 INSUFFICIENT_SEATS`, `seatsAvailable >= 0`, `seatsAvailable + SUM(confirmed) = 10` | 5 | PASS |
| CONC-11 | `allows only one booking when the same user sends 2 parallel requests for the last seat` | Same-user double-click / race | `seatsAvailable = 1` | 2 × `1` ticket (same user) | 1 × `201`, 1 × `409`, `seatsAvailable = 0`, 1 booking | 1 | PASS |
| CONC-12 | `records exact unit price snapshot on every booking created in parallel` | Price snapshot integrity | `seatsAvailable = 8`, `priceCents = 4250` | 20 × `1` ticket | Every created booking stores `totalPriceCents = 4250` | 1 | PASS |
| CONC-13 | `rejects all 10 parallel requests with 409 EVENT_STARTED when event has already started` | Past-event cutoff under load | `seatsAvailable = 20`, `startsAt = now` | 10 × `1` ticket | 10 × `409 EVENT_STARTED`, `seatsAvailable = 20`, 0 bookings | 1 | PASS |

### `backend/tests/integration/bookings.cancel.concurrency.test.ts`

| Scenario ID | Actual Test Name | Business Problem | Initial State | Concurrent Requests | Expected Outcome | Rounds | Status |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| CONC-14..18 | `round 1..5: restores seats exactly once across 10 parallel cancel requests for the same booking` | Duplicate seat restoration on double-cancel | `seatsAvailable = 2`, 1 booking (`3` tickets) | 10 × `POST /cancel` | 1 × `200`, 9 × `409 BOOKING_ALREADY_CANCELLED`, 0 × `5xx`, `seatsAvailable = 5`, `status = CANCELLED` | 5 | PASS |
| CONC-19..23 | `round 1..5: preserves seat conservation when cancellation runs in parallel with 5 booking attempts` | Concurrent cancel + book race | `seatsAvailable = 0`, 1 booking (`5` tickets) | 1 × `POST /cancel` + 5 × `1`-ticket `POST /book` | All `200`/`201`/`409`, 0 × `5xx`, `seatsAvailable >= 0`, `seatsAvailable + SUM(confirmed) = 5` | 5 | PASS |
| CONC-24..28 | `round 1..5: restores seats accurately when two users cancel concurrently with an extra duplicate cancel` | Multi-user concurrent cancel + duplicate | `seatsAvailable = 1`, 2 bookings (`2` tickets each) | 2 × valid cancel + 1 × duplicate cancel | 2 × `200`, 1 × `409 BOOKING_ALREADY_CANCELLED`, `seatsAvailable = 5` | 5 | PASS |

### `backend/tests/integration/events.addSeats.concurrency.test.ts`

| Scenario ID | Actual Test Name | Business Problem | Initial State | Concurrent Requests | Expected Outcome | Rounds | Status |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| CONC-29..33 | `round 1..5: applies 10 parallel add-seats requests of 5 each with no lost updates` | Lost update prevention on admin seat increments | `seatsAvailable = 0` | 10 × `addSeats(5)` | 10 × `200`, final `seatsAvailable = 50` | 5 | PASS |
| CONC-34..38 | `round 1..5: preserves seat conservation under parallel add-seats and booking requests` | Concurrent admin add + customer book | `seatsAvailable = 5` | 5 × `addSeats(10)` + 10 × `book(1)` | 5 × `200` adds, all bookings `201`/`409`, `seatsAvailable + SUM(confirmed) = 55` | 5 | PASS |
| CONC-39 | `rejects all 5 parallel add-seats requests with 409 EVENT_STARTED when event has started` | Started-event guard under load | `seatsAvailable = 10`, `startsAt = now` | 5 × `addSeats(5)` | 5 × `409 EVENT_STARTED`, `seatsAvailable = 10` | 1 | PASS |

### `backend/tests/integration/events.addSeats.capacity.test.ts`

| Scenario ID | Actual Test Name | Business Problem | Initial State | Concurrent / Boundary Requests | Expected Outcome | Rounds | Status |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| CAP-01..06 | Single-request boundary & regression tests (ignore confirmed, exact max, +1 over max, multi-booking, cancelled excluded, no bookings) | Prevent `INT4` cancellation overflow after `addSeats` | `seatsAvailable = 100` (or `50`), various bookings | Sequential `book` / `addSeats` / `cancel` | `addSeats` respects `seatsAvailable + SUM(CONFIRMED) <= 2147483647` (`400 VALIDATION_ERROR` on excess); eligible `cancel` always returns `200` | 1 | PASS |
| CAP-07..09 | `round 1..3: preserves capacity invariant under concurrent add-seats requests near MAX_PG_INT32` | Parallel `addSeats` race near `INT4` max | `seatsAvailable = MAX - 30`, `10` confirmed | 5 × `addSeats(10)` | 2 × `200`, 3 × `400 VALIDATION_ERROR`, 0 × `5xx`, `seatsAvailable = MAX - 10` | 3 | PASS |
| CAP-10..12 | `round 1..3: preserves capacity invariant and allows cancellation under concurrent add-seats and cancel requests` | Parallel `addSeats` + `cancelBooking` near `INT4` max | `seatsAvailable = MAX - 20`, `10` confirmed | 4 × `addSeats(10)` + 1 × `cancel` | Cancel `200`, 1 × `200` add, 3 × `400 VALIDATION_ERROR`, 0 × `5xx`, `seatsAvailable = MAX` | 3 | PASS |
| CAP-13..15 | `round 1..3: preserves capacity invariant under concurrent booking and add-seats requests near MAX_PG_INT32` | Parallel `book` + `addSeats` near `INT4` max | `seatsAvailable = MAX - 15` | 4 × `addSeats(10)` + 6 × `book(5)` | 0 × `5xx`, `seatsAvailable + SUM(CONFIRMED) <= 2147483647` | 3 | PASS |
