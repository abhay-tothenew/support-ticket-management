# Design Notes

## Architecture Overview

```
┌─────────────┐     HTTP/JSON      ┌─────────────┐     Mongoose     ┌─────────────┐
│  React UI   │ ◄───────────────► │ Express API │ ◄──────────────► │  MongoDB    │
│  (Vite)     │   localhost:5173   │  :5001      │                  │  Atlas      │
└─────────────┘                    └─────────────┘                  └─────────────┘
```

**Pattern:** Thin routes → services → models. Backend is source of truth for status rules.

## Frontend Design

- **Router:** React Router — `/`, `/tickets/new`, `/tickets/:id`
- **State:** `useState`/`useEffect`; acting user via Context + `localStorage`
- **API client:** `fetch` wrapper in `frontend/src/api/client.js`
- **Status UX:** `StatusActions` mirrors `ALLOWED_TRANSITIONS` client-side; errors on 400 without optimistic update
- **Components:** Layout, SearchBar, StatusFilter, TicketForm, TicketEditForm, CommentList, etc.

## Backend Design

- **Entry:** `server.js` connects DB + listens; `app.js` exportable for Supertest
- **Routes:** `users.js`, `tickets.js` with express-validator chains
- **Services:** `ticketService`, `commentService`, `userService`, `statusTransition`
- **Errors:** `{ error: { code, message, details } }` via `AppError` / `TransitionError`
- **Status:** Only `PATCH /api/tickets/:id/status` calls `assertValidTransition()`

## Database Design

- **User** — seeded, read-only via API
- **Ticket** — CRUD except status via generic PATCH
- **Comment** — append-only, linked to ticket
- **Indexes** — status, assignedTo, text search; comment ticketId + createdAt

See `data-model.md` for field-level detail.

## Validation Strategy

| Layer | Mechanism |
| ----- | --------- |
| API input | express-validator + Mongoose schema |
| Status | `statusTransition.js` only on `/status` endpoint |
| Frontend | Client validation + display API `VALIDATION_ERROR` details |

## Error Handling Strategy

- Consistent JSON error shape for all API failures
- `INVALID_STATUS_TRANSITION` (400) for state machine violations
- UI: `ErrorMessage` component; no status update on failed transition

## Testing Strategy Link

See `test-strategy.md` and `docs/testing-notes.md`.
