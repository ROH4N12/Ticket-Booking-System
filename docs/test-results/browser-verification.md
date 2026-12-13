# Live Browser Verification Report

## Environment & Method
- **Automation Tool:** Playwright (`playwright` + headless **Chromium v1259**) installed in an isolated temporary directory outside the repository (`%TEMP%\encore-pw-verify`), using an isolated temporary browser context (no personal Chrome profile, no project `package.json` changes). *(Earlier Chrome DevTools MCP attempts failed with `DevToolsActivePort ENOENT`.)*
- **Isolated Servers:** Backend on `http://localhost:3001` connected to PostgreSQL `ticket_booking_test`; Frontend Vite dev server on `http://localhost:5174` proxying `/api` to `localhost:3001`.
- **Demonstration Data:** 10 realistic events (`EVT101`–`EVT110`) created via `POST /api/events` covering Concert, Conference, Sports, and Theatre, with Available, Few Seats Left, and Sold Out states.

---

## End-to-End Workflow Results (Real Frontend + Real Backend + PostgreSQL)

### Customer Workflows
- **Registration & Auto-Login (`Alex Rivera`):** PASS
- **Event Listing & Sold-Out Disabled State (`EVT103`):** PASS
- **Search by Event Name (`Symphony`) & Venue (`San Francisco`):** PASS
- **Reset Filters After Search (`q`):** Initially **FAIL** (bug #1), **PASS** after fix (`url` cleared, input `""`, `10 events shown` restored)
- **Category + Price + Date Filters & Non-Search Reset:** PASS
- **Booking Multiple Tickets (`2` on `EVT101`) & Seat Reduction (`18 → 16`):** PASS
- **My Bookings, Cancellation (`EVT102`), Toast, & Seat Restoration (`23 → 24`):** PASS
- **Same-Session Toast Navigation Persistence & Logout:** PASS

### Administrator Workflows
- **Admin Login (`Jordan Vance`, `ADMIN`) & Account-Switch Toast Isolation:** PASS (zero prior-customer toasts visible on `/admin`)
- **Create Event (`EVT111`) & Duplicate Code Validation (`EVT101` → `409`, inline error):** PASS
- **Edit Event (`EVT111` price `$135 → $140`):** PASS
- **Add Seats (`+10`) & Invalid Seat Validation (`0`):** PASS
- **Customer-Facing Update & Delete Propagation on `/events`:** PASS

---

## Responsive Verification & Tap Target Measurements

Checked `document.documentElement.scrollWidth <= window.innerWidth`, clipped controls, table overflow, and `< 44px` mobile tap targets across **8 viewports** (`320×568`, `375×667`, `390×844`, `768×1024`, `1280×720`, `1366×768`, `1536×864`, `1920×1080`) on `/events`, `/bookings`, and `/admin`:

- **Document Horizontal Overflow:** `false` across all 24 `(route, viewport)` combinations.
- **Mobile Tap Targets (`< 640px`):** `0` controls below `44px` after fix across `320×568`, `375×667`, and `390×844` (`smallTapTargets: []`).
- **Admin Table:** At `1280×720`–`1920×1080`, `scrollWidth === clientWidth` (`1118/1118`, all 3 action buttons visible with `0` clipping). At `320`–`768px`, contained within `.overflow-x-auto` (`1109px` inside `286`–`734px`).
- **Mobile `FilterSheet` Portal Bounding Boxes:**
  - `390×844`: `inBodyDirectly: true`, backdrop `(0, 0, 390, 844)`, dialog `{ top: 340, bottom: 844, left: 0, right: 390, height: 504 }`
  - `320×568`: `inBodyDirectly: true`, backdrop `(0, 0, 320, 568)`, dialog `{ top: 64, bottom: 568, left: 0, right: 320, height: 504 }`
  - `375×667`: `inBodyDirectly: true`, backdrop `(0, 0, 375, 667)`, dialog `{ top: 163, bottom: 667, left: 0, right: 375, height: 504 }`
  - `639×360` (short landscape): `inBodyDirectly: true`, backdrop `(0, 0, 639, 360)`, dialog `{ top: 0, bottom: 360, height: 360 }`, `scrollHeight: 450 > clientHeight: 358` (scrolls internally).

---

## Defects Identified & Resolved During Browser Verification

| # | Defect | Root Cause | Resolution & Regression Suite |
| :-: | :--- | :--- | :--- |
| 1 | `Reset filters` restored `?q=...` after text search | `debouncedQ` lagged 300ms behind `handleReset()` and triggered `applyFiltersToUrl` | Added `if (debouncedQ !== draftFilters.q) return;` and preserved non-filter URL params in `EventsPage.tsx` (`EventsPage.reset.test.tsx`: 10/10) |
| 2 | Mobile `FilterSheet` overlapped navbar & heading | Rendered inside `.glass` (`backdrop-filter`), creating a CSS `fixed` containing block | Portaled `ModalShell` into `document.body` (`FilterSheet.portal.test.tsx`: 1/1) |
| 3 | Previous user's toast remained visible after account switch | `ToastProvider` did not reset on auth session change | Added `clearToasts()` in `ToastProvider` invoked on auth-key change in `AppRoutes` (`ToastSessionIsolation.test.tsx`: 6/6) |
| 4 | Mobile tap targets at `40px`–`42px` on `< 640px` | Missing `min-h-11` on `EventCard`, `MyBookingsPage`, and `AdminEventsPage` controls | Added `min-h-11 sm:min-h-0` (verified `0` violations in Playwright) |

---

## Console & Network Logs
- `pageerror`: `0`
- `5xx` responses: `0`
- `console.error`: `1` expected `409 (Conflict)` log during intentional duplicate-event-code (`EVT101`) validation.

---

## Application Screenshots (`docs/screenshots/`)

All 15 screenshots exist and were refreshed after all fixes (`01`–`12` at `1440×900`, `13`–`15` at `390×844`):
- [01-login.png](../screenshots/01-login.png), [02-register.png](../screenshots/02-register.png)
- [03-events-dashboard.png](../screenshots/03-events-dashboard.png), [04-event-search-filters.png](../screenshots/04-event-search-filters.png)
- [05-booking-modal.png](../screenshots/05-booking-modal.png), [06-my-bookings.png](../screenshots/06-my-bookings.png), [07-cancel-booking.png](../screenshots/07-cancel-booking.png)
- [08-admin-dashboard.png](../screenshots/08-admin-dashboard.png), [09-add-event.png](../screenshots/09-add-event.png), [10-edit-event.png](../screenshots/10-edit-event.png), [11-add-seats.png](../screenshots/11-add-seats.png), [12-delete-event.png](../screenshots/12-delete-event.png)
- [13-mobile-events.png](../screenshots/13-mobile-events.png), [14-mobile-filters.png](../screenshots/14-mobile-filters.png), [15-mobile-booking.png](../screenshots/15-mobile-booking.png)

---

## Live Production Smoke Test (`https://encore-roh4n12.onrender.com`)

Performed on `2026-12-13` (UTC) using the same isolated Playwright + headless Chromium environment against the live Render deployment (`b0b2bc3`, Singapore). All checks were **strictly non-destructive** (read-only HTTP requests and public route navigation only; no accounts registered, no events created, and no bookings submitted).

| Check | Target / Condition | Observed Result | Status |
| :--- | :--- | :--- | :---: |
| Health endpoint | `GET /api/health` | `200 OK` (`496ms`), `{"status":"ok"}` | PASS |
| Protected Events API | `GET /api/events` (unauthenticated) | `401 Unauthorized` (`106ms`), `{"error":{"code":"UNAUTHENTICATED","message":"Authentication required"}}` | PASS |
| Non-existent Bookings root | `GET /api/bookings` (unauthenticated) | `404 Not Found` (`114ms`, expected; API exposes `/api/bookings/me`) | PASS |
| Root & HTTPS | `https://encore-roh4n12.onrender.com/` | Redirects to `/login` over HTTPS (`1365ms`), title `Sign in · Encore`, `h1` `Welcome to Encore` | PASS |
| Auth UI tabs | `/login` Sign in & Register tabs | Sign in form renders; switching to Register displays `Name` input & `Register` button (not submitted) | PASS |
| Client route guards | Direct `/events`, `/bookings`, `/admin` | All three redirect unauthenticated visitors to `/login` | PASS |
| Asset & runtime health | Console, `pageerror`, network `>= 400` | `0` console errors, `0` page errors, `0` failed asset responses | PASS |
| Responsive layout | `/login` at `390×844`, `1366×768`, `1920×1080` | `scrollWidth === innerWidth` (`overflowX: false` on all 3 viewports) | PASS |

> **Scope Limitation:** Production booking, cancellation, and admin CRUD mutations were intentionally not executed against the live Render database during this smoke test.
