# Requirement Analysis — Support Ticket Management System

**Project:** AI Capability Exercise — Part B (Core)  
**Stack:** React (frontend) · Node.js + Express (backend) · MongoDB (database)  
**Document version:** 1.0  
**Status:** Draft for review before implementation

---

## 1. Executive Summary

Build a small internal **Support Ticket Management System** where users create, view, update, comment on, search, and progress tickets through a **strict status lifecycle**. The application demonstrates AI-assisted engineering across the full lifecycle — not just code generation.

**Core scope** is intentionally small on application surface area but rich on engineering judgment: backend validation, state-machine enforcement, persistence, error handling, search/filter, and integration tests for status transitions.

---

## 2. Business Context & Problem Statement

### 2.1 Context

Internal teams need a lightweight way to track support issues from creation through resolution. Tickets must move through defined states; ad-hoc status changes would break reporting and accountability.

### 2.2 Problem

Without a system, support requests live in email or chat with no:
- Central record of issue history
- Enforced workflow
- Assignment visibility
- Searchable archive

### 2.3 Goal

Deliver a working full-stack app where:
- Tickets and comments persist across restarts
- Status changes follow business rules
- Invalid operations are rejected server-side and surfaced clearly in the UI
- Users can find tickets by keyword and filter by status

### 2.4 Success Criteria (Core)

| # | Criterion |
|---|-----------|
| 1 | Create, list, view, and update tickets via UI |
| 2 | Add comments on ticket detail |
| 3 | Status changes only via valid transitions |
| 4 | Keyword search + status filter work |
| 5 | Data survives application restart |
| 6 | Backend rejects invalid input |
| 7 | State-machine integration tests pass |
| 8 | README enables local setup without secrets in repo |

---

## 3. Stakeholders & Users

| Role | Description | Core interaction |
|------|-------------|------------------|
| **Support Agent** | Handles tickets day-to-day | Create, update, assign, comment, change status |
| **Team Lead** | Oversees workload | List, filter, search, reassign |
| **System Admin** | Maintains reference data | Seeded users only in Core (no user-management UI) |
| **Reviewer (exercise)** | Evaluates AI workflow | README, tests, artifacts, prompt history |

### 3.1 User Assumptions (Core)

- Users are **pre-seeded** in the database (no registration/login UI in Core)
- `createdBy` and `assignedTo` reference seeded users by ID
- UI may use a simple “acting user” selector or default to first seeded user for demo purposes
- Authentication is **out of scope for Core** (optional Stretch)

---

## 4. Scope Definition

### 4.1 In Scope (Core — Mandatory)

| Area | Requirements |
|------|--------------|
| **Entities** | User (seed only), Ticket, Comment |
| **Ticket CRUD** | Create, list, detail view, update fields |
| **Comments** | Add comment on ticket detail |
| **Status workflow** | Enforced state machine on backend |
| **Search & filter** | Keyword search; filter by status |
| **Persistence** | MongoDB with seed data and setup scripts |
| **Validation** | Required fields; enum validation; referential integrity |
| **Error handling** | Meaningful API errors; clear UI error states |
| **Testing** | Integration tests for state-machine rules |
| **Documentation** | README, lifecycle artifacts, prompt history |

### 4.2 Out of Scope (Core)

| Item | Notes |
|------|-------|
| User management UI | Users seeded only |
| Authentication / authorization | Stretch |
| Email notifications | Not required |
| File attachments | Not required |
| Real-time updates (WebSockets) | Not required |
| Production deployment | Local dev only |

### 4.3 Optional Stretch (Evidence Only)

- Third entity or richer data model
- Full user CRUD + role management
- Auth (JWT/session), protected routes, API authorization
- Filter by priority/assignee; sorting; pagination
- Unit tests, edge-case/failure tests
- OpenAPI/Swagger docs
- Docker + CI
- Reusable Cursor rules / prompt templates

---

## 5. Domain Model

### 5.1 Entity: User (seeded only)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | ObjectId | PK, auto | MongoDB `_id` |
| `name` | string | required, trim, 1–100 chars | Display name |
| `email` | string | required, unique, valid email | |
| `role` | enum | `agent`, `lead`, `admin` | For future Stretch auth |

**Core behavior:** Read-only via API for assignee dropdowns; no create/update/delete UI.

### 5.2 Entity: Ticket

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | ObjectId | PK | |
| `title` | string | required, trim, 3–200 chars | |
| `description` | string | required, trim, 10–5000 chars | |
| `priority` | enum | `low`, `medium`, `high`, `critical`; default `medium` | |
| `status` | enum | `open`, `in_progress`, `resolved`, `closed`, `cancelled` | Default `open` |
| `assignedTo` | ObjectId | optional, ref User | Nullable = unassigned |
| `createdBy` | ObjectId | required, ref User | |
| `createdAt` | Date | auto | |
| `updatedAt` | Date | auto on change | |

**Indexes (recommended):**
- `status`
- `assignedTo`
- Text index on `title` + `description` (keyword search)

### 5.3 Entity: Comment

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | ObjectId | PK | |
| `ticketId` | ObjectId | required, ref Ticket | |
| `message` | string | required, trim, 1–2000 chars | |
| `createdBy` | ObjectId | required, ref User | |
| `createdAt` | Date | auto | |

**Behavior:** Append-only in Core (no edit/delete).

### 5.4 Entity Relationships

- User **creates** many Tickets (`createdBy`)
- User **assigned to** many Tickets (`assignedTo`)
- User **writes** many Comments (`createdBy`)
- Ticket **has** many Comments (`ticketId`)

---

## 6. Status State Machine (Signature Core Requirement)

### 6.1 Allowed Transitions

| From | To |
|------|-----|
| `open` | `in_progress` |
| `open` | `cancelled` |
| `in_progress` | `resolved` |
| `in_progress` | `cancelled` |
| `resolved` | `closed` |

### 6.2 Terminal / Locked States

| Status | Rule |
|--------|------|
| `closed` | No further transitions |
| `cancelled` | No further transitions |

### 6.3 Invalid Transition Examples (must be rejected)

| Attempt | Reason |
|---------|--------|
| `open` → `resolved` | Must go through `in_progress` |
| `open` → `closed` | Invalid path |
| `in_progress` → `open` | No backward transition |
| `resolved` → `in_progress` | No reopen in Core |
| `closed` → any | Terminal state |
| `cancelled` → any | Terminal state |

### 6.4 Enforcement Rules

1. **Backend is source of truth** — never trust UI-only checks
2. Status change endpoint validates `currentStatus → requestedStatus`
3. Invalid transition → **HTTP 400** with clear error code/message
4. Non-status field updates must **not** change status unless using the status transition endpoint
5. Frontend disables or hides invalid transition options based on current status
6. Frontend still handles API rejection gracefully (race conditions, stale UI)

---

## 7. Functional Requirements

### FR-1: Create Ticket

| ID | Requirement |
|----|-------------|
| FR-1.1 | User can create a ticket with title, description, priority, optional assignee |
| FR-1.2 | `createdBy` set from acting user (seeded user context) |
| FR-1.3 | New ticket status defaults to `open` |
| FR-1.4 | Backend validates all required fields |
| FR-1.5 | On success, UI shows confirmation and navigates to list or detail |
| FR-1.6 | On failure, UI shows field-level or summary error |

### FR-2: List Tickets

| ID | Requirement |
|----|-------------|
| FR-2.1 | UI displays all tickets from database |
| FR-2.2 | List shows title, status, priority, assignee, created date |
| FR-2.3 | Empty state when no tickets match filters |
| FR-2.4 | Loading and error states handled |

### FR-3: View Ticket Detail

| ID | Requirement |
|----|-------------|
| FR-3.1 | Detail view shows all ticket fields |
| FR-3.2 | Shows comment thread chronologically (oldest first) |
| FR-3.3 | Shows creator and assignee names (populated from User) |
| FR-3.4 | 404 handled when ticket does not exist |

### FR-4: Update Ticket Fields

| ID | Requirement |
|----|-------------|
| FR-4.1 | User can update title, description, priority, assignee |
| FR-4.2 | `updatedAt` refreshed on successful update |
| FR-4.3 | Assignee must reference existing user if provided |
| FR-4.4 | Status **not** changed through generic update without transition rules |

### FR-5: Change Ticket Status

| ID | Requirement |
|----|-------------|
| FR-5.1 | User can request valid status transitions only |
| FR-5.2 | UI presents only valid next statuses for current state |
| FR-5.3 | Backend rejects invalid transitions with explicit error |
| FR-5.4 | UI displays rejection message without breaking page state |

### FR-6: Add Comment

| ID | Requirement |
|----|-------------|
| FR-6.1 | User can add comment on ticket detail |
| FR-6.2 | Comment requires non-empty message |
| FR-6.3 | New comment appears in thread after success |
| FR-6.4 | Comment creation fails clearly if ticket not found |

### FR-7: Search & Filter

| ID | Requirement |
|----|-------------|
| FR-7.1 | Keyword search across title and description |
| FR-7.2 | Filter by one or more status values |
| FR-7.3 | Search + filter combinable |
| FR-7.4 | Backend performs query (not client-side only) |

### FR-8: Data Persistence

| ID | Requirement |
|----|-------------|
| FR-8.1 | All entities stored in MongoDB |
| FR-8.2 | Data survives API and DB restart |
| FR-8.3 | Seed script populates sample users, tickets, comments |

---

## 8. API Requirements (REST)

### 8.1 Base Conventions

- Base path: `/api`
- JSON request/response
- Consistent error shape:

```json
{
  "error": {
    "code": "INVALID_STATUS_TRANSITION",
    "message": "Cannot transition from 'open' to 'resolved'.",
    "details": {}
  }
}
```

### 8.2 Endpoints (Core)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/users` | List seeded users (for assignee/actor selection) |
| `GET` | `/api/tickets` | List tickets (`?q=`, `?status=`) |
| `POST` | `/api/tickets` | Create ticket |
| `GET` | `/api/tickets/:id` | Ticket detail + comments |
| `PATCH` | `/api/tickets/:id` | Update fields (not status) |
| `PATCH` | `/api/tickets/:id/status` | Status transition only |
| `POST` | `/api/tickets/:id/comments` | Add comment |

### 8.3 Query Parameters — List Tickets

| Param | Type | Description |
|-------|------|-------------|
| `q` | string | Keyword search (title, description) |
| `status` | string | Comma-separated statuses, e.g. `open,in_progress` |

---

## 9. Frontend Requirements (React)

### 9.1 Pages / Views

| View | Purpose |
|------|---------|
| **Ticket List** | Table/cards, search input, status filter, link to detail |
| **Create Ticket** | Form with validation feedback |
| **Ticket Detail** | Fields, status actions, comment form, comment list |

### 9.2 UI States (all views)

- Loading
- Empty
- Error (network, validation, server)
- Success feedback (toast or inline)

### 9.3 Status Action UX

- Show only valid next statuses as buttons/dropdown
- Disable actions while request in flight
- On invalid transition error from API, show message and keep current status displayed

### 9.4 Suggested Component Breakdown

```
App
├── Layout (header, nav)
├── TicketListPage
│   ├── SearchBar
│   ├── StatusFilter
│   └── TicketTable / TicketCardList
├── CreateTicketPage
│   └── TicketForm
└── TicketDetailPage
    ├── TicketInfo
    ├── StatusActions
    ├── CommentList
    └── CommentForm
```

---

## 10. Validation Requirements

### 10.1 Backend Validation (Mandatory)

| Rule | Enforcement |
|------|-------------|
| Required fields present | 400 Bad Request |
| String length limits | 400 |
| Enum values (priority, status) | 400 |
| Valid ObjectId references | 400 |
| Status transition rules | 400 with specific code |
| Ticket exists for update/comment | 404 Not Found |

### 10.2 Frontend Validation

- Required field checks before submit
- Basic length checks
- Display server validation errors
- Do not rely on frontend as sole validator

---

## 11. Non-Functional Requirements

| ID | Category | Requirement |
|----|----------|-------------|
| NFR-1 | **Setup** | Clone → install → configure `.env` → seed → run locally via README |
| NFR-2 | **Security** | No secrets in repo; use `.env.example` |
| NFR-3 | **Maintainability** | Clear folder structure; separation of routes, services, models |
| NFR-4 | **Testability** | State machine logic unit-testable or integration-testable in isolation |
| NFR-5 | **Observability** | Structured error responses; optional request logging in dev |
| NFR-6 | **Performance** | Acceptable for small dataset (<1000 tickets); no premature optimization |
| NFR-7 | **Compatibility** | Node LTS; modern browser for React app |

---

## 12. Database Requirements (MongoDB)

### 12.1 Deliverables

- Connection via `MONGODB_URI` in `.env`
- Mongoose schemas (or equivalent ODM)
- Seed script: `npm run seed` (or documented equivalent)
- Sample data: ≥3 users, ≥5 tickets, ≥3 comments

### 12.2 Sample Seed Users

| Name | Email | Role |
|------|-------|------|
| Alice Agent | alice@example.com | agent |
| Bob Lead | bob@example.com | lead |
| Carol Admin | carol@example.com | admin |

### 12.3 Environment Variables

```env
# .env.example
PORT=5000
MONGODB_URI=mongodb://localhost:27017/support_tickets
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

---

## 13. Testing Requirements

### 13.1 Mandatory (Core): State Machine Integration Tests

| Test ID | Scenario | Expected |
|---------|----------|----------|
| TC-SM-01 | `open` → `in_progress` | 200, status updated |
| TC-SM-02 | `in_progress` → `resolved` | 200 |
| TC-SM-03 | `resolved` → `closed` | 200 |
| TC-SM-04 | `open` → `cancelled` | 200 |
| TC-SM-05 | `in_progress` → `cancelled` | 200 |
| TC-SM-06 | `open` → `resolved` | 400 rejected |
| TC-SM-07 | `open` → `closed` | 400 rejected |
| TC-SM-08 | `in_progress` → `open` | 400 rejected |
| TC-SM-09 | `resolved` → `in_progress` | 400 rejected |
| TC-SM-10 | `closed` → any | 400 rejected |
| TC-SM-11 | `cancelled` → any | 400 rejected |

**Test approach:**
- Use test database (e.g. `mongodb-memory-server` or separate test URI)
- Hit API endpoints (supertest + Express)
- Assert HTTP status and response body

---

## 14. Error Handling Requirements

| Scenario | HTTP | User-facing message |
|----------|------|---------------------|
| Validation failure | 400 | Field-specific or summary message |
| Invalid status transition | 400 | Explain allowed transitions |
| Resource not found | 404 | "Ticket not found" |
| Server error | 500 | Generic message; log details server-side |
| Network failure (UI) | — | Retry-friendly error banner |

---

## 15. Acceptance Criteria Checklist (Core)

- [ ] **AC-1** Create ticket via UI persists to MongoDB
- [ ] **AC-2** Ticket list loads from database
- [ ] **AC-3** Ticket detail shows fields and comments
- [ ] **AC-4** Update title, description, priority, assignee works
- [ ] **AC-5** Add comment works and persists
- [ ] **AC-6** Valid status transitions succeed
- [ ] **AC-7** Invalid status transitions rejected by API
- [ ] **AC-8** UI handles invalid transition errors clearly
- [ ] **AC-9** Keyword search works
- [ ] **AC-10** Status filter works
- [ ] **AC-11** Data survives restart
- [ ] **AC-12** Backend validation prevents invalid records
- [ ] **AC-13** No secrets committed
- [ ] **AC-14** State-machine integration tests pass
- [ ] **AC-15** README setup instructions work on clean machine

---

## 16. Assumptions

1. Single-tenant internal app; no multi-org support
2. One acting user context is sufficient for Core demo (selector or hardcoded default)
3. No concurrent edit conflict resolution (last write wins)
4. Timestamps stored in UTC
5. MongoDB runs locally or via Docker for development
6. CORS configured for local React dev server

---

## 17. Constraints

1. Must use React, Node.js, Express, MongoDB
2. Core must not depend on Stretch features
3. State machine rules must not be simplified
4. AI workflow artifacts are as important as the app
5. Exercise timeline: ~8–12 hours for Core implementation

---

## 18. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Status logic only in UI | High — fails acceptance | Implement `canTransition()` service; test on API |
| Generic PATCH allows status bypass | High | Separate endpoint; strip status from generic update |
| Shallow tests | Medium — weak feedback | Prioritize TC-SM-* integration tests first |
| Over-scoping Stretch | Medium — missing artifacts | Finish Core + docs before Stretch |
| MongoDB text index setup | Low | Document index creation in seed/setup script |

---

## 19. Open Questions (Resolve Before Design)

| # | Question | Proposed Default |
|---|----------|------------------|
| 1 | How is acting user chosen in UI? | Dropdown in header, persisted in localStorage |
| 2 | Separate status endpoint vs combined PATCH? | Separate `PATCH /status` endpoint |
| 3 | Comment order? | Oldest first (conversation flow) |
| 4 | Search: case-sensitive? | Case-insensitive |
| 5 | Filter: single or multiple status? | Multiple (comma-separated) |
| 6 | Test DB strategy? | `mongodb-memory-server` for CI-friendly tests |

---

## 20. Traceability Matrix (Requirements → Implementation)

| Requirement | Backend | Frontend | Tests |
|-------------|---------|----------|-------|
| FR-1 Create ticket | `POST /tickets` | CreateTicketPage | Validation test |
| FR-5 Status transitions | `PATCH /status` + service | StatusActions | TC-SM-01–11 |
| FR-7 Search/filter | Query builder on list | SearchBar, StatusFilter | Search/filter test |
| FR-6 Comments | `POST /comments` | CommentForm | 404 test |
| NFR-2 No secrets | `.env.example` | — | — |
