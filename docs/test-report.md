# Encore — Test Report

1. **Overview:** Comprehensive verification report for the **Incubyte Event Ticket Booking System (Encore)** covering backend unit/integration/concurrency tests, frontend component/route tests, live Playwright end-to-end browser verification, TypeScript checks, and production build.
2. **Testing Objectives:** Verify functional correctness, security/auth boundaries, PostgreSQL transactional atomicity under concurrency, integer-capacity safety, UI accessibility/responsiveness, and regression resistance.
3. **Testing Environment:** Windows 11, Node.js `v22.19.0`, PostgreSQL (isolated `ticket_booking_test` database), `Asia/Kolkata` frontend test timezone.
4. **Testing Frameworks:**
   - **Backend:** Jest `30.5.2`, `ts-jest`, Supertest `7.3.2`, Prisma `7.10.1`
   - **Frontend:** Vitest `5.1.2`, React Testing Library `16.3.3`, `@testing-library/user-event`, `jsdom` `31.2.0`
   - **Live Browser:** Isolated Playwright + headless Chromium `v1259`
5. **Execution Date:** `2026-12-13`
6. **Tested Git Revision:** `ec23cb229259dfb09aceed4a3ebf3388ebe591cb` + uncommitted working tree fixes
7. **Working Tree Status:** Modified (contains cancellation overflow fix, frontend regression fixes, new regression tests, screenshots, and documentation awaiting developer commit)
8. **Test Execution Commands:**
   - Backend: `cd backend && npx jest --runInBand --json`
   - Frontend: `cd frontend && npx vitest run --reporter=json`
   - TypeScript & Build: `cd backend && npx tsc --noEmit`, `cd frontend && npx tsc --noEmit && vite build`

## Summary Table

| Test Category | Suites / Files | Total | Passed | Failed | Skipped |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Backend (Jest — Unit + Integration)** | 45 | 492 | 492 | 0 | 0 |
| *— Concurrency & Capacity Subset (included above)* | *4* | *52* | *52* | *0* | *0* |
| **Frontend (Vitest — `jsdom`, mocked API)** | 51 | 619 | 619 | 0 | 0 |
| **Combined Automated Total** | **96** | **1,111** | **1,111** | **0** | **0** |

9. **Backend Test Summary:** 45 suites (18 unit, 27 integration/database/concurrency), 492/492 passing against isolated PostgreSQL `ticket_booking_test`. See [test-results/backend-tests.md](test-results/backend-tests.md).
10. **Frontend Test Summary:** 51 files, 619/619 passing in `jsdom` with mocked APIs (note: these are simulated DOM tests, not live browser tests). See [test-results/frontend-tests.md](test-results/frontend-tests.md).
11. **Database Integration Testing:** Verified Prisma migrations, `CHECK` constraints (`seatsAvailable >= 0`, `tickets >= 1`, `totalPriceCents >= 0`, `CANCELLED` ↔ `cancelledAt`), unique event codes, soft-delete filtering, and transaction rollbacks.
12. **Concurrency Testing:** 52/52 scenarios pass across booking contention, cancellation contention, `addSeats` contention, and `MAX_PG_INT32` capacity-invariant races. See [test-results/concurrency-tests.md](test-results/concurrency-tests.md).
13. **Browser Verification:**
    - **Local E2E (Real Backend + Frontend + `ticket_booking_test`):** Live Playwright verification against `localhost:3001` + `localhost:5174` verified all customer & admin workflows and 15 refreshed screenshots.
    - **Live Production Smoke Test (`https://encore-roh4n12.onrender.com`):** Non-destructive Playwright + HTTP checks verified `GET /api/health` (`200`), unauthenticated `GET /api/events` (`401`), `/events` / `/bookings` / `/admin` redirects to `/login`, Login/Register UI rendering, `0` console/page/asset errors, and `0` horizontal overflow at `390×844`, `1366×768`, and `1920×1080`. Production booking/cancellation writes were intentionally not executed.
    - See [test-results/browser-verification.md](test-results/browser-verification.md).
14. **Regression Testing:** Dedicated regression suites added for event code validation (`eventForm.test.ts`), cancellation overflow (`events.addSeats.capacity.test.ts`, 15/15), search reset (`EventsPage.reset.test.tsx`, 10/10), `FilterSheet` portal (`FilterSheet.portal.test.tsx`, 1/1), and toast session isolation (`ToastSessionIsolation.test.tsx`, 6/6).
15. **Responsive Testing:** Verified `0` document horizontal overflow across all 8 viewports (`320×568` through `1920×1080`) on `/events`, `/bookings`, and `/admin`, and `0` mobile tap targets below `44px` on `< 640px`.
16. **TypeScript Verification:** `npx tsc --noEmit` passed with `0` errors on both `backend` and `frontend`.
17. **Production Build Results:** `cd frontend && npm run build` succeeded (`2274` modules transformed, `built in 944ms`).
18. **Known Limitations:**
    - Automated Jest/Vitest coverage was not re-instrumented in this final documentation pass; no 100% coverage claim is made here.
    - Chrome DevTools MCP remains unavailable locally (`DevToolsActivePort ENOENT`), so live browser verification used isolated Playwright + headless Chromium instead.
19. **Detailed Report References:**
    - [Backend Individual Test Results](test-results/backend-tests.md)
    - [Frontend Individual Test Results](test-results/frontend-tests.md)
    - [Concurrency & Capacity Test Report](test-results/concurrency-tests.md)
    - [Historical Test Execution Log](test-results/execution-history.md)
    - [Live Browser Verification Report](test-results/browser-verification.md)
