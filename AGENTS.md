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

## Security Practices

- Never hardcode credentials, API keys, or secrets.
- Use environment variables for sensitive configuration.
- Validate incoming user input.
- Implement consistent error handling.
- Avoid exposing sensitive information in API responses.
- Follow secure database access practices.

## Documentation Practices

- Keep `README.md` updated.
- Record significant architectural decisions in `docs/decisions.md`.
- Preserve original AI conversation exports in `prompts/`.
- Store final UI screenshots in `design/`.
- Explain important implementation decisions and trade-offs.
- Document setup instructions, environment variables, and testing commands.

## Git Restrictions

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
