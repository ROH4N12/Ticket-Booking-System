# AI Session Index

This index catalogs all identifiable AI-assisted development sessions for the **Incubyte Event Ticket Booking System (Encore)** assessment, distinguishing **unique conversations**, **overlapping exports**, **converted documents**, and **unavailable sessions**.

## Session Count Summary

- **Unique AI Conversations Identified:** 6 (ChatGPT, Claude, Google Stitch, Antigravity Coordinator `16e1d4d6`, Antigravity Browser Subagent #1 `97a9f7b0`, Antigravity Browser Subagent #2 `a3dcf699`)
- **Unique Conversations Present in Repository:** 5 (`chatgpt prompts.pdf`, `claude prompts.pdf`, `STITCH PROMPTS REPORTS.docx` + 5 Stitch PNGs, `session-16e1d4d6-redacted.jsonl`, `subagent-97a9f7b0-browser.jsonl`)
- **Overlapping Partial Export Preserved:** `prompts/day1.jsonl` (474 lines = `step_index` 0–473 of `session-16e1d4d6`, 100% contained within `session-16e1d4d6-redacted.jsonl`)

## Available & Overlapping Exports

| # | AI Tool | Session Date(s) | Original / Exported Filename | Development Topic | Relative Path | Export Format & Nature | Completeness Status | Permitted Redactions / Notes |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | ChatGPT | 2026-12-11 to 2026-12-13 | `chatgpt prompts.pdf` | Requirement analysis, brainstorming, architecture, planning, Antigravity prompt prep, report reviews, overflow analysis, UI/accessibility reviews, testing & doc planning | [prompts/chatgpt/chatgpt prompts.pdf](../prompts/chatgpt/chatgpt%20prompts.pdf) | PDF export (`4.28 MB`) | Available | None inspected in binary PDF |
| 2 | Claude | 2026-12-11 | `claude prompts.pdf` | Initial architecture, requirements analysis, and system design brainstorming | [prompts/claude/claude prompts.pdf](../prompts/claude/claude%20prompts.pdf) | PDF print/converted export (`13.17 MB`, moved from `prompts/Brainstorming session - Claude.pdf`) | Available | None inspected in binary PDF |
| 3 | Google Stitch | 2026-12-11 | `STITCH PROMPTS REPORTS.docx` + 5 PNGs | UI design & visual exploration (login, events, booking, My Bookings, admin) | [prompts/stitch/STITCH PROMPTS REPORTS.docx](../prompts/stitch/STITCH%20PROMPTS%20REPORTS.docx) | Converted DOCX report (`25.5 KB`) + 5 PNG mockups (duplicating `design/`) | Partial / Converted (native Stitch chat JSON unavailable) | 5 PNGs duplicate `design/` |
| 4 | Google Antigravity (Coordinator — Partial Day 1) | 2026-12-11 (11:34–14:04 IST) | `day1.jsonl` | Repository initialization, backend scaffold, auth, and early TDD cycles (steps 0–473) | [prompts/day1.jsonl](../prompts/day1.jsonl) | Original JSONL (`887 KB`; **subset of #5**) | Partial (Day 1 morning only) | Unmodified; lines 89, 104, 121, 127, 138, 161, 197, 199, 337 contain local/test env patterns |
| 5 | Google Antigravity (Coordinator — Full) | 2026-12-11 to 2026-12-13 | `session-16e1d4d6-redacted.jsonl` | Full-stack backend & frontend TDD, audits, overflow fix, UI polish, Playwright verification, and docs | [prompts/antigravity/session-16e1d4d6-redacted.jsonl](../prompts/antigravity/session-16e1d4d6-redacted.jsonl) | Native JSONL (`4.05 MB`, 2,472 lines, submission copy) | Complete through final cleanup (`step_index` 0–2471; final closing response of this turn remains outside export) | Redacted `postgresql://`, `JWT_SECRET`, `ADMIN_PASSWORD`, `Bearer eyJ`, and user-home paths (`0` sensitive matches); original local source preserved |
| 6 | Google Antigravity (Browser Subagent #1) | 2026-12-13 (15:07 IST) | `subagent-97a9f7b0-browser.jsonl` | First Chrome DevTools verification attempt (blocked by `DevToolsActivePort ENOENT`) | [prompts/antigravity/subagent-97a9f7b0-browser.jsonl](../prompts/antigravity/subagent-97a9f7b0-browser.jsonl) | Native JSONL (`4.79 KB`) | Complete | `0` sensitive lines |

## Unavailable / Pending Sessions

| # | AI Tool | Session Date(s) | Development Topic | Target Directory | Availability Status | Notes |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 7 | Google Antigravity (Browser Subagent #2: `a3dcf699`) | 7 | Google Antigravity (Browser Subagent #2: `a3dcf699`) | 2026-12-13 (15:54 IST) | Second Chrome DevTools verification attempt (blocked by `DevToolsActivePort ENOENT`) | `prompts/antigravity/` | **Unavailable** (`transcript.jsonl` not present on disk) | Cannot be fabricated |
| 8 | ChatGPT (Render Deployment Session) | 2026-12-13 | Render web service + PostgreSQL deployment & troubleshooting | `prompts/chatgpt/` | **Pending export** (performed via ChatGPT browser UI after `chatgpt prompts.pdf`) | Documented in `ADR-032` and `docs/ai-usage-log.md` |
| 9 | Google Antigravity (Closing Export) | 2026-12-13 | Final documentation, Word report, production smoke test, and audit turns | `prompts/antigravity/` | **Pending session completion** | Re-export redacted `session-16e1d4d6` after this session completes |
