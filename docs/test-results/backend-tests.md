# Backend Test Results

- **Execution Date:** 2026-12-13T11:00:51.332Z
- **Git Revision:** `ec23cb229259dfb09aceed4a3ebf3388ebe591cb` (plus uncommitted working tree fixes)
- **Working Tree Status:** Modified (uncommitted cancellation overflow fix + regression tests)
- **Node.js Version:** v22.19.0
- **Jest Version:** 30.5.2
- **Database Type:** PostgreSQL (isolated test database)
- **Command:** `npx jest --runInBand --json`
- **Summary:** **45 test suites** | **492 total** | **492 passed** | **0 failed** | **0 skipped/pending**

## File Summary

| Test File | Classification | Total | Passed | Failed | Skipped | Duration |
| :--- | :--- | :-: | :-: | :-: | :-: | :-: |
| `backend/tests/integration/auth.login.test.ts` | Integration (DB / API) | 12 | 12 | 0 | 0 | 2059 ms |
| `backend/tests/integration/auth.middleware.test.ts` | Integration (DB / API) | 8 | 8 | 0 | 0 | 1380 ms |
| `backend/tests/integration/auth.register.test.ts` | Integration (DB / API) | 12 | 12 | 0 | 0 | 1273 ms |
| `backend/tests/integration/bookingRepository.cancel.test.ts` | Integration (DB / API) | 6 | 6 | 0 | 0 | 1059 ms |
| `backend/tests/integration/bookingRepository.list.test.ts` | Integration (DB / API) | 5 | 5 | 0 | 0 | 1067 ms |
| `backend/tests/integration/bookingRepository.test.ts` | Integration (DB / API) | 3 | 3 | 0 | 0 | 615 ms |
| `backend/tests/integration/bookings.cancel.concurrency.test.ts` | Integration (Concurrency / Capacity) | 15 | 15 | 0 | 0 | 9435 ms |
| `backend/tests/integration/bookings.cancel.test.ts` | Integration (DB / API) | 26 | 26 | 0 | 0 | 4095 ms |
| `backend/tests/integration/bookings.concurrency.test.ts` | Integration (Concurrency / Capacity) | 12 | 12 | 0 | 0 | 7798 ms |
| `backend/tests/integration/bookings.create.test.ts` | Integration (DB / API) | 37 | 37 | 0 | 0 | 4665 ms |
| `backend/tests/integration/bookings.me.test.ts` | Integration (DB / API) | 19 | 19 | 0 | 0 | 2909 ms |
| `backend/tests/integration/database.test.ts` | Integration (DB / API) | 2 | 2 | 0 | 0 | 156 ms |
| `backend/tests/integration/eventRepository.addSeats.test.ts` | Integration (DB / API) | 6 | 6 | 0 | 0 | 271 ms |
| `backend/tests/integration/eventRepository.test.ts` | Integration (DB / API) | 3 | 3 | 0 | 0 | 210 ms |
| `backend/tests/integration/events.addSeats.capacity.test.ts` | Integration (Concurrency / Capacity) | 15 | 15 | 0 | 0 | 10703 ms |
| `backend/tests/integration/events.addSeats.concurrency.test.ts` | Integration (Concurrency / Capacity) | 10 | 10 | 0 | 0 | 5475 ms |
| `backend/tests/integration/events.addSeats.test.ts` | Integration (DB / API) | 31 | 31 | 0 | 0 | 4502 ms |
| `backend/tests/integration/events.create.test.ts` | Integration (DB / API) | 8 | 8 | 0 | 0 | 1235 ms |
| `backend/tests/integration/events.delete.test.ts` | Integration (DB / API) | 9 | 9 | 0 | 0 | 1726 ms |
| `backend/tests/integration/events.list.test.ts` | Integration (DB / API) | 12 | 12 | 0 | 0 | 1680 ms |
| `backend/tests/integration/events.search.test.ts` | Integration (DB / API) | 32 | 32 | 0 | 0 | 4192 ms |
| `backend/tests/integration/events.update.test.ts` | Integration (DB / API) | 9 | 9 | 0 | 0 | 1597 ms |
| `backend/tests/integration/health.test.ts` | Integration (DB / API) | 1 | 1 | 0 | 0 | 304 ms |
| `backend/tests/integration/seedAdmin.integration.test.ts` | Integration (DB / API) | 1 | 1 | 0 | 0 | 608 ms |
| `backend/tests/unit/authenticate.test.ts` | Unit | 9 | 9 | 0 | 0 | 197 ms |
| `backend/tests/unit/authService.login.test.ts` | Unit | 3 | 3 | 0 | 0 | 836 ms |
| `backend/tests/unit/authService.test.ts` | Unit | 3 | 3 | 0 | 0 | 458 ms |
| `backend/tests/unit/bookingService.cancel.test.ts` | Unit | 12 | 12 | 0 | 0 | 136 ms |
| `backend/tests/unit/bookingService.list.test.ts` | Unit | 4 | 4 | 0 | 0 | 53 ms |
| `backend/tests/unit/bookingService.test.ts` | Unit | 11 | 11 | 0 | 0 | 86 ms |
| `backend/tests/unit/databaseGuard.test.ts` | Unit | 3 | 3 | 0 | 0 | 56 ms |
| `backend/tests/unit/eventService.addSeats.test.ts` | Unit | 14 | 14 | 0 | 0 | 71 ms |
| `backend/tests/unit/eventService.create.test.ts` | Unit | 39 | 39 | 0 | 0 | 195 ms |
| `backend/tests/unit/eventService.delete.test.ts` | Unit | 3 | 3 | 0 | 0 | 52 ms |
| `backend/tests/unit/eventService.list.test.ts` | Unit | 4 | 4 | 0 | 0 | 78 ms |
| `backend/tests/unit/eventService.search.test.ts` | Unit | 3 | 3 | 0 | 0 | 68 ms |
| `backend/tests/unit/eventService.update.test.ts` | Unit | 13 | 13 | 0 | 0 | 64 ms |
| `backend/tests/unit/parseEventSearchCriteria.test.ts` | Unit | 25 | 25 | 0 | 0 | 73 ms |
| `backend/tests/unit/parseSeatCount.test.ts` | Unit | 15 | 15 | 0 | 0 | 65 ms |
| `backend/tests/unit/parseTicketCount.test.ts` | Unit | 16 | 16 | 0 | 0 | 104 ms |
| `backend/tests/unit/passwordService.test.ts` | Unit | 4 | 4 | 0 | 0 | 707 ms |
| `backend/tests/unit/requireAdmin.test.ts` | Unit | 3 | 3 | 0 | 0 | 58 ms |
| `backend/tests/unit/seedAdmin.test.ts` | Unit | 8 | 8 | 0 | 0 | 715 ms |
| `backend/tests/unit/tokenService.expiry.test.ts` | Unit | 1 | 1 | 0 | 0 | 157 ms |
| `backend/tests/unit/tokenService.test.ts` | Unit | 5 | 5 | 0 | 0 | 175 ms |

## Individual Test Cases (492)

### `backend/tests/integration/auth.login.test.ts` (12/12 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-001 | POST /api/auth/login › returns 200 with a token string and user details for valid credentials | returns 200 with a token string and user details for valid credentials | PASS | 265 ms |
| BE-002 | POST /api/auth/login › never includes password or passwordHash in the login response | never includes password or passwordHash in the login response | PASS | 201 ms |
| BE-003 | POST /api/auth/login › issues a JWT verifiable with JWT_SECRET containing sub as user id and role | issues a JWT verifiable with JWT_SECRET containing sub as user id and role | PASS | 188 ms |
| BE-004 | POST /api/auth/login › sets token expiration to 3600 seconds after issuance by default | sets token expiration to 3600 seconds after issuance by default | PASS | 193 ms |
| BE-005 | POST /api/auth/login › logs in when email has different letter case and surrounding spaces | logs in when email has different letter case and surrounding spaces | PASS | 178 ms |
| BE-006 | POST /api/auth/login › returns 401 with code INVALID_CREDENTIALS for a wrong password | returns 401 with code INVALID_CREDENTIALS for a wrong password | PASS | 196 ms |
| BE-007 | POST /api/auth/login › returns 401 with code INVALID_CREDENTIALS for an unknown email | returns 401 with code INVALID_CREDENTIALS for an unknown email | PASS | 97 ms |
| BE-008 | POST /api/auth/login › returns an identical response body for a wrong password and an unknown email | returns an identical response body for a wrong password and an unknown email | PASS | 334 ms |
| BE-009 | POST /api/auth/login › returns 400 with code VALIDATION_ERROR when email is missing | returns 400 with code VALIDATION_ERROR when email is missing | PASS | 17 ms |
| BE-010 | POST /api/auth/login › returns 400 with code VALIDATION_ERROR when password is missing | returns 400 with code VALIDATION_ERROR when password is missing | PASS | 16 ms |
| BE-011 | POST /api/auth/login › returns 400 with code VALIDATION_ERROR when email is not a string | returns 400 with code VALIDATION_ERROR when email is not a string | PASS | 16 ms |
| BE-012 | POST /api/auth/login › returns 400 with code VALIDATION_ERROR when password is not a string | returns 400 with code VALIDATION_ERROR when password is not a string | PASS | 18 ms |

### `backend/tests/integration/auth.middleware.test.ts` (8/8 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-013 | Auth middleware integration › GET /protected returns 200 with a valid user token | GET /protected returns 200 with a valid user token | PASS | 242 ms |
| BE-014 | Auth middleware integration › GET /protected returns 401 with code UNAUTHENTICATED when no token is sent | GET /protected returns 401 with code UNAUTHENTICATED when no token is sent | PASS | 10 ms |
| BE-015 | Auth middleware integration › GET /protected returns 401 with code TOKEN_EXPIRED for an expired token | GET /protected returns 401 with code TOKEN_EXPIRED for an expired token | PASS | 10 ms |
| BE-016 | Auth middleware integration › GET /protected returns 401 with code INVALID_TOKEN for a tampered token | GET /protected returns 401 with code INVALID_TOKEN for a tampered token | PASS | 190 ms |
| BE-017 | Auth middleware integration › GET /admin-only returns 200 for an admin token | GET /admin-only returns 200 for an admin token | PASS | 195 ms |
| BE-018 | Auth middleware integration › GET /admin-only returns 403 with code FORBIDDEN for a user token | GET /admin-only returns 403 with code FORBIDDEN for a user token | PASS | 189 ms |
| BE-019 | Auth middleware integration › GET /admin-only returns 401 with code UNAUTHENTICATED when no token is sent | GET /admin-only returns 401 with code UNAUTHENTICATED when no token is sent | PASS | 15 ms |
| BE-020 | Auth middleware integration › returns { error: { code, message } } without the token on 401 and 403 responses | returns { error: { code, message } } without the token on 401 and 403 responses | PASS | 224 ms |

### `backend/tests/integration/auth.register.test.ts` (12/12 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-021 | POST /api/auth/register › returns 201 and a user with id, name, email, and role for valid input | returns 201 and a user with id, name, email, and role for valid input | PASS | 158 ms |
| BE-022 | POST /api/auth/register › never includes password or passwordHash in the registration response | never includes password or passwordHash in the registration response | PASS | 116 ms |
| BE-023 | POST /api/auth/register › assigns role USER even when the request body specifies role ADMIN | assigns role USER even when the request body specifies role ADMIN | PASS | 100 ms |
| BE-024 | POST /api/auth/register › stores the password as a bcrypt hash rather than plain text | stores the password as a bcrypt hash rather than plain text | PASS | 193 ms |
| BE-025 | POST /api/auth/register › trims and lowercases the email before storing it | trims and lowercases the email before storing it | PASS | 97 ms |
| BE-026 | POST /api/auth/register › returns 409 with code EMAIL_ALREADY_REGISTERED for a duplicate email | returns 409 with code EMAIL_ALREADY_REGISTERED for a duplicate email | PASS | 102 ms |
| BE-027 | POST /api/auth/register › treats duplicate emails as case-insensitive | treats duplicate emails as case-insensitive | PASS | 103 ms |
| BE-028 | POST /api/auth/register › returns 400 with code VALIDATION_ERROR for an invalid email | returns 400 with code VALIDATION_ERROR for an invalid email | PASS | 12 ms |
| BE-029 | POST /api/auth/register › returns 400 with code VALIDATION_ERROR when password is shorter than 8 characters | returns 400 with code VALIDATION_ERROR when password is shorter than 8 characters | PASS | 8 ms |
| BE-030 | POST /api/auth/register › returns 400 with code VALIDATION_ERROR when name is missing | returns 400 with code VALIDATION_ERROR when name is missing | PASS | 11 ms |
| BE-031 | POST /api/auth/register › returns 400 with code VALIDATION_ERROR for an empty request body | returns 400 with code VALIDATION_ERROR for an empty request body | PASS | 11 ms |
| BE-032 | POST /api/auth/register › creates no user row when registration is rejected | creates no user row when registration is rejected | PASS | 21 ms |

### `backend/tests/integration/bookingRepository.cancel.test.ts` (6/6 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-033 | PrismaBookingRepository.cancelConfirmedBooking › returns cancelled, sets CANCELLED and cancelledAt, and increases event seats | returns cancelled, sets CANCELLED and cancelledAt, and increases event seats | PASS | 164 ms |
| BE-034 | PrismaBookingRepository.cancelConfirmedBooking › returns booking_not_found and changes nothing when owned by another user | returns booking_not_found and changes nothing when owned by another user | PASS | 201 ms |
| BE-035 | PrismaBookingRepository.cancelConfirmedBooking › returns booking_not_found for an unknown booking id | returns booking_not_found for an unknown booking id | PASS | 119 ms |
| BE-036 | PrismaBookingRepository.cancelConfirmedBooking › returns already_cancelled and does not change seats again for a cancelled booking | returns already_cancelled and does not change seats again for a cancelled booking | PASS | 127 ms |
| BE-037 | PrismaBookingRepository.cancelConfirmedBooking › returns event_started with booking still CONFIRMED and seats unchanged when startsAt equals now | returns event_started with booking still CONFIRMED and seats unchanged when startsAt equals now | PASS | 142 ms |
| BE-038 | PrismaBookingRepository.cancelConfirmedBooking › cancels a booking for a soft-deleted unstarted event and restores seats on that row | cancels a booking for a soft-deleted unstarted event and restores seats on that row | PASS | 152 ms |

### `backend/tests/integration/bookingRepository.list.test.ts` (5/5 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-039 | PrismaBookingRepository.findByUserId › returns only the specified user bookings | returns only the specified user bookings | PASS | 362 ms |
| BE-040 | PrismaBookingRepository.findByUserId › orders bookings by bookedAt descending | orders bookings by bookedAt descending | PASS | 141 ms |
| BE-041 | PrismaBookingRepository.findByUserId › orders bookings with the same bookedAt by id descending | orders bookings with the same bookedAt by id descending | PASS | 116 ms |
| BE-042 | PrismaBookingRepository.findByUserId › includes bookings of a soft-deleted event with the event summary | includes bookings of a soft-deleted event with the event summary | PASS | 148 ms |
| BE-043 | PrismaBookingRepository.findByUserId › includes cancelled bookings | includes cancelled bookings | PASS | 121 ms |

### `backend/tests/integration/bookingRepository.test.ts` (3/3 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-044 | PrismaBookingRepository.createConfirmedBooking › returns booked, decreases seatsAvailable by tickets, and stores one CONFIRMED booking | returns booked, decreases seatsAvailable by tickets, and stores one CONFIRMED booking | PASS | 202 ms |
| BE-045 | PrismaBookingRepository.createConfirmedBooking › rolls back seat decrease when booking insert fails (non-existent userId) | rolls back seat decrease when booking insert fails (non-existent userId) | PASS | 97 ms |
| BE-046 | PrismaBookingRepository.createConfirmedBooking › returns event_started when event startsAt equals now | returns event_started when event startsAt equals now | PASS | 117 ms |

### `backend/tests/integration/bookings.cancel.concurrency.test.ts` (15/15 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-047 | POST /api/bookings/:id/cancel concurrency › round 1: restores seats only once when 10 parallel cancel requests hit one confirmed booking | round 1: restores seats only once when 10 parallel cancel requests hit one confirmed booking | PASS | 600 ms |
| BE-048 | POST /api/bookings/:id/cancel concurrency › round 2: restores seats only once when 10 parallel cancel requests hit one confirmed booking | round 2: restores seats only once when 10 parallel cancel requests hit one confirmed booking | PASS | 400 ms |
| BE-049 | POST /api/bookings/:id/cancel concurrency › round 3: restores seats only once when 10 parallel cancel requests hit one confirmed booking | round 3: restores seats only once when 10 parallel cancel requests hit one confirmed booking | PASS | 354 ms |
| BE-050 | POST /api/bookings/:id/cancel concurrency › round 4: restores seats only once when 10 parallel cancel requests hit one confirmed booking | round 4: restores seats only once when 10 parallel cancel requests hit one confirmed booking | PASS | 382 ms |
| BE-051 | POST /api/bookings/:id/cancel concurrency › round 5: restores seats only once when 10 parallel cancel requests hit one confirmed booking | round 5: restores seats only once when 10 parallel cancel requests hit one confirmed booking | PASS | 336 ms |
| BE-052 | POST /api/bookings/:id/cancel concurrency › round 1: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | round 1: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | PASS | 1201 ms |
| BE-053 | POST /api/bookings/:id/cancel concurrency › round 2: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | round 2: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | PASS | 1027 ms |
| BE-054 | POST /api/bookings/:id/cancel concurrency › round 3: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | round 3: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | PASS | 983 ms |
| BE-055 | POST /api/bookings/:id/cancel concurrency › round 4: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | round 4: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | PASS | 967 ms |
| BE-056 | POST /api/bookings/:id/cancel concurrency › round 5: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | round 5: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings | PASS | 954 ms |
| BE-057 | POST /api/bookings/:id/cancel concurrency › round 1: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | round 1: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | PASS | 317 ms |
| BE-058 | POST /api/bookings/:id/cancel concurrency › round 2: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | round 2: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | PASS | 356 ms |
| BE-059 | POST /api/bookings/:id/cancel concurrency › round 3: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | round 3: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | PASS | 282 ms |
| BE-060 | POST /api/bookings/:id/cancel concurrency › round 4: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | round 4: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | PASS | 229 ms |
| BE-061 | POST /api/bookings/:id/cancel concurrency › round 5: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | round 5: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first | PASS | 234 ms |

### `backend/tests/integration/bookings.cancel.test.ts` (26/26 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-062 | POST /api/bookings/:id/cancel › returns 200 with cancelled booking and nested event details for the owner | returns 200 with cancelled booking and nested event details for the owner | PASS | 248 ms |
| BE-063 | POST /api/bookings/:id/cancel › never includes userId in the cancel response | never includes userId in the cancel response | PASS | 155 ms |
| BE-064 | POST /api/bookings/:id/cancel › keeps totalPriceCents unchanged after cancelling | keeps totalPriceCents unchanged after cancelling | PASS | 163 ms |
| BE-065 | POST /api/bookings/:id/cancel › increases event seatsAvailable by the booking tickets | increases event seatsAvailable by the booking tickets | PASS | 127 ms |
| BE-066 | POST /api/bookings/:id/cancel › updates stored booking status to CANCELLED and sets cancelledAt | updates stored booking status to CANCELLED and sets cancelledAt | PASS | 114 ms |
| BE-067 | POST /api/bookings/:id/cancel › restores event seats to their original value after booking 3 tickets and cancelling | restores event seats to their original value after booking 3 tickets and cancelling | PASS | 130 ms |
| BE-068 | POST /api/bookings/:id/cancel › returns 409 BOOKING_ALREADY_CANCELLED on second cancel without increasing seats twice | returns 409 BOOKING_ALREADY_CANCELLED on second cancel without increasing seats twice | PASS | 124 ms |
| BE-069 | POST /api/bookings/:id/cancel › returns 404 BOOKING_NOT_FOUND for another user booking without changing booking or seats | returns 404 BOOKING_NOT_FOUND for another user booking without changing booking or seats | PASS | 197 ms |
| BE-070 | POST /api/bookings/:id/cancel › returns 404 BOOKING_NOT_FOUND when an admin tries to cancel another user booking | returns 404 BOOKING_NOT_FOUND when an admin tries to cancel another user booking | PASS | 202 ms |
| BE-071 | POST /api/bookings/:id/cancel › allows an admin to cancel their own booking | allows an admin to cancel their own booking | PASS | 164 ms |
| BE-072 | POST /api/bookings/:id/cancel › returns 404 BOOKING_NOT_FOUND for an unknown booking id | returns 404 BOOKING_NOT_FOUND for an unknown booking id | PASS | 127 ms |
| BE-073 | POST /api/bookings/:id/cancel › returns 400 VALIDATION_ERROR for invalid booking id "abc" | returns 400 VALIDATION_ERROR for invalid booking id "abc" | PASS | 111 ms |
| BE-074 | POST /api/bookings/:id/cancel › returns 400 VALIDATION_ERROR for invalid booking id "0" | returns 400 VALIDATION_ERROR for invalid booking id "0" | PASS | 124 ms |
| BE-075 | POST /api/bookings/:id/cancel › returns 400 VALIDATION_ERROR for invalid booking id "-1" | returns 400 VALIDATION_ERROR for invalid booking id "-1" | PASS | 118 ms |
| BE-076 | POST /api/bookings/:id/cancel › returns 409 EVENT_STARTED when event has already started without changing booking or seats | returns 409 EVENT_STARTED when event has already started without changing booking or seats | PASS | 162 ms |
| BE-077 | POST /api/bookings/:id/cancel › returns 409 EVENT_STARTED when event startsAt equals clock now | returns 409 EVENT_STARTED when event startsAt equals clock now | PASS | 176 ms |
| BE-078 | POST /api/bookings/:id/cancel › returns 200 when event startsAt is one millisecond after clock now | returns 200 when event startsAt is one millisecond after clock now | PASS | 119 ms |
| BE-079 | POST /api/bookings/:id/cancel › returns 409 BOOKING_ALREADY_CANCELLED rather than EVENT_STARTED for an already cancelled booking on a started event | returns 409 BOOKING_ALREADY_CANCELLED rather than EVENT_STARTED for an already cancelled booking on a started event | PASS | 165 ms |
| BE-080 | POST /api/bookings/:id/cancel › returns 404 BOOKING_NOT_FOUND rather than 409 for another user booking on a started event | returns 404 BOOKING_NOT_FOUND rather than 409 for another user booking on a started event | PASS | 235 ms |
| BE-081 | POST /api/bookings/:id/cancel › returns 401 UNAUTHENTICATED when no token is provided | returns 401 UNAUTHENTICATED when no token is provided | PASS | 13 ms |
| BE-082 | POST /api/bookings/:id/cancel › returns 401 TOKEN_EXPIRED for an expired token | returns 401 TOKEN_EXPIRED for an expired token | PASS | 10 ms |
| BE-083 | POST /api/bookings/:id/cancel › does not change other bookings or other events seats when cancelling | does not change other bookings or other events seats when cancelling | PASS | 116 ms |
| BE-084 | POST /api/bookings/:id/cancel › cancels a booking for a soft-deleted unstarted event and restores seats on that row | cancels a booking for a soft-deleted unstarted event and restores seats on that row | PASS | 115 ms |
| BE-085 | POST /api/bookings/:id/cancel › allows seats released by cancellation to be booked again via POST /api/events/:id/book | allows seats released by cancellation to be booked again via POST /api/events/:id/book | PASS | 224 ms |
| BE-086 | POST /api/bookings/:id/cancel › ignores extra fields in request body (userId, status, tickets) | ignores extra fields in request body (userId, status, tickets) | PASS | 194 ms |
| BE-087 | POST /api/bookings/:id/cancel › succeeds when request body is empty or missing | succeeds when request body is empty or missing | PASS | 113 ms |

### `backend/tests/integration/bookings.concurrency.test.ts` (12/12 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-088 | POST /api/events/:id/book concurrency › round 1: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | round 1: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | PASS | 825 ms |
| BE-089 | POST /api/events/:id/book concurrency › round 2: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | round 2: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | PASS | 752 ms |
| BE-090 | POST /api/events/:id/book concurrency › round 3: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | round 3: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | PASS | 720 ms |
| BE-091 | POST /api/events/:id/book concurrency › round 4: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | round 4: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | PASS | 721 ms |
| BE-092 | POST /api/events/:id/book concurrency › round 5: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | round 5: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats | PASS | 722 ms |
| BE-093 | POST /api/events/:id/book concurrency › round 1: maintains seat invariant across mixed parallel ticket requests for 10 seats | round 1: maintains seat invariant across mixed parallel ticket requests for 10 seats | PASS | 659 ms |
| BE-094 | POST /api/events/:id/book concurrency › round 2: maintains seat invariant across mixed parallel ticket requests for 10 seats | round 2: maintains seat invariant across mixed parallel ticket requests for 10 seats | PASS | 580 ms |
| BE-095 | POST /api/events/:id/book concurrency › round 3: maintains seat invariant across mixed parallel ticket requests for 10 seats | round 3: maintains seat invariant across mixed parallel ticket requests for 10 seats | PASS | 603 ms |
| BE-096 | POST /api/events/:id/book concurrency › round 4: maintains seat invariant across mixed parallel ticket requests for 10 seats | round 4: maintains seat invariant across mixed parallel ticket requests for 10 seats | PASS | 591 ms |
| BE-097 | POST /api/events/:id/book concurrency › round 5: maintains seat invariant across mixed parallel ticket requests for 10 seats | round 5: maintains seat invariant across mixed parallel ticket requests for 10 seats | PASS | 505 ms |
| BE-098 | POST /api/events/:id/book concurrency › allows only one 201 and one 409 when the same user sends 2 parallel requests for the last seat | allows only one 201 and one 409 when the same user sends 2 parallel requests for the last seat | PASS | 119 ms |
| BE-099 | POST /api/events/:id/book concurrency › stores totalPriceCents equal to price times tickets for every concurrent booking | stores totalPriceCents equal to price times tickets for every concurrent booking | PASS | 652 ms |

### `backend/tests/integration/bookings.create.test.ts` (37/37 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-100 | POST /api/events/:id/book › returns 201 with booking and nested event details and bookedAt equal to clock now | returns 201 with booking and nested event details and bookedAt equal to clock now | PASS | 190 ms |
| BE-101 | POST /api/events/:id/book › never includes userId in the booking response | never includes userId in the booking response | PASS | 113 ms |
| BE-102 | POST /api/events/:id/book › computes totalPriceCents as event priceCents times tickets | computes totalPriceCents as event priceCents times tickets | PASS | 155 ms |
| BE-103 | POST /api/events/:id/book › decreases event seatsAvailable by the booked tickets | decreases event seatsAvailable by the booked tickets | PASS | 138 ms |
| BE-104 | POST /api/events/:id/book › stores booking with token userId, eventId, tickets, totalPriceCents, CONFIRMED, and cancelledAt null | stores booking with token userId, eventId, tickets, totalPriceCents, CONFIRMED, and cancelledAt null | PASS | 160 ms |
| BE-105 | POST /api/events/:id/book › does not change stored booking totalPriceCents when event price changes later | does not change stored booking totalPriceCents when event price changes later | PASS | 157 ms |
| BE-106 | POST /api/events/:id/book › succeeds when booking all remaining seats leaving 0 seats | succeeds when booking all remaining seats leaving 0 seats | PASS | 107 ms |
| BE-107 | POST /api/events/:id/book › returns 409 INSUFFICIENT_SEATS when tickets exceed seatsAvailable without changing seats or creating booking | returns 409 INSUFFICIENT_SEATS when tickets exceed seatsAvailable without changing seats or creating booking | PASS | 109 ms |
| BE-108 | POST /api/events/:id/book › returns 409 INSUFFICIENT_SEATS for a sold-out event | returns 409 INSUFFICIENT_SEATS for a sold-out event | PASS | 118 ms |
| BE-109 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid ticket count (zero) without changing seats or creating booking | returns 400 VALIDATION_ERROR for invalid ticket count (zero) without changing seats or creating booking | PASS | 114 ms |
| BE-110 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid ticket count (negative) without changing seats or creating booking | returns 400 VALIDATION_ERROR for invalid ticket count (negative) without changing seats or creating booking | PASS | 102 ms |
| BE-111 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid ticket count (decimal) without changing seats or creating booking | returns 400 VALIDATION_ERROR for invalid ticket count (decimal) without changing seats or creating booking | PASS | 100 ms |
| BE-112 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid ticket count (string) without changing seats or creating booking | returns 400 VALIDATION_ERROR for invalid ticket count (string) without changing seats or creating booking | PASS | 101 ms |
| BE-113 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid ticket count (null) without changing seats or creating booking | returns 400 VALIDATION_ERROR for invalid ticket count (null) without changing seats or creating booking | PASS | 100 ms |
| BE-114 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid ticket count (boolean) without changing seats or creating booking | returns 400 VALIDATION_ERROR for invalid ticket count (boolean) without changing seats or creating booking | PASS | 101 ms |
| BE-115 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid ticket count (array) without changing seats or creating booking | returns 400 VALIDATION_ERROR for invalid ticket count (array) without changing seats or creating booking | PASS | 110 ms |
| BE-116 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid ticket count (object) without changing seats or creating booking | returns 400 VALIDATION_ERROR for invalid ticket count (object) without changing seats or creating booking | PASS | 142 ms |
| BE-117 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR when request body is missing | returns 400 VALIDATION_ERROR when request body is missing | PASS | 139 ms |
| BE-118 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR when request body is empty | returns 400 VALIDATION_ERROR when request body is empty | PASS | 101 ms |
| BE-119 | POST /api/events/:id/book › returns 409 EVENT_STARTED for an event that started in the past without changing seats or creating booking | returns 409 EVENT_STARTED for an event that started in the past without changing seats or creating booking | PASS | 111 ms |
| BE-120 | POST /api/events/:id/book › returns 409 EVENT_STARTED when event startsAt equals clock now | returns 409 EVENT_STARTED when event startsAt equals clock now | PASS | 135 ms |
| BE-121 | POST /api/events/:id/book › returns 201 when event startsAt is one millisecond after clock now | returns 201 when event startsAt is one millisecond after clock now | PASS | 133 ms |
| BE-122 | POST /api/events/:id/book › returns EVENT_STARTED rather than INSUFFICIENT_SEATS for a started event with too many tickets | returns EVENT_STARTED rather than INSUFFICIENT_SEATS for a started event with too many tickets | PASS | 146 ms |
| BE-123 | POST /api/events/:id/book › returns 404 EVENT_NOT_FOUND for an unknown event | returns 404 EVENT_NOT_FOUND for an unknown event | PASS | 135 ms |
| BE-124 | POST /api/events/:id/book › returns 404 EVENT_NOT_FOUND for a soft-deleted event | returns 404 EVENT_NOT_FOUND for a soft-deleted event | PASS | 131 ms |
| BE-125 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid event id "abc" | returns 400 VALIDATION_ERROR for invalid event id "abc" | PASS | 119 ms |
| BE-126 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid event id "0" | returns 400 VALIDATION_ERROR for invalid event id "0" | PASS | 114 ms |
| BE-127 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR for invalid event id "-1" | returns 400 VALIDATION_ERROR for invalid event id "-1" | PASS | 98 ms |
| BE-128 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR rather than 404 when tickets are invalid on an unknown event | returns 400 VALIDATION_ERROR rather than 404 when tickets are invalid on an unknown event | PASS | 94 ms |
| BE-129 | POST /api/events/:id/book › ignores userId, status, totalPriceCents, and extra fields in request body | ignores userId, status, totalPriceCents, and extra fields in request body | PASS | 206 ms |
| BE-130 | POST /api/events/:id/book › allows the same user to book the same event twice creating two bookings | allows the same user to book the same event twice creating two bookings | PASS | 137 ms |
| BE-131 | POST /api/events/:id/book › allows an ADMIN token to book tickets | allows an ADMIN token to book tickets | PASS | 110 ms |
| BE-132 | POST /api/events/:id/book › returns 401 UNAUTHENTICATED when no token is provided | returns 401 UNAUTHENTICATED when no token is provided | PASS | 13 ms |
| BE-133 | POST /api/events/:id/book › returns 401 TOKEN_EXPIRED for an expired token | returns 401 TOKEN_EXPIRED for an expired token | PASS | 12 ms |
| BE-134 | POST /api/events/:id/book › books an event priced at 0 with totalPriceCents 0 | books an event priced at 0 with totalPriceCents 0 | PASS | 104 ms |
| BE-135 | POST /api/events/:id/book › returns 400 VALIDATION_ERROR when total exceeds 2147483647 without changing seats or creating booking | returns 400 VALIDATION_ERROR when total exceeds 2147483647 without changing seats or creating booking | PASS | 113 ms |
| BE-136 | POST /api/events/:id/book › does not modify existing bookings or other events seats when a booking fails | does not modify existing bookings or other events seats when a booking fails | PASS | 111 ms |

### `backend/tests/integration/bookings.me.test.ts` (19/19 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-137 | GET /api/bookings/me › returns 200 with { bookings: [...] } for an authenticated user | returns 200 with { bookings: [...] } for an authenticated user | PASS | 172 ms |
| BE-138 | GET /api/bookings/me › returns { bookings: [] } when the user has no bookings | returns { bookings: [] } when the user has no bookings | PASS | 123 ms |
| BE-139 | GET /api/bookings/me › returns all booking fields and event summary with cancelledAt null while confirmed | returns all booking fields and event summary with cancelledAt null while confirmed | PASS | 115 ms |
| BE-140 | GET /api/bookings/me › never includes userId anywhere in the response | never includes userId anywhere in the response | PASS | 122 ms |
| BE-141 | GET /api/bookings/me › omits priceCents, seatsAvailable, and deletedAt from the nested event summary | omits priceCents, seatsAvailable, and deletedAt from the nested event summary | PASS | 113 ms |
| BE-142 | GET /api/bookings/me › returns only the caller own bookings and never another user bookings | returns only the caller own bookings and never another user bookings | PASS | 231 ms |
| BE-143 | GET /api/bookings/me › returns only the admin own bookings when called with an ADMIN token | returns only the admin own bookings when called with an ADMIN token | PASS | 263 ms |
| BE-144 | GET /api/bookings/me › sorts bookings newest first by bookedAt descending | sorts bookings newest first by bookedAt descending | PASS | 145 ms |
| BE-145 | GET /api/bookings/me › orders bookings with the same bookedAt by id descending | orders bookings with the same bookedAt by id descending | PASS | 130 ms |
| BE-146 | GET /api/bookings/me › returns both CONFIRMED and CANCELLED bookings with cancelledAt ISO string on cancelled | returns both CONFIRMED and CANCELLED bookings with cancelledAt ISO string on cancelled | PASS | 128 ms |
| BE-147 | GET /api/bookings/me › keeps totalPriceCents on a cancelled booking | keeps totalPriceCents on a cancelled booking | PASS | 114 ms |
| BE-148 | GET /api/bookings/me › lists a booking of a soft-deleted event with its event details | lists a booking of a soft-deleted event with its event details | PASS | 155 ms |
| BE-149 | GET /api/bookings/me › keeps the listed booking total unchanged when the event price changes after booking | keeps the listed booking total unchanged when the event price changes after booking | PASS | 123 ms |
| BE-150 | GET /api/bookings/me › reflects a booking created via POST /api/events/:id/book and updated to CANCELLED after POST /api/bookings/:id/cancel | reflects a booking created via POST /api/events/:id/book and updated to CANCELLED after POST /api/bookings/:id/cancel | PASS | 158 ms |
| BE-151 | GET /api/bookings/me › returns all 30 bookings without pagination | returns all 30 bookings without pagination | PASS | 215 ms |
| BE-152 | GET /api/bookings/me › ignores query parameters and returns 200 | ignores query parameters and returns 200 | PASS | 150 ms |
| BE-153 | GET /api/bookings/me › returns 401 UNAUTHENTICATED when no token is provided | returns 401 UNAUTHENTICATED when no token is provided | PASS | 15 ms |
| BE-154 | GET /api/bookings/me › returns 401 TOKEN_EXPIRED for an expired token | returns 401 TOKEN_EXPIRED for an expired token | PASS | 9 ms |
| BE-155 | GET /api/bookings/me › does not treat /api/bookings/me as a booking id | does not treat /api/bookings/me as a booking id | PASS | 108 ms |

### `backend/tests/integration/database.test.ts` (2/2 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-156 | Database connectivity › executes a SELECT 1 raw query against the test database | executes a SELECT 1 raw query against the test database | PASS | 51 ms |
| BE-157 | Database connectivity › connects to the database named in TEST_DATABASE_URL rather than DATABASE_URL | connects to the database named in TEST_DATABASE_URL rather than DATABASE_URL | PASS | 4 ms |

### `backend/tests/integration/eventRepository.addSeats.test.ts` (6/6 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-158 | PrismaEventRepository.addSeats › returns added and increases seatsAvailable by the requested seats | returns added and increases seatsAvailable by the requested seats | PASS | 62 ms |
| BE-159 | PrismaEventRepository.addSeats › returns event_not_found and leaves a soft-deleted event unchanged | returns event_not_found and leaves a soft-deleted event unchanged | PASS | 29 ms |
| BE-160 | PrismaEventRepository.addSeats › returns event_not_found for an unknown event id | returns event_not_found for an unknown event id | PASS | 19 ms |
| BE-161 | PrismaEventRepository.addSeats › returns event_started and leaves seats unchanged when startsAt equals now | returns event_started and leaves seats unchanged when startsAt equals now | PASS | 20 ms |
| BE-162 | PrismaEventRepository.addSeats › returns seat_limit_exceeded and leaves seats unchanged when total would exceed 2147483647 | returns seat_limit_exceeded and leaves seats unchanged when total would exceed 2147483647 | PASS | 19 ms |
| BE-163 | PrismaEventRepository.addSeats › returns added when the resulting seats equal exactly 2147483647 | returns added when the resulting seats equal exactly 2147483647 | PASS | 22 ms |

### `backend/tests/integration/eventRepository.test.ts` (3/3 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-164 | PrismaEventRepository soft delete › findById returns null for a soft-deleted event | findById returns null for a soft-deleted event | PASS | 63 ms |
| BE-165 | PrismaEventRepository soft delete › keeps the soft-deleted row in the Event table with all fields and deletedAt set | keeps the soft-deleted row in the Event table with all fields and deletedAt set | PASS | 21 ms |
| BE-166 | PrismaEventRepository soft delete › throws DuplicateEventCodeError when creating an event with a soft-deleted event code | throws DuplicateEventCodeError when creating an event with a soft-deleted event code | PASS | 33 ms |

### `backend/tests/integration/events.addSeats.capacity.test.ts` (15/15 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-167 | POST /api/events/:id/add-seats capacity invariant › rejects add-seats that ignores outstanding confirmed bookings and preserves cancellation | rejects add-seats that ignores outstanding confirmed bookings and preserves cancellation | PASS | 1263 ms |
| BE-168 | POST /api/events/:id/add-seats capacity invariant › allows adding seats up to the exact valid total capacity and allows subsequent cancellation | allows adding seats up to the exact valid total capacity and allows subsequent cancellation | PASS | 438 ms |
| BE-169 | POST /api/events/:id/add-seats capacity invariant › rejects adding seats when total capacity is exceeded by one seat | rejects adding seats when total capacity is exceeded by one seat | PASS | 377 ms |
| BE-170 | POST /api/events/:id/add-seats capacity invariant › accounts for multiple outstanding confirmed bookings | accounts for multiple outstanding confirmed bookings | PASS | 571 ms |
| BE-171 | POST /api/events/:id/add-seats capacity invariant › does not count previously cancelled bookings toward confirmed ticket capacity | does not count previously cancelled bookings toward confirmed ticket capacity | PASS | 400 ms |
| BE-172 | POST /api/events/:id/add-seats capacity invariant › allows adding up to MAX_PG_INT32 for events without bookings | allows adding up to MAX_PG_INT32 for events without bookings | PASS | 195 ms |
| BE-173 | POST /api/events/:id/add-seats capacity invariant › round 1: preserves capacity invariant under concurrent add-seats requests near MAX_PG_INT32 | round 1: preserves capacity invariant under concurrent add-seats requests near MAX_PG_INT32 | PASS | 484 ms |
| BE-174 | POST /api/events/:id/add-seats capacity invariant › round 2: preserves capacity invariant under concurrent add-seats requests near MAX_PG_INT32 | round 2: preserves capacity invariant under concurrent add-seats requests near MAX_PG_INT32 | PASS | 435 ms |
| BE-175 | POST /api/events/:id/add-seats capacity invariant › round 3: preserves capacity invariant under concurrent add-seats requests near MAX_PG_INT32 | round 3: preserves capacity invariant under concurrent add-seats requests near MAX_PG_INT32 | PASS | 416 ms |
| BE-176 | POST /api/events/:id/add-seats capacity invariant › round 1: preserves capacity invariant and allows cancellation under concurrent add-seats and cancel requests | round 1: preserves capacity invariant and allows cancellation under concurrent add-seats and cancel requests | PASS | 430 ms |
| BE-177 | POST /api/events/:id/add-seats capacity invariant › round 2: preserves capacity invariant and allows cancellation under concurrent add-seats and cancel requests | round 2: preserves capacity invariant and allows cancellation under concurrent add-seats and cancel requests | PASS | 436 ms |
| BE-178 | POST /api/events/:id/add-seats capacity invariant › round 3: preserves capacity invariant and allows cancellation under concurrent add-seats and cancel requests | round 3: preserves capacity invariant and allows cancellation under concurrent add-seats and cancel requests | PASS | 457 ms |
| BE-179 | POST /api/events/:id/add-seats capacity invariant › round 1: preserves capacity invariant under concurrent booking and add-seats requests near MAX_PG_INT32 | round 1: preserves capacity invariant under concurrent booking and add-seats requests near MAX_PG_INT32 | PASS | 897 ms |
| BE-180 | POST /api/events/:id/add-seats capacity invariant › round 2: preserves capacity invariant under concurrent booking and add-seats requests near MAX_PG_INT32 | round 2: preserves capacity invariant under concurrent booking and add-seats requests near MAX_PG_INT32 | PASS | 867 ms |
| BE-181 | POST /api/events/:id/add-seats capacity invariant › round 3: preserves capacity invariant under concurrent booking and add-seats requests near MAX_PG_INT32 | round 3: preserves capacity invariant under concurrent booking and add-seats requests near MAX_PG_INT32 | PASS | 846 ms |

### `backend/tests/integration/events.addSeats.concurrency.test.ts` (10/10 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-182 | POST /api/events/:id/add-seats concurrency › round 1: applies 10 parallel add-seats requests of 5 each with no lost updates | round 1: applies 10 parallel add-seats requests of 5 each with no lost updates | PASS | 401 ms |
| BE-183 | POST /api/events/:id/add-seats concurrency › round 2: applies 10 parallel add-seats requests of 5 each with no lost updates | round 2: applies 10 parallel add-seats requests of 5 each with no lost updates | PASS | 296 ms |
| BE-184 | POST /api/events/:id/add-seats concurrency › round 3: applies 10 parallel add-seats requests of 5 each with no lost updates | round 3: applies 10 parallel add-seats requests of 5 each with no lost updates | PASS | 244 ms |
| BE-185 | POST /api/events/:id/add-seats concurrency › round 4: applies 10 parallel add-seats requests of 5 each with no lost updates | round 4: applies 10 parallel add-seats requests of 5 each with no lost updates | PASS | 295 ms |
| BE-186 | POST /api/events/:id/add-seats concurrency › round 5: applies 10 parallel add-seats requests of 5 each with no lost updates | round 5: applies 10 parallel add-seats requests of 5 each with no lost updates | PASS | 178 ms |
| BE-187 | POST /api/events/:id/add-seats concurrency › round 1: preserves seat conservation under parallel add-seats and booking requests | round 1: preserves seat conservation under parallel add-seats and booking requests | PASS | 642 ms |
| BE-188 | POST /api/events/:id/add-seats concurrency › round 2: preserves seat conservation under parallel add-seats and booking requests | round 2: preserves seat conservation under parallel add-seats and booking requests | PASS | 770 ms |
| BE-189 | POST /api/events/:id/add-seats concurrency › round 3: preserves seat conservation under parallel add-seats and booking requests | round 3: preserves seat conservation under parallel add-seats and booking requests | PASS | 868 ms |
| BE-190 | POST /api/events/:id/add-seats concurrency › round 4: preserves seat conservation under parallel add-seats and booking requests | round 4: preserves seat conservation under parallel add-seats and booking requests | PASS | 677 ms |
| BE-191 | POST /api/events/:id/add-seats concurrency › round 5: preserves seat conservation under parallel add-seats and booking requests | round 5: preserves seat conservation under parallel add-seats and booking requests | PASS | 819 ms |

### `backend/tests/integration/events.addSeats.test.ts` (31/31 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-192 | POST /api/events/:id/add-seats › returns 200 with public event fields and no deletedAt for an admin | returns 200 with public event fields and no deletedAt for an admin | PASS | 244 ms |
| BE-193 | POST /api/events/:id/add-seats › increases stored seatsAvailable in the database by the added seats | increases stored seatsAvailable in the database by the added seats | PASS | 127 ms |
| BE-194 | POST /api/events/:id/add-seats › leaves all other event fields unchanged | leaves all other event fields unchanged | PASS | 118 ms |
| BE-195 | POST /api/events/:id/add-seats › allows a sold-out event to be booked through POST /api/events/:id/book after adding seats | allows a sold-out event to be booked through POST /api/events/:id/book after adding seats | PASS | 268 ms |
| BE-196 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is zero | returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is zero | PASS | 156 ms |
| BE-197 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is negative integer | returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is negative integer | PASS | 154 ms |
| BE-198 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is decimal | returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is decimal | PASS | 155 ms |
| BE-199 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is numeric string | returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is numeric string | PASS | 133 ms |
| BE-200 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is null | returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is null | PASS | 102 ms |
| BE-201 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is boolean true | returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is boolean true | PASS | 100 ms |
| BE-202 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is empty array | returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is empty array | PASS | 107 ms |
| BE-203 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is empty object | returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is empty object | PASS | 101 ms |
| BE-204 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR for a missing body | returns 400 VALIDATION_ERROR for a missing body | PASS | 99 ms |
| BE-205 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR for an empty body | returns 400 VALIDATION_ERROR for an empty body | PASS | 100 ms |
| BE-206 | POST /api/events/:id/add-seats › returns 404 EVENT_NOT_FOUND for an unknown event id | returns 404 EVENT_NOT_FOUND for an unknown event id | PASS | 98 ms |
| BE-207 | POST /api/events/:id/add-seats › returns 404 EVENT_NOT_FOUND for a soft-deleted event | returns 404 EVENT_NOT_FOUND for a soft-deleted event | PASS | 104 ms |
| BE-208 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR for invalid event id "abc" | returns 400 VALIDATION_ERROR for invalid event id "abc" | PASS | 137 ms |
| BE-209 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR for invalid event id "0" | returns 400 VALIDATION_ERROR for invalid event id "0" | PASS | 144 ms |
| BE-210 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR for invalid event id "-1" | returns 400 VALIDATION_ERROR for invalid event id "-1" | PASS | 146 ms |
| BE-211 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR rather than 404 when seats are invalid on an unknown event | returns 400 VALIDATION_ERROR rather than 404 when seats are invalid on an unknown event | PASS | 145 ms |
| BE-212 | POST /api/events/:id/add-seats › returns 409 EVENT_STARTED and leaves seats unchanged for an event that has already started | returns 409 EVENT_STARTED and leaves seats unchanged for an event that has already started | PASS | 181 ms |
| BE-213 | POST /api/events/:id/add-seats › returns 409 EVENT_STARTED when startsAt equals now | returns 409 EVENT_STARTED when startsAt equals now | PASS | 133 ms |
| BE-214 | POST /api/events/:id/add-seats › returns 200 when startsAt is one millisecond after now | returns 200 when startsAt is one millisecond after now | PASS | 127 ms |
| BE-215 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR rather than 409 when a started event receives an invalid seat count | returns 400 VALIDATION_ERROR rather than 409 when a started event receives an invalid seat count | PASS | 148 ms |
| BE-216 | POST /api/events/:id/add-seats › returns 403 FORBIDDEN and leaves seats unchanged for a USER token | returns 403 FORBIDDEN and leaves seats unchanged for a USER token | PASS | 133 ms |
| BE-217 | POST /api/events/:id/add-seats › returns 403 FORBIDDEN rather than 400 when a USER token sends an invalid body | returns 403 FORBIDDEN rather than 400 when a USER token sends an invalid body | PASS | 135 ms |
| BE-218 | POST /api/events/:id/add-seats › returns 401 UNAUTHENTICATED when no token is provided | returns 401 UNAUTHENTICATED when no token is provided | PASS | 15 ms |
| BE-219 | POST /api/events/:id/add-seats › returns 401 TOKEN_EXPIRED for an expired token | returns 401 TOKEN_EXPIRED for an expired token | PASS | 106 ms |
| BE-220 | POST /api/events/:id/add-seats › ignores priceCents, seatsAvailable, and code in the request body | ignores priceCents, seatsAvailable, and code in the request body | PASS | 108 ms |
| BE-221 | POST /api/events/:id/add-seats › returns 400 VALIDATION_ERROR and leaves seats unchanged when result exceeds 2147483647 | returns 400 VALIDATION_ERROR and leaves seats unchanged when result exceeds 2147483647 | PASS | 105 ms |
| BE-222 | POST /api/events/:id/add-seats › does not change other events or existing booking totals | does not change other events or existing booking totals | PASS | 200 ms |

### `backend/tests/integration/events.create.test.ts` (8/8 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-223 | POST /api/events › allows an admin to create an event and returns 201 without deletedAt | allows an admin to create an event and returns 201 without deletedAt | PASS | 189 ms |
| BE-224 | POST /api/events › returns 401 UNAUTHENTICATED when no token is provided | returns 401 UNAUTHENTICATED when no token is provided | PASS | 13 ms |
| BE-225 | POST /api/events › returns 403 FORBIDDEN for a USER token and creates no row | returns 403 FORBIDDEN for a USER token and creates no row | PASS | 95 ms |
| BE-226 | POST /api/events › returns 409 DUPLICATE_EVENT_CODE for duplicate code even when case differs | returns 409 DUPLICATE_EVENT_CODE for duplicate code even when case differs | PASS | 125 ms |
| BE-227 | POST /api/events › returns 400 VALIDATION_ERROR for an invalid body and creates no row | returns 400 VALIDATION_ERROR for an invalid body and creates no row | PASS | 158 ms |
| BE-228 | POST /api/events › returns 400 VALIDATION_ERROR for an empty body | returns 400 VALIDATION_ERROR for an empty body | PASS | 98 ms |
| BE-229 | POST /api/events › ignores id and deletedAt in the request body | ignores id and deletedAt in the request body | PASS | 115 ms |
| BE-230 | POST /api/events › handles two simultaneous requests with the same code as one 201, one 409, and one row | handles two simultaneous requests with the same code as one 201, one 409, and one row | PASS | 125 ms |

### `backend/tests/integration/events.delete.test.ts` (9/9 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-231 | DELETE /api/events/:id › allows an admin to soft-delete an event and returns 204 with empty body | allows an admin to soft-delete an event and returns 204 with empty body | PASS | 174 ms |
| BE-232 | DELETE /api/events/:id › keeps the deleted event row in the database with deletedAt set | keeps the deleted event row in the database with deletedAt set | PASS | 167 ms |
| BE-233 | DELETE /api/events/:id › returns 404 EVENT_NOT_FOUND when deleting the same event twice | returns 404 EVENT_NOT_FOUND when deleting the same event twice | PASS | 121 ms |
| BE-234 | DELETE /api/events/:id › returns 404 EVENT_NOT_FOUND for an unknown id | returns 404 EVENT_NOT_FOUND for an unknown id | PASS | 122 ms |
| BE-235 | DELETE /api/events/:id › returns 400 VALIDATION_ERROR for a non-integer id | returns 400 VALIDATION_ERROR for a non-integer id | PASS | 110 ms |
| BE-236 | DELETE /api/events/:id › returns 404 EVENT_NOT_FOUND when calling PUT on a deleted event | returns 404 EVENT_NOT_FOUND when calling PUT on a deleted event | PASS | 124 ms |
| BE-237 | DELETE /api/events/:id › returns 409 DUPLICATE_EVENT_CODE when creating an event with a deleted event code | returns 409 DUPLICATE_EVENT_CODE when creating an event with a deleted event code | PASS | 137 ms |
| BE-238 | DELETE /api/events/:id › returns 401 UNAUTHENTICATED without a token and does not delete the event | returns 401 UNAUTHENTICATED without a token and does not delete the event | PASS | 160 ms |
| BE-239 | DELETE /api/events/:id › returns 403 FORBIDDEN for a USER token and does not delete the event | returns 403 FORBIDDEN for a USER token and does not delete the event | PASS | 250 ms |

### `backend/tests/integration/events.list.test.ts` (12/12 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-240 | GET /api/events › returns 200 with { events: [...] } for a USER token | returns 200 with { events: [...] } for a USER token | PASS | 173 ms |
| BE-241 | GET /api/events › returns 200 for an ADMIN token | returns 200 for an ADMIN token | PASS | 132 ms |
| BE-242 | GET /api/events › returns { events: [] } when the database has no events | returns { events: [] } when the database has no events | PASS | 103 ms |
| BE-243 | GET /api/events › returns all expected public fields with startsAt as an ISO UTC string | returns all expected public fields with startsAt as an ISO UTC string | PASS | 104 ms |
| BE-244 | GET /api/events › never includes deletedAt on any event in the response | never includes deletedAt on any event in the response | PASS | 118 ms |
| BE-245 | GET /api/events › sorts events by startsAt ascending | sorts events by startsAt ascending | PASS | 106 ms |
| BE-246 | GET /api/events › orders events with the same startsAt by id ascending | orders events with the same startsAt by id ascending | PASS | 110 ms |
| BE-247 | GET /api/events › excludes soft-deleted events | excludes soft-deleted events | PASS | 118 ms |
| BE-248 | GET /api/events › includes events that have already started | includes events that have already started | PASS | 120 ms |
| BE-249 | GET /api/events › includes sold-out events with seatsAvailable 0 | includes sold-out events with seatsAvailable 0 | PASS | 139 ms |
| BE-250 | GET /api/events › returns 401 UNAUTHENTICATED when no token is provided | returns 401 UNAUTHENTICATED when no token is provided | PASS | 12 ms |
| BE-251 | GET /api/events › returns 401 TOKEN_EXPIRED for an expired token | returns 401 TOKEN_EXPIRED for an expired token | PASS | 10 ms |

### `backend/tests/integration/events.search.test.ts` (32/32 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-252 | GET /api/events/search › matches event name ignoring letter case with q | matches event name ignoring letter case with q | PASS | 154 ms |
| BE-253 | GET /api/events/search › matches event venue with q | matches event venue with q | PASS | 131 ms |
| BE-254 | GET /api/events/search › matches part of a word with q | matches part of a word with q | PASS | 136 ms |
| BE-255 | GET /api/events/search › treats % literally when searching with q | treats % literally when searching with q | PASS | 141 ms |
| BE-256 | GET /api/events/search › returns all non-deleted events when q is blank | returns all non-deleted events when q is blank | PASS | 133 ms |
| BE-257 | GET /api/events/search › filters to the requested category only | filters to the requested category only | PASS | 130 ms |
| BE-258 | GET /api/events/search › ignores letter case when filtering by category | ignores letter case when filtering by category | PASS | 150 ms |
| BE-259 | GET /api/events/search › returns 400 VALIDATION_ERROR for an invalid category | returns 400 VALIDATION_ERROR for an invalid category | PASS | 122 ms |
| BE-260 | GET /api/events/search › includes an event starting exactly at from | includes an event starting exactly at from | PASS | 159 ms |
| BE-261 | GET /api/events/search › includes an event starting exactly at to | includes an event starting exactly at to | PASS | 107 ms |
| BE-262 | GET /api/events/search › excludes an event starting one millisecond before from | excludes an event starting one millisecond before from | PASS | 138 ms |
| BE-263 | GET /api/events/search › excludes an event starting one millisecond after to | excludes an event starting one millisecond after to | PASS | 121 ms |
| BE-264 | GET /api/events/search › filters with from alone without to | filters with from alone without to | PASS | 125 ms |
| BE-265 | GET /api/events/search › filters with to alone without from | filters with to alone without from | PASS | 129 ms |
| BE-266 | GET /api/events/search › includes events priced at minPrice and handles price 0 when minPrice is 0 | includes events priced at minPrice and handles price 0 when minPrice is 0 | PASS | 112 ms |
| BE-267 | GET /api/events/search › includes an event priced exactly at maxPrice | includes an event priced exactly at maxPrice | PASS | 107 ms |
| BE-268 | GET /api/events/search › returns only events within minPrice and maxPrice range | returns only events within minPrice and maxPrice range | PASS | 108 ms |
| BE-269 | GET /api/events/search › combines q, category, date range, and price range with AND | combines q, category, date range, and price range with AND | PASS | 134 ms |
| BE-270 | GET /api/events/search › returns 200 and { events: [] } when no events match | returns 200 and { events: [] } when no events match | PASS | 152 ms |
| BE-271 | GET /api/events/search › excludes soft-deleted events | excludes soft-deleted events | PASS | 174 ms |
| BE-272 | GET /api/events/search › includes events that have already started | includes events that have already started | PASS | 121 ms |
| BE-273 | GET /api/events/search › sorts results by startsAt ascending then id ascending | sorts results by startsAt ascending then id ascending | PASS | 125 ms |
| BE-274 | GET /api/events/search › ignores unknown query parameters and returns 200 | ignores unknown query parameters and returns 200 | PASS | 159 ms |
| BE-275 | GET /api/events/search › returns 400 VALIDATION_ERROR for invalid date | returns 400 VALIDATION_ERROR for invalid date | PASS | 111 ms |
| BE-276 | GET /api/events/search › returns 400 VALIDATION_ERROR for invalid price | returns 400 VALIDATION_ERROR for invalid price | PASS | 112 ms |
| BE-277 | GET /api/events/search › returns 400 VALIDATION_ERROR for minPrice above maxPrice | returns 400 VALIDATION_ERROR for minPrice above maxPrice | PASS | 101 ms |
| BE-278 | GET /api/events/search › returns 400 VALIDATION_ERROR for from after to | returns 400 VALIDATION_ERROR for from after to | PASS | 104 ms |
| BE-279 | GET /api/events/search › returns 400 VALIDATION_ERROR for repeated parameter | returns 400 VALIDATION_ERROR for repeated parameter | PASS | 114 ms |
| BE-280 | GET /api/events/search › does not treat /api/events/search as an event id | does not treat /api/events/search as an event id | PASS | 110 ms |
| BE-281 | GET /api/events/search › returns 401 UNAUTHENTICATED when no token is provided | returns 401 UNAUTHENTICATED when no token is provided | PASS | 10 ms |
| BE-282 | GET /api/events/search › returns 200 for a USER token | returns 200 for a USER token | PASS | 103 ms |
| BE-283 | GET /api/events/search › never includes deletedAt on any event in the response | never includes deletedAt on any event in the response | PASS | 111 ms |

### `backend/tests/integration/events.update.test.ts` (9/9 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-284 | PUT /api/events/:id › allows an admin to update an event and returns 200 | allows an admin to update an event and returns 200 | PASS | 176 ms |
| BE-285 | PUT /api/events/:id › updates only the fields sent in a partial body | updates only the fields sent in a partial body | PASS | 128 ms |
| BE-286 | PUT /api/events/:id › returns 200 when sending the event own code | returns 200 when sending the event own code | PASS | 142 ms |
| BE-287 | PUT /api/events/:id › returns 409 DUPLICATE_EVENT_CODE for another event code and leaves original unchanged | returns 409 DUPLICATE_EVENT_CODE for another event code and leaves original unchanged | PASS | 180 ms |
| BE-288 | PUT /api/events/:id › returns 404 EVENT_NOT_FOUND for an unknown id | returns 404 EVENT_NOT_FOUND for an unknown id | PASS | 108 ms |
| BE-289 | PUT /api/events/:id › returns 400 VALIDATION_ERROR for a non-integer id | returns 400 VALIDATION_ERROR for a non-integer id | PASS | 102 ms |
| BE-290 | PUT /api/events/:id › returns 400 VALIDATION_ERROR when seatsAvailable is in body and leaves row unchanged | returns 400 VALIDATION_ERROR when seatsAvailable is in body and leaves row unchanged | PASS | 108 ms |
| BE-291 | PUT /api/events/:id › returns 401 UNAUTHENTICATED when no token is provided and leaves row unchanged | returns 401 UNAUTHENTICATED when no token is provided and leaves row unchanged | PASS | 108 ms |
| BE-292 | PUT /api/events/:id › returns 403 FORBIDDEN for a USER token and leaves row unchanged | returns 403 FORBIDDEN for a USER token and leaves row unchanged | PASS | 229 ms |

### `backend/tests/integration/health.test.ts` (1/1 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-293 | GET /api/health › responds with status 200, JSON content type, and { status: "ok" } | responds with status 200, JSON content type, and { status: "ok" } | PASS | 5 ms |

### `backend/tests/integration/seedAdmin.integration.test.ts` (1/1 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-294 | seedAdmin integration › allows the seeded admin to log in through POST /api/auth/login with role ADMIN | allows the seeded admin to log in through POST /api/auth/login with role ADMIN | PASS | 327 ms |

### `backend/tests/unit/authenticate.test.ts` (9/9 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-295 | authenticate middleware › sets req.user with numeric id and role and calls next for a valid token | sets req.user with numeric id and role and calls next for a valid token | PASS | 5 ms |
| BE-296 | authenticate middleware › passes UnauthenticatedError to next when Authorization header is missing | passes UnauthenticatedError to next when Authorization header is missing | PASS | 2 ms |
| BE-297 | authenticate middleware › passes UnauthenticatedError to next when header does not use Bearer scheme | passes UnauthenticatedError to next when header does not use Bearer scheme | PASS | 2 ms |
| BE-298 | authenticate middleware › passes UnauthenticatedError to next when token after Bearer is empty | passes UnauthenticatedError to next when token after Bearer is empty | PASS | 1 ms |
| BE-299 | authenticate middleware › passes InvalidTokenError to next for a tampered token | passes InvalidTokenError to next for a tampered token | PASS | 8 ms |
| BE-300 | authenticate middleware › passes InvalidTokenError to next for a token signed with another secret | passes InvalidTokenError to next for a token signed with another secret | PASS | 4 ms |
| BE-301 | authenticate middleware › passes TokenExpiredError to next for an expired token | passes TokenExpiredError to next for an expired token | PASS | 2 ms |
| BE-302 | authenticate middleware › passes InvalidTokenError to next when token role is not USER or ADMIN | passes InvalidTokenError to next when token role is not USER or ADMIN | PASS | 2 ms |
| BE-303 | authenticate middleware › passes InvalidTokenError to next when token has no sub claim | passes InvalidTokenError to next when token has no sub claim | PASS | 2 ms |

### `backend/tests/unit/authService.login.test.ts` (3/3 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-304 | AuthService.login › returns a token and user without passwordHash for valid credentials | returns a token and user without passwordHash for valid credentials | PASS | 188 ms |
| BE-305 | AuthService.login › throws the same InvalidCredentialsError message for unknown email and wrong password | throws the same InvalidCredentialsError message for unknown email and wrong password | PASS | 339 ms |
| BE-306 | AuthService.login › normalizes email before looking up the user | normalizes email before looking up the user | PASS | 176 ms |

### `backend/tests/unit/authService.test.ts` (3/3 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-307 | AuthService.register › passes a lowercase email and hashed password to the repository | passes a lowercase email and hashed password to the repository | PASS | 191 ms |
| BE-308 | AuthService.register › throws EmailAlreadyRegisteredError when the email already exists | throws EmailAlreadyRegisteredError when the email already exists | PASS | 87 ms |
| BE-309 | AuthService.register › returns the created user without passwordHash | returns the created user without passwordHash | PASS | 97 ms |

### `backend/tests/unit/bookingService.cancel.test.ts` (12/12 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-310 | BookingService.cancelBooking › calls cancelConfirmedBooking with userId, bookingId, and now from Clock | calls cancelConfirmedBooking with userId, bookingId, and now from Clock | PASS | 2 ms |
| BE-311 | BookingService.cancelBooking › throws ValidationError for invalid bookingId 0 without calling repository | throws ValidationError for invalid bookingId 0 without calling repository | PASS | 14 ms |
| BE-312 | BookingService.cancelBooking › throws ValidationError for invalid bookingId -1 without calling repository | throws ValidationError for invalid bookingId -1 without calling repository | PASS | 2 ms |
| BE-313 | BookingService.cancelBooking › throws ValidationError for invalid bookingId 1.5 without calling repository | throws ValidationError for invalid bookingId 1.5 without calling repository | PASS | 2 ms |
| BE-314 | BookingService.cancelBooking › throws ValidationError for invalid bookingId "abc" without calling repository | throws ValidationError for invalid bookingId "abc" without calling repository | PASS | 1 ms |
| BE-315 | BookingService.cancelBooking › throws ValidationError for invalid bookingId "" without calling repository | throws ValidationError for invalid bookingId "" without calling repository | PASS | 2 ms |
| BE-316 | BookingService.cancelBooking › throws ValidationError for invalid bookingId null without calling repository | throws ValidationError for invalid bookingId null without calling repository | PASS | 1 ms |
| BE-317 | BookingService.cancelBooking › accepts numeric string bookingId "7" and passes number 7 to repository | accepts numeric string bookingId "7" and passes number 7 to repository | PASS | 1 ms |
| BE-318 | BookingService.cancelBooking › throws BookingNotFoundError when outcome is booking_not_found | throws BookingNotFoundError when outcome is booking_not_found | PASS | 6 ms |
| BE-319 | BookingService.cancelBooking › throws BookingAlreadyCancelledError when outcome is already_cancelled | throws BookingAlreadyCancelledError when outcome is already_cancelled | PASS | 1 ms |
| BE-320 | BookingService.cancelBooking › throws EventStartedError when outcome is event_started | throws EventStartedError when outcome is event_started | PASS | 2 ms |
| BE-321 | BookingService.cancelBooking › returns the booking representation with status CANCELLED, cancelledAt, and no userId | returns the booking representation with status CANCELLED, cancelledAt, and no userId | PASS | 3 ms |

### `backend/tests/unit/bookingService.list.test.ts` (4/4 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-322 | BookingService.listMyBookings › calls findByUserId with the user id | calls findByUserId with the user id | PASS | 5 ms |
| BE-323 | BookingService.listMyBookings › returns an empty array when the repository returns none | returns an empty array when the repository returns none | PASS | 1 ms |
| BE-324 | BookingService.listMyBookings › does not include userId on returned bookings even if present on repository rows | does not include userId on returned bookings even if present on repository rows | PASS | 1 ms |
| BE-325 | BookingService.listMyBookings › preserves the order returned by the repository | preserves the order returned by the repository | PASS | 1 ms |

### `backend/tests/unit/bookingService.test.ts` (11/11 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-326 | BookingService.bookTickets › calls createConfirmedBooking with userId, eventId, tickets, and now from Clock | calls createConfirmedBooking with userId, eventId, tickets, and now from Clock | PASS | 1 ms |
| BE-327 | BookingService.bookTickets › does not call repository when ticket count is invalid | does not call repository when ticket count is invalid | PASS | 5 ms |
| BE-328 | BookingService.bookTickets › throws ValidationError for invalid eventId 0 without calling repository | throws ValidationError for invalid eventId 0 without calling repository | PASS | 2 ms |
| BE-329 | BookingService.bookTickets › throws ValidationError for invalid eventId -1 without calling repository | throws ValidationError for invalid eventId -1 without calling repository | PASS | 1 ms |
| BE-330 | BookingService.bookTickets › throws ValidationError for invalid eventId 1.5 without calling repository | throws ValidationError for invalid eventId 1.5 without calling repository | PASS | 1 ms |
| BE-331 | BookingService.bookTickets › throws ValidationError for invalid eventId "abc" without calling repository | throws ValidationError for invalid eventId "abc" without calling repository | PASS | 2 ms |
| BE-332 | BookingService.bookTickets › throws EventNotFoundError when outcome is event_not_found | throws EventNotFoundError when outcome is event_not_found | PASS | 2 ms |
| BE-333 | BookingService.bookTickets › throws EventStartedError when outcome is event_started | throws EventStartedError when outcome is event_started | PASS | 1 ms |
| BE-334 | BookingService.bookTickets › throws InsufficientSeatsError whose message contains seats left when outcome is insufficient_seats | throws InsufficientSeatsError whose message contains seats left when outcome is insufficient_seats | PASS | 0 ms |
| BE-335 | BookingService.bookTickets › throws ValidationError when outcome is total_too_large | throws ValidationError when outcome is total_too_large | PASS | 0 ms |
| BE-336 | BookingService.bookTickets › returns the booking representation without userId when outcome is booked | returns the booking representation without userId when outcome is booked | PASS | 1 ms |

### `backend/tests/unit/databaseGuard.test.ts` (3/3 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-337 | assertSeparateTestDatabase › throws a clear error when both URLs point to the same database name | throws a clear error when both URLs point to the same database name | PASS | 5 ms |
| BE-338 | assertSeparateTestDatabase › does not throw when the database names differ | does not throw when the database names differ | PASS | 0 ms |
| BE-339 | assertSeparateTestDatabase › does not include passwords from either URL in the error message | does not include passwords from either URL in the error message | PASS | 0 ms |

### `backend/tests/unit/eventService.addSeats.test.ts` (14/14 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-340 | EventService.addSeats › calls the repository with eventId, seats, and now from the Clock | calls the repository with eventId, seats, and now from the Clock | PASS | 2 ms |
| BE-341 | EventService.addSeats › does not call the repository when seat count is zero | does not call the repository when seat count is zero | PASS | 6 ms |
| BE-342 | EventService.addSeats › does not call the repository when seat count is negative integer | does not call the repository when seat count is negative integer | PASS | 1 ms |
| BE-343 | EventService.addSeats › does not call the repository when seat count is decimal | does not call the repository when seat count is decimal | PASS | 0 ms |
| BE-344 | EventService.addSeats › does not call the repository when seat count is numeric string | does not call the repository when seat count is numeric string | PASS | 0 ms |
| BE-345 | EventService.addSeats › does not call the repository when seat count is null | does not call the repository when seat count is null | PASS | 1 ms |
| BE-346 | EventService.addSeats › throws ValidationError and does not call repository for invalid eventId (zero) | throws ValidationError and does not call repository for invalid eventId (zero) | PASS | 0 ms |
| BE-347 | EventService.addSeats › throws ValidationError and does not call repository for invalid eventId (negative integer) | throws ValidationError and does not call repository for invalid eventId (negative integer) | PASS | 0 ms |
| BE-348 | EventService.addSeats › throws ValidationError and does not call repository for invalid eventId (decimal) | throws ValidationError and does not call repository for invalid eventId (decimal) | PASS | 0 ms |
| BE-349 | EventService.addSeats › throws ValidationError and does not call repository for invalid eventId (non-numeric string) | throws ValidationError and does not call repository for invalid eventId (non-numeric string) | PASS | 1 ms |
| BE-350 | EventService.addSeats › throws EventNotFoundError when repository returns event_not_found | throws EventNotFoundError when repository returns event_not_found | PASS | 1 ms |
| BE-351 | EventService.addSeats › throws EventStartedError when repository returns event_started | throws EventStartedError when repository returns event_started | PASS | 1 ms |
| BE-352 | EventService.addSeats › throws ValidationError when repository returns seat_limit_exceeded | throws ValidationError when repository returns seat_limit_exceeded | PASS | 0 ms |
| BE-353 | EventService.addSeats › returns the public event representation without deletedAt when outcome is added | returns the public event representation without deletedAt when outcome is added | PASS | 4 ms |

### `backend/tests/unit/eventService.create.test.ts` (39/39 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-354 | EventService.createEvent › creates an event and returns every field plus an id | creates an event and returns every field plus an id | PASS | 3 ms |
| BE-355 | EventService.createEvent › trims and uppercases the event code | trims and uppercases the event code | PASS | 1 ms |
| BE-356 | EventService.createEvent › trims name and venue | trims name and venue | PASS | 1 ms |
| BE-357 | EventService.createEvent › normalizes category to lowercase | normalizes category to lowercase | PASS | 1 ms |
| BE-358 | EventService.createEvent › throws DuplicateEventCodeError when code already exists regardless of letter case | throws DuplicateEventCodeError when code already exists regardless of letter case | PASS | 6 ms |
| BE-359 | EventService.createEvent › throws ValidationError for blank name | throws ValidationError for blank name | PASS | 10 ms |
| BE-360 | EventService.createEvent › throws ValidationError for name over 120 characters | throws ValidationError for name over 120 characters | PASS | 2 ms |
| BE-361 | EventService.createEvent › throws ValidationError for blank venue | throws ValidationError for blank venue | PASS | 2 ms |
| BE-362 | EventService.createEvent › throws ValidationError for venue over 200 characters | throws ValidationError for venue over 200 characters | PASS | 3 ms |
| BE-363 | EventService.createEvent › throws ValidationError for category outside the four allowed values | throws ValidationError for category outside the four allowed values | PASS | 7 ms |
| BE-364 | EventService.createEvent › throws ValidationError for code shorter than 3 characters | throws ValidationError for code shorter than 3 characters | PASS | 1 ms |
| BE-365 | EventService.createEvent › throws ValidationError for code longer than 20 characters | throws ValidationError for code longer than 20 characters | PASS | 2 ms |
| BE-366 | EventService.createEvent › throws ValidationError for code with spaces | throws ValidationError for code with spaces | PASS | 1 ms |
| BE-367 | EventService.createEvent › throws ValidationError for code with symbols | throws ValidationError for code with symbols | PASS | 2 ms |
| BE-368 | EventService.createEvent › throws ValidationError for negative priceCents | throws ValidationError for negative priceCents | PASS | 1 ms |
| BE-369 | EventService.createEvent › throws ValidationError for decimal priceCents | throws ValidationError for decimal priceCents | PASS | 1 ms |
| BE-370 | EventService.createEvent › throws ValidationError for string priceCents | throws ValidationError for string priceCents | PASS | 1 ms |
| BE-371 | EventService.createEvent › throws ValidationError for negative seatsAvailable | throws ValidationError for negative seatsAvailable | PASS | 1 ms |
| BE-372 | EventService.createEvent › throws ValidationError for decimal seatsAvailable | throws ValidationError for decimal seatsAvailable | PASS | 1 ms |
| BE-373 | EventService.createEvent › throws ValidationError for string seatsAvailable | throws ValidationError for string seatsAvailable | PASS | 1 ms |
| BE-374 | EventService.createEvent › throws ValidationError for startsAt not a date | throws ValidationError for startsAt not a date | PASS | 0 ms |
| BE-375 | EventService.createEvent › throws ValidationError for startsAt date-only | throws ValidationError for startsAt date-only | PASS | 0 ms |
| BE-376 | EventService.createEvent › throws ValidationError for startsAt without a timezone | throws ValidationError for startsAt without a timezone | PASS | 1 ms |
| BE-377 | EventService.createEvent › throws ValidationError for wrong type for code | throws ValidationError for wrong type for code | PASS | 1 ms |
| BE-378 | EventService.createEvent › throws ValidationError for wrong type for name | throws ValidationError for wrong type for name | PASS | 1 ms |
| BE-379 | EventService.createEvent › throws ValidationError for wrong type for venue | throws ValidationError for wrong type for venue | PASS | 1 ms |
| BE-380 | EventService.createEvent › throws ValidationError for wrong type for category | throws ValidationError for wrong type for category | PASS | 1 ms |
| BE-381 | EventService.createEvent › throws ValidationError for wrong type for startsAt | throws ValidationError for wrong type for startsAt | PASS | 1 ms |
| BE-382 | EventService.createEvent › throws ValidationError for missing code | throws ValidationError for missing code | PASS | 3 ms |
| BE-383 | EventService.createEvent › throws ValidationError for missing name | throws ValidationError for missing name | PASS | 1 ms |
| BE-384 | EventService.createEvent › throws ValidationError for missing venue | throws ValidationError for missing venue | PASS | 1 ms |
| BE-385 | EventService.createEvent › throws ValidationError for missing category | throws ValidationError for missing category | PASS | 0 ms |
| BE-386 | EventService.createEvent › throws ValidationError for missing startsAt | throws ValidationError for missing startsAt | PASS | 0 ms |
| BE-387 | EventService.createEvent › throws ValidationError for missing priceCents | throws ValidationError for missing priceCents | PASS | 1 ms |
| BE-388 | EventService.createEvent › throws ValidationError for missing seatsAvailable | throws ValidationError for missing seatsAvailable | PASS | 1 ms |
| BE-389 | EventService.createEvent › accepts priceCents 0 and seatsAvailable 0 | accepts priceCents 0 and seatsAvailable 0 | PASS | 1 ms |
| BE-390 | EventService.createEvent › accepts a startsAt in the past | accepts a startsAt in the past | PASS | 1 ms |
| BE-391 | EventService.createEvent › stores startsAt with a +05:30 offset as the matching UTC instant | stores startsAt with a +05:30 offset as the matching UTC instant | PASS | 0 ms |
| BE-392 | EventService.createEvent › ignores id, deletedAt, and createdAt in the input | ignores id, deletedAt, and createdAt in the input | PASS | 1 ms |

### `backend/tests/unit/eventService.delete.test.ts` (3/3 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-393 | EventService.deleteEvent › marks an event as deleted | marks an event as deleted | PASS | 1 ms |
| BE-394 | EventService.deleteEvent › throws EventNotFoundError for an unknown id | throws EventNotFoundError for an unknown id | PASS | 2 ms |
| BE-395 | EventService.deleteEvent › throws EventNotFoundError when deleting an already deleted event | throws EventNotFoundError when deleting an already deleted event | PASS | 0 ms |

### `backend/tests/unit/eventService.list.test.ts` (4/4 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-396 | EventService.listEvents › calls findMany with an empty criteria object | calls findMany with an empty criteria object | PASS | 1 ms |
| BE-397 | EventService.listEvents › returns an empty array when the repository returns none | returns an empty array when the repository returns none | PASS | 0 ms |
| BE-398 | EventService.listEvents › does not include deletedAt on returned events even if the repository row has it | does not include deletedAt on returned events even if the repository row has it | PASS | 0 ms |
| BE-399 | EventService.listEvents › preserves the order returned by the repository | preserves the order returned by the repository | PASS | 3 ms |

### `backend/tests/unit/eventService.search.test.ts` (3/3 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-400 | EventService.searchEvents › passes the parsed criteria to findMany | passes the parsed criteria to findMany | PASS | 1 ms |
| BE-401 | EventService.searchEvents › does not call findMany when the query is invalid | does not call findMany when the query is invalid | PASS | 8 ms |
| BE-402 | EventService.searchEvents › does not include deletedAt on returned events | does not include deletedAt on returned events | PASS | 2 ms |

### `backend/tests/unit/eventService.update.test.ts` (13/13 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-403 | EventService.updateEvent › updates only the fields provided and leaves others unchanged | updates only the fields provided and leaves others unchanged | PASS | 1 ms |
| BE-404 | EventService.updateEvent › normalizes code and category on update | normalizes code and category on update | PASS | 2 ms |
| BE-405 | EventService.updateEvent › does not throw when keeping the event own code | does not throw when keeping the event own code | PASS | 1 ms |
| BE-406 | EventService.updateEvent › throws DuplicateEventCodeError when changing to another event code | throws DuplicateEventCodeError when changing to another event code | PASS | 5 ms |
| BE-407 | EventService.updateEvent › throws EventNotFoundError for an unknown id | throws EventNotFoundError for an unknown id | PASS | 1 ms |
| BE-408 | EventService.updateEvent › throws EventNotFoundError for a soft-deleted event | throws EventNotFoundError for a soft-deleted event | PASS | 1 ms |
| BE-409 | EventService.updateEvent › throws ValidationError mentioning add-seats when seatsAvailable is in input | throws ValidationError mentioning add-seats when seatsAvailable is in input | PASS | 1 ms |
| BE-410 | EventService.updateEvent › throws ValidationError when input is empty | throws ValidationError when input is empty | PASS | 1 ms |
| BE-411 | EventService.updateEvent › throws ValidationError for negative price and changes nothing | throws ValidationError for negative price and changes nothing | PASS | 1 ms |
| BE-412 | EventService.updateEvent › throws ValidationError for bad category and changes nothing | throws ValidationError for bad category and changes nothing | PASS | 1 ms |
| BE-413 | EventService.updateEvent › throws ValidationError for blank name and changes nothing | throws ValidationError for blank name and changes nothing | PASS | 1 ms |
| BE-414 | EventService.updateEvent › throws ValidationError for malformed date and changes nothing | throws ValidationError for malformed date and changes nothing | PASS | 0 ms |
| BE-415 | EventService.updateEvent › keeps seatsAvailable unchanged after any update | keeps seatsAvailable unchanged after any update | PASS | 0 ms |

### `backend/tests/unit/parseEventSearchCriteria.test.ts` (25/25 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-416 | parseEventSearchCriteria › returns an empty criteria object for an empty query | returns an empty criteria object for an empty query | PASS | 1 ms |
| BE-417 | parseEventSearchCriteria › trims q | trims q | PASS | 0 ms |
| BE-418 | parseEventSearchCriteria › ignores a blank q containing only spaces | ignores a blank q containing only spaces | PASS | 0 ms |
| BE-419 | parseEventSearchCriteria › lowercases category | lowercases category | PASS | 1 ms |
| BE-420 | parseEventSearchCriteria › parses from and to as Date instants including +05:30 offset | parses from and to as Date instants including +05:30 offset | PASS | 2 ms |
| BE-421 | parseEventSearchCriteria › parses minPrice and maxPrice as integers | parses minPrice and maxPrice as integers | PASS | 0 ms |
| BE-422 | parseEventSearchCriteria › ignores unknown parameters | ignores unknown parameters | PASS | 0 ms |
| BE-423 | parseEventSearchCriteria › accepts minPrice equal to maxPrice | accepts minPrice equal to maxPrice | PASS | 1 ms |
| BE-424 | parseEventSearchCriteria › accepts from equal to to | accepts from equal to to | PASS | 0 ms |
| BE-425 | parseEventSearchCriteria › throws ValidationError for category outside the four allowed values | throws ValidationError for category outside the four allowed values | PASS | 5 ms |
| BE-426 | parseEventSearchCriteria › throws ValidationError for from not a date | throws ValidationError for from not a date | PASS | 0 ms |
| BE-427 | parseEventSearchCriteria › throws ValidationError for from date-only without time and timezone | throws ValidationError for from date-only without time and timezone | PASS | 0 ms |
| BE-428 | parseEventSearchCriteria › throws ValidationError for to not a date | throws ValidationError for to not a date | PASS | 1 ms |
| BE-429 | parseEventSearchCriteria › throws ValidationError for to date-only without time and timezone | throws ValidationError for to date-only without time and timezone | PASS | 1 ms |
| BE-430 | parseEventSearchCriteria › throws ValidationError for minPrice negative | throws ValidationError for minPrice negative | PASS | 1 ms |
| BE-431 | parseEventSearchCriteria › throws ValidationError for minPrice decimal | throws ValidationError for minPrice decimal | PASS | 1 ms |
| BE-432 | parseEventSearchCriteria › throws ValidationError for minPrice "abc" | throws ValidationError for minPrice "abc" | PASS | 1 ms |
| BE-433 | parseEventSearchCriteria › throws ValidationError for minPrice empty string | throws ValidationError for minPrice empty string | PASS | 0 ms |
| BE-434 | parseEventSearchCriteria › throws ValidationError for maxPrice negative | throws ValidationError for maxPrice negative | PASS | 1 ms |
| BE-435 | parseEventSearchCriteria › throws ValidationError for maxPrice decimal | throws ValidationError for maxPrice decimal | PASS | 1 ms |
| BE-436 | parseEventSearchCriteria › throws ValidationError for maxPrice "abc" | throws ValidationError for maxPrice "abc" | PASS | 1 ms |
| BE-437 | parseEventSearchCriteria › throws ValidationError for maxPrice empty string | throws ValidationError for maxPrice empty string | PASS | 0 ms |
| BE-438 | parseEventSearchCriteria › throws ValidationError for minPrice greater than maxPrice | throws ValidationError for minPrice greater than maxPrice | PASS | 0 ms |
| BE-439 | parseEventSearchCriteria › throws ValidationError for from after to | throws ValidationError for from after to | PASS | 1 ms |
| BE-440 | parseEventSearchCriteria › throws ValidationError for repeated parameter (q given twice) | throws ValidationError for repeated parameter (q given twice) | PASS | 3 ms |

### `backend/tests/unit/parseSeatCount.test.ts` (15/15 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-441 | parseSeatCount › accepts valid whole-number seat count 1 | accepts valid whole-number seat count 1 | PASS | 1 ms |
| BE-442 | parseSeatCount › accepts valid whole-number seat count 50 | accepts valid whole-number seat count 50 | PASS | 1 ms |
| BE-443 | parseSeatCount › throws ValidationError for zero | throws ValidationError for zero | PASS | 6 ms |
| BE-444 | parseSeatCount › throws ValidationError for negative integer | throws ValidationError for negative integer | PASS | 1 ms |
| BE-445 | parseSeatCount › throws ValidationError for decimal | throws ValidationError for decimal | PASS | 2 ms |
| BE-446 | parseSeatCount › throws ValidationError for numeric string | throws ValidationError for numeric string | PASS | 0 ms |
| BE-447 | parseSeatCount › throws ValidationError for non-numeric string | throws ValidationError for non-numeric string | PASS | 1 ms |
| BE-448 | parseSeatCount › throws ValidationError for empty string | throws ValidationError for empty string | PASS | 1 ms |
| BE-449 | parseSeatCount › throws ValidationError for null | throws ValidationError for null | PASS | 1 ms |
| BE-450 | parseSeatCount › throws ValidationError for undefined | throws ValidationError for undefined | PASS | 1 ms |
| BE-451 | parseSeatCount › throws ValidationError for boolean true | throws ValidationError for boolean true | PASS | 1 ms |
| BE-452 | parseSeatCount › throws ValidationError for empty array | throws ValidationError for empty array | PASS | 1 ms |
| BE-453 | parseSeatCount › throws ValidationError for empty object | throws ValidationError for empty object | PASS | 0 ms |
| BE-454 | parseSeatCount › throws ValidationError for array with number | throws ValidationError for array with number | PASS | 0 ms |
| BE-455 | parseSeatCount › throws ValidationError for above MAX_SAFE_INTEGER | throws ValidationError for above MAX_SAFE_INTEGER | PASS | 1 ms |

### `backend/tests/unit/parseTicketCount.test.ts` (16/16 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-456 | parseTicketCount › accepts valid whole-number ticket count 1 | accepts valid whole-number ticket count 1 | PASS | 1 ms |
| BE-457 | parseTicketCount › accepts valid whole-number ticket count 2 | accepts valid whole-number ticket count 2 | PASS | 1 ms |
| BE-458 | parseTicketCount › accepts valid whole-number ticket count 10 | accepts valid whole-number ticket count 10 | PASS | 0 ms |
| BE-459 | parseTicketCount › throws ValidationError for zero | throws ValidationError for zero | PASS | 10 ms |
| BE-460 | parseTicketCount › throws ValidationError for negative integer | throws ValidationError for negative integer | PASS | 1 ms |
| BE-461 | parseTicketCount › throws ValidationError for decimal | throws ValidationError for decimal | PASS | 1 ms |
| BE-462 | parseTicketCount › throws ValidationError for numeric string | throws ValidationError for numeric string | PASS | 1 ms |
| BE-463 | parseTicketCount › throws ValidationError for non-numeric string | throws ValidationError for non-numeric string | PASS | 1 ms |
| BE-464 | parseTicketCount › throws ValidationError for empty string | throws ValidationError for empty string | PASS | 0 ms |
| BE-465 | parseTicketCount › throws ValidationError for null | throws ValidationError for null | PASS | 0 ms |
| BE-466 | parseTicketCount › throws ValidationError for undefined | throws ValidationError for undefined | PASS | 1 ms |
| BE-467 | parseTicketCount › throws ValidationError for boolean true | throws ValidationError for boolean true | PASS | 1 ms |
| BE-468 | parseTicketCount › throws ValidationError for empty array | throws ValidationError for empty array | PASS | 0 ms |
| BE-469 | parseTicketCount › throws ValidationError for empty object | throws ValidationError for empty object | PASS | 0 ms |
| BE-470 | parseTicketCount › throws ValidationError for array with number | throws ValidationError for array with number | PASS | 1 ms |
| BE-471 | parseTicketCount › throws ValidationError for above MAX_SAFE_INTEGER | throws ValidationError for above MAX_SAFE_INTEGER | PASS | 4 ms |

### `backend/tests/unit/passwordService.test.ts` (4/4 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-472 | PasswordService › returns a hash that differs from the plain password | returns a hash that differs from the plain password | PASS | 93 ms |
| BE-473 | PasswordService › produces different hashes when hashing the same password twice | produces different hashes when hashing the same password twice | PASS | 192 ms |
| BE-474 | PasswordService › returns true when verifying the matching plain password | returns true when verifying the matching plain password | PASS | 213 ms |
| BE-475 | PasswordService › returns false when verifying a wrong plain password | returns false when verifying a wrong plain password | PASS | 159 ms |

### `backend/tests/unit/requireAdmin.test.ts` (3/3 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-476 | requireAdmin middleware › calls next without an error when req.user has role ADMIN | calls next without an error when req.user has role ADMIN | PASS | 4 ms |
| BE-477 | requireAdmin middleware › passes ForbiddenError to next when req.user has role USER | passes ForbiddenError to next when req.user has role USER | PASS | 1 ms |
| BE-478 | requireAdmin middleware › passes UnauthenticatedError to next when req.user is missing | passes UnauthenticatedError to next when req.user is missing | PASS | 2 ms |

### `backend/tests/unit/seedAdmin.test.ts` (8/8 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-479 | seedAdmin › creates a user with the role ADMIN and the lowercase email | creates a user with the role ADMIN and the lowercase email | PASS | 154 ms |
| BE-480 | seedAdmin › stores a bcrypt hash and never the plain password | stores a bcrypt hash and never the plain password | PASS | 169 ms |
| BE-481 | seedAdmin › leaves exactly one admin and returns created false when run twice | leaves exactly one admin and returns created false when run twice | PASS | 112 ms |
| BE-482 | seedAdmin › does not change the existing admin password hash on a second run | does not change the existing admin password hash on a second run | PASS | 113 ms |
| BE-483 | seedAdmin › refuses to touch an existing USER with the same email and throws a clear error | refuses to touch an existing USER with the same email and throws a clear error | PASS | 86 ms |
| BE-484 | seedAdmin › throws when the password is shorter than 8 characters | throws when the password is shorter than 8 characters | PASS | 5 ms |
| BE-485 | seedAdmin › throws when the email is invalid | throws when the email is invalid | PASS | 1 ms |
| BE-486 | seedAdmin › never includes the password in any error message | never includes the password in any error message | PASS | 1 ms |

### `backend/tests/unit/tokenService.expiry.test.ts` (1/1 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-487 | TokenService expiry error › throws TokenExpiredError for an expired token and it is an instance of InvalidTokenError | throws TokenExpiredError for an expired token and it is an instance of InvalidTokenError | PASS | 4 ms |

### `backend/tests/unit/tokenService.test.ts` (5/5 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| BE-488 | TokenService › includes sub and role in the signed token payload | includes sub and role in the signed token payload | PASS | 3 ms |
| BE-489 | TokenService › returns the payload for a valid token | returns the payload for a valid token | PASS | 2 ms |
| BE-490 | TokenService › throws InvalidTokenError for a tampered token | throws InvalidTokenError for a tampered token | PASS | 8 ms |
| BE-491 | TokenService › throws InvalidTokenError for a token signed with a different secret | throws InvalidTokenError for a token signed with a different secret | PASS | 3 ms |
| BE-492 | TokenService › throws InvalidTokenError for an expired token | throws InvalidTokenError for an expired token | PASS | 4 ms |

