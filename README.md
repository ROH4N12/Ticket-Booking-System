# Event Ticket Booking System

## Description
An event ticket booking system built for the Incubyte assessment, enabling users to browse events, view seat or ticket availability, and book tickets reliably.

## Implemented Features
- Event listing and details view
- Real-time ticket/seat availability tracking
- Ticket booking and reservation flow
- Booking confirmation and history
- Concurrency-safe seat/ticket allocation

## Project Structure
```text
.
├── backend/
│   ├── prisma/          # Database schema and migrations
│   ├── src/
│   │   ├── config/      # Application configuration
│   │   ├── controllers/ # Request/response handlers
│   │   ├── errors/      # Custom error definitions
│   │   ├── middleware/  # Express/HTTP middleware
│   │   ├── repositories/# Data access layer
│   │   ├── routes/      # API route definitions
│   │   ├── services/    # Business logic layer
│   │   └── utils/       # Shared utility helpers
│   └── tests/
│       ├── integration/ # Integration tests
│       └── unit/        # Unit tests
├── design/              # Final UI design screenshots
├── docs/
│   └── decisions.md     # Architecture Decision Records (ADRs)
├── frontend/            # Frontend application
├── prompts/             # Unmodified AI conversation exports
├── .gitignore           # Git ignore rules
├── docker-compose.yml   # Container orchestration placeholder
└── README.md            # Project documentation
```

## Installation (Windows PowerShell)

### Prerequisites
- **Node.js 20+** and **npm**
- **Docker Desktop** installed and running (`docker info` succeeds)

### 1. Configure Environment Variables
1. Copy both `.env.example` files from the repository root:
   ```powershell
   Copy-Item .env.example .env
   Copy-Item backend\.env.example backend\.env
   ```
2. Choose your database credentials (any valid username/database names, and a password using **only letters and digits** with no special characters so it is safe inside a PostgreSQL URL).
3. Update `.env` and `backend\.env` so the username, password, port, and database names match in both files (replacing `YOUR_PASSWORD` with your chosen password).

#### Environment Variables

| File | Variable | Purpose | Example / Placeholder |
| --- | --- | --- | --- |
| `.env` | `POSTGRES_USER` | PostgreSQL superuser for the container | `ticket_user` |
| `.env` | `POSTGRES_PASSWORD` | PostgreSQL password (alphanumeric only) | `YOUR_PASSWORD` |
| `.env` | `POSTGRES_DB` | Development database name | `ticket_booking` |
| `.env` | `POSTGRES_TEST_DB` | Separate test database name | `ticket_booking_test` |
| `.env` | `POSTGRES_PORT` | Host port mapped to PostgreSQL `5432` | `5432` |
| `backend/.env` | `PORT` | Port the Express API listens on | `3000` |
| `backend/.env` | `NODE_ENV` | Runtime environment (`development`, `test`, `production`) | `development` |
| `backend/.env` | `DATABASE_URL` | Prisma connection string for development | `postgresql://ticket_user:YOUR_PASSWORD@localhost:5432/ticket_booking?schema=public` |
| `backend/.env` | `TEST_DATABASE_URL` | Prisma connection string for tests | `postgresql://ticket_user:YOUR_PASSWORD@localhost:5432/ticket_booking_test?schema=public` |
| `backend/.env` | `JWT_SECRET` | Secret key for signing JWTs (min 32 chars) | `YOUR_JWT_SECRET` |
| `backend/.env` | `JWT_EXPIRES_IN` | JWT lifetime (optional, default `1h`) | `1h` |
| `backend/.env` | `ADMIN_EMAIL` | Email for the seeded admin account (seed script only) | `admin@example.com` |
| `backend/.env` | `ADMIN_PASSWORD` | Password for the seeded admin account (min 8 chars, seed script only) | `YOUR_ADMIN_PASSWORD` |
| `backend/.env` | `ADMIN_NAME` | Display name for the seeded admin (optional, default `Administrator`) | `Administrator` |

### 2. Start PostgreSQL
From the repository root:
```powershell
docker compose up -d
docker compose ps
```
Wait until `ticket-booking-postgres` shows `(healthy)`. On first startup, the init script creates both the development database and the separate test database.

### 3. Start the Backend
```powershell
cd backend
npm install
npx prisma migrate dev
npm run dev
```
The API will log `Server listening on port 3000 (development)`.

### 4. Seed the Admin User
Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 8 characters), and optionally `ADMIN_NAME` in `backend\.env`, then run:
```powershell
cd backend
npm run seed:admin
```
The script prints `Admin created` (or `Admin already exists` on subsequent runs) and never modifies an existing `USER` account with the same email.

### 5. Start the Frontend
Prerequisites: Node.js 20+ and npm, with the backend API running on `http://localhost:3000` (or set `VITE_API_PROXY_TARGET` in `frontend/.env` from `frontend/.env.example`).

```powershell
cd frontend
npm install
npm run dev
```
Open the Vite URL printed in the terminal (default `http://localhost:5173`). Vite proxies `/api` requests to `VITE_API_PROXY_TARGET` (default `http://localhost:3000`), so run the backend (`cd backend; npm run dev`) and frontend (`cd frontend; npm run dev`) in separate terminals.

Frontend test commands (from `frontend/`):
```powershell
npm test
npm run test:coverage
```

### 6. Resetting the Database
If you need to wipe the PostgreSQL volume and re-run initialization (for example, after changing credentials):
```powershell
docker compose down -v
docker compose up -d
```

### Troubleshooting
- **`docker` is not recognized**: Install Docker Desktop for Windows, start it, and open a new PowerShell window so `PATH` refreshes.
- **`Missing required environment variable`**: Ensure both `.env` (repo root) and `backend\.env` exist and have non-empty values for every variable listed above.
- **Port `5432` already in use**: Stop any local PostgreSQL service or other container using port `5432`, or set `POSTGRES_PORT` to an unused port in `.env` and update `DATABASE_URL` / `TEST_DATABASE_URL` in `backend\.env` to match.
- **Password mismatch after changing credentials**: PostgreSQL only applies `POSTGRES_USER` and `POSTGRES_PASSWORD` when the data volume is first initialized. Run `docker compose down -v` and `docker compose up -d` to recreate the volume with the updated `.env` credentials.

## Testing
> *Placeholder: Instructions for running unit, integration, and end-to-end tests will be added as test suites are implemented.*

## My AI Usage

### AI tools used
TODO: developer to write

### How I used them
`AGENTS.md` sets rules for the coding agent, and the developer commits manually and adds the `Co-authored-by` trailer.

TODO: developer to write

### Reflection
TODO: developer to write

### Prompt history
`prompts/` holds unmodified AI conversation exports.

Naming rule: one file per tool session, lowercase, hyphens, no spaces, format `NN-tool-topic`.

## Design References
Final UI design screenshots and visual references are stored in `design/`.
