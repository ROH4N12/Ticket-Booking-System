# System Requirements

This document summarizes the functional, technical, process, and deliverable requirements for the **Event Ticket Booking System**.

## 1. Backend Architecture & Authentication

- Build a RESTful API using Node.js and TypeScript backed by a persistent relational database (no in-memory data stores).
- Support user registration and login using JSON Web Token (JWT) authentication.
- Protect all event and booking endpoints so they require a valid authenticated user, with admin-only restrictions where specified.

## 2. API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new user account.
- `POST /api/auth/login` — Authenticate an existing user and issue a JWT.

### Events (Authentication Required)
- `POST /api/events` — Create a new event *(admin only)*.
- `GET /api/events` — Retrieve upcoming events.
- `GET /api/events/search` — Search and filter events by name, venue, category, date range, and price range.
- `PUT /api/events/:id` — Update an existing event *(admin only)*.
- `DELETE /api/events/:id` — Delete an event *(admin only)*.

### Bookings & Seat Management (Authentication Required)
- `POST /api/events/:id/book` — Book tickets for an event with request body `{ "tickets": n }`.
- `POST /api/events/:id/add-seats` — Increase available seats for an event with request body `{ "seats": n }` *(admin only)*.
- `GET /api/bookings/me` — Retrieve the authenticated user's bookings.
- `POST /api/bookings/:id/cancel` — Cancel a booking *(booking owner only)*.

## 3. Data Models & Fields

### Event
Each event includes:
- Unique identifier (`id`)
- Unique event code
- Name
- Venue
- Category (`concert`, `conference`, `sports`, or `theatre`)
- Date and time
- Ticket price
- Available seats

### Booking
Each booking records:
- Associated user
- Associated event
- Number of tickets
- Total price (ticket price at the time of booking multiplied by ticket count)
- Booking date and time
- Status (`confirmed` or `cancelled`)

## 4. Business Rules

- **Unique Event Codes:** Event codes must be unique across events. Creating or updating an event with a duplicate code must fail with a clear error message.
- **Ticket Validation:** Requested ticket quantities must be whole numbers of at least `1` and cannot exceed the event's available seats. Invalid booking requests must be rejected without modifying seat counts.
- **Past Events:** Events whose scheduled date and time have already passed cannot be booked.
- **Booking Price Snapshot:** The booking total price is locked to the event's ticket price at the moment of booking multiplied by the number of tickets.
- **Cancellation Rules:**
  - Only the user who created a booking can cancel it.
  - A booking can only be cancelled before the event starts.
  - Cancelling changes the booking status to `cancelled` and restores its tickets to the event's available seats.
  - A booking that is already cancelled cannot be cancelled again.

## 5. Frontend Requirements

- Build a responsive, polished React Single Page Application (SPA) using HTML5, CSS3, and Tailwind CSS.
- Provide views and flows for:
  - User registration and login
  - Events dashboard
  - Event search and filtering
  - Ticket booking action with a ticket quantity selector and a **Book** button (disabled when the event is sold out or has already started)
  - **My Bookings** view with a **Cancel** button shown where cancellation is still allowed
  - Admin controls to create, edit, and delete events, as well as add seats to events

## 6. Engineering Process

- Practice Test-Driven Development (TDD) with a clear Red-Green-Refactor commit progression.
- Follow clean code and SOLID design principles.
- Make frequent, descriptive commits.
- Include the required `Co-authored-by` trailer on every AI-assisted commit.

## 7. Deliverables

- `README.md` containing a project overview, backend and frontend setup instructions, application screenshots, a test report, and a **My AI Usage** section.
- Unmodified AI conversation transcripts stored in `prompts/`.
- Optional link to a deployed instance.
