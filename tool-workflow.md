# Tool Workflow — Cursor AI-Assisted Development

**Project:** Support Ticket Management System  
**Tool:** Cursor (Agent + Ask modes)  
**Maintainer:** Abhay Pratap Singh

## Workflow foundation (Part A)

This project followed **spec-driven development** with Cursor:

1. **Requirement analysis** — structured scope before coding (`docs/requirement-analysis.md`, PH-001)
2. **Planning artifacts** — spec, tasks, acceptance criteria in `tool-specific/cursor-workflow/` (PH-002, PH-003)
3. **Phased implementation** — backend → models → state machine → API → tests → frontend (Phases 1–8)
4. **Iteration & debugging** — Atlas connection issues documented with evidence (PH-005, PH-008)
5. **Verification** — integration tests + API smoke + E2E checklist (PH-014)
6. **Lifecycle artifacts** — prompt history, testing notes, reflection, submission docs

## How Cursor was used

| Phase | Cursor mode | Artifacts |
| ----- | ----------- | --------- |
| Analysis | Chat / Agent | `docs/requirement-analysis.md` |
| Planning | Agent | `spec.md`, `tasks.md`, `acceptance-criteria.md` |
| Implementation | Agent | `backend/src/`, `frontend/src/` |
| Debugging | Ask → Agent, Debug mode | `config/db.js`, PH-005/PH-008 |
| Testing | Agent | `backend/tests/`, `smoke-test.mjs` |
| Documentation | Agent | README, submission scaffold |

## Persistent context

Attached to implementation prompts:

- `@tool-specific/cursor-workflow/project-context.md`
- `@tool-specific/cursor-workflow/spec.md`
- `@tool-specific/cursor-workflow/tasks.md`
- `@tool-specific/cursor-workflow/cursor-rules-or-instructions.md`

## Prompt history

All meaningful AI interactions logged in `prompts/prompt-history.md` (PH-001 through PH-015).

## AI mistakes corrected

1. **PH-005** — Hardcoded Atlas URI in `server.js` during manual debugging; restored `connectDB()` pattern
2. **PH-008** — Invalid `mongodb://@cluster0...` in `.env`; added URI normalization in `db.js`

## Reusable patterns

- Separate `PATCH /api/tickets/:id/status` for state machine
- `statusTransition.js` as pure service (testable without HTTP)
- `mongodb-memory-server` for integration tests (no Atlas in CI)
- Acting user in `localStorage` for Core (no auth)
- Phase-based prompts referencing spec + tasks

## Tool-specific folder

Full Cursor workflow artifacts: `tool-specific/cursor-workflow/`
