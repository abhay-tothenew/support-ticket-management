# UI Flow

**Routes:** `frontend/src/App.jsx`  
**Spec:** `tool-specific/cursor-workflow/spec.md` §7

## Global

- **Header:** App title, nav (Tickets, New Ticket), **Acting User** dropdown
- Acting user stored in `localStorage` (`actingUserId`)
- Used as `createdBy` on ticket/comment creation

## Ticket list (`/`)

1. Load tickets from `GET /api/tickets`
2. **SearchBar** — debounced `q` (~300ms)
3. **StatusFilter** — multi-select → comma-separated `status` param
4. Table: title (link), status, priority, assignee, updated date
5. States: loading, empty, error
6. **Create ticket** → `/tickets/new`

## Create ticket (`/tickets/new`)

1. Form: title, description, priority, assignee
2. Client validation → `POST /api/tickets` with `createdBy` from acting user
3. Success → redirect to `/tickets/:id`
4. API errors → field messages via `ErrorMessage`

## Ticket detail (`/tickets/:id`)

1. `GET /api/tickets/:id` — ticket + comments
2. **TicketInfo** — read-only fields
3. **StatusActions** — buttons for valid next statuses only
4. **TicketEditForm** — PATCH fields (not status)
5. **CommentList** — oldest first
6. **CommentForm** — POST comment, refresh list
7. 404 → not found message

## Status transition UX

- Only valid transitions shown as buttons
- On `INVALID_STATUS_TRANSITION`: error displayed; displayed status unchanged
- Buttons disabled while request in flight

## Component tree

```
App → Layout → Outlet
  TicketListPage → SearchBar, StatusFilter, TicketList → TicketRow
  CreateTicketPage → TicketForm
  TicketDetailPage → TicketInfo, StatusActions, TicketEditForm, CommentList, CommentForm
```
