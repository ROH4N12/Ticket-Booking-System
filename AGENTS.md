# Repository Guidelines (AGENTS.md)

This document defines the permanent development, testing, security, documentation, and Git guidelines for the **Incubyte Event Ticket Booking System** assessment. All subsequent development tasks must follow these rules.

## Development Practices

- Read the assessment requirements before implementing features.
- Follow Test-Driven Development (TDD) using the **Red-Green-Refactor** cycle.
- Write tests before implementing business logic.
- Follow SOLID principles, clean code practices, and separation of concerns.
- Keep controllers thin and focused on HTTP request handling.
- Implement business logic inside services.
- Isolate database operations inside repositories.
- Use meaningful variable, function, class, and file names.
- Keep functions small and focused.
- Avoid unnecessary abstractions and overengineering.
- Avoid duplicate code.
- Implement only the requested feature.
- Do not introduce unnecessary dependencies.
- Ask for approval before making major architectural changes.

## Testing Practices

- Write unit tests for business logic.
- Write integration tests for API and database interactions.
- Test positive scenarios, negative scenarios, and edge cases.
- Run relevant tests after implementation.
- Never fabricate test results.
- Do not disable failing tests simply to make the test suite pass.
- Explain the cause of test failures before modifying existing tests.
- Show the exact command that was run and its real output. Never state that tests pass without showing the output.
- Tests use a separate test database, never the development database.
- Reset data between tests. Avoid sleeps and time-dependent flakiness.

## TDD Stages (Mandatory Stops)

- Work in three stages and stop after each one for developer review.
- **Red:** Write failing tests only. Run them, show the real failure output, then stop. Write no implementation code in this stage.
- **Green:** After approval, write the minimum code to pass. Run the full suite, show the real output, then stop. Do not change tests in this stage.
- **Refactor:** Only with all tests passing. Improve structure without changing behavior, rerun the full suite, then stop.
- Never combine tests and implementation in one stage.

## Project Context

- Stack: Node.js, TypeScript (strict), Express, Prisma, PostgreSQL, Jest, Supertest. Frontend: Vite, React, Tailwind CSS. No other frameworks without approval.
- Requirements are in `docs/requirements.md`. Resolved ambiguities are in `docs/decisions.md`. Follow both. If something is unclear, ask, or record the assumption in `docs/decisions.md` before coding.
- Prices are integer minor units. Timestamps are UTC. Time-dependent logic uses an injectable Clock, not `new Date()` inside services.
- Booking, cancellation and add-seats each run in a single database transaction, with an atomic conditional update so seats never go below zero.
- Register `/api/events/search` before `/api/events/:id`.
- Frontend tests use Vitest and React Testing Library; visual components follow design/.

## Security Practices

- Never hardcode credentials, API keys, or secrets.
- Use environment variables for sensitive configuration.
- Validate incoming user input.
- Implement consistent error handling.
- Avoid exposing sensitive information in API responses.
- Follow secure database access practices.
- Hash passwords with bcrypt; never return password hashes; login returns the same error for an unknown email and a wrong password; the JWT secret comes from the environment.

## Frontend Practices

- Follow the screenshots in `design/` and the Tailwind tokens in the frontend config.
- Show only the fields in `docs/requirements.md`. No fees, tiers, refunds or ticket caps.
- Handle loading, empty, error, sold-out and started states.

## Protected Files

- Never modify, rename, summarize or delete anything in `prompts/` or `design/`.

## Documentation Practices

- Keep `README.md` updated.
- Record significant architectural decisions in `docs/decisions.md`.
- Preserve original AI conversation exports in `prompts/`.
- Store final UI screenshots in `design/`.
- Explain important implementation decisions and trade-offs.
- Document setup instructions, environment variables, and testing commands.

## Git Restrictions

The agent does not create commits, trailers or attribution. The developer adds the assessment's required `Co-authored-by` trailer manually to every AI-assisted commit and documents AI usage in `README.md` under 'My AI Usage'. These rules keep commits under developer control; they are not meant to hide AI use.

- Never create Git commits automatically.
- Never add yourself as a co-author.
- Never automatically insert `Co-authored-by` trailers or AI attribution.
- Never modify Git username or email.
- Never configure automatic attribution through Git hooks or commit templates.
- Never push changes to remote repositories automatically.
- Never backdate, amend, squash, reset, or rewrite Git history without explicit permission.
- After completing a task, summarize the changed files and suggest a conventional commit message.
- Leave staging, committing, pushing, and required assessment attribution to the developer.

## Task Completion Workflow

After every development task, provide:

1. Summary of implemented changes.
2. List of files created or modified.
3. Tests written.
4. Actual test execution results.
5. Known limitations or pending issues.
6. Suggested Git commit message.
