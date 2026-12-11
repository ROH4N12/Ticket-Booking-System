# Event Ticket Booking System

## Description
An event ticket booking system built for the Incubyte assessment, enabling users to browse events, view seat or ticket availability, and book tickets reliably.

## Planned Features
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

## Installation
> *Placeholder: Installation and setup instructions will be added once the application stack and dependencies are initialized.*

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
