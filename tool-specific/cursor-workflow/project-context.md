# Project Context — Support Ticket Management System

**Purpose:** Persistent context for Cursor across sessions. Attach this file (`@project-context.md`) at the start of implementation, debugging, and review prompts so AI responses stay aligned with project scope and decisions.

**Last updated:** 2025-06-30  
**Status:** Core implementation in progress  
**Primary tool:** Cursor

---

## 1. Project Summary

| Item | Value |
|------|-------|
| **Name** | Support Ticket Management System |
| **Exercise** | AI Capability Exercise — Part B (Core mandatory) |
| **Type** | Full-stack internal ticket management app |
| **Goal** | Demonstrate AI-assisted delivery across the SDLC, not just code generation |

### What we're building

A small app where internal users:
- Create, list, view, and update support tickets
- Add comments to tickets
- Progress tickets through a **strict status state machine**
- Search by keyword and filter by status
- Persist all data in MongoDB across restarts

### What matters most (for reviewers)

1. **State machine enforced on the backend** — invalid transitions return 400
2. **Integration tests** for all valid and invalid transitions
3. **Visible AI workflow** — spec-driven development, prompt history, iteration
4. **Working local setup** from README — no secrets in repo

---

## 2. Tech Stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Frontend | React (Vite) | React Router for navigation |
| Backend | Node.js + Express | REST JSON API |
| Database | MongoDB | Mongoose ODM |
| Testing | Jest + Supertest + mongodb-memory-server | Integration tests mandatory |
| Dev | nodemon (backend), Vite dev server (frontend) | |

### Environment

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/support_tickets
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

---

## 3. Scope Boundaries

### In scope (Core — build this)

- Entities: **User** (seeded), **Ticket**, **Comment**
- Ticket CRUD, comments, search, status filter
- Status state machine with backend enforcement
- Input validation and meaningful UI error states
- Seed script with sample data
- State machine integration tests (TC-SM-01 to TC-SM-11)
- Lifecycle artifacts (docs, prompts, cursor-workflow)

### Out of scope (do not implement unless Stretch)

- Authentication / JWT / sessions
- User management UI (create/edit/delete users)
- Pagination, sorting, priority/assignee filters
- OpenAPI/Swagger, Docker, CI
- Email notifications, file attachments, WebSockets

### Acting user pattern (Core workaround for no auth)

- Users are **pre-seeded** in MongoDB
- UI has an **Acting User** dropdown in the header
- Selection stored in `localStorage` as `actingUserId`
- Used as `createdBy` when creating tickets and comments

---

## 4. Key Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| Separate `PATCH /api/tickets/:id/status` endpoint | Prevents status bypass via generic update |
| State machine in `statusTransition.js` service | Pure, testable logic isolated from HTTP |
| Generic PATCH strips/rejects `status` field | Defense in depth |
| Backend is source of truth | Frontend mirrors rules for UX only |
| Thin routes, fat services | Easier to test and maintain |
| Consistent error shape `{ error: { code, message, details } }` | Predictable frontend handling |

---

## 5. Status State Machine (Critical)

### Allowed transitions

```
open         → in_progress, cancelled
in_progress  → resolved, cancelled
resolved     → closed
closed       → (terminal — no transitions)
cancelled    → (terminal — no transitions)
```

### Invalid examples (must return 400)

- `open` → `resolved` or `closed`
- `in_progress` → `open`
- `resolved` → `in_progress`
- Any transition from `closed` or `cancelled`

### Error code

`INVALID_STATUS_TRANSITION` with HTTP 400

---

## 6. Data Model (Quick Reference)

### User (seeded only)
`id`, `name`, `email`, `role` (`agent` | `lead` | `admin`)

### Ticket
`id`, `title`, `description`, `priority`, `status`, `assignedTo`, `createdBy`, `createdAt`, `updatedAt`

- **priority:** `low` | `medium` | `high` | `critical` (default: `medium`)
- **status:** `open` | `in_progress` | `resolved` | `closed` | `cancelled` (default: `open`)

### Comment
`id`, `ticketId`, `message`, `createdBy`, `createdAt`

---

## 7. API Endpoints (Quick Reference)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/users` | List seeded users |
| GET | `/api/tickets` | List (`?q=`, `?status=`) |
| POST | `/api/tickets` | Create ticket |
| GET | `/api/tickets/:id` | Detail + comments |
| PATCH | `/api/tickets/:id` | Update fields (NOT status) |
| PATCH | `/api/tickets/:id/status` | Status transition only |
| POST | `/api/tickets/:id/comments` | Add comment |

---

## 8. Repository Structure

```
support-ticket-system/
├── README.md
├── .env.example
├── backend/
│   ├── src/
│   │   ├── models/          # User, Ticket, Comment
│   │   ├── routes/          # users, tickets
│   │   ├── services/        # ticketService, commentService, statusTransition
│   │   ├── validators/
│   │   ├── middleware/
│   │   └── scripts/seed.js
│   └── tests/
│       └── statusTransition.integration.test.js
├── frontend/
│   └── src/
│       ├── api/client.js
│       ├── pages/           # List, Create, Detail
│       ├── components/
│       └── hooks/useActingUser.js
├── docs/
│   └── requirement-analysis.md
├── prompts/
│   └── prompt-history.md
└── tool-specific/cursor-workflow/
    ├── project-context.md          ← this file
    ├── spec.md
    ├── tasks.md
    ├── acceptance-criteria.md
    └── cursor-rules-or-instructions.md
```

---

## 9. Authoritative Documents (Read Order)

When starting a task, reference these in order:

1. **`docs/requirement-analysis.md`** — business requirements and scope
2. **`tool-specific/cursor-workflow/spec.md`** — technical design and API contract
3. **`tool-specific/cursor-workflow/tasks.md`** — what to build next
4. **`tool-specific/cursor-workflow/acceptance-criteria.md`** — how to verify done
5. **`tool-specific/cursor-workflow/cursor-rules-or-instructions.md`** — how AI should behave

---

## 10. Implementation Order

1. Backend models + DB connection + seed
2. `statusTransition.js` service
3. API routes (tickets, users, comments, status)
4. **State machine integration tests** (before or alongside frontend)
5. React scaffold + API client + acting user
6. List, create, detail pages
7. Search, filter, error states
8. README and lifecycle artifacts

Do **not** skip integration tests. Do **not** build Stretch before Core is complete.

---

## 11. Coding Conventions

| Area | Convention |
|------|------------|
| Language | JavaScript (ES modules) unless team prefers TypeScript |
| Naming | camelCase for variables/functions; PascalCase for React components |
| API responses | `{ data: ... }` for success; `{ error: { code, message, details } }` for failures |
| IDs in API | Return `id` (string), not `_id` |
| Dates | ISO 8601 strings in API responses |
| Comments order | Oldest first in UI |
| Search | Case-insensitive; backend query on title + description |
| Git | Small logical commits; no secrets |

---

## 12. Testing Requirements

### Mandatory (Core)

Integration tests for state machine — all 11 cases in `acceptance-criteria.md`:
- 5 valid transitions → 200
- 6 invalid transitions → 400 with `INVALID_STATUS_TRANSITION`

### Test setup

- Use `mongodb-memory-server` or isolated test database
- Export Express `app` without `listen()` for Supertest
- Seed minimal user + ticket per transition test

---

## 13. Security & Hygiene

- Never commit `.env`, API keys, or credentials
- Provide `.env.example` only
- Validate all input on backend
- Do not expose stack traces in API responses
- CORS limited to `CLIENT_URL` in development

---

## 14. AI Workflow Expectations

When using Cursor on this project:

1. **Attach context** — `@project-context.md`, `@spec.md`, relevant source files
2. **One concern per prompt** — e.g. "implement statusTransition service" not "build entire app"
3. **Log in prompt-history.md** — phase, prompt, decision, outcome, commit
4. **Validate AI output** — especially state machine and test cases
5. **Iterate** — reject approaches that bypass backend rules
6. **Update specs** — if design changes, update spec.md and note in PH entry

---

## 15. Common Pitfalls to Avoid

| Pitfall | Correct approach |
|---------|------------------|
| Status change via generic PATCH | Use dedicated `/status` endpoint only |
| State machine only in React | Enforce in `statusTransition.js` + API |
| Client-side-only search/filter | Query MongoDB in `GET /api/tickets` |
| Skipping integration tests | Implement TC-SM-01–11 first |
| Building auth in Core | Use acting user dropdown; auth is Stretch |
| One giant "build everything" prompt | Follow `tasks.md` phases |
| No error handling in UI | Show API `error.message` on 400/404/500 |

---

## 16. Current Progress

Update this section as you work:

| Phase | Status | Notes |
|-------|--------|-------|
| 0 — Setup & workflow docs | In progress | cursor-workflow artifacts created |
| 1 — Backend foundation | Not started | |
| 2 — Models & seed | Not started | |
| 3 — State machine service | Not started | |
| 4 — API routes | Not started | |
| 5 — Integration tests | Not started | |
| 6–8 — Frontend | Not started | |
| 9 — E2E verification | Not started | |
| 10 — Docs & submission | Not started | |

---

## 17. Quick Prompt Template

Copy when starting a Cursor session:

```
@project-context.md @spec.md @tasks.md

Task: [e.g. T-301 — Implement statusTransition.js service]

Constraints:
- Core scope only
- Backend must enforce state machine
- Do not change unrelated files
- Match error response shape in spec.md

After implementation, tell me what to verify and what to log in prompt-history.md.
```
