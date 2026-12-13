# Historical Test Execution Log

This log records verifiable historical test executions recovered from `prompts/antigravity/session-16e1d4d6-redacted.jsonl` (steps 157–2199, spanning 2026-12-11 through 2026-12-13). Unavailable fields are marked `N/A`.

## Suite Growth Progression

| Milestone Date (UTC) | Scope | Passing Suites / Files | Passing Tests | Evidence Step |
| :--- | :--- | :---: | :---: | :--- |
| 2026-12-11T07:21Z | Backend (Health check) | 1 | 1 | `step 157` |
| 2026-12-11T07:45Z | Backend (Auth register + DB guard) | 6 | 25 | `step 251` |
| 2026-12-11T08:00Z | Backend (Auth + middleware + seedAdmin) | 13 | 66 | `step 319` |
| 2026-12-11T08:15Z | Backend (Events create) | 15 | 75 | `step 373` |
| 2026-12-11T08:31Z | Backend (Events update, delete, list) | 22 | 159 | `step 466` |
| 2026-12-12T12:48Z | Backend (Event search) | 24 | 175 | `step 553` |
| 2026-12-12T13:42Z | Backend (Booking creation + concurrency) | 32 | 314 | `step 668` |
| 2026-12-12T14:00Z | Backend (Booking cancellation + concurrency) | 36 | 373 | `step 736` |
| 2026-12-12T14:54Z | Backend (My Bookings list) | 39 | 401 | `step 823` |
| 2026-12-12T15:15Z | Backend (Add seats + concurrency) | 44 | 477 | `step 884` |
| 2026-12-12T15:59Z | Frontend (Lib + Auth + LoginPage) | 10 | 161 | `step 1096` |
| 2026-12-12T16:19Z | Frontend (+ EventFilters + EventsPage) | 17 | 265 | `step 1184` |
| 2026-12-13T07:20Z | Frontend (+ BookingModal + MyBookings) | 27 | 369 | `step 1312` |
| 2026-12-13T07:47Z | Frontend (+ AdminEvents + Add/Edit dialogs) | 39 | 542 | `step 1505` |
| 2026-12-13T08:06Z | Frontend (+ Toast + Mobile FilterSheet) | 48 | 599 | `step 1646` |
| 2026-12-13T08:38Z | Frontend (+ Event code validation alignment) | 48 | 602 | `step 1738` |
| 2026-12-13T10:20Z | Backend (+ Cancellation overflow capacity fix) | 45 | 492 | `step 1969` |
| 2026-12-13T10:49Z | Frontend (+ 3 browser-discovered regression suites) | 51 | 619 | `step 2195` |

## Chronological Key Executions (Red / Green / Build)

| Exec ID | Timestamp (UTC) | Side | Command / Target | Passed | Failed | Total | Exit | Phase / Context | Source |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| EX-001 | 2026-12-11T07:21:16Z | Backend | `jest` (health) | 1 | 0 | 1 | 0 | Green: health endpoint | `step 157` |
| EX-002 | 2026-12-11T07:42:16Z | Backend | `npm test` (register) | 7 | 11 | 18 | 1 | Red: user registration | `step 229` |
| EX-003 | 2026-12-11T07:45:25Z | Backend | `npm test` | 25 | 0 | 25 | 0 | Green: user registration | `step 251` |
| EX-004 | 2026-12-11T07:49:30Z | Backend | `npm test` (login/JWT) | 25 | 12 | 37 | 1 | Red: login & JWT | `step 266` |
| EX-005 | 2026-12-11T07:52:16Z | Backend | `npm test` | 45 | 0 | 45 | 0 | Green: login & JWT | `step 284` |
| EX-006 | 2026-12-11T08:00:20Z | Backend | `npm test` | 66 | 0 | 66 | 0 | Green: auth/admin middleware | `step 319` |
| EX-007 | 2026-12-11T08:15:46Z | Backend | `npm test` | 75 | 0 | 75 | 0 | Green: event creation | `step 373` |
| EX-008 | 2026-12-11T08:18:25Z | Backend | `npm test` (event update) | 75 | 8 | 83 | 1 | Red: event update | `step 385` |
| EX-009 | 2026-12-11T08:21:01Z | Backend | `npm test` | 122 | 0 | 122 | 0 | Green: event update | `step 404` |
| EX-010 | 2026-12-11T08:23:20Z | Backend | `npm test` (event delete) | 122 | 9 | 131 | 1 | Red: event soft-delete | `step 416` |
| EX-011 | 2026-12-11T08:26:19Z | Backend | `npm test` | 144 | 0 | 144 | 0 | Green: event soft-delete | `step 433` |
| EX-012 | 2026-12-11T08:28:44Z | Backend | `npm test` (event list) | 145 | 8 | 153 | 1 | Red: event listing | `step 446` |
| EX-013 | 2026-12-11T08:31:18Z | Backend | `npm test` | 159 | 0 | 159 | 0 | Green: event listing | `step 466` |
| EX-014 | 2026-12-12T12:44:56Z | Backend | `npm test` (search) | 159 | 12 | 171 | 1 | Red: event search | `step 532` |
| EX-015 | 2026-12-12T12:48:23Z | Backend | `npm test` | 175 | 0 | 175 | 0 | Green: event search | `step 553` |
| EX-016 | 2026-12-12T13:36:08Z | Backend | `npm test` (booking) | 235 | 37 | 272 | 1 | Red: ticket booking | `step 636` |
| EX-017 | 2026-12-12T13:42:08Z | Backend | `npm test` | 314 | 0 | 314 | 0 | Green: booking + concurrency | `step 668` |
| EX-018 | 2026-12-12T13:44:27Z | Backend | `bookings.concurrency.test.ts` (naive race demo) | 0 | 12 | 12 | 1 | Deliberate race-detection proof | `step 683` |
| EX-019 | 2026-12-12T13:44:51Z | Backend | `bookings.concurrency.test.ts` (restored) | 12 | 0 | 12 | 0 | Restored atomic update | `step 688` |
| EX-020 | 2026-12-12T13:52:53Z | Backend | `npm test` (cancel) | 314 | 26 | 340 | 1 | Red: booking cancellation | `step 701` |
| EX-021 | 2026-12-12T14:00:29Z | Backend | `npm test` | 373 | 0 | 373 | 0 | Green: cancel + concurrency | `step 736` |
| EX-022 | 2026-12-12T14:05:16Z | Backend | `bookings.cancel.concurrency.test.ts` (naive race) | 6 | 9 | 15 | 1 | Deliberate cancel-race proof | `step 751` |
| EX-023 | 2026-12-12T14:05:39Z | Backend | `bookings.cancel.concurrency.test.ts` (restored) | 15 | 0 | 15 | 0 | Restored atomic cancel | `step 756` |
| EX-024 | 2026-12-12T14:51:05Z | Backend | `npm test` (my bookings) | 373 | 19 | 392 | 1 | Red: My Bookings list | `step 793` |
| EX-025 | 2026-12-12T14:54:43Z | Backend | `npm test` | 401 | 0 | 401 | 0 | Green: My Bookings list | `step 823` |
| EX-026 | 2026-12-12T14:59:27Z | Backend | `npm test` (add seats) | 401 | 41 | 442 | 1 | Red: add seats | `step 845` |
| EX-027 | 2026-12-12T15:15:51Z | Backend | `npm test` | 477 | 0 | 477 | 0 | Green: add seats + concurrency | `step 884` |
| EX-028 | 2026-12-12T15:57:49Z | Frontend | `npm test` (`LoginPage`) | 157 | 4 | 161 | 1 | Partial: LoginPage iteration | `step 1074` |
| EX-029 | 2026-12-12T15:59:58Z | Frontend | `npm test` | 161 | 0 | 161 | 0 | Green: LoginPage | `step 1096` |
| EX-030 | 2026-12-12T16:19:38Z | Frontend | `npm test` | 265 | 0 | 265 | 0 | Green: EventsPage + Filters | `step 1184` |
| EX-031 | 2026-12-13T07:20:39Z | Frontend | `npm test` | 369 | 0 | 369 | 0 | Green: BookingModal + MyBookings | `step 1312` |
| EX-032 | 2026-12-13T07:47:54Z | Frontend | `npm test` | 542 | 0 | 542 | 0 | Green: AdminEvents + dialogs | `step 1505` |
| EX-033 | 2026-12-13T08:06:19Z | Frontend | `npm test` | 599 | 0 | 599 | 0 | Green: Toast + Mobile FilterSheet | `step 1646` |
| EX-034 | 2026-12-13T08:36:25Z | Frontend | `EventFormDialog` + `eventForm` | 66 | 9 | 75 | 1 | Red: event code regex alignment | `step 1703` |
| EX-035 | 2026-12-13T08:36:59Z | Frontend | `EventFormDialog` + `eventForm` | 75 | 0 | 75 | 0 | Green: event code regex alignment | `step 1710` |
| EX-036 | 2026-12-13T08:38:31Z | Frontend | `npm test` | 602 | 0 | 602 | 0 | Full frontend green | `step 1738` |
| EX-037 | 2026-12-13T10:16:28Z | Backend | `events.addSeats.capacity.test.ts` | 6 | 9 | 15 | 1 | Red: cancel overflow capacity | `step 1933` |
| EX-038 | 2026-12-13T10:16:57Z | Backend | `events.addSeats.capacity.test.ts` | 15 | 0 | 15 | 0 | Green: `FOR UPDATE` + `BigInt` fix | `step 1939` |
| EX-039 | 2026-12-13T10:20:52Z | Backend | `npm test` | 492 | 0 | 492 | 0 | Full backend green | `step 1969` |
| EX-040 | 2026-12-13T10:46:41Z | Frontend | 3 browser-regression suites | 6 | 11 | 17 | 1 | Red: reset, portal, toast isolation | `step 2166` |
| EX-041 | 2026-12-13T10:48:51Z | Frontend | `npm test` + `tsc --noEmit` | 619 | 0 | 619 | 1 | Vitest passed; 3 TS errors in new test files | `step 2186` |
| EX-042 | 2026-12-13T10:49:34Z | Frontend | `npm test` + `tsc` + `vite build` | 619 | 0 | 619 | 0 | Full frontend + TS + build green | `step 2193` |
| EX-043 | 2026-12-13T10:50:09Z | Backend | `npm test` | 492 | 0 | 492 | 0 | Full backend green | `step 2199` |
| EX-044 | 2026-12-13T11:01:11Z | Frontend | `vitest run --reporter=json` | 619 | 0 | 619 | 0 | Structured JSON audit run | `task-2233` |
| EX-045 | 2026-12-13T11:02:05Z | Backend | `jest --runInBand --json` | 492 | 0 | 492 | 0 | Structured JSON audit run | `task-2232` |

## Record Reconciliation (110 Discovered Tool Records)

- **Total Unique Tool Execution Records Discovered:** 110 (in `prompts/antigravity/session-16e1d4d6-redacted.jsonl`)
- **Genuine Test / TypeScript / Build Executions Documented Below:** 108
- **Excluded Non-Test Records:** 2 (output snippets matching the word `Tests`/`the` without test runner output: steps 220, 257)

## Chronological Appendix — All 108 Identifiable Executions

| ID | Timestamp (UTC) | Command | Suites / Files | Result Summary | Exit | Source |
| :--- | :--- | :--- | :--- | :--- | :-: | :--- |
| HIST-001 | `2026-12-11T07:21:16Z` | `npm test (recovered from transcript execution)` | 1 passed, 1 total | 1 passed, 1 total | 0 | `step 157` |
| HIST-002 | `2026-12-11T07:29:11Z` | `npm test (recovered from transcript execution)` | 3 passed, 3 total | 6 passed, 6 total | 0 | `step 188` |
| HIST-003 | `2026-12-11T07:37:58Z` | `npm test (recovered from transcript execution)` | 3 passed, 3 total | 6 passed, 6 total | 0 | `step 216` |
| HIST-004 | `2026-12-11T07:42:16Z` | `npm test (recovered from transcript execution)` | 3 failed, 3 passed, 6 total | 11 failed, 7 passed, 18 total | 1 | `step 229` |
| HIST-005 | `2026-12-11T07:45:25Z` | `npm test (recovered from transcript execution)` | 6 passed, 6 total | 25 passed, 25 total | 0 | `step 251` |
| HIST-006 | `2026-12-11T07:49:30Z` | `npm test (recovered from transcript execution)` | 3 failed, 6 passed, 9 total | 12 failed, 25 passed, 37 total | 1 | `step 266` |
| HIST-007 | `2026-12-11T07:52:16Z` | `npm test (recovered from transcript execution)` | 9 passed, 9 total | 45 passed, 45 total | 0 | `step 284` |
| HIST-008 | `2026-12-11T07:57:42Z` | `N/A` | 4 failed, 9 passed, 13 total | 45 passed, 45 total | 1 | `step 299` |
| HIST-009 | `2026-12-11T08:00:20Z` | `npm test (recovered from transcript execution)` | 13 passed, 13 total | 66 passed, 66 total | 0 | `step 319` |
| HIST-010 | `2026-12-11T08:02:24Z` | `npm test (recovered from transcript execution)` | 2 failed, 13 passed, 15 total | 66 passed, 66 total | 1 | `step 331` |
| HIST-011 | `2026-12-11T08:04:39Z` | `npm test (recovered from transcript execution)` | 15 passed, 15 total | 75 passed, 75 total | 1 | `step 350` |
| HIST-012 | `2026-12-11T08:15:46Z` | `npm test (recovered from transcript execution)` | 15 passed, 15 total | 75 passed, 75 total | 0 | `step 373` |
| HIST-013 | `2026-12-11T08:18:25Z` | `npm test (recovered from transcript execution)` | 2 failed, 15 passed, 17 total | 8 failed, 75 passed, 83 total | 1 | `step 385` |
| HIST-014 | `2026-12-11T08:21:01Z` | `npm test (recovered from transcript execution)` | 17 passed, 17 total | 122 passed, 122 total | 0 | `step 404` |
| HIST-015 | `2026-12-11T08:23:20Z` | `npm test (recovered from transcript execution)` | 2 failed, 17 passed, 19 total | 9 failed, 122 passed, 131 total | 1 | `step 416` |
| HIST-016 | `2026-12-11T08:26:19Z` | `npm test (recovered from transcript execution)` | 19 passed, 19 total | 144 passed, 144 total | 0 | `step 433` |
| HIST-017 | `2026-12-11T08:28:44Z` | `npm test (recovered from transcript execution)` | 3 failed, 19 passed, 22 total | 8 failed, 145 passed, 153 total | 1 | `step 446` |
| HIST-018 | `2026-12-11T08:31:18Z` | `npm test (recovered from transcript execution)` | 22 passed, 22 total | 159 passed, 159 total | 0 | `step 466` |
| HIST-019 | `2026-12-12T12:44:56Z` | `npm test (recovered from transcript execution)` | 2 failed, 22 passed, 24 total | 12 failed, 159 passed, 171 total | 1 | `step 532` |
| HIST-020 | `2026-12-12T12:48:23Z` | `npm test (recovered from transcript execution)` | 24 passed, 24 total | 175 passed, 175 total | 0 | `step 553` |
| HIST-021 | `2026-12-12T12:50:50Z` | `npm test (recovered from transcript execution)` | 3 failed, 24 passed, 27 total | 32 failed, 175 passed, 207 total | 1 | `step 566` |
| HIST-022 | `2026-12-12T12:54:00Z` | `npm test (recovered from transcript execution)` | 1 failed, 26 passed, 27 total | 1 failed, 234 passed, 235 total | 0 | `step 584` |
| HIST-023 | `2026-12-12T13:24:37Z` | `npm test (recovered from transcript execution)` | 27 passed, 27 total | 235 passed, 235 total | 0 | `step 595` |
| HIST-024 | `2026-12-12T13:33:44Z` | `npm test (recovered from transcript execution)` | 27 passed, 27 total | 235 passed, 235 total | 0 | `step 622` |
| HIST-025 | `2026-12-12T13:36:08Z` | `N/A` | 4 failed, 27 passed, 31 total | 37 failed, 235 passed, 272 total | 1 | `step 636` |
| HIST-026 | `2026-12-12T13:38:18Z` | `npm test (recovered from transcript execution)` | 1 failed, 1 total | 12 failed, 12 total | 1 | `step 645` |
| HIST-027 | `2026-12-12T13:40:35Z` | `npm test (recovered from transcript execution)` | 5 passed, 5 total | 79 passed, 79 total | 0 | `step 664` |
| HIST-028 | `2026-12-12T13:42:08Z` | `npm test (recovered from transcript execution)` | 32 passed, 32 total | 314 passed, 314 total | 0 | `step 668` |
| HIST-029 | `2026-12-12T13:44:27Z` | `npm test (recovered from transcript execution)` | 1 failed, 1 total | 12 failed, 12 total | 1 | `step 683` |
| HIST-030 | `2026-12-12T13:44:51Z` | `npm test (recovered from transcript execution)` | 1 passed, 1 total | 12 passed, 12 total | 0 | `step 688` |
| HIST-031 | `2026-12-12T13:52:53Z` | `npm test (recovered from transcript execution)` | 3 failed, 32 passed, 35 total | 26 failed, 314 passed, 340 total | 1 | `step 701` |
| HIST-032 | `2026-12-12T13:55:34Z` | `npm test (recovered from transcript execution)` | 1 failed, 1 total | 15 failed, 15 total | 1 | `step 710` |
| HIST-033 | `2026-12-12T13:58:29Z` | `npm test (recovered from transcript execution)` | 4 passed, 4 total | 59 passed, 59 total | 0 | `step 732` |
| HIST-034 | `2026-12-12T14:00:29Z` | `npm test (recovered from transcript execution)` | 36 passed, 36 total | 373 passed, 373 total | 0 | `step 736` |
| HIST-035 | `2026-12-12T14:05:16Z` | `npm test (recovered from transcript execution)` | 1 failed, 1 total | 9 failed, 6 passed, 15 total | 1 | `step 751` |
| HIST-036 | `2026-12-12T14:05:39Z` | `npm test (recovered from transcript execution)` | 1 passed, 1 total | 15 passed, 15 total | 0 | `step 756` |
| HIST-037 | `2026-12-12T14:51:05Z` | `npm test (recovered from transcript execution)` | 3 failed, 36 passed, 39 total | 19 failed, 373 passed, 392 total | 1 | `step 793` |
| HIST-038 | `2026-12-12T14:54:43Z` | `npm test (recovered from transcript execution)` | 39 passed, 39 total | 401 passed, 401 total | 0 | `step 823` |
| HIST-039 | `2026-12-12T14:55:52Z` | `npm test (recovered from transcript execution)` | 39 passed, 39 total | 401 passed, 401 total | 0 | `step 827` |
| HIST-040 | `2026-12-12T14:59:27Z` | `npm test (recovered from transcript execution)` | 5 failed, 39 passed, 44 total | 41 failed, 401 passed, 442 total | 1 | `step 845` |
| HIST-041 | `2026-12-12T15:03:11Z` | `npm test (recovered from transcript execution)` | 1 failed, 4 passed, 5 total | 62 passed, 62 total | 1 | `step 866` |
| HIST-042 | `2026-12-12T15:14:42Z` | `npm test (recovered from transcript execution)` | 5 passed, 5 total | 76 passed, 76 total | 0 | `step 880` |
| HIST-043 | `2026-12-12T15:15:51Z` | `npm test (recovered from transcript execution)` | 44 passed, 44 total | 477 passed, 477 total | 0 | `step 884` |
| HIST-044 | `2026-12-12T15:17:06Z` | `npm test (recovered from transcript execution)` | 44 passed, 44 total | 477 passed, 477 total | 0 | `step 888` |
| HIST-045 | `2026-12-12T15:31:29Z` | `npm test (recovered from transcript execution)` | 6 failed (6) | N/A | 1 | `step 966` |
| HIST-046 | `2026-12-12T15:57:49Z` | `npm test (recovered from transcript execution)` | 2 failed \| 8 passed (10) | 4 failed \| 157 passed (161) | 0 | `step 1074` |
| HIST-047 | `2026-12-12T15:57:56Z` | `N/A` | 2 failed \| 8 passed (10) | 4 failed \| 157 passed (161) | 0 | `step 1077` |
| HIST-048 | `2026-12-12T15:59:58Z` | `npm test (recovered from transcript execution)` | 10 passed (10) | 161 passed (161) | 0 | `step 1096` |
| HIST-049 | `2026-12-12T16:01:38Z` | `npm test (recovered from transcript execution)` | 10 passed (10) | 161 passed (161) | 0 | `step 1108` |
| HIST-050 | `2026-12-12T16:08:08Z` | `npm test (recovered from transcript execution)` | 2 failed \| 10 passed (12) | 161 passed (161) | 1 | `step 1117` |
| HIST-051 | `2026-12-12T16:10:45Z` | `npm test (recovered from transcript execution)` | 12 passed (12) | 216 passed (216) | 0 | `step 1127` |
| HIST-052 | `2026-12-12T16:14:43Z` | `npm test (recovered from transcript execution)` | 5 failed \| 12 passed (17) | 216 passed (216) | 1 | `step 1143` |
| HIST-053 | `2026-12-12T16:17:17Z` | `npm test (recovered from transcript execution)` | 1 failed \| 16 passed (17) | 2 failed \| 263 passed (265) | 0 | `step 1161` |
| HIST-054 | `2026-12-12T16:17:31Z` | `N/A` | 1 failed \| 16 passed (17) | 2 failed \| 263 passed (265) | 0 | `step 1164` |
| HIST-055 | `2026-12-12T16:18:58Z` | `npm test (recovered from transcript execution)` | 1 failed \| 16 passed (17) | 1 ⎯⎯⎯⎯⎯⎯⎯ | 0 | `step 1177` |
| HIST-056 | `2026-12-12T16:19:11Z` | `N/A` | 1 failed \| 16 passed (17) | 1 ⎯⎯⎯⎯⎯⎯⎯ | 0 | `step 1180` |
| HIST-057 | `2026-12-12T16:19:38Z` | `npm test (recovered from transcript execution)` | 17 passed (17) | 265 passed (265) | 0 | `step 1184` |
| HIST-058 | `2026-12-12T16:29:31Z` | `npm test (recovered from transcript execution)` | 17 passed (17) | 265 passed (265) | 0 | `step 1203` |
| HIST-059 | `2026-12-13T07:04:28Z` | `npm test (recovered from transcript execution)` | 4 failed \| 17 passed (21) | 3 failed \| 266 passed (269) | 1 | `step 1228` |
| HIST-060 | `2026-12-13T07:08:08Z` | `npm test (recovered from transcript execution)` | 1 failed \| 20 passed (21) | 4 failed \| 319 passed (323) | 0 | `step 1245` |
| HIST-061 | `2026-12-13T07:08:17Z` | `N/A` | 1 failed \| 20 passed (21) | 4 failed \| 319 passed (323) | 0 | `step 1248` |
| HIST-062 | `2026-12-13T07:09:53Z` | `npm test (recovered from transcript execution)` | 21 passed (21) | 323 passed (323) | 0 | `step 1262` |
| HIST-063 | `2026-12-13T07:11:57Z` | `npm test (recovered from transcript execution)` | 21 passed (21) | 323 passed (323) | 0 | `step 1274` |
| HIST-064 | `2026-12-13T07:17:09Z` | `npm test (recovered from transcript execution)` | 5 failed \| 22 passed (27) | 326 passed (326) | 1 | `step 1287` |
| HIST-065 | `2026-12-13T07:19:47Z` | `npm test (recovered from transcript execution)` | 1 failed \| 26 passed (27) | 1 ⎯⎯⎯⎯⎯⎯⎯ | 0 | `step 1303` |
| HIST-066 | `2026-12-13T07:20:02Z` | `N/A` | 1 failed \| 26 passed (27) | 1 ⎯⎯⎯⎯⎯⎯⎯ | 0 | `step 1306` |
| HIST-067 | `2026-12-13T07:20:39Z` | `npm test (recovered from transcript execution)` | 27 passed (27) | 369 passed (369) | 0 | `step 1312` |
| HIST-068 | `2026-12-13T07:26:25Z` | `npm test (recovered from transcript execution)` | 27 passed (27) | 369 passed (369) | 0 | `step 1351` |
| HIST-069 | `2026-12-13T07:32:33Z` | `npm test (recovered from transcript execution)` | 6 failed \| 27 passed (33) | 3 failed \| 370 passed (373) | 0 | `step 1381` |
| HIST-070 | `2026-12-13T07:35:29Z` | `N/A` | 2 failed \| 31 passed (33) | 5 failed \| 420 passed (425) | 0 | `step 1407` |
| HIST-071 | `2026-12-13T07:37:02Z` | `npm test (recovered from transcript execution)` | 33 passed (33) | 425 passed (425) | 0 | `step 1425` |
| HIST-072 | `2026-12-13T07:39:00Z` | `npm test (recovered from transcript execution)` | 33 passed (33) | 425 passed (425) | 0 | `step 1441` |
| HIST-073 | `2026-12-13T07:43:15Z` | `npm test (recovered from transcript execution)` | 6 failed \| 33 passed (39) | 12 failed \| 425 passed (437) | 0 | `step 1465` |
| HIST-074 | `2026-12-13T07:46:05Z` | `npm test (recovered from transcript execution)` | 2 failed \| 37 passed (39) | 2 failed \| 540 passed (542) | 0 | `step 1486` |
| HIST-075 | `2026-12-13T07:46:17Z` | `N/A` | 2 failed \| 37 passed (39) | 2 failed \| 540 passed (542) | 0 | `step 1489` |
| HIST-076 | `2026-12-13T07:46:45Z` | `npm test (recovered from transcript execution)` | 1 failed \| 38 passed (39) | 1 ⎯⎯⎯⎯⎯⎯⎯ | 0 | `step 1494` |
| HIST-077 | `2026-12-13T07:47:54Z` | `npm test (recovered from transcript execution)` | 39 passed (39) | 542 passed (542) | 0 | `step 1505` |
| HIST-078 | `2026-12-13T07:51:23Z` | `N/A` | 39 passed (39) | 542 passed (542) | 0 | `step 1524` |
| HIST-079 | `2026-12-13T07:55:06Z` | `npm test (recovered from transcript execution)` | 5 failed \| 39 passed (44) | 2 failed \| 542 passed (544) | 0 | `step 1546` |
| HIST-080 | `2026-12-13T07:58:28Z` | `npm test (recovered from transcript execution)` | 1 failed \| 43 passed (44) | 6 failed \| 567 passed (573) | 0 | `step 1580` |
| HIST-081 | `2026-12-13T07:58:44Z` | `npm test (recovered from transcript execution)` | 1 failed \| 43 passed (44) | 6 failed \| 567 passed (573) | 0 | `step 1585` |
| HIST-082 | `2026-12-13T07:59:54Z` | `npm test (recovered from transcript execution)` | 44 passed (44) | 573 passed (573) | 0 | `step 1597` |
| HIST-083 | `2026-12-13T08:03:34Z` | `npm test (recovered from transcript execution)` | 3 failed \| 45 passed (48) | 18 failed \| 577 passed (595) | 0 | `step 1619` |
| HIST-084 | `2026-12-13T08:06:19Z` | `npm test (recovered from transcript execution)` | 48 passed (48) | 599 passed (599) | 0 | `step 1646` |
| HIST-085 | `2026-12-13T08:10:00Z` | `N/A` | 1 failed \| 47 passed (48) | 1 ⎯⎯⎯⎯⎯⎯⎯ | 0 | `step 1672` |
| HIST-086 | `2026-12-13T08:10:08Z` | `N/A` | 1 failed \| 47 passed (48) | 1 ⎯⎯⎯⎯⎯⎯⎯ | 0 | `step 1674` |
| HIST-087 | `2026-12-13T08:10:48Z` | `npm test (recovered from transcript execution)` | 48 passed (48) | 599 passed (599) | 0 | `step 1679` |
| HIST-088 | `2026-12-13T08:36:25Z` | `npm test (recovered from transcript execution)` | 2 failed (2) | 9 failed \| 66 passed (75) | 0 | `step 1703` |
| HIST-089 | `2026-12-13T08:36:59Z` | `npm test (recovered from transcript execution)` | 2 passed (2) | 75 passed (75) | 0 | `step 1710` |
| HIST-090 | `2026-12-13T08:38:31Z` | `npm test (recovered from transcript execution)` | 48 passed (48) | 602 passed (602) | 0 | `step 1738` |
| HIST-091 | `2026-12-13T08:40:12Z` | `npm test (recovered from transcript execution)` | 6 passed (6) | 112 passed (112) | 0 | `step 1760` |
| HIST-092 | `2026-12-13T08:42:01Z` | `npm test (recovered from transcript execution)` | 44 passed, 44 total | 477 passed, 477 total | 0 | `step 1781` |
| HIST-093 | `2026-12-13T08:42:38Z` | `npm test (recovered from transcript execution)` | 48 passed (48) | 602 passed (602) | 0 | `step 1788` |
| HIST-094 | `2026-12-13T09:36:57Z` | `N/A` | 48 passed (48) | 602 passed (602) | 0 | `step 1818` |
| HIST-095 | `2026-12-13T10:07:06Z` | `cd backend; npm test` | 44 passed, 44 total | 477 passed, 477 total | 0 | `step 1877` |
| HIST-096 | `2026-12-13T10:07:40Z` | `Set-Location frontend; npm test` | 48 passed (48) | 602 passed (602) | 0 | `step 1884` |
| HIST-097 | `2026-12-13T10:15:38Z` | `cd backend; npx jest tests/integration/events.addSeats.capacity.test.ts` | 1 failed, 1 total | 12 failed, 3 passed, 15 total | 1 | `step 1923` |
| HIST-098 | `2026-12-13T10:16:07Z` | `cd backend; npx jest tests/integration/events.addSeats.capacity.test.ts` | 1 failed, 1 total | 12 failed, 3 passed, 15 total | 1 | `step 1929` |
| HIST-099 | `2026-12-13T10:16:28Z` | `cd backend; npx jest tests/integration/events.addSeats.capacity.test.ts` | 1 failed, 1 total | 9 failed, 6 passed, 15 total | 1 | `step 1933` |
| HIST-100 | `2026-12-13T10:16:57Z` | `cd backend; npx jest tests/integration/events.addSeats.capacity.test.ts` | 1 passed, 1 total | 15 passed, 15 total | 0 | `step 1939` |
| HIST-101 | `2026-12-13T10:18:27Z` | `cd backend; npx jest tests/integration/events.addSeats.capacity.test.ts tests/integration/bookings.concurrency.test.ts tests/integration/bookings.cancel.concurrency.test.ts tests/integration/events.addSeats.concurrency.test.ts --runInBand` | 4 passed, 4 total | 52 passed, 52 total | 0 | `step 1961` |
| HIST-102 | `2026-12-13T10:18:43Z` | `cd frontend; npm test; tsc --noEmit; vite build` | 48 passed (48) | 602 passed (602) | 0 | `step 1964` |
| HIST-103 | `2026-12-13T10:20:52Z` | `cd backend; npm test` | 45 passed, 45 total | 492 passed, 492 total | 0 | `step 1969` |
| HIST-104 | `2026-12-13T10:25:32Z` | `cd frontend; npm test; tsc --noEmit; vite build` | 48 passed (48) | 602 passed (602) | 0 | `step 2017` |
| HIST-105 | `2026-12-13T10:46:41Z` | `cd frontend; npx vitest run EventsPage.reset FilterSheet.portal ToastSessionIsolation` | 3 failed (3) | 17 failed (17) | 1 | `step 2160` |
| HIST-106 | `2026-12-13T10:48:51Z` | `cd frontend; npm test; tsc --noEmit (3 TS errors in new test files)` | 51 passed (51) | 619 passed (619) | 1 | `step 2189` |
| HIST-107 | `2026-12-13T10:49:34Z` | `cd frontend; npm test; tsc --noEmit; vite build` | 51 passed (51) | 619 passed (619) | 0 | `step 2195` |
| HIST-108 | `2026-12-13T10:50:09Z` | `cd backend; npm test` | 45 passed, 45 total | 492 passed, 492 total | 0 | `step 2199` |
