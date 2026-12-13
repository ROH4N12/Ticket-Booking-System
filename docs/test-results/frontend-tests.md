# Frontend Test Results

- **Execution Date:** 2026-12-13T11:00:41.064Z
- **Git Revision:** `ec23cb229259dfb09aceed4a3ebf3388ebe591cb` (plus uncommitted working tree fixes)
- **Working Tree Status:** Modified (uncommitted fixes + regression tests)
- **Node.js Version:** v22.19.0
- **Vitest Version:** 5.1.2
- **Environment:** `jsdom` (31.2.0) — **Note:** these are simulated DOM unit/component/route tests using mocked API clients, NOT live browser tests (see [browser-verification.md](browser-verification.md) for live Chromium tests).
- **Command:** `npx vitest run --reporter=json`
- **Summary:** **117 test files** | **619 total** | **619 passed** | **0 failed** | **0 skipped/pending**

## File Summary

| Test File | Total | Passed | Failed | Skipped | Duration |
| :--- | :-: | :-: | :-: | :-: | :-: |
| `frontend/src/api/client.test.ts` | 34 | 34 | 0 | 0 | 40.2 ms |
| `frontend/src/auth/AuthProvider.test.tsx` | 11 | 11 | 0 | 0 | 614.9 ms |
| `frontend/src/auth/authStorage.test.ts` | 7 | 7 | 0 | 0 | 13.5 ms |
| `frontend/src/components/AddSeatsDialog.test.tsx` | 12 | 12 | 0 | 0 | 2449.1 ms |
| `frontend/src/components/AdminEventsTable.test.tsx` | 10 | 10 | 0 | 0 | 685.7 ms |
| `frontend/src/components/AdminEventsTableSkeleton.test.tsx` | 1 | 1 | 0 | 0 | 49.2 ms |
| `frontend/src/components/AppShell.test.tsx` | 8 | 8 | 0 | 0 | 574.3 ms |
| `frontend/src/components/BookingCard.test.tsx` | 11 | 11 | 0 | 0 | 500.9 ms |
| `frontend/src/components/BookingCardSkeleton.test.tsx` | 1 | 1 | 0 | 0 | 38.3 ms |
| `frontend/src/components/BookingModal.test.tsx` | 31 | 31 | 0 | 0 | 3850.5 ms |
| `frontend/src/components/CancelBookingDialog.test.tsx` | 13 | 13 | 0 | 0 | 1294.2 ms |
| `frontend/src/components/DeleteEventDialog.test.tsx` | 12 | 12 | 0 | 0 | 1339.5 ms |
| `frontend/src/components/ErrorBoundary.test.tsx` | 5 | 5 | 0 | 0 | 365.8 ms |
| `frontend/src/components/EventCard.test.tsx` | 13 | 13 | 0 | 0 | 556.7 ms |
| `frontend/src/components/EventCardSkeleton.test.tsx` | 1 | 1 | 0 | 0 | 43.4 ms |
| `frontend/src/components/EventFilterBar.desktop.test.tsx` | 2 | 2 | 0 | 0 | 338.2 ms |
| `frontend/src/components/EventFilterBar.mobile.test.tsx` | 15 | 15 | 0 | 0 | 2358.6 ms |
| `frontend/src/components/EventFilterBar.test.tsx` | 9 | 9 | 0 | 0 | 987.4 ms |
| `frontend/src/components/EventFormDialog.test.tsx` | 29 | 29 | 0 | 0 | 17154.3 ms |
| `frontend/src/components/FilterSheet.portal.test.tsx` | 1 | 1 | 0 | 0 | 313.8 ms |
| `frontend/src/components/toast/Toast.test.tsx` | 15 | 15 | 0 | 0 | 1441.9 ms |
| `frontend/src/components/toast/ToastSessionIsolation.test.tsx` | 6 | 6 | 0 | 0 | 1936.7 ms |
| `frontend/src/components/toast/ToastTriggers.test.tsx` | 7 | 7 | 0 | 0 | 4958.8 ms |
| `frontend/src/hooks/useDebouncedValue.test.ts` | 5 | 5 | 0 | 0 | 63.8 ms |
| `frontend/src/hooks/useDocumentTitle.test.tsx` | 2 | 2 | 0 | 0 | 32.4 ms |
| `frontend/src/hooks/useMediaQuery.test.ts` | 4 | 4 | 0 | 0 | 53.6 ms |
| `frontend/src/lib/adminEventFilter.test.ts` | 7 | 7 | 0 | 0 | 8.6 ms |
| `frontend/src/lib/bookingState.test.ts` | 4 | 4 | 0 | 0 | 3.4 ms |
| `frontend/src/lib/categories.test.ts` | 5 | 5 | 0 | 0 | 6.3 ms |
| `frontend/src/lib/categoryArt.test.ts` | 1 | 1 | 0 | 0 | 2.3 ms |
| `frontend/src/lib/dates.localDateTime.test.ts` | 12 | 12 | 0 | 0 | 11.2 ms |
| `frontend/src/lib/dates.test.ts` | 19 | 19 | 0 | 0 | 64.2 ms |
| `frontend/src/lib/eventFilters.test.ts` | 50 | 50 | 0 | 0 | 21.4 ms |
| `frontend/src/lib/eventForm.test.ts` | 46 | 46 | 0 | 0 | 20.6 ms |
| `frontend/src/lib/eventStatus.test.ts` | 15 | 15 | 0 | 0 | 6.2 ms |
| `frontend/src/lib/money.test.ts` | 19 | 19 | 0 | 0 | 8.6 ms |
| `frontend/src/lib/seatsToAdd.test.ts` | 10 | 10 | 0 | 0 | 11.1 ms |
| `frontend/src/lib/ticketCount.test.ts` | 16 | 16 | 0 | 0 | 11.4 ms |
| `frontend/src/pages/AdminEventsPage.test.tsx` | 22 | 22 | 0 | 0 | 4330.4 ms |
| `frontend/src/pages/AdminEventsRoute.test.tsx` | 11 | 11 | 0 | 0 | 4677 ms |
| `frontend/src/pages/EventsPage.mobile.test.tsx` | 5 | 5 | 0 | 0 | 1499.5 ms |
| `frontend/src/pages/EventsPage.reload.test.tsx` | 4 | 4 | 0 | 0 | 635.7 ms |
| `frontend/src/pages/EventsPage.reset.test.tsx` | 10 | 10 | 0 | 0 | 2628.7 ms |
| `frontend/src/pages/EventsPage.test.tsx` | 25 | 25 | 0 | 0 | 3659.2 ms |
| `frontend/src/pages/EventsRoute.test.tsx` | 7 | 7 | 0 | 0 | 2312.4 ms |
| `frontend/src/pages/LoginPage.test.tsx` | 34 | 34 | 0 | 0 | 16868.3 ms |
| `frontend/src/pages/MyBookingsPage.test.tsx` | 14 | 14 | 0 | 0 | 2003.8 ms |
| `frontend/src/routes/AdminRouting.test.tsx` | 4 | 4 | 0 | 0 | 1025.6 ms |
| `frontend/src/routes/BookingsRouting.test.tsx` | 3 | 3 | 0 | 0 | 935.4 ms |
| `frontend/src/routes/DocumentTitleRouting.test.tsx` | 2 | 2 | 0 | 0 | 779 ms |
| `frontend/src/routes/RouteGuards.test.tsx` | 9 | 9 | 0 | 0 | 334 ms |

## Individual Test Cases (619)

### `frontend/src/api/client.test.ts` (34/34 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-001 | API client › sends Authorization Bearer header when getToken returns a token | sends Authorization Bearer header when getToken returns a token | PASS | 9 ms |
| FE-002 | API client › omits Authorization header when getToken returns null | omits Authorization header when getToken returns null | PASS | 1 ms |
| FE-003 | API client › sends JSON body with Content-Type application/json | sends JSON body with Content-Type application/json | PASS | 1 ms |
| FE-004 | API client › returns parsed body on 2xx JSON response and undefined on 204 | returns parsed body on 2xx JSON response and undefined on 204 | PASS | 2 ms |
| FE-005 | API client › throws ApiError with status, code, and message from { error } JSON response | throws ApiError with status, code, and message from { error } JSON response | PASS | 3 ms |
| FE-006 | API client › throws ApiError with code UNKNOWN_ERROR when non-2xx response has no JSON body | throws ApiError with code UNKNOWN_ERROR when non-2xx response has no JSON body | PASS | 1 ms |
| FE-007 | API client › throws ApiError with status 0 and code NETWORK_ERROR when fetch rejects | throws ApiError with status 0 and code NETWORK_ERROR when fetch rejects | PASS | 1 ms |
| FE-008 | API client › calls onUnauthorized once and throws ApiError for 401 UNAUTHENTICATED | calls onUnauthorized once and throws ApiError for 401 UNAUTHENTICATED | PASS | 2 ms |
| FE-009 | API client › calls onUnauthorized once and throws ApiError for 401 TOKEN_EXPIRED | calls onUnauthorized once and throws ApiError for 401 TOKEN_EXPIRED | PASS | 2 ms |
| FE-010 | API client › calls onUnauthorized once and throws ApiError for 401 INVALID_TOKEN | calls onUnauthorized once and throws ApiError for 401 INVALID_TOKEN | PASS | 2 ms |
| FE-011 | API client › does not call onUnauthorized for 401 INVALID_CREDENTIALS | does not call onUnauthorized for 401 INVALID_CREDENTIALS | PASS | 2 ms |
| FE-012 | API client › does not call onUnauthorized for 403 FORBIDDEN | does not call onUnauthorized for 403 FORBIDDEN | PASS | 1 ms |
| FE-013 | API client › does not call onUnauthorized for 409 INSUFFICIENT_SEATS | does not call onUnauthorized for 409 INSUFFICIENT_SEATS | PASS | 1 ms |
| FE-014 | API client › login POSTs /api/auth/login without Authorization header | login POSTs /api/auth/login without Authorization header | PASS | 1 ms |
| FE-015 | API client › register POSTs /api/auth/register without Authorization header | register POSTs /api/auth/register without Authorization header | PASS | 3 ms |
| FE-016 | API client › listEvents GETs /api/events | listEvents GETs /api/events | PASS | 1 ms |
| FE-017 | API client › searchEvents GETs /api/events/search with URL-encoded provided params and omits blank q | searchEvents GETs /api/events/search with URL-encoded provided params and omits blank q | PASS | 2 ms |
| FE-018 | API client › createEvent, updateEvent, deleteEvent, and addSeats call their event endpoints | createEvent, updateEvent, deleteEvent, and addSeats call their event endpoints | PASS | 1 ms |
| FE-019 | API client › bookTickets, cancelBooking, and myBookings call their booking endpoints | bookTickets, cancelBooking, and myBookings call their booking endpoints | PASS | 1 ms |
| FE-020 | API client › friendlyMessage returns a user-facing sentence for EMAIL_ALREADY_REGISTERED | friendlyMessage returns a user-facing sentence for EMAIL_ALREADY_REGISTERED | PASS | 1 ms |
| FE-021 | API client › friendlyMessage returns a user-facing sentence for INVALID_CREDENTIALS | friendlyMessage returns a user-facing sentence for INVALID_CREDENTIALS | PASS | 0 ms |
| FE-022 | API client › friendlyMessage returns a user-facing sentence for UNAUTHENTICATED | friendlyMessage returns a user-facing sentence for UNAUTHENTICATED | PASS | 0 ms |
| FE-023 | API client › friendlyMessage returns a user-facing sentence for TOKEN_EXPIRED | friendlyMessage returns a user-facing sentence for TOKEN_EXPIRED | PASS | 0 ms |
| FE-024 | API client › friendlyMessage returns a user-facing sentence for INVALID_TOKEN | friendlyMessage returns a user-facing sentence for INVALID_TOKEN | PASS | 0 ms |
| FE-025 | API client › friendlyMessage returns a user-facing sentence for FORBIDDEN | friendlyMessage returns a user-facing sentence for FORBIDDEN | PASS | 0 ms |
| FE-026 | API client › friendlyMessage returns a user-facing sentence for DUPLICATE_EVENT_CODE | friendlyMessage returns a user-facing sentence for DUPLICATE_EVENT_CODE | PASS | 0 ms |
| FE-027 | API client › friendlyMessage returns a user-facing sentence for EVENT_NOT_FOUND | friendlyMessage returns a user-facing sentence for EVENT_NOT_FOUND | PASS | 0 ms |
| FE-028 | API client › friendlyMessage returns a user-facing sentence for EVENT_STARTED | friendlyMessage returns a user-facing sentence for EVENT_STARTED | PASS | 0 ms |
| FE-029 | API client › friendlyMessage returns a user-facing sentence for INSUFFICIENT_SEATS | friendlyMessage returns a user-facing sentence for INSUFFICIENT_SEATS | PASS | 0 ms |
| FE-030 | API client › friendlyMessage returns a user-facing sentence for BOOKING_NOT_FOUND | friendlyMessage returns a user-facing sentence for BOOKING_NOT_FOUND | PASS | 0 ms |
| FE-031 | API client › friendlyMessage returns a user-facing sentence for BOOKING_ALREADY_CANCELLED | friendlyMessage returns a user-facing sentence for BOOKING_ALREADY_CANCELLED | PASS | 0 ms |
| FE-032 | API client › friendlyMessage returns a user-facing sentence for NETWORK_ERROR | friendlyMessage returns a user-facing sentence for NETWORK_ERROR | PASS | 0 ms |
| FE-033 | API client › friendlyMessage returns the server message for VALIDATION_ERROR | friendlyMessage returns the server message for VALIDATION_ERROR | PASS | 0 ms |
| FE-034 | API client › friendlyMessage falls back for unknown codes and non-ApiError values | friendlyMessage falls back for unknown codes and non-ApiError values | PASS | 0 ms |

### `frontend/src/auth/AuthProvider.test.tsx` (11/11 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-035 | AuthProvider › reads initial state from the stored session | reads initial state from the stored session | PASS | 58 ms |
| FE-036 | AuthProvider › sets isAuthenticated to false when no stored session exists | sets isAuthenticated to false when no stored session exists | PASS | 12 ms |
| FE-037 | AuthProvider › stores session and updates user, token, and isAuthenticated on login success | stores session and updates user, token, and isAuthenticated on login success | PASS | 186 ms |
| FE-038 | AuthProvider › leaves state unchanged and rethrows ApiError on login failure | leaves state unchanged and rethrows ApiError on login failure | PASS | 84 ms |
| FE-039 | AuthProvider › sets isAdmin to true only for ADMIN role | sets isAdmin to true only for ADMIN role | PASS | 5 ms |
| FE-040 | AuthProvider › register calls API register and then login with the same credentials | register calls API register and then login with the same credentials | PASS | 43 ms |
| FE-041 | AuthProvider › register failure does not call login and rethrows ApiError | register failure does not call login and rethrows ApiError | PASS | 73 ms |
| FE-042 | AuthProvider › logout clears state and stored session | logout clears state and stored session | PASS | 48 ms |
| FE-043 | AuthProvider › clears state and sets sessionExpired true when API triggers onUnauthorized | clears state and sets sessionExpired true when API triggers onUnauthorized | PASS | 9 ms |
| FE-044 | AuthProvider › dismissSessionExpired sets sessionExpired to false | dismissSessionExpired sets sessionExpired to false | PASS | 56 ms |
| FE-045 | AuthProvider › resets sessionExpired to false after a successful login | resets sessionExpired to false after a successful login | PASS | 41 ms |

### `frontend/src/auth/authStorage.test.ts` (7/7 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-046 | authStorage › saveSession then loadSession returns the same token and user | saveSession then loadSession returns the same token and user | PASS | 5 ms |
| FE-047 | authStorage › loadSession returns null when nothing is stored | loadSession returns null when nothing is stored | PASS | 1 ms |
| FE-048 | authStorage › loadSession returns null and clears storage when stored JSON is corrupt | loadSession returns null and clears storage when stored JSON is corrupt | PASS | 1 ms |
| FE-049 | authStorage › loadSession returns null and clears storage when user is missing | loadSession returns null and clears storage when user is missing | PASS | 1 ms |
| FE-050 | authStorage › loadSession returns null and clears storage when token exp is in the past | loadSession returns null and clears storage when token exp is in the past | PASS | 1 ms |
| FE-051 | authStorage › clearSession removes the stored session entry | clearSession removes the stored session entry | PASS | 1 ms |
| FE-052 | authStorage › does not throw when sessionStorage throws on getItem, setItem, or removeItem | does not throw when sessionStorage throws on getItem, setItem, or removeItem | PASS | 4 ms |

### `frontend/src/components/AddSeatsDialog.test.tsx` (12/12 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-053 | AddSeatsDialog › renders a modal dialog labelled by "Add seats · Pacific Open Finals" | renders a modal dialog labelled by "Add seats · Pacific Open Finals" | PASS | 421 ms |
| FE-054 | AddSeatsDialog › shows current seats label, Seats to add input, and Cancel / Add seats buttons | shows current seats label, Seats to add input, and Cancel / Add seats buttons | PASS | 109 ms |
| FE-055 | AddSeatsDialog › focuses Seats to add on open, traps Tab/Shift+Tab, locks scroll, and closes on Escape/overlay/Cancel | focuses Seats to add on open, traps Tab/Shift+Tab, locks scroll, and closes on Escape/overlay/Cancel | PASS | 279 ms |
| FE-056 | AddSeatsDialog › shows inline validation error linked with aria-describedby and does not call API for invalid input | shows inline validation error linked with aria-describedby and does not call API for invalid input | PASS | 130 ms |
| FE-057 | AddSeatsDialog › calls addSeats(event.id, 50) once on submit and supports Enter key submission | calls addSeats(event.id, 50) once on submit and supports Enter key submission | PASS | 176 ms |
| FE-058 | AddSeatsDialog › disables input, Cancel, and Adding… while pending and blocks Escape, overlay click, and extra clicks | disables input, Cancel, and Adding… while pending and blocks Escape, overlay click, and extra clicks | PASS | 404 ms |
| FE-059 | AddSeatsDialog › calls onAdded once with the updated event on success | calls onAdded once with the updated event on success | PASS | 137 ms |
| FE-060 | AddSeatsDialog › shows started message with single Close button and calls onStale on EVENT_STARTED | shows started message with single Close button and calls onStale on EVENT_STARTED | PASS | 139 ms |
| FE-061 | AddSeatsDialog › shows stale message with single Close button and calls onStale on EVENT_NOT_FOUND | shows stale message with single Close button and calls onStale on EVENT_NOT_FOUND | PASS | 138 ms |
| FE-062 | AddSeatsDialog › shows VALIDATION_ERROR server message and FORBIDDEN friendlyMessage in role alert | shows VALIDATION_ERROR server message and FORBIDDEN friendlyMessage in role alert | PASS | 154 ms |
| FE-063 | AddSeatsDialog › allows retry on NETWORK_ERROR and shows fallback message on unknown error | allows retry on NETWORK_ERROR and shows fallback message on unknown error | PASS | 242 ms |
| FE-064 | AddSeatsDialog › does not update state after unmount | does not update state after unmount | PASS | 119 ms |

### `frontend/src/components/AdminEventsTable.test.tsx` (10/10 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-065 | AdminEventsTable › renders a table with caption "Events" and all required column headers | renders a table with caption "Events" and all required column headers | PASS | 219 ms |
| FE-066 | AdminEventsTable › renders one row per event in the given order | renders one row per event in the given order | PASS | 62 ms |
| FE-067 | AdminEventsTable › renders code, rowheader name, venue, category label, local date/time, price, and seats | renders code, rowheader name, venue, category label, local date/time, price, and seats | PASS | 64 ms |
| FE-068 | AdminEventsTable › renders Available, Few seats left, Sold out, and Started statuses with data-status and hidden icons | renders Available, Few seats left, Sold out, and Started statuses with data-status and hidden icons | PASS | 31 ms |
| FE-069 | AdminEventsTable › renders accessible Add seats, Edit, and Delete buttons with expected visible text | renders accessible Add seats, Edit, and Delete buttons with expected visible text | PASS | 23 ms |
| FE-070 | AdminEventsTable › calls onAddSeats, onEdit, and onDelete once with the row event when clicked | calls onAddSeats, onEdit, and onDelete once with the row event when clicked | PASS | 185 ms |
| FE-071 | AdminEventsTable › disables Add seats for a started event while keeping Edit and Delete enabled | disables Add seats for a started event while keeping Edit and Delete enabled | PASS | 74 ms |
| FE-072 | AdminEventsTable › keeps Add seats enabled for a sold-out future event | keeps Add seats enabled for a sold-out future event | PASS | 10 ms |
| FE-073 | AdminEventsTable › wraps the table in a focusable region named "Events table" | wraps the table in a focusable region named "Events table" | PASS | 12 ms |
| FE-074 | AdminEventsTable › renders only the header row when events is empty | renders only the header row when events is empty | PASS | 6 ms |

### `frontend/src/components/AdminEventsTableSkeleton.test.tsx` (1/1 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-075 | AdminEventsTableSkeleton › renders placeholder rows hidden from assistive technology | renders placeholder rows hidden from assistive technology | PASS | 49 ms |

### `frontend/src/components/AppShell.test.tsx` (8/8 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-076 | AppShell › shows the signed-in user name and User role badge for a regular user | shows the signed-in user name and User role badge for a regular user | PASS | 115 ms |
| FE-077 | AppShell › shows the signed-in user name and Admin role badge for an admin | shows the signed-in user name and Admin role badge for an admin | PASS | 19 ms |
| FE-078 | AppShell › shows Events and My Bookings links for every signed-in user | shows Events and My Bookings links for every signed-in user | PASS | 151 ms |
| FE-079 | AppShell › hides the Admin link for a regular user and shows it for an admin | hides the Admin link for a regular user and shows it for an admin | PASS | 45 ms |
| FE-080 | AppShell › marks the active route link with aria-current="page" | marks the active route link with aria-current="page" | PASS | 31 ms |
| FE-081 | AppShell › clicking Sign out clears the session and navigates to /login | clicking Sign out clears the session and navigates to /login | PASS | 100 ms |
| FE-082 | AppShell › shows a dismissible session expired banner when sessionExpired is true | shows a dismissible session expired banner when sessionExpired is true | PASS | 64 ms |
| FE-083 | AppShell › uses a nav landmark and keeps navigation links keyboard focusable | uses a nav landmark and keeps navigation links keyboard focusable | PASS | 47 ms |

### `frontend/src/components/BookingCard.test.tsx` (11/11 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-084 | BookingCard › renders an article with a level-2 heading containing the event name | renders an article with a level-2 heading containing the event name | PASS | 221 ms |
| FE-085 | BookingCard › shows code, category badge, Booking #4821, venue, event time, booked time, tickets label, and total price | shows code, category badge, Booking #4821, venue, event time, booked time, tickets label, and total price | PASS | 24 ms |
| FE-086 | BookingCard › shows Confirmed and a Cancel button for a cancellable booking | shows Confirmed and a Cancel button for a cancellable booking | PASS | 16 ms |
| FE-087 | BookingCard › calls onCancel once with the booking when clicking Cancel | calls onCancel once with the booking when clicking Cancel | PASS | 59 ms |
| FE-088 | BookingCard › shows Confirmed and Event started chip with no Cancel button when event has started | shows Confirmed and Event started chip with no Cancel button when event has started | PASS | 22 ms |
| FE-089 | BookingCard › shows Cancelled, keeps total price, hides Cancel button, and never mentions refund | shows Cancelled, keeps total price, hides Cancel button, and never mentions refund | PASS | 21 ms |
| FE-090 | BookingCard › shows Cancelled rather than Event started for a cancelled booking on a started event | shows Cancelled rather than Event started for a cancelled booking on a started event | PASS | 45 ms |
| FE-091 | BookingCard › hides status icons from assistive technology while keeping status text visible | hides status icons from assistive technology while keeping status text visible | PASS | 40 ms |
| FE-092 | BookingCard › sets data-state on the article for cancellable, event_started, and cancelled | sets data-state on the article for cancellable, event_started, and cancelled | PASS | 35 ms |
| FE-093 | BookingCard › renders a decorative aria-hidden art area with data-category | renders a decorative aria-hidden art area with data-category | PASS | 8 ms |
| FE-094 | BookingCard › renders singular "1 ticket" when tickets is 1 | renders singular "1 ticket" when tickets is 1 | PASS | 8 ms |

### `frontend/src/components/BookingCardSkeleton.test.tsx` (1/1 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-095 | BookingCardSkeleton › renders a placeholder hidden from assistive technology | renders a placeholder hidden from assistive technology | PASS | 38 ms |

### `frontend/src/components/BookingModal.test.tsx` (31/31 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-096 | BookingModal › renders a modal dialog labelled by a level-2 heading with the event name | renders a modal dialog labelled by a level-2 heading with the event name | PASS | 397 ms |
| FE-097 | BookingModal › shows code, category badge, venue, local date/time, price per ticket, and seats left | shows code, category badge, venue, local date/time, price per ticket, and seats left | PASS | 74 ms |
| FE-098 | BookingModal › renders Number of tickets starting at 1 with Decrease and Increase buttons | renders Number of tickets starting at 1 with Decrease and Increase buttons | PASS | 42 ms |
| FE-099 | BookingModal › shows "1 × $85.00" and "Total $85.00" initially | shows "1 × $85.00" and "Total $85.00" initially | PASS | 21 ms |
| FE-100 | BookingModal › moves focus to the ticket field on open | moves focus to the ticket field on open | PASS | 30 ms |
| FE-101 | BookingModal › traps focus with Tab and Shift+Tab inside the dialog | traps focus with Tab and Shift+Tab inside the dialog | PASS | 141 ms |
| FE-102 | BookingModal › calls onClose on Escape and overlay click, but not when clicking inside dialog | calls onClose on Escape and overlay click, but not when clicking inside dialog | PASS | 209 ms |
| FE-103 | BookingModal › calls onClose when clicking Close or Cancel | calls onClose when clicking Close or Cancel | PASS | 143 ms |
| FE-104 | BookingModal › locks page scrolling while open and restores it on unmount | locks page scrolling while open and restores it on unmount | PASS | 19 ms |
| FE-105 | BookingModal › clicking Increase updates count to 2 and total to $170.00 | clicking Increase updates count to 2 and total to $170.00 | PASS | 96 ms |
| FE-106 | BookingModal › disables Decrease at 1 and Increase at seatsAvailable | disables Decrease at 1 and Increase at seatsAvailable | PASS | 48 ms |
| FE-107 | BookingModal › typing 3 updates the total | typing 3 updates the total | PASS | 137 ms |
| FE-108 | BookingModal › typing 0 shows error, sets aria-invalid and aria-describedby, shows "—", and disables Confirm | typing 0 shows error, sets aria-invalid and aria-describedby, shows "—", and disables Confirm | PASS | 99 ms |
| FE-109 | BookingModal › typing 22 with 18 seats shows "Only 18 seats left" and disables Confirm | typing 22 with 18 seats shows "Only 18 seats left" and disables Confirm | PASS | 118 ms |
| FE-110 | BookingModal › correcting an invalid value clears the message and enables Confirm | correcting an invalid value clears the message and enables Confirm | PASS | 261 ms |
| FE-111 | BookingModal › shows "Total $0.00" for a free event and allows booking | shows "Total $0.00" for a free event and allows booking | PASS | 67 ms |
| FE-112 | BookingModal › Confirm Booking calls bookTickets(event.id, 2) once with a number | Confirm Booking calls bookTickets(event.id, 2) once with a number | PASS | 104 ms |
| FE-113 | BookingModal › pressing Enter in the ticket field submits once | pressing Enter in the ticket field submits once | PASS | 33 ms |
| FE-114 | BookingModal › disables controls and ignores Escape/overlay clicks while booking is pending | disables controls and ignores Escape/overlay clicks while booking is pending | PASS | 250 ms |
| FE-115 | BookingModal › shows Booking confirmed view, summary line, booking id, status announcement, and focuses heading | shows Booking confirmed view, summary line, booking id, status announcement, and focuses heading | PASS | 193 ms |
| FE-116 | BookingModal › calls onBooked once with the booking response on success | calls onBooked once with the booking response on success | PASS | 118 ms |
| FE-117 | BookingModal › Back to Events calls onClose, and My Bookings navigates to /bookings and calls onClose | Back to Events calls onClose, and My Bookings navigates to /bookings and calls onClose | PASS | 318 ms |
| FE-118 | BookingModal › uses singular "1 ticket" in confirmation summary when 1 ticket is booked | uses singular "1 ticket" in confirmation summary when 1 ticket is booked | PASS | 90 ms |
| FE-119 | BookingModal › on INSUFFICIENT_SEATS shows server alert, keeps count, calls onStale, and disables Confirm until count changes | on INSUFFICIENT_SEATS shows server alert, keeps count, calls onStale, and disables Confirm until count changes | PASS | 212 ms |
| FE-120 | BookingModal › on EVENT_STARTED switches to started view and calls onStale | on EVENT_STARTED switches to started view and calls onStale | PASS | 69 ms |
| FE-121 | BookingModal › on EVENT_NOT_FOUND shows unavailable message with only Close and calls onStale | on EVENT_NOT_FOUND shows unavailable message with only Close and calls onStale | PASS | 72 ms |
| FE-122 | BookingModal › shows NETWORK_ERROR, VALIDATION_ERROR, and unknown error messages while leaving Confirm enabled | shows NETWORK_ERROR, VALIDATION_ERROR, and unknown error messages while leaving Confirm enabled | PASS | 236 ms |
| FE-123 | BookingModal › opens in started view when event has started, and sold-out view when 0 seats remain | opens in started view when event has started, and sold-out view when 0 seats remain | PASS | 25 ms |
| FE-124 | BookingModal › switches to started view when rerendered with a later now past startsAt | switches to started view when rerendered with a later now past startsAt | PASS | 18 ms |
| FE-125 | BookingModal › updates validation when event seatsAvailable shrinks, and switches to sold-out at 0 | updates validation when event seatsAvailable shrinks, and switches to sold-out at 0 | PASS | 138 ms |
| FE-126 | BookingModal › ignores async resolution after unmount without act warnings | ignores async resolution after unmount without act warnings | PASS | 74 ms |

### `frontend/src/components/CancelBookingDialog.test.tsx` (13/13 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-127 | CancelBookingDialog › renders a modal dialog labelled by a level-2 heading with singular/plural ticket wording | renders a modal dialog labelled by a level-2 heading with singular/plural ticket wording | PASS | 222 ms |
| FE-128 | CancelBookingDialog › shows consequence text and Keep booking / Yes, cancel booking buttons | shows consequence text and Keep booking / Yes, cancel booking buttons | PASS | 46 ms |
| FE-129 | CancelBookingDialog › moves focus to Keep booking on open | moves focus to Keep booking on open | PASS | 16 ms |
| FE-130 | CancelBookingDialog › traps focus with Tab and Shift+Tab inside the dialog | traps focus with Tab and Shift+Tab inside the dialog | PASS | 82 ms |
| FE-131 | CancelBookingDialog › closes on Escape, overlay click, and Keep booking, and locks body scroll until unmount | closes on Escape, overlay click, and Keep booking, and locks body scroll until unmount | PASS | 246 ms |
| FE-132 | CancelBookingDialog › calls cancelBooking(booking.id) once when clicking Yes, cancel booking | calls cancelBooking(booking.id) once when clicking Yes, cancel booking | PASS | 31 ms |
| FE-133 | CancelBookingDialog › disables controls and ignores Escape/overlay clicks while pending | disables controls and ignores Escape/overlay clicks while pending | PASS | 242 ms |
| FE-134 | CancelBookingDialog › calls onCancelled once with the response booking on success | calls onCancelled once with the response booking on success | PASS | 36 ms |
| FE-135 | CancelBookingDialog › shows message, single Close button, and calls onStale (not onCancelled) on BOOKING_ALREADY_CANCELLED | shows message, single Close button, and calls onStale (not onCancelled) on BOOKING_ALREADY_CANCELLED | PASS | 91 ms |
| FE-136 | CancelBookingDialog › shows message, single Close button, and calls onStale on EVENT_STARTED | shows message, single Close button, and calls onStale on EVENT_STARTED | PASS | 87 ms |
| FE-137 | CancelBookingDialog › shows message, single Close button, and calls onStale on BOOKING_NOT_FOUND | shows message, single Close button, and calls onStale on BOOKING_NOT_FOUND | PASS | 71 ms |
| FE-138 | CancelBookingDialog › keeps both buttons for retry on NETWORK_ERROR and shows fallback for unknown error | keeps both buttons for retry on NETWORK_ERROR and shows fallback for unknown error | PASS | 93 ms |
| FE-139 | CancelBookingDialog › ignores async resolution after unmount without act warnings | ignores async resolution after unmount without act warnings | PASS | 31 ms |

### `frontend/src/components/DeleteEventDialog.test.tsx` (12/12 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-140 | DeleteEventDialog › renders a modal dialog labelled by a level-2 heading built from name and code | renders a modal dialog labelled by a level-2 heading built from name and code | PASS | 239 ms |
| FE-141 | DeleteEventDialog › shows consequence text and Cancel / Delete event buttons | shows consequence text and Cancel / Delete event buttons | PASS | 20 ms |
| FE-142 | DeleteEventDialog › moves focus to Cancel on open | moves focus to Cancel on open | PASS | 11 ms |
| FE-143 | DeleteEventDialog › traps focus with Tab and Shift+Tab between Cancel and Delete event | traps focus with Tab and Shift+Tab between Cancel and Delete event | PASS | 157 ms |
| FE-144 | DeleteEventDialog › closes on Escape, overlay click, and Cancel, ignores inner clicks, and locks body scroll | closes on Escape, overlay click, and Cancel, ignores inner clicks, and locks body scroll | PASS | 278 ms |
| FE-145 | DeleteEventDialog › calls deleteEvent(event.id) once when Delete event is clicked | calls deleteEvent(event.id) once when Delete event is clicked | PASS | 27 ms |
| FE-146 | DeleteEventDialog › disables buttons, shows Deleting…, blocks close/duplicate clicks while pending | disables buttons, shows Deleting…, blocks close/duplicate clicks while pending | PASS | 206 ms |
| FE-147 | DeleteEventDialog › calls onDeleted once with the event on success and does not call onStale | calls onDeleted once with the event on success and does not call onStale | PASS | 51 ms |
| FE-148 | DeleteEventDialog › shows stale message in alert with Close button and calls onStale on EVENT_NOT_FOUND | shows stale message in alert with Close button and calls onStale on EVENT_NOT_FOUND | PASS | 82 ms |
| FE-149 | DeleteEventDialog › shows friendlyMessage in alert with Close button on FORBIDDEN without calling onDeleted or onStale | shows friendlyMessage in alert with Close button on FORBIDDEN without calling onDeleted or onStale | PASS | 79 ms |
| FE-150 | DeleteEventDialog › keeps both buttons on NETWORK_ERROR to allow retry and shows fallback for unknown errors | keeps both buttons on NETWORK_ERROR to allow retry and shows fallback for unknown errors | PASS | 125 ms |
| FE-151 | DeleteEventDialog › does not update state after unmount | does not update state after unmount | PASS | 64 ms |

### `frontend/src/components/ErrorBoundary.test.tsx` (5/5 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-152 | ErrorBoundary › renders its children when nothing throws | renders its children when nothing throws | PASS | 59 ms |
| FE-153 | ErrorBoundary › shows a level-1 heading "Something went wrong" and reload message in role alert when a child throws | shows a level-1 heading "Something went wrong" and reload message in role alert when a child throws | PASS | 180 ms |
| FE-154 | ErrorBoundary › does not expose the thrown error message or stack in the fallback UI | does not expose the thrown error message or stack in the fallback UI | PASS | 14 ms |
| FE-155 | ErrorBoundary › calls onReload once when "Reload page" is clicked | calls onReload once when "Reload page" is clicked | PASS | 92 ms |
| FE-156 | ErrorBoundary › does not render children again after the fallback appears | does not render children again after the fallback appears | PASS | 21 ms |

### `frontend/src/components/EventCard.test.tsx` (13/13 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-157 | EventCard › renders an article with a level-2 heading containing the event name | renders an article with a level-2 heading containing the event name | PASS | 235 ms |
| FE-158 | EventCard › shows code, category badge, venue, local date/time in Asia/Kolkata, and formatted price | shows code, category badge, venue, local date/time in Asia/Kolkata, and formatted price | PASS | 51 ms |
| FE-159 | EventCard › shows "18 seats available" and an enabled Book Tickets button for an available event | shows "18 seats available" and an enabled Book Tickets button for an available event | PASS | 26 ms |
| FE-160 | EventCard › shows "Few seats left (4)" and an enabled button when 4 seats remain | shows "Few seats left (4)" and an enabled button when 4 seats remain | PASS | 20 ms |
| FE-161 | EventCard › shows "Sold out" and a disabled button with text "Sold out" when 0 seats remain | shows "Sold out" and a disabled button with text "Sold out" when 0 seats remain | PASS | 32 ms |
| FE-162 | EventCard › shows "Started" and a disabled button with text "Started" when event has started | shows "Started" and a disabled button with text "Started" when event has started | PASS | 16 ms |
| FE-163 | EventCard › shows "Started" rather than "Sold out" when a started event has 0 seats | shows "Started" rather than "Sold out" when a started event has 0 seats | PASS | 18 ms |
| FE-164 | EventCard › calls onBook once with the event when clicking the enabled Book Tickets button | calls onBook once with the event when clicking the enabled Book Tickets button | PASS | 59 ms |
| FE-165 | EventCard › does not call onBook when clicking a disabled button | does not call onBook when clicking a disabled button | PASS | 37 ms |
| FE-166 | EventCard › marks status icons as aria-hidden while keeping status labels as visible text | marks status icons as aria-hidden while keeping status labels as visible text | PASS | 12 ms |
| FE-167 | EventCard › sets data-status on the article for available, few_seats, sold_out, and started | sets data-status on the article for available, few_seats, sold_out, and started | PASS | 31 ms |
| FE-168 | EventCard › renders a decorative aria-hidden art area with data-category | renders a decorative aria-hidden art area with data-category | PASS | 8 ms |
| FE-169 | EventCard › treats startsAt equal to now as started and 1ms later as available | treats startsAt equal to now as started and 1ms later as available | PASS | 11 ms |

### `frontend/src/components/EventCardSkeleton.test.tsx` (1/1 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-170 | EventCardSkeleton › renders a placeholder hidden from assistive technology | renders a placeholder hidden from assistive technology | PASS | 43 ms |

### `frontend/src/components/EventFilterBar.desktop.test.tsx` (2/2 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-171 | EventFilterBar desktop regression › renders inline fields and category buttons without a Filters button when matchMedia returns false | renders inline fields and category buttons without a Filters button when matchMedia returns false | PASS | 318 ms |
| FE-172 | EventFilterBar desktop regression › renders inline fields and category buttons without a Filters button when matchMedia is undefined | renders inline fields and category buttons without a Filters button when matchMedia is undefined | PASS | 20 ms |

### `frontend/src/components/EventFilterBar.mobile.test.tsx` (15/15 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-173 | EventFilterBar mobile layout › keeps the "Filter events" search landmark and search field outside any dialog | keeps the "Filter events" search landmark and search field outside any dialog | PASS | 302 ms |
| FE-174 | EventFilterBar mobile layout › shows a Filters button with aria-haspopup="dialog" and hides secondary fields until opened | shows a Filters button with aria-haspopup="dialog" and hides secondary fields until opened | PASS | 65 ms |
| FE-175 | EventFilterBar mobile layout › shows active filter count in Filters button name and current category line | shows active filter count in Filters button name and current category line | PASS | 38 ms |
| FE-176 | EventFilterBar mobile layout › shows Reset filters button outside the sheet only when at least one filter is active | shows Reset filters button outside the sheet only when at least one filter is active | PASS | 108 ms |
| FE-177 | EventFilterBar mobile layout › opens a modal FilterSheet dialog containing Category group, four fields, Reset filters, Close filters, and primary button | opens a modal FilterSheet dialog containing Category group, four fields, Reset filters, Close filters, and primary button | PASS | 137 ms |
| FE-178 | EventFilterBar mobile layout › formats the primary button label for 6, 1, 0, and undefined resultCount | formats the primary button label for 6, 1, 0, and undefined resultCount | PASS | 153 ms |
| FE-179 | EventFilterBar mobile layout › moves focus to the sheet heading (tabIndex -1) on open | moves focus to the sheet heading (tabIndex -1) on open | PASS | 93 ms |
| FE-180 | EventFilterBar mobile layout › traps Tab and Shift+Tab between first and last focusable elements inside the sheet | traps Tab and Shift+Tab between first and last focusable elements inside the sheet | PASS | 245 ms |
| FE-181 | EventFilterBar mobile layout › closes on Escape, overlay click, Close filters, and primary button, locks/restores scroll, ignores inner clicks, and returns focus to Filters | closes on Escape, overlay click, Close filters, and primary button, locks/restores scroll, ignores inner clicks, and returns focus to Filters | PASS | 602 ms |
| FE-182 | EventFilterBar mobile layout › calls onChange for category chips, dates, and prices inside the sheet with aria-pressed | calls onChange for category chips, dates, and prices inside the sheet with aria-pressed | PASS | 171 ms |
| FE-183 | EventFilterBar mobile layout › shows validation errors for from, to, min, and max inside the sheet with aria-invalid and aria-describedby | shows validation errors for from, to, min, and max inside the sheet with aria-invalid and aria-describedby | PASS | 122 ms |
| FE-184 | EventFilterBar mobile layout › calls onReset from inside the sheet and leaves the sheet open | calls onReset from inside the sheet and leaves the sheet open | PASS | 150 ms |
| FE-185 | EventFilterBar mobile layout › keeps the result summary visible outside the sheet with role status | keeps the result summary visible outside the sheet with role status | PASS | 119 ms |
| FE-186 | EventFilterBar mobile layout › closes the sheet and switches to desktop layout when media query stops matching, and back when it matches again | closes the sheet and switches to desktop layout when media query stops matching, and back when it matches again | PASS | 45 ms |
| FE-187 | EventFilterBar mobile layout › does not update state after unmount when media query changes | does not update state after unmount when media query changes | PASS | 7 ms |

### `frontend/src/components/EventFilterBar.test.tsx` (9/9 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-188 | EventFilterBar › renders a search landmark with accessible name "Filter events" | renders a search landmark with accessible name "Filter events" | PASS | 167 ms |
| FE-189 | EventFilterBar › renders labeled inputs for search, from date, to date, min price, and max price | renders labeled inputs for search, from date, to date, min price, and max price | PASS | 25 ms |
| FE-190 | EventFilterBar › renders Category group with All, Concert, Conference, Sports, and Theatre chips and aria-pressed | renders Category group with All, Concert, Conference, Sports, and Theatre chips and aria-pressed | PASS | 72 ms |
| FE-191 | EventFilterBar › typing into search calls onChange with the new q and other values unchanged | typing into search calls onChange with the new q and other values unchanged | PASS | 122 ms |
| FE-192 | EventFilterBar › choosing a date, typing a price, and clicking a category chip each call onChange | choosing a date, typing a price, and clicking a category chip each call onChange | PASS | 346 ms |
| FE-193 | EventFilterBar › clicking All sets category to empty string | clicking All sets category to empty string | PASS | 123 ms |
| FE-194 | EventFilterBar › displays field errors with aria-invalid and aria-describedby only on invalid inputs | displays field errors with aria-invalid and aria-describedby only on invalid inputs | PASS | 14 ms |
| FE-195 | EventFilterBar › renders resultSummary inside an element with role status | renders resultSummary inside an element with role status | PASS | 12 ms |
| FE-196 | EventFilterBar › clicking Reset filters calls onReset | clicking Reset filters calls onReset | PASS | 107 ms |

### `frontend/src/components/EventFormDialog.test.tsx` (29/29 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-197 | EventFormDialog › renders a modal dialog labelled by "Add Event" in create mode and "Edit Event" in edit mode | renders a modal dialog labelled by "Add Event" in create mode and "Edit Event" in edit mode | PASS | 296 ms |
| FE-198 | EventFormDialog › shows all create fields and Cancel / Save Event buttons | shows all create fields and Cancel / Save Event buttons | PASS | 45 ms |
| FE-199 | EventFormDialog › lists "Select a category" first followed by Concert, Conference, Sports, and Theatre | lists "Select a category" first followed by Concert, Conference, Sports, and Theatre | PASS | 20 ms |
| FE-200 | EventFormDialog › pre-fills fields in edit mode with a read-only seats field linked to its note | pre-fills fields in edit mode with a read-only seats field linked to its note | PASS | 28 ms |
| FE-201 | EventFormDialog › moves focus to Event code on open | moves focus to Event code on open | PASS | 12 ms |
| FE-202 | EventFormDialog › traps Tab and Shift+Tab within the dialog | traps Tab and Shift+Tab within the dialog | PASS | 129 ms |
| FE-203 | EventFormDialog › closes on Escape, overlay click, and Cancel, ignores inner clicks, and locks body scroll | closes on Escape, overlay click, and Cancel, ignores inner clicks, and locks body scroll | PASS | 258 ms |
| FE-204 | EventFormDialog › shows all field errors with aria-invalid and aria-describedby when submitting an empty create form | shows all field errors with aria-invalid and aria-describedby when submitting an empty create form | PASS | 132 ms |
| FE-205 | EventFormDialog › focuses the first invalid field after a failed submit | focuses the first invalid field after a failed submit | PASS | 182 ms |
| FE-206 | EventFormDialog › clears a field error on the next submit once corrected | clears a field error on the next submit once corrected | PASS | 289 ms |
| FE-207 | EventFormDialog › passes client validation with a past date and price of 0 | passes client validation with a past date and price of 0 | PASS | 870 ms |
| FE-208 | EventFormDialog › calls createEvent once with normalized values on valid submit | calls createEvent once with normalized values on valid submit | PASS | 1208 ms |
| FE-209 | EventFormDialog › submits once when pressing Enter in a text field | submits once when pressing Enter in a text field | PASS | 1304 ms |
| FE-210 | EventFormDialog › disables fields, Cancel, and Saving… while pending and ignores Escape, overlay click, and extra clicks | disables fields, Cancel, and Saving… while pending and ignores Escape, overlay click, and extra clicks | PASS | 1691 ms |
| FE-211 | EventFormDialog › calls onSaved once with the created event and does not call onStale | calls onSaved once with the created event and does not call onStale | PASS | 1280 ms |
| FE-212 | EventFormDialog › handles DUPLICATE_EVENT_CODE under the code field, focuses it, keeps typed values, and clears on typing | handles DUPLICATE_EVENT_CODE under the code field, focuses it, keeps typed values, and clears on typing | PASS | 1442 ms |
| FE-213 | EventFormDialog › shows server message in role alert on VALIDATION_ERROR and keeps values | shows server message in role alert on VALIDATION_ERROR and keeps values | PASS | 1462 ms |
| FE-214 | EventFormDialog › shows friendlyMessage in role alert on FORBIDDEN | shows friendlyMessage in role alert on FORBIDDEN | PASS | 1372 ms |
| FE-215 | EventFormDialog › shows NETWORK_ERROR and unknown error messages while preserving values and re-enabling Save Event | shows NETWORK_ERROR and unknown error messages while preserving values and re-enabling Save Event | PASS | 1454 ms |
| FE-216 | EventFormDialog › sends only { name } when only name changes in edit mode | sends only { name } when only name changes in edit mode | PASS | 321 ms |
| FE-217 | EventFormDialog › sends only priceCents when only price changes in edit mode | sends only priceCents when only price changes in edit mode | PASS | 211 ms |
| FE-218 | EventFormDialog › sends only startsAt ISO instant when only date-time changes in edit mode | sends only startsAt ISO instant when only date-time changes in edit mode | PASS | 63 ms |
| FE-219 | EventFormDialog › does not include code when retyping the same code in different letter case | does not include code when retyping the same code in different letter case | PASS | 510 ms |
| FE-220 | EventFormDialog › shows "No changes to save" in role status without calling the API when nothing changed | shows "No changes to save" in role status without calling the API when nothing changed | PASS | 74 ms |
| FE-221 | EventFormDialog › never sends seatsAvailable in updateEvent | never sends seatsAvailable in updateEvent | PASS | 344 ms |
| FE-222 | EventFormDialog › shows duplicate code field error on edit and keeps typed values | shows duplicate code field error on edit and keeps typed values | PASS | 259 ms |
| FE-223 | EventFormDialog › shows stale message with single Close button and calls onStale on EVENT_NOT_FOUND in edit mode | shows stale message with single Close button and calls onStale on EVENT_NOT_FOUND in edit mode | PASS | 290 ms |
| FE-224 | EventFormDialog › calls onSaved once with updated event on edit success | calls onSaved once with updated event on edit success | PASS | 407 ms |
| FE-225 | EventFormDialog › does not update state after unmount | does not update state after unmount | PASS | 1198 ms |

### `frontend/src/components/FilterSheet.portal.test.tsx` (1/1 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-226 | FilterSheet portal rendering › renders FilterSheet dialog outside the .glass filter section via document.body portal | renders FilterSheet dialog outside the .glass filter section via document.body portal | PASS | 314 ms |

### `frontend/src/components/toast/Toast.test.tsx` (15/15 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-227 | ToastProvider and ToastViewport › does not render a Notifications region before any toast is shown | does not render a Notifications region before any toast is shown | PASS | 103 ms |
| FE-228 | ToastProvider and ToastViewport › shows the message inside a region named Notifications when showToast is called | shows the message inside a region named Notifications when showToast is called | PASS | 207 ms |
| FE-229 | ToastProvider and ToastViewport › renders a decorative icon and a Dismiss notification button on each toast | renders a decorative icon and a Dismiss notification button on each toast | PASS | 81 ms |
| FE-230 | ToastProvider and ToastViewport › removes the toast when dismissed and removes the region when the last toast goes | removes the toast when dismissed and removes the region when the last toast goes | PASS | 213 ms |
| FE-231 | ToastProvider and ToastViewport › auto-dismisses a toast after 5000 ms while remaining visible at 4999 ms | auto-dismisses a toast after 5000 ms while remaining visible at 4999 ms | PASS | 34 ms |
| FE-232 | ToastProvider and ToastViewport › pauses auto-dismiss while hovered and restarts a full 5000 ms on mouse leave | pauses auto-dismiss while hovered and restarts a full 5000 ms on mouse leave | PASS | 32 ms |
| FE-233 | ToastProvider and ToastViewport › pauses auto-dismiss while focused inside a toast and restarts a full 5000 ms on blur | pauses auto-dismiss while focused inside a toast and restarts a full 5000 ms on blur | PASS | 34 ms |
| FE-234 | ToastProvider and ToastViewport › caps visible toasts at three and removes the oldest when a fourth is added | caps visible toasts at three and removes the oldest when a fourth is added | PASS | 290 ms |
| FE-235 | ToastProvider and ToastViewport › deduplicates an already visible message and restarts its timer | deduplicates an already visible message and restarts its timer | PASS | 30 ms |
| FE-236 | ToastProvider and ToastViewport › ignores empty and whitespace-only messages | ignores empty and whitespace-only messages | PASS | 62 ms |
| FE-237 | ToastProvider and ToastViewport › contains no role status, role alert, or aria-live inside the Notifications region | contains no role status, role alert, or aria-live inside the Notifications region | PASS | 80 ms |
| FE-238 | ToastProvider and ToastViewport › displays toasts in the order they were shown | displays toasts in the order they were shown | PASS | 155 ms |
| FE-239 | ToastProvider and ToastViewport › keeps showToast function identity stable across child rerenders | keeps showToast function identity stable across child rerenders | PASS | 107 ms |
| FE-240 | ToastProvider and ToastViewport › returns a no-op showToast when used outside ToastProvider | returns a no-op showToast when used outside ToastProvider | PASS | 4 ms |
| FE-241 | ToastProvider and ToastViewport › clears pending timers on unmount without act warnings or state updates | clears pending timers on unmount without act warnings or state updates | PASS | 9 ms |

### `frontend/src/components/toast/ToastSessionIsolation.test.tsx` (6/6 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-242 | Toast session isolation › clears a visible booking cancellation toast on logout and stays cleared when another account signs in | clears a visible booking cancellation toast on logout and stays cleared when another account signs in | PASS | 979 ms |
| FE-243 | Toast session isolation › clears active toasts when admin switches to a customer account | clears active toasts when admin switches to a customer account | PASS | 372 ms |
| FE-244 | Toast session isolation › clears active toasts on session expiration while preserving the session-expired message | clears active toasts on session expiration while preserving the session-expired message | PASS | 158 ms |
| FE-245 | Toast session isolation › prevents delayed previous-session async cancellation from showing a toast after logout | prevents delayed previous-session async cancellation from showing a toast after logout | PASS | 121 ms |
| FE-246 | Toast session isolation › preserves toasts during ordinary navigation within the same authenticated session | preserves toasts during ordinary navigation within the same authenticated session | PASS | 204 ms |
| FE-247 | Toast session isolation › cleans up pending timers on logout so advancing timers does not throw or resurrect toasts | cleans up pending timers on logout so advancing timers does not throw or resurrect toasts | PASS | 104 ms |

### `frontend/src/components/toast/ToastTriggers.test.tsx` (7/7 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-248 | Toast triggers › shows "Booking #4821 cancelled" toast and preserves the single hidden status element on cancel | shows "Booking #4821 cancelled" toast and preserves the single hidden status element on cancel | PASS | 544 ms |
| FE-249 | Toast triggers › shows no toast when cancel fails or when the user keeps the booking | shows no toast when cancel fails or when the user keeps the booking | PASS | 994 ms |
| FE-250 | Toast triggers › shows "Event EVT103 deleted" on delete and no toast on EVENT_NOT_FOUND or NETWORK_ERROR | shows "Event EVT103 deleted" on delete and no toast on EVENT_NOT_FOUND or NETWORK_ERROR | PASS | 341 ms |
| FE-251 | Toast triggers › shows created, updated, and added-seats toasts in AdminEventsRoute | shows created, updated, and added-seats toasts in AdminEventsRoute | PASS | 1956 ms |
| FE-252 | Toast triggers › shows no toast when form/add-seats dialog errors, cancels, or edits with no changes | shows no toast when form/add-seats dialog errors, cancels, or edits with no changes | PASS | 826 ms |
| FE-253 | Toast triggers › keeps a toast visible after navigating from /bookings to /events | keeps a toast visible after navigating from /bookings to /events | PASS | 237 ms |
| FE-254 | Toast triggers › shows no toast after a successful booking in BookingModal | shows no toast after a successful booking in BookingModal | PASS | 60 ms |

### `frontend/src/hooks/useDebouncedValue.test.ts` (5/5 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-255 | useDebouncedValue › returns the initial value immediately | returns the initial value immediately | PASS | 31 ms |
| FE-256 | useDebouncedValue › does not update before the delay | does not update before the delay | PASS | 7 ms |
| FE-257 | useDebouncedValue › updates after the delay | updates after the delay | PASS | 12 ms |
| FE-258 | useDebouncedValue › produces one update with the last value after rapid changes | produces one update with the last value after rapid changes | PASS | 7 ms |
| FE-259 | useDebouncedValue › clears the pending timer on unmount without errors | clears the pending timer on unmount without errors | PASS | 8 ms |

### `frontend/src/hooks/useDocumentTitle.test.tsx` (2/2 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-260 | useDocumentTitle › sets document.title to "<title> · Encore" | sets document.title to "<title> · Encore" | PASS | 28 ms |
| FE-261 | useDocumentTitle › updates document.title when the title argument changes | updates document.title when the title argument changes | PASS | 5 ms |

### `frontend/src/hooks/useMediaQuery.test.ts` (4/4 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-262 | useMediaQuery › returns false when window.matchMedia does not exist | returns false when window.matchMedia does not exist | PASS | 27 ms |
| FE-263 | useMediaQuery › returns the initial matches value | returns the initial matches value | PASS | 12 ms |
| FE-264 | useMediaQuery › updates when the change event fires | updates when the change event fires | PASS | 10 ms |
| FE-265 | useMediaQuery › removes its listener on unmount | removes its listener on unmount | PASS | 5 ms |

### `frontend/src/lib/adminEventFilter.test.ts` (7/7 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-266 | filterEvents › returns all events in the same order for empty or whitespace-only query | returns all events in the same order for empty or whitespace-only query | PASS | 4 ms |
| FE-267 | filterEvents › matches the event name ignoring letter case and part of a word | matches the event name ignoring letter case and part of a word | PASS | 1 ms |
| FE-268 | filterEvents › matches the venue and matches the event code | matches the venue and matches the event code | PASS | 1 ms |
| FE-269 | filterEvents › trims the query before matching | trims the query before matching | PASS | 1 ms |
| FE-270 | filterEvents › matches regex-special characters literally without throwing | matches regex-special characters literally without throwing | PASS | 1 ms |
| FE-271 | filterEvents › preserves the original order of events | preserves the original order of events | PASS | 1 ms |
| FE-272 | eventsCountLabel › formats total and filtered event counts with singular and plural grammar | formats total and filtered event counts with singular and plural grammar | PASS | 1 ms |

### `frontend/src/lib/bookingState.test.ts` (4/4 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-273 | bookingState › returns "cancellable" for a CONFIRMED booking whose event starts after now | returns "cancellable" for a CONFIRMED booking whose event starts after now | PASS | 2 ms |
| FE-274 | bookingState › returns "event_started" at startsAt equal to now and "cancellable" 1ms later | returns "event_started" at startsAt equal to now and "cancellable" 1ms later | PASS | 1 ms |
| FE-275 | bookingState › returns "cancelled" for a CANCELLED booking even when the event has started | returns "cancelled" for a CANCELLED booking even when the event has started | PASS | 0 ms |
| FE-276 | bookingState › ticketsLabel formats singular and plural ticket counts | ticketsLabel formats singular and plural ticket counts | PASS | 0 ms |

### `frontend/src/lib/categories.test.ts` (5/5 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-277 | categories helpers › lists concert, conference, sports, theatre in order | lists concert, conference, sports, theatre in order | PASS | 4 ms |
| FE-278 | categories helpers › categoryLabel(concert) returns Concert | categoryLabel(concert) returns Concert | PASS | 1 ms |
| FE-279 | categories helpers › categoryLabel(conference) returns Conference | categoryLabel(conference) returns Conference | PASS | 0 ms |
| FE-280 | categories helpers › categoryLabel(sports) returns Sports | categoryLabel(sports) returns Sports | PASS | 0 ms |
| FE-281 | categories helpers › categoryLabel(theatre) returns Theatre | categoryLabel(theatre) returns Theatre | PASS | 0 ms |

### `frontend/src/lib/categoryArt.test.ts` (1/1 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-282 | categoryArt › returns a distinct label, gradient token, and icon for each of the four categories | returns a distinct label, gradient token, and icon for each of the four categories | PASS | 2 ms |

### `frontend/src/lib/dates.localDateTime.test.ts` (12/12 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-283 | localDateTimeToIso › converts a local YYYY-MM-DDTHH:mm string in Asia/Kolkata to UTC ISO | converts a local YYYY-MM-DDTHH:mm string in Asia/Kolkata to UTC ISO | PASS | 4 ms |
| FE-284 | localDateTimeToIso › returns null for invalid local datetime %p | returns null for invalid local datetime %p | PASS | 1 ms |
| FE-285 | localDateTimeToIso › returns null for invalid local datetime %p | returns null for invalid local datetime %p | PASS | 0 ms |
| FE-286 | localDateTimeToIso › returns null for invalid local datetime %p | returns null for invalid local datetime %p | PASS | 1 ms |
| FE-287 | localDateTimeToIso › returns null for invalid local datetime %p | returns null for invalid local datetime %p | PASS | 1 ms |
| FE-288 | localDateTimeToIso › returns null for invalid local datetime %p | returns null for invalid local datetime %p | PASS | 0 ms |
| FE-289 | localDateTimeToIso › returns null for invalid local datetime %p | returns null for invalid local datetime %p | PASS | 0 ms |
| FE-290 | localDateTimeToIso › returns null for invalid local datetime %p | returns null for invalid local datetime %p | PASS | 0 ms |
| FE-291 | localDateTimeToIso › returns null for invalid local datetime %p | returns null for invalid local datetime %p | PASS | 1 ms |
| FE-292 | isoToLocalDateTimeInput › converts an ISO UTC instant to a local YYYY-MM-DDTHH:mm string | converts an ISO UTC instant to a local YYYY-MM-DDTHH:mm string | PASS | 1 ms |
| FE-293 | isoToLocalDateTimeInput › round-trips through localDateTimeToIso to the same instant | round-trips through localDateTimeToIso to the same instant | PASS | 0 ms |
| FE-294 | isoToLocalDateTimeInput › returns an empty string for an invalid ISO string | returns an empty string for an invalid ISO string | PASS | 0 ms |

### `frontend/src/lib/dates.test.ts` (19/19 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-295 | date helpers › formats an instant in UTC with day, short month, year, and 12-hour time | formats an instant in UTC with day, short month, year, and 12-hour time | PASS | 37 ms |
| FE-296 | date helpers › formats the same instant in Asia/Kolkata | formats the same instant in Asia/Kolkata | PASS | 7 ms |
| FE-297 | date helpers › uses a two-digit day and unpadded hour | uses a two-digit day and unpadded hour | PASS | 1 ms |
| FE-298 | date helpers › formats midnight as 12:00 AM in UTC | formats midnight as 12:00 AM in UTC | PASS | 1 ms |
| FE-299 | date helpers › formats noon as 12:00 PM in UTC | formats noon as 12:00 PM in UTC | PASS | 2 ms |
| FE-300 | date helpers › formats date-only string in UTC | formats date-only string in UTC | PASS | 2 ms |
| FE-301 | date helpers › uses the process time zone (Asia/Kolkata in tests) when no time zone is passed | uses the process time zone (Asia/Kolkata in tests) when no time zone is passed | PASS | 1 ms |
| FE-302 | date helpers › converts a local date to the start of day in ISO UTC for Asia/Kolkata | converts a local date to the start of day in ISO UTC for Asia/Kolkata | PASS | 1 ms |
| FE-303 | date helpers › converts a local date to the end of day in ISO UTC for Asia/Kolkata | converts a local date to the end of day in ISO UTC for Asia/Kolkata | PASS | 8 ms |
| FE-304 | date helpers › localDayStartIso(%p) returns null for invalid date | localDayStartIso(%p) returns null for invalid date | PASS | 1 ms |
| FE-305 | date helpers › localDayStartIso(%p) returns null for invalid date | localDayStartIso(%p) returns null for invalid date | PASS | 0 ms |
| FE-306 | date helpers › localDayStartIso(%p) returns null for invalid date | localDayStartIso(%p) returns null for invalid date | PASS | 0 ms |
| FE-307 | date helpers › localDayStartIso(%p) returns null for invalid date | localDayStartIso(%p) returns null for invalid date | PASS | 0 ms |
| FE-308 | date helpers › localDayStartIso(%p) returns null for invalid date | localDayStartIso(%p) returns null for invalid date | PASS | 0 ms |
| FE-309 | date helpers › localDayEndIso(%p) returns null for invalid date | localDayEndIso(%p) returns null for invalid date | PASS | 0 ms |
| FE-310 | date helpers › localDayEndIso(%p) returns null for invalid date | localDayEndIso(%p) returns null for invalid date | PASS | 0 ms |
| FE-311 | date helpers › localDayEndIso(%p) returns null for invalid date | localDayEndIso(%p) returns null for invalid date | PASS | 0 ms |
| FE-312 | date helpers › localDayEndIso(%p) returns null for invalid date | localDayEndIso(%p) returns null for invalid date | PASS | 0 ms |
| FE-313 | date helpers › localDayEndIso(%p) returns null for invalid date | localDayEndIso(%p) returns null for invalid date | PASS | 0 ms |

### `frontend/src/lib/eventFilters.test.ts` (50/50 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-314 | eventFilters › filtersFromSearchParams › returns EMPTY_FILTERS for empty search params | returns EMPTY_FILTERS for empty search params | PASS | 4 ms |
| FE-315 | eventFilters › filtersFromSearchParams › reads q, category, from, to, min, and max | reads q, category, from, to, min, and max | PASS | 1 ms |
| FE-316 | eventFilters › filtersFromSearchParams › trims q | trims q | PASS | 1 ms |
| FE-317 | eventFilters › filtersFromSearchParams › lowercases category and turns unknown category into empty string | lowercases category and turns unknown category into empty string | PASS | 1 ms |
| FE-318 | eventFilters › filtersFromSearchParams › turns invalid date %p into empty string | turns invalid date %p into empty string | PASS | 1 ms |
| FE-319 | eventFilters › filtersFromSearchParams › turns invalid date %p into empty string | turns invalid date %p into empty string | PASS | 0 ms |
| FE-320 | eventFilters › filtersFromSearchParams › turns invalid date %p into empty string | turns invalid date %p into empty string | PASS | 0 ms |
| FE-321 | eventFilters › filtersFromSearchParams › turns invalid date %p into empty string | turns invalid date %p into empty string | PASS | 0 ms |
| FE-322 | eventFilters › filtersFromSearchParams › turns invalid price %p into empty string | turns invalid price %p into empty string | PASS | 1 ms |
| FE-323 | eventFilters › filtersFromSearchParams › turns invalid price %p into empty string | turns invalid price %p into empty string | PASS | 1 ms |
| FE-324 | eventFilters › filtersFromSearchParams › turns invalid price %p into empty string | turns invalid price %p into empty string | PASS | 0 ms |
| FE-325 | eventFilters › filtersFromSearchParams › turns invalid price %p into empty string | turns invalid price %p into empty string | PASS | 0 ms |
| FE-326 | eventFilters › filtersFromSearchParams › ignores unknown parameters | ignores unknown parameters | PASS | 0 ms |
| FE-327 | eventFilters › filtersFromSearchParams › uses the first value for a repeated parameter | uses the first value for a repeated parameter | PASS | 0 ms |
| FE-328 | eventFilters › filtersFromSearchParams › keeps a valid decimal price such as "85.5" | keeps a valid decimal price such as "85.5" | PASS | 0 ms |
| FE-329 | eventFilters › filtersToSearchParams › returns an empty query string for EMPTY_FILTERS | returns an empty query string for EMPTY_FILTERS | PASS | 0 ms |
| FE-330 | eventFilters › filtersToSearchParams › includes only non-empty values, trims q, and omits whitespace-only q | includes only non-empty values, trims q, and omits whitespace-only q | PASS | 0 ms |
| FE-331 | eventFilters › filtersToSearchParams › orders parameters as q, category, from, to, min, max | orders parameters as q, category, from, to, min, max | PASS | 0 ms |
| FE-332 | eventFilters › filtersToSearchParams › round-trips a full set of valid values through filtersFromSearchParams | round-trips a full set of valid values through filtersFromSearchParams | PASS | 1 ms |
| FE-333 | eventFilters › filtersToSearchParams › preserves special characters (%p) across round trip | preserves special characters (%p) across round trip | PASS | 0 ms |
| FE-334 | eventFilters › filtersToSearchParams › preserves special characters (%p) across round trip | preserves special characters (%p) across round trip | PASS | 0 ms |
| FE-335 | eventFilters › validateFilters › returns an empty object for empty and fully valid filters | returns an empty object for empty and fully valid filters | PASS | 0 ms |
| FE-336 | eventFilters › validateFilters › returns min error "Enter a valid amount" for invalid min %p | returns min error "Enter a valid amount" for invalid min %p | PASS | 0 ms |
| FE-337 | eventFilters › validateFilters › returns min error "Enter a valid amount" for invalid min %p | returns min error "Enter a valid amount" for invalid min %p | PASS | 0 ms |
| FE-338 | eventFilters › validateFilters › returns min error "Enter a valid amount" for invalid min %p | returns min error "Enter a valid amount" for invalid min %p | PASS | 0 ms |
| FE-339 | eventFilters › validateFilters › returns min error "Enter a valid amount" for invalid min %p | returns min error "Enter a valid amount" for invalid min %p | PASS | 0 ms |
| FE-340 | eventFilters › validateFilters › returns no error when min is empty string | returns no error when min is empty string | PASS | 0 ms |
| FE-341 | eventFilters › validateFilters › returns max error "Enter a valid amount" for invalid max %p | returns max error "Enter a valid amount" for invalid max %p | PASS | 0 ms |
| FE-342 | eventFilters › validateFilters › returns max error "Enter a valid amount" for invalid max %p | returns max error "Enter a valid amount" for invalid max %p | PASS | 0 ms |
| FE-343 | eventFilters › validateFilters › returns max error "Enter a valid amount" for invalid max %p | returns max error "Enter a valid amount" for invalid max %p | PASS | 0 ms |
| FE-344 | eventFilters › validateFilters › returns max error "Enter a valid amount" for invalid max %p | returns max error "Enter a valid amount" for invalid max %p | PASS | 0 ms |
| FE-345 | eventFilters › validateFilters › returns from/to "Enter a valid date" for invalid date %p | returns from/to "Enter a valid date" for invalid date %p | PASS | 0 ms |
| FE-346 | eventFilters › validateFilters › returns from/to "Enter a valid date" for invalid date %p | returns from/to "Enter a valid date" for invalid date %p | PASS | 0 ms |
| FE-347 | eventFilters › validateFilters › returns from/to "Enter a valid date" for invalid date %p | returns from/to "Enter a valid date" for invalid date %p | PASS | 0 ms |
| FE-348 | eventFilters › validateFilters › returns from/to "Enter a valid date" for invalid date %p | returns from/to "Enter a valid date" for invalid date %p | PASS | 0 ms |
| FE-349 | eventFilters › validateFilters › returns max error when min is greater than max | returns max error when min is greater than max | PASS | 0 ms |
| FE-350 | eventFilters › validateFilters › returns no error when min equals max | returns no error when min equals max | PASS | 0 ms |
| FE-351 | eventFilters › validateFilters › returns to error when from is after to | returns to error when from is after to | PASS | 0 ms |
| FE-352 | eventFilters › validateFilters › returns no error when from equals to | returns no error when from equals to | PASS | 0 ms |
| FE-353 | eventFilters › validateFilters › never errors for a single bound without the other | never errors for a single bound without the other | PASS | 0 ms |
| FE-354 | eventFilters › validateFilters › reports several problems together | reports several problems together | PASS | 0 ms |
| FE-355 | eventFilters › toApiSearchParams › returns null for EMPTY_FILTERS | returns null for EMPTY_FILTERS | PASS | 0 ms |
| FE-356 | eventFilters › toApiSearchParams › returns { q } with trimmed value when only q is set | returns { q } with trimmed value when only q is set | PASS | 0 ms |
| FE-357 | eventFilters › toApiSearchParams › returns { category } when only category is set | returns { category } when only category is set | PASS | 0 ms |
| FE-358 | eventFilters › toApiSearchParams › converts local from and to dates into Asia/Kolkata day boundary UTC ISOs | converts local from and to dates into Asia/Kolkata day boundary UTC ISOs | PASS | 0 ms |
| FE-359 | eventFilters › toApiSearchParams › converts min "85.50" to 8550 and max "100" to 10000 in client param keys | converts min "85.50" to 8550 and max "100" to 10000 in client param keys | PASS | 0 ms |
| FE-360 | eventFilters › toApiSearchParams › returns all keys when all filters are set | returns all keys when all filters are set | PASS | 0 ms |
| FE-361 | eventFilters › toApiSearchParams › returns null when only whitespace q is set | returns null when only whitespace q is set | PASS | 0 ms |
| FE-362 | eventFilters › hasActiveFilters and countActiveFilters › hasActiveFilters is false for EMPTY_FILTERS and whitespace-only q, and true for each single field | hasActiveFilters is false for EMPTY_FILTERS and whitespace-only q, and true for each single field | PASS | 0 ms |
| FE-363 | eventFilters › hasActiveFilters and countActiveFilters › countActiveFilters returns the number of non-empty fields | countActiveFilters returns the number of non-empty fields | PASS | 0 ms |

### `frontend/src/lib/eventForm.test.ts` (46/46 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-364 | EMPTY_EVENT_FORM › has empty strings for every field | has empty strings for every field | PASS | 4 ms |
| FE-365 | eventToFormValues › converts an EventDto into form string values with two-decimal prices | converts an EventDto into form string values with two-decimal prices | PASS | 1 ms |
| FE-366 | validateEventForm › returns an empty object for a valid create form | returns an empty object for a valid create form | PASS | 1 ms |
| FE-367 | validateEventForm › returns code error for invalid code %p | returns code error for invalid code %p | PASS | 1 ms |
| FE-368 | validateEventForm › returns code error for invalid code %p | returns code error for invalid code %p | PASS | 0 ms |
| FE-369 | validateEventForm › returns code error for invalid code %p | returns code error for invalid code %p | PASS | 0 ms |
| FE-370 | validateEventForm › returns code error for invalid code %p | returns code error for invalid code %p | PASS | 0 ms |
| FE-371 | validateEventForm › returns code error for invalid code %p | returns code error for invalid code %p | PASS | 0 ms |
| FE-372 | validateEventForm › returns code error for invalid code %p | returns code error for invalid code %p | PASS | 1 ms |
| FE-373 | validateEventForm › returns code error for invalid code %p | returns code error for invalid code %p | PASS | 1 ms |
| FE-374 | validateEventForm › returns code error for invalid code %p | returns code error for invalid code %p | PASS | 0 ms |
| FE-375 | validateEventForm › accepts valid code %p | accepts valid code %p | PASS | 0 ms |
| FE-376 | validateEventForm › accepts valid code %p | accepts valid code %p | PASS | 0 ms |
| FE-377 | validateEventForm › accepts valid code %p | accepts valid code %p | PASS | 0 ms |
| FE-378 | validateEventForm › accepts valid code %p | accepts valid code %p | PASS | 0 ms |
| FE-379 | validateEventForm › validates name required and max 120 characters | validates name required and max 120 characters | PASS | 0 ms |
| FE-380 | validateEventForm › validates venue required and max 200 characters | validates venue required and max 200 characters | PASS | 0 ms |
| FE-381 | validateEventForm › returns category error for %p | returns category error for %p | PASS | 0 ms |
| FE-382 | validateEventForm › returns category error for %p | returns category error for %p | PASS | 0 ms |
| FE-383 | validateEventForm › returns startsAt error for invalid date %p | returns startsAt error for invalid date %p | PASS | 0 ms |
| FE-384 | validateEventForm › returns startsAt error for invalid date %p | returns startsAt error for invalid date %p | PASS | 0 ms |
| FE-385 | validateEventForm › returns startsAt error for invalid date %p | returns startsAt error for invalid date %p | PASS | 0 ms |
| FE-386 | validateEventForm › returns startsAt error for invalid date %p | returns startsAt error for invalid date %p | PASS | 0 ms |
| FE-387 | validateEventForm › returns startsAt error for invalid date %p | returns startsAt error for invalid date %p | PASS | 0 ms |
| FE-388 | validateEventForm › returns startsAt error for invalid date %p | returns startsAt error for invalid date %p | PASS | 0 ms |
| FE-389 | validateEventForm › returns startsAt error for invalid date %p | returns startsAt error for invalid date %p | PASS | 0 ms |
| FE-390 | validateEventForm › returns startsAt error for invalid date %p | returns startsAt error for invalid date %p | PASS | 0 ms |
| FE-391 | validateEventForm › accepts a past date in startsAt | accepts a past date in startsAt | PASS | 0 ms |
| FE-392 | validateEventForm › returns price error for invalid price %p | returns price error for invalid price %p | PASS | 0 ms |
| FE-393 | validateEventForm › returns price error for invalid price %p | returns price error for invalid price %p | PASS | 0 ms |
| FE-394 | validateEventForm › returns price error for invalid price %p | returns price error for invalid price %p | PASS | 0 ms |
| FE-395 | validateEventForm › returns price error for invalid price %p | returns price error for invalid price %p | PASS | 0 ms |
| FE-396 | validateEventForm › returns price error for invalid price %p | returns price error for invalid price %p | PASS | 0 ms |
| FE-397 | validateEventForm › returns price error for invalid price %p | returns price error for invalid price %p | PASS | 0 ms |
| FE-398 | validateEventForm › returns price error for invalid price %p | returns price error for invalid price %p | PASS | 0 ms |
| FE-399 | validateEventForm › accepts "0" and "0.00" as valid prices | accepts "0" and "0.00" as valid prices | PASS | 0 ms |
| FE-400 | validateEventForm › returns seats error in create mode for invalid seats %p | returns seats error in create mode for invalid seats %p | PASS | 0 ms |
| FE-401 | validateEventForm › returns seats error in create mode for invalid seats %p | returns seats error in create mode for invalid seats %p | PASS | 0 ms |
| FE-402 | validateEventForm › returns seats error in create mode for invalid seats %p | returns seats error in create mode for invalid seats %p | PASS | 0 ms |
| FE-403 | validateEventForm › returns seats error in create mode for invalid seats %p | returns seats error in create mode for invalid seats %p | PASS | 0 ms |
| FE-404 | validateEventForm › returns seats error in create mode for invalid seats %p | returns seats error in create mode for invalid seats %p | PASS | 0 ms |
| FE-405 | validateEventForm › returns seats error in create mode for invalid seats %p | returns seats error in create mode for invalid seats %p | PASS | 0 ms |
| FE-406 | validateEventForm › accepts "0" seats in create mode and skips seats validation in edit mode | accepts "0" seats in create mode and skips seats validation in edit mode | PASS | 0 ms |
| FE-407 | validateEventForm › reports multiple field errors together keyed by field | reports multiple field errors together keyed by field | PASS | 1 ms |
| FE-408 | toCreateInput › normalizes code, name, venue, category, startsAt, priceCents, and seatsAvailable | normalizes code, name, venue, category, startsAt, priceCents, and seatsAvailable | PASS | 1 ms |
| FE-409 | toUpdateInput › returns only changed normalized fields and never includes seatsAvailable | returns only changed normalized fields and never includes seatsAvailable | PASS | 1 ms |

### `frontend/src/lib/eventStatus.test.ts` (15/15 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-410 | eventStatus helpers › exports FEW_SEATS_THRESHOLD as 10 | exports FEW_SEATS_THRESHOLD as 10 | PASS | 2 ms |
| FE-411 | eventStatus helpers › returns started when startsAt is before now even if seats are 0 | returns started when startsAt is before now even if seats are 0 | PASS | 0 ms |
| FE-412 | eventStatus helpers › returns started when startsAt is equal to now | returns started when startsAt is equal to now | PASS | 0 ms |
| FE-413 | eventStatus helpers › returns sold_out for a future event with 0 seats | returns sold_out for a future event with 0 seats | PASS | 0 ms |
| FE-414 | eventStatus helpers › returns few_seats when seatsAvailable is 9 | returns few_seats when seatsAvailable is 9 | PASS | 0 ms |
| FE-415 | eventStatus helpers › returns available when seatsAvailable is 10 | returns available when seatsAvailable is 10 | PASS | 0 ms |
| FE-416 | eventStatus helpers › returns available for an event starting one millisecond after now with 50 seats | returns available for an event starting one millisecond after now with 50 seats | PASS | 0 ms |
| FE-417 | eventStatus helpers › canBook(available) returns true | canBook(available) returns true | PASS | 0 ms |
| FE-418 | eventStatus helpers › canBook(few_seats) returns true | canBook(few_seats) returns true | PASS | 1 ms |
| FE-419 | eventStatus helpers › canBook(sold_out) returns false | canBook(sold_out) returns false | PASS | 0 ms |
| FE-420 | eventStatus helpers › canBook(started) returns false | canBook(started) returns false | PASS | 0 ms |
| FE-421 | eventStatus helpers › canCancelBooking returns true for a CONFIRMED booking before event startsAt | canCancelBooking returns true for a CONFIRMED booking before event startsAt | PASS | 0 ms |
| FE-422 | eventStatus helpers › canCancelBooking returns false for a CANCELLED booking | canCancelBooking returns false for a CANCELLED booking | PASS | 0 ms |
| FE-423 | eventStatus helpers › canCancelBooking returns false when event startsAt equals now | canCancelBooking returns false when event startsAt equals now | PASS | 0 ms |
| FE-424 | eventStatus helpers › canCancelBooking returns false when event startsAt is before now | canCancelBooking returns false when event startsAt is before now | PASS | 0 ms |

### `frontend/src/lib/money.test.ts` (19/19 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-425 | money helpers › formatPriceCents(8500) returns $85.00 | formatPriceCents(8500) returns $85.00 | PASS | 3 ms |
| FE-426 | money helpers › formatPriceCents(0) returns $0.00 | formatPriceCents(0) returns $0.00 | PASS | 1 ms |
| FE-427 | money helpers › formatPriceCents(123450) returns $1,234.50 | formatPriceCents(123450) returns $1,234.50 | PASS | 0 ms |
| FE-428 | money helpers › formatPriceCents(5) returns $0.05 | formatPriceCents(5) returns $0.05 | PASS | 0 ms |
| FE-429 | money helpers › dollarsToCents(%p) returns 85 | dollarsToCents(%p) returns 85 | PASS | 0 ms |
| FE-430 | money helpers › dollarsToCents(%p) returns 85 | dollarsToCents(%p) returns 85 | PASS | 0 ms |
| FE-431 | money helpers › dollarsToCents(%p) returns 85 | dollarsToCents(%p) returns 85 | PASS | 0 ms |
| FE-432 | money helpers › dollarsToCents(%p) returns 0 | dollarsToCents(%p) returns 0 | PASS | 0 ms |
| FE-433 | money helpers › dollarsToCents(%p) returns 12 | dollarsToCents(%p) returns 12 | PASS | 1 ms |
| FE-434 | money helpers › dollarsToCents(%p) returns null for invalid input | dollarsToCents(%p) returns null for invalid input | PASS | 1 ms |
| FE-435 | money helpers › dollarsToCents(%p) returns null for invalid input | dollarsToCents(%p) returns null for invalid input | PASS | 0 ms |
| FE-436 | money helpers › dollarsToCents(%p) returns null for invalid input | dollarsToCents(%p) returns null for invalid input | PASS | 0 ms |
| FE-437 | money helpers › dollarsToCents(%p) returns null for invalid input | dollarsToCents(%p) returns null for invalid input | PASS | 0 ms |
| FE-438 | money helpers › dollarsToCents(%p) returns null for invalid input | dollarsToCents(%p) returns null for invalid input | PASS | 0 ms |
| FE-439 | money helpers › dollarsToCents(%p) returns null for invalid input | dollarsToCents(%p) returns null for invalid input | PASS | 0 ms |
| FE-440 | money helpers › dollarsToCents(%p) returns null for invalid input | dollarsToCents(%p) returns null for invalid input | PASS | 0 ms |
| FE-441 | money helpers › dollarsToCents(%p) returns null for invalid input | dollarsToCents(%p) returns null for invalid input | PASS | 0 ms |
| FE-442 | money helpers › totalCents multiplies unit price by ticket count | totalCents multiplies unit price by ticket count | PASS | 1 ms |
| FE-443 | money helpers › totalCents returns 0 for free events | totalCents returns 0 for free events | PASS | 0 ms |

### `frontend/src/lib/seatsToAdd.test.ts` (10/10 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-444 | parseSeatsToAdd › accepts valid whole numbers with optional surrounding whitespace | accepts valid whole numbers with optional surrounding whitespace | PASS | 5 ms |
| FE-445 | parseSeatsToAdd › rejects invalid seat count %p | rejects invalid seat count %p | PASS | 1 ms |
| FE-446 | parseSeatsToAdd › rejects invalid seat count %p | rejects invalid seat count %p | PASS | 0 ms |
| FE-447 | parseSeatsToAdd › rejects invalid seat count %p | rejects invalid seat count %p | PASS | 1 ms |
| FE-448 | parseSeatsToAdd › rejects invalid seat count %p | rejects invalid seat count %p | PASS | 0 ms |
| FE-449 | parseSeatsToAdd › rejects invalid seat count %p | rejects invalid seat count %p | PASS | 0 ms |
| FE-450 | parseSeatsToAdd › rejects invalid seat count %p | rejects invalid seat count %p | PASS | 0 ms |
| FE-451 | parseSeatsToAdd › rejects invalid seat count %p | rejects invalid seat count %p | PASS | 0 ms |
| FE-452 | parseSeatsToAdd › rejects values that would exceed 2147483647 total seats and accepts reaching it exactly | rejects values that would exceed 2147483647 total seats and accepts reaching it exactly | PASS | 1 ms |
| FE-453 | currentSeatsLabel › formats singular and plural current seat counts | formats singular and plural current seat counts | PASS | 1 ms |

### `frontend/src/lib/ticketCount.test.ts` (16/16 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-454 | ticketCount › parseTicketInput › parses "2", " 2 ", and "007" when within seatsAvailable | parses "2", " 2 ", and "007" when within seatsAvailable | PASS | 4 ms |
| FE-455 | ticketCount › parseTicketInput › accepts exact seatsAvailable and rejects one more with plural message | accepts exact seatsAvailable and rejects one more with plural message | PASS | 1 ms |
| FE-456 | ticketCount › parseTicketInput › uses singular "Only 1 seat left" when 1 seat remains | uses singular "Only 1 seat left" when 1 seat remains | PASS | 0 ms |
| FE-457 | ticketCount › parseTicketInput › returns "Enter a whole number of at least 1" for invalid input %p | returns "Enter a whole number of at least 1" for invalid input %p | PASS | 1 ms |
| FE-458 | ticketCount › parseTicketInput › returns "Enter a whole number of at least 1" for invalid input %p | returns "Enter a whole number of at least 1" for invalid input %p | PASS | 0 ms |
| FE-459 | ticketCount › parseTicketInput › returns "Enter a whole number of at least 1" for invalid input %p | returns "Enter a whole number of at least 1" for invalid input %p | PASS | 0 ms |
| FE-460 | ticketCount › parseTicketInput › returns "Enter a whole number of at least 1" for invalid input %p | returns "Enter a whole number of at least 1" for invalid input %p | PASS | 0 ms |
| FE-461 | ticketCount › parseTicketInput › returns "Enter a whole number of at least 1" for invalid input %p | returns "Enter a whole number of at least 1" for invalid input %p | PASS | 0 ms |
| FE-462 | ticketCount › parseTicketInput › returns "Enter a whole number of at least 1" for invalid input %p | returns "Enter a whole number of at least 1" for invalid input %p | PASS | 1 ms |
| FE-463 | ticketCount › parseTicketInput › returns "Enter a whole number of at least 1" for invalid input %p | returns "Enter a whole number of at least 1" for invalid input %p | PASS | 0 ms |
| FE-464 | ticketCount › parseTicketInput › returns "Enter a whole number of at least 1" for invalid input %p | returns "Enter a whole number of at least 1" for invalid input %p | PASS | 0 ms |
| FE-465 | ticketCount › parseTicketInput › returns "Only N seats left" for a very long digit string | returns "Only N seats left" for a very long digit string | PASS | 0 ms |
| FE-466 | ticketCount › stepTickets › increments and decrements within [1, seatsAvailable] bounds | increments and decrements within [1, seatsAvailable] bounds | PASS | 1 ms |
| FE-467 | ticketCount › stepTickets › returns 1 for unreadable or below-one input for either delta | returns 1 for unreadable or below-one input for either delta | PASS | 0 ms |
| FE-468 | ticketCount › stepTickets › clamps over-limit input to seatsAvailable for either delta | clamps over-limit input to seatsAvailable for either delta | PASS | 0 ms |
| FE-469 | ticketCount › seatsLeftLabel › formats plural and singular seat counts | formats plural and singular seat counts | PASS | 0 ms |

### `frontend/src/pages/AdminEventsPage.test.tsx` (22/22 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-470 | AdminEventsPage › renders heading, subtitle, and Add Event button that calls onAddEvent once | renders heading, subtitle, and Add Event button that calls onAddEvent once | PASS | 437 ms |
| FE-471 | AdminEventsPage › calls listEvents once on load and never calls searchEvents | calls listEvents once on load and never calls searchEvents | PASS | 108 ms |
| FE-472 | AdminEventsPage › shows skeleton rows inside aria-busy true with "Loading events" while loading | shows skeleton rows inside aria-busy true with "Loading events" while loading | PASS | 26 ms |
| FE-473 | AdminEventsPage › shows one row per event in server order and announces the event count in role status | shows one row per event in server order and announces the event count in role status | PASS | 156 ms |
| FE-474 | AdminEventsPage › lists started and sold-out events in the table | lists started and sold-out events in the table | PASS | 127 ms |
| FE-475 | AdminEventsPage › filters rows immediately without API calls and updates count to "2 of 6 events" | filters rows immediately without API calls and updates count to "2 of 6 events" | PASS | 380 ms |
| FE-476 | AdminEventsPage › restores all rows and "6 events" when filter is cleared | restores all rows and "6 events" when filter is cleared | PASS | 454 ms |
| FE-477 | AdminEventsPage › shows empty filter state with Clear filter button that resets and focuses filter input | shows empty filter state with Clear filter button that resets and focuses filter input | PASS | 415 ms |
| FE-478 | AdminEventsPage › shows empty state and hides the filter field when there are no events | shows empty state and hides the filter field when there are no events | PASS | 32 ms |
| FE-479 | AdminEventsPage › shows NETWORK_ERROR and ApiError with Retry button that reloads rows | shows NETWORK_ERROR and ApiError with Retry button that reloads rows | PASS | 220 ms |
| FE-480 | AdminEventsPage › ignores stale listEvents responses when a newer request finishes first | ignores stale listEvents responses when a newer request finishes first | PASS | 31 ms |
| FE-481 | AdminEventsPage › reloads on reloadToken change keeping old rows visible with aria-busy true, ignores unchanged token, and calls onEventsLoaded only on success | reloads on reloadToken change keeping old rows visible with aria-busy true, ignores unchanged token, and calls onEventsLoaded only on success | PASS | 101 ms |
| FE-482 | AdminEventsPage › forwards Edit and Add seats clicks with the event | forwards Edit and Add seats clicks with the event | PASS | 141 ms |
| FE-483 | AdminEventsPage › opens DeleteEventDialog on Delete click without calling deleteEvent yet | opens DeleteEventDialog on Delete click without calling deleteEvent yet | PASS | 110 ms |
| FE-484 | AdminEventsPage › closes dialog on Cancel without deleting and returns focus to that row Delete button | closes dialog on Cancel without deleting and returns focus to that row Delete button | PASS | 170 ms |
| FE-485 | AdminEventsPage › removes the row, updates count to "5 events", keeps other rows, and does not reload listEvents after delete | removes the row, updates count to "5 events", keeps other rows, and does not reload listEvents after delete | PASS | 183 ms |
| FE-486 | AdminEventsPage › updates filtered count to "1 of 5 events" and keeps filter text after deleting a matching row | updates filtered count to "1 of 5 events" and keeps filter text after deleting a matching row | PASS | 493 ms |
| FE-487 | AdminEventsPage › announces "Event EVT103 deleted" in role status and moves focus to page heading after delete | announces "Event EVT103 deleted" in role status and moves focus to page heading after delete | PASS | 167 ms |
| FE-488 | AdminEventsPage › reloads list on EVENT_NOT_FOUND and moves focus to page heading when dialog is closed | reloads list on EVENT_NOT_FOUND and moves focus to page heading when dialog is closed | PASS | 219 ms |
| FE-489 | AdminEventsPage › transitions an event from Available to Started and disables Add seats as time advances | transitions an event from Available to Started and disables Add seats as time advances | PASS | 43 ms |
| FE-490 | AdminEventsPage › preserves server order without re-sorting events | preserves server order without re-sorting events | PASS | 40 ms |
| FE-491 | AdminEventsPage › moves Tab focus through Add Event, filter, table region, and row buttons in order | moves Tab focus through Add Event, filter, table region, and row buttons in order | PASS | 274 ms |

### `frontend/src/pages/AdminEventsRoute.test.tsx` (11/11 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-492 | AdminEventsRoute › shows no dialog initially | shows no dialog initially | PASS | 205 ms |
| FE-493 | AdminEventsRoute › opens the create dialog when clicking Add Event | opens the create dialog when clicking Add Event | PASS | 394 ms |
| FE-494 | AdminEventsRoute › opens the pre-filled edit dialog when clicking Edit on a row | opens the pre-filled edit dialog when clicking Edit on a row | PASS | 180 ms |
| FE-495 | AdminEventsRoute › opens the add-seats dialog when clicking Add seats on a row | opens the add-seats dialog when clicking Add seats on a row | PASS | 117 ms |
| FE-496 | AdminEventsRoute › reloads list, preserves server order, announces created code, and focuses heading on create | reloads list, preserves server order, announces created code, and focuses heading on create | PASS | 1076 ms |
| FE-497 | AdminEventsRoute › reloads list and announces updated code after editing an event | reloads list and announces updated code after editing an event | PASS | 542 ms |
| FE-498 | AdminEventsRoute › reloads list, updates sold-out status to Available, and announces singular/plural added seats | reloads list, updates sold-out status to Available, and announces singular/plural added seats | PASS | 484 ms |
| FE-499 | AdminEventsRoute › returns focus to opener on Cancel, or to page heading if opener is gone after a reload | returns focus to opener on Cancel, or to page heading if opener is gone after a reload | PASS | 564 ms |
| FE-500 | AdminEventsRoute › reloads list on EVENT_NOT_FOUND or EVENT_STARTED and moves focus to page heading on Close | reloads list on EVENT_NOT_FOUND or EVENT_STARTED and moves focus to page heading on Close | PASS | 335 ms |
| FE-501 | AdminEventsRoute › preserves the filter text across reloads | preserves the filter text across reloads | PASS | 688 ms |
| FE-502 | AdminEventsRoute › keeps Add seats disabled on a started event and opens no dialog | keeps Add seats disabled on a started event and opens no dialog | PASS | 90 ms |

### `frontend/src/pages/EventsPage.mobile.test.tsx` (5/5 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-503 | EventsPage mobile layout › calls listEvents once on load and opens the Filters sheet from the page | calls listEvents once on load and opens the Filters sheet from the page | PASS | 452 ms |
| FE-504 | EventsPage mobile layout › updates sheet button from "Show 6 events" to "Show 2 events" after selecting Concert | updates sheet button from "Show 6 events" to "Show 2 events" after selecting Concert | PASS | 337 ms |
| FE-505 | EventsPage mobile layout › keeps applied filters and URL query string when closing the sheet | keeps applied filters and URL query string when closing the sheet | PASS | 360 ms |
| FE-506 | EventsPage mobile layout › clears filters, clears URL, and calls listEvents when Reset filters is clicked in the sheet | clears filters, clears URL, and calls listEvents when Reset filters is clicked in the sheet | PASS | 221 ms |
| FE-507 | EventsPage mobile layout › shows "Show results" while the first load is still pending | shows "Show results" while the first load is still pending | PASS | 130 ms |

### `frontend/src/pages/EventsPage.reload.test.tsx` (4/4 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-508 | EventsPage reloadToken and onEventsLoaded › reloads with current filters when reloadToken changes | reloads with current filters when reloadToken changes | PASS | 135 ms |
| FE-509 | EventsPage reloadToken and onEventsLoaded › keeps old cards visible with aria-busy true while reload is pending | keeps old cards visible with aria-busy true while reload is pending | PASS | 116 ms |
| FE-510 | EventsPage reloadToken and onEventsLoaded › does not reload when reloadToken is unchanged | does not reload when reloadToken is unchanged | PASS | 52 ms |
| FE-511 | EventsPage reloadToken and onEventsLoaded › calls onEventsLoaded after each successful load and not after an error | calls onEventsLoaded after each successful load and not after an error | PASS | 333 ms |

### `frontend/src/pages/EventsPage.reset.test.tsx` (10/10 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-512 | EventsPage reset filters and search debounce › clears q from input and URL when Reset filters is clicked after an applied search | clears q from input and URL when Reset filters is clicked after an applied search | PASS | 598 ms |
| FE-513 | EventsPage reset filters and search debounce › keeps q cleared when Reset filters is clicked before the debounce period finishes | keeps q cleared when Reset filters is clicked before the debounce period finishes | PASS | 132 ms |
| FE-514 | EventsPage reset filters and search debounce › clears combined search and category filters and never restores q | clears combined search and category filters and never restores q | PASS | 422 ms |
| FE-515 | EventsPage reset filters and search debounce › clears combined search, price, and date filters and never restores q | clears combined search, price, and date filters and never restores q | PASS | 418 ms |
| FE-516 | EventsPage reset filters and search debounce › handles rapid typing followed by reset without restoring stale query | handles rapid typing followed by reset without restoring stale query | PASS | 160 ms |
| FE-517 | EventsPage reset filters and search debounce › allows a new search immediately after reset with 300ms debounce intact | allows a new search immediately after reset with 300ms debounce intact | PASS | 363 ms |
| FE-518 | EventsPage reset filters and search debounce › clears q when Reset filters is clicked in mobile layout | clears q when Reset filters is clicked in mobile layout | PASS | 255 ms |
| FE-519 | EventsPage reset filters and search debounce › populates input on direct navigation to /events?q=San+Francisco and clears on reset | populates input on direct navigation to /events?q=San+Francisco and clears on reset | PASS | 77 ms |
| FE-520 | EventsPage reset filters and search debounce › preserves unrelated query parameters when Reset filters is clicked | preserves unrelated query parameters when Reset filters is clicked | PASS | 147 ms |
| FE-521 | EventsPage reset filters and search debounce › synchronizes with browser history navigation without overwriting URL | synchronizes with browser history navigation without overwriting URL | PASS | 57 ms |

### `frontend/src/pages/EventsPage.test.tsx` (25/25 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-522 | EventsPage › calls listEvents once and searchEvents never on initial load without URL filters | calls listEvents once and searchEvents never on initial load without URL filters | PASS | 213 ms |
| FE-523 | EventsPage › shows three skeletons inside aria-busy true with "Loading events" text while loading | shows three skeletons inside aria-busy true with "Loading events" text while loading | PASS | 40 ms |
| FE-524 | EventsPage › renders one article per event in server order after loading | renders one article per event in server order after loading | PASS | 216 ms |
| FE-525 | EventsPage › renders "6 events shown" and "1 event shown" for singular count | renders "6 events shown" and "1 event shown" for singular count | PASS | 122 ms |
| FE-526 | EventsPage › renders a level-one heading "Upcoming events" | renders a level-one heading "Upcoming events" | PASS | 32 ms |
| FE-527 | EventsPage › shows started and sold-out events with disabled buttons | shows started and sold-out events with disabled buttons | PASS | 69 ms |
| FE-528 | EventsPage › debounces search input by 300ms and sends one searchEvents call for rapid typing | debounces search input by 300ms and sends one searchEvents call for rapid typing | PASS | 96 ms |
| FE-529 | EventsPage › clicking Concert chip calls searchEvents immediately with { category: "concert" } | clicking Concert chip calls searchEvents immediately with { category: "concert" } | PASS | 151 ms |
| FE-530 | EventsPage › choosing from 2026-12-18 and to 2027-01-31 calls searchEvents with UTC ISO day boundaries | choosing from 2026-12-18 and to 2027-01-31 calls searchEvents with UTC ISO day boundaries | PASS | 456 ms |
| FE-531 | EventsPage › min "10" and max "100" call searchEvents with minPrice 1000 and maxPrice 10000 | min "10" and max "100" call searchEvents with minPrice 1000 and maxPrice 10000 | PASS | 314 ms |
| FE-532 | EventsPage › updates URL query string when filters change and removes cleared parameters | updates URL query string when filters change and removes cleared parameters | PASS | 167 ms |
| FE-533 | EventsPage › opening /events?category=sports calls searchEvents once with { category: "sports" } and marks Sports pressed | opening /events?category=sports calls searchEvents once with { category: "sports" } and marks Sports pressed | PASS | 21 ms |
| FE-534 | EventsPage › ignores invalid URL parameter values such as min=abc | ignores invalid URL parameter values such as min=abc | PASS | 25 ms |
| FE-535 | EventsPage › Reset filters clears every field and the URL and calls listEvents | Reset filters clears every field and the URL and calls listEvents | PASS | 151 ms |
| FE-536 | EventsPage › shows "Enter a valid amount" for min "abc" without calling API, then calls API once corrected | shows "Enter a valid amount" for min "abc" without calling API, then calls API once corrected | PASS | 269 ms |
| FE-537 | EventsPage › shows "Maximum price must be at least the minimum" without calling API when min > max | shows "Maximum price must be at least the minimum" without calling API when min > max | PASS | 263 ms |
| FE-538 | EventsPage › keeps previous cards visible with aria-busy true while a subsequent search is pending | keeps previous cards visible with aria-busy true while a subsequent search is pending | PASS | 144 ms |
| FE-539 | EventsPage › ignores stale responses when an older request resolves after a newer one | ignores stale responses when an older request resolves after a newer one | PASS | 239 ms |
| FE-540 | EventsPage › shows filtered empty state with Reset filters button when active filters return no events | shows filtered empty state with Reset filters button when active filters return no events | PASS | 101 ms |
| FE-541 | EventsPage › shows "No events yet" when there are no events and no active filters | shows "No events yet" when there are no events and no active filters | PASS | 46 ms |
| FE-542 | EventsPage › shows connection error and Retry button on NETWORK_ERROR, and recovers on Retry | shows connection error and Retry button on NETWORK_ERROR, and recovers on Retry | PASS | 108 ms |
| FE-543 | EventsPage › shows friendlyMessage and Retry button for other ApiErrors | shows friendlyMessage and Retry button for other ApiErrors | PASS | 34 ms |
| FE-544 | EventsPage › calls onBook with the event when clicking Book Tickets on a card | calls onBook with the event when clicking Book Tickets on a card | PASS | 98 ms |
| FE-545 | EventsPage › updates event card from available to Started as time advances | updates event card from available to Started as time advances | PASS | 35 ms |
| FE-546 | EventsPage › keeps controls reachable via Tab in sensible order | keeps controls reachable via Tab in sensible order | PASS | 249 ms |

### `frontend/src/pages/EventsRoute.test.tsx` (7/7 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-547 | EventsRoute › shows no dialog initially | shows no dialog initially | PASS | 249 ms |
| FE-548 | EventsRoute › opens the booking dialog when clicking Book Tickets for an event | opens the booking dialog when clicking Book Tickets for an event | PASS | 448 ms |
| FE-549 | EventsRoute › reloads the listing after a successful booking and shows updated seat count | reloads the listing after a successful booking and shows updated seat count | PASS | 376 ms |
| FE-550 | EventsRoute › returns focus to the Book button on close, or to Upcoming events heading when sold out | returns focus to the Book button on close, or to Upcoming events heading when sold out | PASS | 530 ms |
| FE-551 | EventsRoute › reloads on INSUFFICIENT_SEATS and updates open dialog with refreshed seat count | reloads on INSUFFICIENT_SEATS and updates open dialog with refreshed seat count | PASS | 328 ms |
| FE-552 | EventsRoute › keeps active filters during reload when booking succeeds | keeps active filters during reload when booking succeeds | PASS | 172 ms |
| FE-553 | EventsRoute › keeps showing the event in the dialog if reloaded list no longer contains it | keeps showing the event in the dialog if reloaded list no longer contains it | PASS | 209 ms |

### `frontend/src/pages/LoginPage.test.tsx` (34/34 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-554 | LoginPage › renders a level-one heading "Welcome to Encore" | renders a level-one heading "Welcome to Encore" | PASS | 422 ms |
| FE-555 | LoginPage › shows Sign in view by default with Email, Password, and Sign in button | shows Sign in view by default with Email, Password, and Sign in button | PASS | 43 ms |
| FE-556 | LoginPage › renders a tablist with Sign in and Register tabs and aria-selected true on active tab | renders a tablist with Sign in and Register tabs and aria-selected true on active tab | PASS | 28 ms |
| FE-557 | LoginPage › shows Name, Email, Password, helper text, and Register button when Register tab is selected | shows Name, Email, Password, helper text, and Register button when Register tab is selected | PASS | 150 ms |
| FE-558 | LoginPage › toggles password visibility between password and text | toggles password visibility between password and text | PASS | 134 ms |
| FE-559 | LoginPage › sets expected autocomplete attributes on inputs in Sign in and Register views | sets expected autocomplete attributes on inputs in Sign in and Register views | PASS | 64 ms |
| FE-560 | LoginPage › does not render Forgot password link or Keep me signed in checkbox | does not render Forgot password link or Keep me signed in checkbox | PASS | 12 ms |
| FE-561 | LoginPage › shows "Session expired, please sign in again" when sessionExpired is true | shows "Session expired, please sign in again" when sessionExpired is true | PASS | 37 ms |
| FE-562 | LoginPage › shows field validation errors when submitting an empty Sign in form | shows field validation errors when submitting an empty Sign in form | PASS | 132 ms |
| FE-563 | LoginPage › shows "Enter a valid email address" for malformed email %p | shows "Enter a valid email address" for malformed email %p | PASS | 355 ms |
| FE-564 | LoginPage › shows "Enter a valid email address" for malformed email %p | shows "Enter a valid email address" for malformed email %p | PASS | 346 ms |
| FE-565 | LoginPage › shows "Enter a valid email address" for malformed email %p | shows "Enter a valid email address" for malformed email %p | PASS | 414 ms |
| FE-566 | LoginPage › focuses the first invalid field after a failed submit | focuses the first invalid field after a failed submit | PASS | 464 ms |
| FE-567 | LoginPage › sets aria-invalid and aria-describedby on invalid fields and omits them on valid fields | sets aria-invalid and aria-describedby on invalid fields and omits them on valid fields | PASS | 357 ms |
| FE-568 | LoginPage › shows "Enter your name" when registering with an empty name | shows "Enter your name" when registering with an empty name | PASS | 687 ms |
| FE-569 | LoginPage › requires at least 8 characters for Register password and accepts 8 characters | requires at least 8 characters for Register password and accepts 8 characters | PASS | 959 ms |
| FE-570 | LoginPage › does not block a 3-character password on Sign in and calls the API | does not block a 3-character password on Sign in and calls the API | PASS | 462 ms |
| FE-571 | LoginPage › calls login with trimmed email and exact password as typed | calls login with trimmed email and exact password as typed | PASS | 618 ms |
| FE-572 | LoginPage › navigates to /events on Sign in success when no original path was saved | navigates to /events on Sign in success when no original path was saved | PASS | 673 ms |
| FE-573 | LoginPage › navigates to the saved original path on Sign in success | navigates to the saved original path on Sign in success | PASS | 654 ms |
| FE-574 | LoginPage › disables Sign in button with "Signing in…" while pending and prevents duplicate submits | disables Sign in button with "Signing in…" while pending and prevents duplicate submits | PASS | 710 ms |
| FE-575 | LoginPage › re-enables Sign in button after a failed login attempt | re-enables Sign in button after a failed login attempt | PASS | 647 ms |
| FE-576 | LoginPage › shows alert, clears password, and keeps email on INVALID_CREDENTIALS | shows alert, clears password, and keeps email on INVALID_CREDENTIALS | PASS | 723 ms |
| FE-577 | LoginPage › shows connection message on NETWORK_ERROR | shows connection message on NETWORK_ERROR | PASS | 662 ms |
| FE-578 | LoginPage › shows fallback message on an unknown error | shows fallback message on an unknown error | PASS | 680 ms |
| FE-579 | LoginPage › stays on /login with no session-expired message when server returns an error | stays on /login with no session-expired message when server returns an error | PASS | 679 ms |
| FE-580 | LoginPage › register calls register with trimmed name/email and password, then login in order | register calls register with trimmed name/email and password, then login in order | PASS | 1126 ms |
| FE-581 | LoginPage › navigates to saved original path after Register success | navigates to saved original path after Register success | PASS | 1154 ms |
| FE-582 | LoginPage › shows inline error under email, sets aria-invalid, skips login, and keeps typed values on EMAIL_ALREADY_REGISTERED | shows inline error under email, sets aria-invalid, skips login, and keeps typed values on EMAIL_ALREADY_REGISTERED | PASS | 973 ms |
| FE-583 | LoginPage › shows server message in role alert banner on VALIDATION_ERROR | shows server message in role alert banner on VALIDATION_ERROR | PASS | 893 ms |
| FE-584 | LoginPage › disables Register button with "Creating account…" while pending | disables Register button with "Creating account…" while pending | PASS | 858 ms |
| FE-585 | LoginPage › switching tabs clears errors and alert banner while keeping typed email | switching tabs clears errors and alert banner while keeping typed email | PASS | 652 ms |
| FE-586 | LoginPage › switching tabs resets password visibility to hidden | switching tabs resets password visibility to hidden | PASS | 95 ms |
| FE-587 | LoginPage › redirects an authenticated visitor on /login to /events via GuestRoute | redirects an authenticated visitor on /login to /events via GuestRoute | PASS | 3 ms |

### `frontend/src/pages/MyBookingsPage.test.tsx` (14/14 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-588 | MyBookingsPage › renders heading, subtitle, and Browse Events link to /events | renders heading, subtitle, and Browse Events link to /events | PASS | 330 ms |
| FE-589 | MyBookingsPage › calls myBookings once on load and never calls listEvents | calls myBookings once on load and never calls listEvents | PASS | 42 ms |
| FE-590 | MyBookingsPage › shows three skeletons inside aria-busy true with "Loading bookings" while loading | shows three skeletons inside aria-busy true with "Loading bookings" while loading | PASS | 11 ms |
| FE-591 | MyBookingsPage › renders one article per booking in the server order without re-sorting | renders one article per booking in the server order without re-sorting | PASS | 44 ms |
| FE-592 | MyBookingsPage › shows empty state with "No bookings yet" and Browse events link to /events | shows empty state with "No bookings yet" and Browse events link to /events | PASS | 26 ms |
| FE-593 | MyBookingsPage › shows NETWORK_ERROR and other ApiError with Retry button that recovers | shows NETWORK_ERROR and other ApiError with Retry button that recovers | PASS | 274 ms |
| FE-594 | MyBookingsPage › ignores stale responses when an older request resolves after a newer Retry | ignores stale responses when an older request resolves after a newer Retry | PASS | 112 ms |
| FE-595 | MyBookingsPage › clicking Cancel opens the dialog for that booking without calling cancelBooking yet | clicking Cancel opens the dialog for that booking without calling cancelBooking yet | PASS | 145 ms |
| FE-596 | MyBookingsPage › Keep booking closes the dialog without cancelling and returns focus to Cancel button | Keep booking closes the dialog without cancelling and returns focus to Cancel button | PASS | 140 ms |
| FE-597 | MyBookingsPage › updates only the cancelled row locally, keeps others unchanged, and announces status without refetching | updates only the cancelled row locally, keeps others unchanged, and announces status without refetching | PASS | 142 ms |
| FE-598 | MyBookingsPage › reloads list and shows Cancelled after BOOKING_ALREADY_CANCELLED, then focuses page heading on Close | reloads list and shows Cancelled after BOOKING_ALREADY_CANCELLED, then focuses page heading on Close | PASS | 270 ms |
| FE-599 | MyBookingsPage › reloads list and shows Event started after EVENT_STARTED | reloads list and shows Event started after EVENT_STARTED | PASS | 296 ms |
| FE-600 | MyBookingsPage › updates a row from Cancel to Event started as time advances | updates a row from Cancel to Event started as time advances | PASS | 51 ms |
| FE-601 | MyBookingsPage › keeps Browse Events and Cancel buttons reachable by Tab in order | keeps Browse Events and Cancel buttons reachable by Tab in order | PASS | 121 ms |

### `frontend/src/routes/AdminRouting.test.tsx` (4/4 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-602 | Admin routing › shows Event Management heading and calls listEvents for an admin at /admin | shows Event Management heading and calls listEvents for an admin at /admin | PASS | 259 ms |
| FE-603 | Admin routing › shows access denied and makes no events request for a signed-in non-admin at /admin | shows access denied and makes no events request for a signed-in non-admin at /admin | PASS | 25 ms |
| FE-604 | Admin routing › redirects unauthenticated visitor from /admin to /login and returns after signing in as admin | redirects unauthenticated visitor from /admin to /login and returns after signing in as admin | PASS | 704 ms |
| FE-605 | Admin routing › marks the Admin nav link with aria-current="page" on /admin | marks the Admin nav link with aria-current="page" on /admin | PASS | 37 ms |

### `frontend/src/routes/BookingsRouting.test.tsx` (3/3 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-606 | Bookings routing › shows MyBookingsPage heading for an authenticated user at /bookings | shows MyBookingsPage heading for an authenticated user at /bookings | PASS | 246 ms |
| FE-607 | Bookings routing › redirects unauthenticated visitor from /bookings to /login and returns after sign in | redirects unauthenticated visitor from /bookings to /login and returns after sign in | PASS | 640 ms |
| FE-608 | Bookings routing › marks the My Bookings nav link with aria-current="page" on /bookings | marks the My Bookings nav link with aria-current="page" on /bookings | PASS | 48 ms |

### `frontend/src/routes/DocumentTitleRouting.test.tsx` (2/2 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-609 | Document title routing › sets titles for /login (Sign in and Register), /events, /bookings, /admin (admin and non-admin), and unknown paths | sets titles for /login (Sign in and Register), /events, /bookings, /admin (admin and non-admin), and unknown paths | PASS | 547 ms |
| FE-610 | Document title routing › updates document.title each time when navigating between pages | updates document.title each time when navigating between pages | PASS | 232 ms |

### `frontend/src/routes/RouteGuards.test.tsx` (9/9 passed)

| ID | Test Name | Expected Behaviour | Status | Duration |
| :--- | :--- | :--- | :-: | :-: |
| FE-611 | Route guards and AppRoutes › ProtectedRoute redirects unauthenticated visitor to /login and preserves original path | ProtectedRoute redirects unauthenticated visitor to /login and preserves original path | PASS | 71 ms |
| FE-612 | Route guards and AppRoutes › ProtectedRoute renders children for an authenticated user | ProtectedRoute renders children for an authenticated user | PASS | 6 ms |
| FE-613 | Route guards and AppRoutes › AdminRoute renders children for an admin user | AdminRoute renders children for an admin user | PASS | 8 ms |
| FE-614 | Route guards and AppRoutes › AdminRoute renders ForbiddenState with link to /events for a signed-in non-admin | AdminRoute renders ForbiddenState with link to /events for a signed-in non-admin | PASS | 159 ms |
| FE-615 | Route guards and AppRoutes › AdminRoute redirects an unauthenticated visitor to /login | AdminRoute redirects an unauthenticated visitor to /login | PASS | 8 ms |
| FE-616 | Route guards and AppRoutes › GuestRoute redirects an authenticated user from /login to /events | GuestRoute redirects an authenticated user from /login to /events | PASS | 6 ms |
| FE-617 | Route guards and AppRoutes › GuestRoute renders children for an unauthenticated visitor | GuestRoute renders children for an unauthenticated visitor | PASS | 5 ms |
| FE-618 | Route guards and AppRoutes › renders the not-found page for an unknown path | renders the not-found page for an unknown path | PASS | 18 ms |
| FE-619 | Route guards and AppRoutes › redirects "/" to /events and then to /login when signed out | redirects "/" to /events and then to /login when signed out | PASS | 54 ms |

