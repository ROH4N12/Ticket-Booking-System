# Encore — Event Ticket Booking System

[![Live Demo](https://img.shields.io/badge/Live_Demo-Render-46E3B7?style=flat-square)](https://encore-roh4n12.onrender.com)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Ticket--Booking--System-181717?style=flat-square)](https://github.com/ROH4N12/Ticket-Booking-System)

Encore is a full-stack event ticket booking platform built for the Incubyte software engineering assessment. It supports authenticated customer event discovery, multi-criteria filtering, concurrency-safe ticket reservations and cancellations, and role-gated administrator event and seat management.

**Live Application:** [https://encore-roh4n12.onrender.com](https://encore-roh4n12.onrender.com) · **Health Check:** [`/api/health`](https://encore-roh4n12.onrender.com/api/health)

![Encore Events Dashboard](docs/screenshots/03-events-dashboard.png)

| Section | Jump To |
| :--- | :--- |
| Deployed Application | [Live Demo](#live-demo) |
| Setup & Local Run | [Getting Started](#getting-started) |
| Capabilities | [Features](#features) |
| System Design | [Architecture](#architecture) |
| HTTP Endpoints | [API Reference](#api-reference) |
| Automated & Browser QA | [Testing](#testing) |
| UI Gallery | [Application Screenshots](#application-screenshots) |
| AI Workflow & Reflection | [My AI Usage](#my-ai-usage) |
| Technical Reports | [Documentation](#documentation) |

---

## Live Demo

- **Live Application:** [https://encore-roh4n12.onrender.com](https://encore-roh4n12.onrender.com)
- **Health Endpoint:** [https://encore-roh4n12.onrender.com/api/health](https://encore-roh4n12.onrender.com/api/health)
- **GitHub Repository:** [https://github.com/ROH4N12/Ticket-Booking-System](https://github.com/ROH4N12/Ticket-Booking-System)

> [!NOTE]
> **Cold-Start Notice:** The live deployment runs on Render's Free tier. If the service has been idle, the first request may take **30–60 seconds** while the container wakes up. Subsequent requests respond normally.
> **Database Notice:** The hosted Render PostgreSQL Free-tier database is ephemeral for assessment demonstration and expires on **12 January 2027**.

### Deployment Architecture

- **Hosting Provider & Region:** Render (Singapore), automatic deployment from `main` (deployed commit `b0b2bc3`).
- **Runtime & Serving Model:** Node.js `22.22.2`, Express API + React/Vite production build served from the same origin (`https://encore-roh4n12.onrender.com`).
- **Persistence:** Render PostgreSQL (`Free` plan) with Prisma migrations and administrator seeding executed during startup via Render environment configuration (no repository source code was modified for hosting).
- **Verified Production Smoke Checks:** Non-destructive Playwright + HTTP verification confirmed HTTPS delivery, `GET /api/health` (`200 {"status":"ok"}`), `GET /api/events` unauthenticated rejection (`401 UNAUTHENTICATED`), direct `/events`, `/bookings`, and `/admin` redirects to `/login`, clean Login/Register UI rendering without console or asset errors, and zero horizontal overflow across `390×844`, `1366×768`, and `1920×1080`. Production booking and cancellation workflows have not been independently executed against the live database.

---

## Features

### Customer
- **Registration and authentication:** Email/password registration and login with JWT bearer authentication and session-expiration handling.
- **Event discovery:** Chronological listing of upcoming and started events with real-time derived availability (`Available`, `Few seats left`, `Sold out`, `Started`).
- **Search and filtering:** Debounced search across event name and venue (`q` with literal `%`/`_` matching), category chips, UTC-boundary local date range filters, and dollar price range filters synchronized to URL query parameters.
- **Ticket booking:** Transactional seat reservation with price-per-ticket snapshots, `>= 1` quantity validation, and past-event / sold-out enforcement.
- **Booking history:** Chronological `My Bookings` view ordered newest-first, showing both confirmed and cancelled bookings (including cancelled/soft-deleted event summaries).
- **Booking cancellation:** Idempotent cancellation prior to `startsAt` with atomic seat restoration.

### Administrator
- **Event creation:** Admin-only creation enforcing unique uppercase alphanumeric event codes (`^[A-Z0-9]{3,20}$`), integer minor-unit pricing, and non-negative initial seat counts.
- **Event editing:** Update event metadata (`code`, `name`, `venue`, `category`, `startsAt`, `priceCents`) without mutating seat counts directly.
- **Event deletion:** Soft-deletion (`deletedAt`) preserving historical booking records.
- **Seat management:** Atomic seat additions (`add-seats`) rejected for started events and bounded by PostgreSQL `INT4` capacity headroom.
- **Event filtering:** Instant client-side filtering across code, name, and venue in the management table.

### Engineering Highlights
- **Test-driven development:** Built iteratively using Red → Green → Refactor across 13 documented TDD cycles.
- **Transactional booking operations:** Single-transaction `prisma.$transaction` boundaries for booking, cancellation, and seat additions.
- **Concurrent booking protection:** Atomic conditional SQL updates and `SELECT ... FOR UPDATE` row locking prevent overselling and duplicate seat restoration.
- **Database constraints:** PostgreSQL `CHECK` constraints enforce non-negative seats, `tickets >= 1`, `totalPriceCents >= 0`, and `CANCELLED` ↔ `cancelledAt` consistency.
- **Role-based access control:** Stateless JWT `authenticate` + `requireAdmin` middleware backed by `401`/`403` route guards.
- **Accessible responsive interfaces:** Keyboard-trapped portaled dialogs (`ModalShell`), `44px` mobile tap targets, WCAG-checked contrast (`>= 4.98:1` worst-case rose badge), and mobile filter bottom sheets.

---

## Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React `19.3.1`, TypeScript `7.0.2`, Vite `8.4.2` | Strictly typed SPA and dev/build toolchain |
| **Styling & Icons** | Tailwind CSS `4.3.5`, `lucide-react` `1.91.0` | Theme tokens, glassmorphism UI, and iconography |
| **Routing** | `react-router-dom` `7.18.7` | Client-side routing and protected/admin route guards |
| **Backend** | Node.js `22+`, Express `5.3.0`, TypeScript `5.9.3` | Layered REST API (`routes → controllers → services → repositories`) |
| **Database & ORM** | PostgreSQL, Prisma `7.10.1` (`@prisma/adapter-pg`) | Relational persistence, migrations, and transactional queries |
| **Auth & Security** | `jsonwebtoken` `9.0.3`, `bcryptjs` `3.0.3` | Password hashing and stateless JWT verification |
| **Testing** | Jest `30.5.2`, Supertest `7.3.2`, Vitest `5.1.2`, React Testing Library `16.3.3` | Unit, DB integration, concurrency, and `jsdom` UI testing |

---

## Architecture

Encore follows a strict layered architecture on the backend (thin controllers, injectable `Clock` in services, database access isolated in repositories) and a typed API client with React context providers on the frontend. See [docs/decisions.md](docs/decisions.md) (`ADR-001`–`ADR-031`) for all architectural trade-offs.

```mermaid
flowchart LR
  UI["React SPA (Vite + Tailwind)"] --> API["Typed API Client (fetch + JWT)"]
  API --> Routes["Express Routes"]
  Routes --> MW["Middleware (authenticate, requireAdmin, errorHandler)"]
  MW --> Ctrl["Thin Controllers"]
  Ctrl --> Svc["Domain Services (Injectable Clock)"]
  Svc --> Repo["Repositories (Prisma)"]
  Repo --> PG[("PostgreSQL")]
```

---

## Database Design

```mermaid
erDiagram
  User ||--o{ Booking : places
  Event ||--o{ Booking : receives

  User {
    int id PK
    string email UK
    string passwordHash
    string name
    Role role
    datetime createdAt
  }

  Event {
    int id PK
    string code UK
    string name
    string venue
    string category
    datetime startsAt
    int priceCents
    int seatsAvailable
    datetime createdAt
    datetime updatedAt
    datetime deletedAt
  }

  Booking {
    int id PK
    int userId FK
    int eventId FK
    int tickets
    int totalPriceCents
    BookingStatus status
    datetime bookedAt
    datetime cancelledAt
  }
```

- **Constraints & Integrity:** PostgreSQL `CHECK` constraints enforce `seatsAvailable >= 0`, `tickets >= 1`, `totalPriceCents >= 0`, and `(status = 'CANCELLED' AND cancelledAt IS NOT NULL) OR (status = 'CONFIRMED' AND cancelledAt IS NULL)`.
- **Price Snapshots:** `totalPriceCents` is computed and persisted inside the booking transaction from `Event.priceCents * tickets` so subsequent admin price edits never alter existing bookings.
- **Soft Deletion:** `Event.deletedAt` hides deleted events from public listings and new bookings while preserving `Restrict` foreign keys and historical `My Bookings` event summaries.

---

## Booking Consistency and Concurrency

When two customers attempt to book the **final available seat** simultaneously, Encore prevents overselling without application-level read-then-write races:

1. **Atomic Conditional Update (`createConfirmedBooking`):** Inside `prisma.$transaction`, `tx.event.updateMany` runs `WHERE id = :eventId AND deletedAt IS NULL AND startsAt > :now AND seatsAvailable >= :tickets`, decrementing `seatsAvailable` atomically. PostgreSQL's row lock serializes competing transactions; only one transaction updates `count === 1`, while the second sees `count === 0` and receives `409 INSUFFICIENT_SEATS`.
2. **Idempotent Cancellation & Seat Restoration (`cancelConfirmedBooking`):** Runs `tx.booking.updateMany` with `WHERE id = :bookingId AND userId = :userId AND status = 'CONFIRMED' AND event.startsAt > :now`. Exactly one concurrent cancel request updates `count === 1` and restores `seatsAvailable` once; duplicates return `409 BOOKING_ALREADY_CANCELLED`.
3. **Capacity Overflow Prevention (`addSeats`):** Locks the `Event` row first (`SELECT ... FROM "Event" WHERE id = $1 FOR UPDATE`), sums `CONFIRMED` booking tickets via `tx.booking.aggregate`, and enforces the capacity invariant using `BigInt` arithmetic:
   `seatsAvailable + SUM(CONFIRMED booking tickets) <= 2,147,483,647` (`MAX_PG_INT32`).

See [docs/test-results/concurrency-tests.md](docs/test-results/concurrency-tests.md) for all 52 concurrency and capacity scenarios.

---

## Project Structure

```text
.
├── backend/
│   ├── prisma/                  # Prisma schema and SQL migrations
│   ├── src/
│   │   ├── config/              # Env, Prisma client, DB test guard, INT4 limits
│   │   ├── controllers/         # Thin HTTP request handlers
│   │   ├── errors/              # Domain AppError subclasses
│   │   ├── middleware/          # authenticate, requireAdmin, errorHandler
│   │   ├── repositories/        # Prisma data access & transactions
│   │   ├── routes/              # Express routers
│   │   ├── seed/                # Idempotent admin seed script
│   │   ├── services/            # Business logic & injectable Clock
│   │   └── utils/               # Input parsers & validation helpers
│   └── tests/                   # Jest unit & Supertest integration suites
├── design/                      # Original Stitch design mockups (reference)
├── docs/
│   ├── screenshots/             # 15 live Playwright application screenshots
│   ├── test-results/            # Detailed backend, frontend, concurrency, & browser reports
│   ├── decisions.md             # Architecture Decision Records (ADR-001..ADR-031)
│   └── ...                      # Commit history, TDD history, AI usage logs
├── frontend/
│   └── src/
│       ├── api/                 # Typed fetch client & DTOs
│       ├── auth/                # AuthProvider & sessionStorage helper
│       ├── components/          # Cards, dialogs (ModalShell), toasts, filters
│       ├── hooks/               # Debounce, focus trap, scroll lock, media query
│       ├── lib/                 # Money, date, status, & form validation helpers
│       ├── pages/               # Login, Events, MyBookings, Admin pages & routes
│       └── routes/              # ProtectedRoute, AdminRoute, GuestRoute
├── prompts/                     # Preserved AI conversation exports
├── docker-compose.yml           # PostgreSQL container setup
└── README.md
```

---

## Prerequisites

- **Node.js** `22.22.2+` LTS (or `24.15.0+`; minimum `20+`, verified on `v22.19.0` where `jsdom@31.2.0` prints a harmless `EBADENGINE` notice because its engine field specifies `^22.22.2 || ^24.15.0 || >=26.0.0`) and **npm**
- **Docker Desktop** (or a local **PostgreSQL** instance with separate development and test databases)

---

## Getting Started

1. **Clone the repository:**
   ```powershell
   git clone <repository-url>
   cd "Ticket Booking App"
   ```
2. **Install backend dependencies** (working directory: `backend/`):
   ```powershell
   cd backend
   npm install
   ```
3. **Install frontend dependencies** (working directory: `frontend/`):
   ```powershell
   cd ..\frontend
   npm install
   ```
4. **Configure environment variables** (working directory: repository root):
   ```powershell
   cd ..
   Copy-Item .env.example .env
   Copy-Item backend\.env.example backend\.env
   ```
   Update `.env` and `backend\.env` with matching PostgreSQL credentials, a `JWT_SECRET` of at least 32 characters, and initial admin seed credentials.
5. **Start PostgreSQL** (working directory: repository root):
   ```powershell
   docker compose up -d
   docker compose ps
   ```
6. **Verify development and test databases:** `docker compose up -d` runs the init script creating both databases defined in `.env`.
7. **Generate Prisma client** (working directory: `backend/`):
   ```powershell
   cd backend
   npx prisma generate
   ```
8. **Apply database migrations** (working directory: `backend/`):
   First migrate the development database (`DATABASE_URL` in `backend/.env`):
   ```powershell
   npx prisma migrate dev
   ```
   Then apply the existing migrations to the separate isolated test database (`TEST_DATABASE_URL` in `backend/.env`) and immediately restore the shell environment variable so `DATABASE_URL` and `TEST_DATABASE_URL` remain strictly isolated:
   ```powershell
   $env:DATABASE_URL = (Get-Content .env | Where-Object { $_ -match '^TEST_DATABASE_URL=' }) -replace '^TEST_DATABASE_URL=', ''
   npx prisma migrate deploy
   Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
   ```
   *(Backend tests use `TEST_DATABASE_URL` and enforce `assertSeparateTestDatabase()` in `backend/src/config/databaseGuard.ts` so tests can never run against the development database.)*
9. **Seed the administrator account** (working directory: `backend/`):
   ```powershell
   npm run seed:admin
   ```
10. **Start the backend server** (working directory: `backend/`):
    ```powershell
    npm run dev
    ```
11. **Start the frontend server** (working directory: `frontend/`, in a second terminal):
    ```powershell
    cd frontend
    npm run dev
    ```
12. **Access the application:** Open `http://localhost:5173`. Sign in with the seeded administrator account to create events through the **Admin → Add Event** dialog (or `POST /api/events`), then register or sign in as a customer to browse and book tickets.

---

## Environment Variables

| File | Variable | Purpose | Safe Example |
| :--- | :--- | :--- | :--- |
| `.env` | `POSTGRES_USER` | PostgreSQL user | `ticket_user` |
| `.env` | `POSTGRES_PASSWORD` | PostgreSQL password (alphanumeric) | `CHANGE_ME` |
| `.env` | `POSTGRES_DB` | Development database name | `ticket_booking_dev` |
| `.env` | `POSTGRES_TEST_DB` | Isolated test database name | `ticket_booking_test` |
| `.env` | `POSTGRES_PORT` | Host port mapped to PostgreSQL | `5432` |
| `backend/.env` | `PORT` | Express API port | `3000` |
| `backend/.env` | `NODE_ENV` | Runtime mode | `development` |
| `backend/.env` | `DATABASE_URL` | Development PostgreSQL connection string | `postgresql://ticket_user:CHANGE_ME@localhost:5432/ticket_booking_dev?schema=public` |
| `backend/.env` | `TEST_DATABASE_URL` | Isolated test PostgreSQL connection string | `postgresql://ticket_user:CHANGE_ME@localhost:5432/ticket_booking_test?schema=public` |
| `backend/.env` | `JWT_SECRET` | Signing secret (`>= 32` chars) | `CHANGE_ME_AT_LEAST_32_CHARACTERS_LONG` |
| `backend/.env` | `JWT_EXPIRES_IN` | Token lifetime (default `1h`) | `1h` |
| `backend/.env` | `ADMIN_EMAIL` | Seeded admin email | `admin@example.com` |
| `backend/.env` | `ADMIN_PASSWORD` | Seeded admin password (`>= 8` chars) | `CHANGE_ME_AT_LEAST_8_CHARS` |
| `backend/.env` | `ADMIN_NAME` | Seeded admin display name | `Administrator` |

---

## API Reference

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check verifying PostgreSQL connectivity |
| `POST` | `/api/auth/register` | Public | Register a `USER` account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT + user profile |
| `GET` | `/api/events` | `USER` / `ADMIN` | List non-deleted events ordered by `startsAt` asc, `id` asc |
| `GET` | `/api/events/search` | `USER` / `ADMIN` | Search/filter by `q`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | `ADMIN` | Create a new event |
| `PUT` | `/api/events/:id` | `ADMIN` | Update event details (excluding `seatsAvailable`) |
| `DELETE` | `/api/events/:id` | `ADMIN` | Soft-delete an event |
| `POST` | `/api/events/:id/add-seats` | `ADMIN` | Atomically add seats within `INT4` capacity invariant |
| `POST` | `/api/events/:id/book` | `USER` / `ADMIN` | Atomically book tickets for an upcoming event |
| `GET` | `/api/bookings/me` | `USER` / `ADMIN` | List authenticated user's bookings newest-first |
| `POST` | `/api/bookings/:id/cancel` | `USER` / `ADMIN` | Atomically cancel booking before event start and restore seats |

**Book tickets (`POST /api/events/:id/book`):**
```json
{ "tickets": 2 }
```

**Add seats (`POST /api/events/:id/add-seats`):**
```json
{ "seats": 10 }
```

---

## Testing

| Test Category | Suites / Files | Total | Passed | Failed | Skipped |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Backend (Jest — Unit + Integration)** | 45 | 492 | 492 | 0 | 0 |
| *— Concurrency & Capacity Subset (included above)* | *4* | *52* | *52* | *0* | *0* |
| **Frontend (Vitest — `jsdom`, mocked API)** | 51 | 619 | 619 | 0 | 0 |
| **Combined Automated Total** | **96** | **1,111** | **1,111** | **0** | **0** |

**Execution Commands:**
```powershell
# Backend (from backend/)
npm test
npx tsc --noEmit

# Frontend (from frontend/)
npm test
npm run build
```

Live end-to-end browser verification was performed against isolated local servers using **Playwright** installed in a temporary directory outside the repository (no permanent Playwright dependency was added to `package.json`).

- [Consolidated Test Report](docs/test-report.md) *(primary quick reference)*
- [Detailed Day-wise Test Report (PDF)](docs/Encore_Day_Wise_Test_Report.pdf)
- [Editable Day-wise Test Report (Word)](docs/Encore_Day_Wise_Test_Report.docx)
- [Backend Individual Test Results](docs/test-results/backend-tests.md)
- [Frontend Individual Test Results](docs/test-results/frontend-tests.md)
- [Concurrency & Capacity Test Report](docs/test-results/concurrency-tests.md)
- [Historical Test Execution Log](docs/test-results/execution-history.md)
- [Live Browser Verification Report](docs/test-results/browser-verification.md)

---

## Test-Driven Development

Development followed **Red → Green → Refactor** across 13 documented cycles, including targeted regression cycles for defects uncovered during audits and live browser testing:

| Regression Cycle | RED (Before Fix) | GREEN (After Fix) |
| :--- | :--- | :--- |
| Event code validation alignment | `9 failed, 66 passed (75)` | `75 passed (75)` |
| Cancellation overflow capacity (`addSeats`) | `9 failed, 6 passed (15)` | `15 passed (15)` |
| Browser-discovered UI regressions (search reset, portal, toast isolation) | `11 failed, 6 passed (17)` | `17 passed (17)` |

See [docs/tdd-history.md](docs/tdd-history.md) and [docs/commit-history.md](docs/commit-history.md) for full evidence.

---

## Application Screenshots

All 15 screenshots below were captured from the implemented application in headless Chromium (`1440×900` desktop, `390×844` mobile):

![Events Dashboard](docs/screenshots/03-events-dashboard.png)
![Booking Modal](docs/screenshots/05-booking-modal.png)
![Admin Dashboard](docs/screenshots/08-admin-dashboard.png)

<details>
<summary>Authentication (Login & Register)</summary>

![Login](docs/screenshots/01-login.png)
![Register](docs/screenshots/02-register.png)

</details>

<details>
<summary>Event Discovery & Filtering</summary>

![Event Search and Filters](docs/screenshots/04-event-search-filters.png)

</details>

<details>
<summary>My Bookings & Cancellation</summary>

![My Bookings](docs/screenshots/06-my-bookings.png)
![Cancel Booking Dialog](docs/screenshots/07-cancel-booking.png)

</details>

<details>
<summary>Administration (Create, Edit, Add Seats, Delete)</summary>

![Add Event](docs/screenshots/09-add-event.png)
![Edit Event](docs/screenshots/10-edit-event.png)
![Add Seats](docs/screenshots/11-add-seats.png)
![Delete Event](docs/screenshots/12-delete-event.png)

</details>

<details>
<summary>Mobile Experience (390×844)</summary>

| Events | Filter Sheet | Booking Sheet |
| :---: | :---: | :---: |
| ![Mobile Events](docs/screenshots/13-mobile-events.png) | ![Mobile Filters](docs/screenshots/14-mobile-filters.png) | ![Mobile Booking](docs/screenshots/15-mobile-booking.png) |

</details>

---

## My AI Usage

### AI Tools Used
- **ChatGPT**
- **Claude**
- **Google Antigravity**
- **Google Stitch**

### How I Used AI
I used **Claude** and **ChatGPT** during initial requirement analysis and architecture brainstorming to clarify edge cases, data models, and concurrency requirements. I used **Google Stitch** to explore the initial visual layout and glassmorphism palette stored in `design/`. Using **ChatGPT** to help structure prompts and review outputs, I used **Google Antigravity** as my primary coding agent to implement the backend and frontend following strict Red → Green → Refactor cycles, write unit/integration/concurrency tests, and run audits.

### Reflection
AI significantly accelerated boilerplate, test scaffolding, and UI implementation, but automated test passes alone were not sufficient to guarantee correctness:
- **Visual & Contrast Reviews:** Initial visual checks missed subtle inconsistencies such as native dark-mode calendar icon visibility and a `4.4996:1` worst-case rose contrast ratio on the Sold Out badge, which required targeted CSS and token fixes (`4.9834:1`).
- **Concurrency & Integer Overflow:** Reviewing `addSeats` against `cancelConfirmedBooking` revealed that checking only `seatsAvailable` left room for an `INT4` overflow when cancelling previously booked seats, requiring `SELECT ... FOR UPDATE` row locking and `BigInt` capacity aggregation tests.
- **Live Browser Testing:** Even with 602 passing `jsdom` tests, live Playwright testing caught a 300ms debounce bug on `Reset filters`, a `backdrop-filter` containing-block issue clipping the mobile `FilterSheet`, and cross-session toast persistence.

Reviewing every AI change against real PostgreSQL transactions and a real browser was essential to reaching production-grade behavior.

### AI Transparency
- Conversation exports are organized in [prompts/](prompts/) (`chatgpt/chatgpt prompts.pdf`, `claude/claude prompts.pdf`, `stitch/STITCH PROMPTS REPORTS.docx` + 5 PNGs, `day1.jsonl`, `antigravity/session-16e1d4d6-redacted.jsonl`, `antigravity/subagent-97a9f7b0-browser.jsonl`), indexed in [docs/ai-session-index.md](docs/ai-session-index.md), and summarized in [docs/ai-usage-log.md](docs/ai-usage-log.md).
- **Disclosure of remaining gaps:**
  - Out of 80 historical commits on `HEAD`, 73 include `Co-authored-by` trailers, 1 has a malformed subject-only trailer (`25bb200`), and 6 lack trailers (`f0229d5`, `1d7ad5b`, `510ce5d`, `df9494b`, `4468c82`, `ec23cb2`).
  - Native raw Stitch chat export is unavailable (documented via `STITCH PROMPTS REPORTS.docx` + 5 PNGs), browser subagent `a3dcf699` has no transcript on disk, and the final closing re-export of the Antigravity session will be added once this session concludes.

---

## Documentation

| Document | Purpose |
| :--- | :--- |
| [docs/README.md](docs/README.md) | Documentation navigation index |
| [docs/requirements.md](docs/requirements.md) | Assessment requirements and business rules |
| [docs/design-spec.md](docs/design-spec.md) | UI design tokens and component specification |
| [docs/decisions.md](docs/decisions.md) | Architecture Decision Records (`ADR-001`–`ADR-032`) |
| [docs/commit-history.md](docs/commit-history.md) | Complete 80-commit Git history & attribution audit |
| [docs/tdd-history.md](docs/tdd-history.md) | Chronological Red → Green → Refactor cycles |
| [docs/test-report.md](docs/test-report.md) | Consolidated assessment test report |
| [docs/test-results/backend-tests.md](docs/test-results/backend-tests.md) | 492 individual backend Jest tests |
| [docs/test-results/frontend-tests.md](docs/test-results/frontend-tests.md) | 619 individual frontend Vitest tests |
| [docs/test-results/concurrency-tests.md](docs/test-results/concurrency-tests.md) | 52 concurrency & capacity scenarios |
| [docs/test-results/execution-history.md](docs/test-results/execution-history.md) | 108 historical test & build execution records |
| [docs/test-results/browser-verification.md](docs/test-results/browser-verification.md) | Live Playwright verification & responsive report |
| [docs/ai-session-index.md](docs/ai-session-index.md) | AI conversation export inventory |
| [docs/ai-usage-log.md](docs/ai-usage-log.md) | Chronological AI usage log |
