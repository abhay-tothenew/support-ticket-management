# Reflection

## What I Built

A full-stack support ticket management application with:

- REST API (Express + MongoDB) for users, tickets, comments
- Backend-enforced status state machine with dedicated transition endpoint
- 11 mandatory integration tests (all passing)
- React UI with list, search, filter, create, detail, edit, status actions, and comments
- Acting-user pattern for Core (no authentication)
- Spec-driven AI workflow with 15 logged prompt-history entries

## How I Used AI (across the lifecycle)

| Stage | AI role |
| ----- | ------- |
| Requirements | Drafted structured requirement analysis |
| Planning | Generated spec, tasks, acceptance criteria |
| Implementation | Phased backend and frontend per tasks.md |
| Debugging | Atlas connection — two iterations with evidence |
| Testing | Integration tests + smoke script |
| Documentation | README, submission artifacts, testing notes |

Primary tool: **Cursor Agent mode** with `@project-context`, `@spec`, `@tasks` attachments.

## What AI Helped With Most

- Scaffolding Express/Mongoose/React structure quickly
- State machine service + integration test matrix (TC-SM-01–11)
- Atlas connection fallback logic on Windows
- Consistent API error shape and validators

## What AI Got Wrong

1. **PH-005** — During manual debugging, connection string and credentials ended up in `server.js`; had to restore architecture
2. **PH-008** — Initial SRV fallback didn't handle bad `mongodb://` URIs or Mongoose error wrapping
3. **Jest timeout** — Default hook timeout too low for first `mongodb-memory-server` binary download

## How I Validated AI Output

- Ran `npm test` after every backend phase
- API smoke script (14 checks) against live server
- `npm run build` for frontend
- Reviewed generated code against `spec.md` and acceptance criteria
- Logged decisions in `prompt-history.md` (accepted / accepted with changes)

## What I Would Improve Next

- Add Playwright or Cypress for automated UI E2E
- Extract shared status constants to a single package (avoid frontend mirror)
- Add GitHub Actions CI with `npm test`
- Implement Stretch: auth, pagination, OpenAPI docs

## Reusable Workflow

- `tool-specific/cursor-workflow/` — spec, tasks, acceptance criteria, Cursor rules
- `prompts/prompt-history.md` — chronological AI interaction log
- `ai-prompts/` — categorized prompt summaries
- Phase-based prompts: "Implement Phase N (T-xxx)" with file references
