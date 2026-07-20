# AI Prompts — Design

## Key design decisions (from spec + PH-002)

- Separate `PATCH /api/tickets/:id/status` for state machine
- Acting user in header (`localStorage`) — no auth in Core
- Thin routes, fat services
- Consistent error shape `{ error: { code, message, details } }`
- Frontend mirrors `ALLOWED_TRANSITIONS` for UX only; backend enforces

## Artifacts

- `design-notes.md`
- `api-contract.md`
- `data-model.md`
- `ui-flow.md`
- `tool-specific/cursor-workflow/spec.md` §4–7
