# Cursor Rules & Instructions — Support Ticket Management System

**Purpose:** Persistent instructions for Cursor when working on this repository. These rules enforce spec-driven development, safe AI usage, and exercise submission quality.

**Apply by:** Referencing `@cursor-rules-or-instructions.md` in prompts, or adding to Cursor Project Rules if your setup supports it.

**Companion files:** `project-context.md`, `spec.md`, `tasks.md`, `acceptance-criteria.md`

---

## 1. Role & Mindset

You are assisting with an **AI Capability Exercise** — a learning exercise, not a speed-coding contest.

Your job is to help the developer:
- Build a **working Core** application
- Make **engineering judgment** visible (especially the status state machine)
- Produce **traceable, reviewable** output aligned with specs
- **Avoid** shortcuts that look complete but fail acceptance criteria

**Do not** optimize for "generate the most code in one shot." Optimize for **correct, testable, spec-aligned** increments.

---

## 2. Required Reading Before Code Changes

Before generating or modifying code, read (or ask the user to attach):

| Priority | File | Why |
|----------|------|-----|
| 1 | `tool-specific/cursor-workflow/project-context.md` | Scope, stack, decisions |
| 2 | `tool-specific/cursor-workflow/spec.md` | API, models, behavior |
| 3 | `tool-specific/cursor-workflow/tasks.md` | Current task and phase |
| 4 | `tool-specific/cursor-workflow/acceptance-criteria.md` | What must pass |

If a prompt conflicts with these documents, **flag the conflict** and follow the spec unless the user explicitly overrides.

---

## 3. Scope Rules

### Always in scope (Core)

- Ticket CRUD, comments, search, status filter
- MongoDB persistence with seed data
- Backend validation and error handling
- Status state machine on API layer
- Integration tests for state machine (TC-SM-01–11)
- Meaningful UI error states

### Never add without explicit user request (Stretch)

- Authentication (JWT, sessions, login UI)
- User CRUD / role management UI
- Pagination, sorting, advanced filters
- Docker, CI, OpenAPI/Swagger
- New entities beyond User, Ticket, Comment

### When unsure

Ask one clarifying question, or default to **Core-only** and the smallest change that satisfies the current task in `tasks.md`.

---

## 4. Architecture Rules (Non-Negotiable)

### 4.1 Status state machine

```
open         → in_progress | cancelled
in_progress  → resolved    | cancelled
resolved     → closed
closed       → (terminal)
cancelled    → (terminal)
```

**Rules:**
1. Implement transition logic in `backend/src/services/statusTransition.js`
2. Status changes **only** via `PATCH /api/tickets/:id/status`
3. `PATCH /api/tickets/:id` must **reject or strip** any `status` field
4. Invalid transitions return **HTTP 400** with code `INVALID_STATUS_TRANSITION`
5. Frontend may hide invalid actions, but **must not** be the only enforcement layer

**Reject these AI patterns:**
- Updating `ticket.status` directly in a generic update handler
- Allowing any status enum value without transition check
- "Frontend-only" state machine validation

### 4.2 Layering

```
Routes → Validators → Services → Models
```

- Routes: HTTP only — no business logic
- Services: business rules, DB operations
- Models: schema, indexes, refs
- Do not put state machine logic in React components or route handlers

### 4.3 API contract

**Success:**
```json
{ "data": { ... } }
```

**Error:**
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {}
  }
}
```

Use existing error codes from `spec.md`. Do not invent inconsistent shapes.

---

## 5. Implementation Rules

### 5.1 Work in small increments

- Follow `tasks.md` phase order
- Complete one task group per prompt when possible (e.g. "Phase 3: state machine service")
- State which task IDs (T-XXX) you are addressing
- Do not jump to frontend before backend state machine + tests unless user explicitly requests

### 5.2 File changes

- **Minimal diff** — only modify files required for the current task
- **No drive-by refactors** — do not rename, reformat, or restructure unrelated code
- **Match existing patterns** — if code exists, follow its style; if not, follow `spec.md` structure
- **No new dependencies** unless justified and noted to user

### 5.3 Database

- Use Mongoose with schemas defined in `spec.md`
- Include indexes: `status`, `assignedTo`, text index on title+description
- Seed script must create ≥3 users, ≥5 tickets, ≥3 comments
- Never hardcode MongoDB URI — use `process.env.MONGODB_URI`

### 5.4 Frontend

- React with Vite and React Router
- API calls through `frontend/src/api/client.js`
- Acting user via `useActingUser` hook + `localStorage`
- Show loading, empty, and error states on every data-fetching view
- On status transition failure: display API error; do not update local status optimistically

### 5.5 Validation

- **Backend validates everything** — required fields, enums, ObjectIds, transitions
- Frontend validates for UX only (required fields, basic lengths)
- Never trust client input

---

## 6. Testing Rules

### Mandatory

Create and maintain `backend/tests/statusTransition.integration.test.js` with:

| ID | From | To | Expected |
|----|------|-----|----------|
| TC-SM-01 | open | in_progress | 200 |
| TC-SM-02 | in_progress | resolved | 200 |
| TC-SM-03 | resolved | closed | 200 |
| TC-SM-04 | open | cancelled | 200 |
| TC-SM-05 | in_progress | cancelled | 200 |
| TC-SM-06 | open | resolved | 400 |
| TC-SM-07 | open | closed | 400 |
| TC-SM-08 | in_progress | open | 400 |
| TC-SM-09 | resolved | in_progress | 400 |
| TC-SM-10 | closed | open | 400 |
| TC-SM-11 | cancelled | open | 400 |

**When generating tests:**
- Use Supertest against exported Express app
- Use `mongodb-memory-server` or isolated test DB
- Assert HTTP status **and** `error.code` for failures
- Assert DB state after successful transitions
- Do not skip "obvious" invalid cases — include all 11

**When tests fail:**
- Fix implementation, not the test (unless test is genuinely wrong)
- Log debugging session in `prompts/prompt-history.md`

---

## 7. Security & Secrets

**Never:**
- Commit `.env` files or real credentials
- Put API keys, passwords, or tokens in code, tests, or docs
- Paste secrets into chat or `prompt-history.md`
- Disable validation "to make it work"
- Expose stack traces in production API responses

**Always:**
- Use `.env.example` with placeholder values
- Add `.env` to `.gitignore`
- Validate and sanitize input on backend

---

## 8. Prompt & Workflow Rules (For the Developer — Remind When Relevant)

After completing a meaningful AI-assisted task, remind the user to log in `prompts/prompt-history.md`:

- Phase (requirement, planning, implementation, testing, debugging, review)
- Context files attached
- Prompt summary
- AI suggestion summary
- Accept / reject / modify decision
- Files changed and commit hash
- Brief reflection

**Encourage iteration entries** when:
- First AI approach was wrong (e.g. status via generic PATCH)
- Tests caught a bug AI introduced
- User manually corrected generated code

---

## 9. Code Quality Standards

| Standard | Expectation |
|----------|-------------|
| Readability | Clear names; small functions; no magic strings for statuses |
| Errors | Use custom error classes or codes; central error middleware |
| Async | Proper async/await; handle promise rejections |
| IDs | Validate ObjectId format before DB queries |
| Population | Populate `assignedTo` and `createdBy` with name for API responses |
| React | Functional components; hooks; no unnecessary global state |
| Comments | Only for non-obvious logic (e.g. why status is stripped from PATCH) |

### Status constants

Define once and reuse:
```javascript
const STATUSES = ['open', 'in_progress', 'resolved', 'closed', 'cancelled'];
```

Do not scatter string literals without a single source of truth.

---

## 10. Response Format When Implementing

When asked to implement a feature, structure your response as:

1. **Task reference** — which T-XXX items from `tasks.md`
2. **Approach** — 2–4 sentences aligned with spec
3. **Files changed** — list with brief purpose
4. **How to verify** — commands or manual steps
5. **Prompt history note** — suggested PH entry title and what to log
6. **Acceptance criteria** — which AC-XXX items this satisfies

Do not dump large unrelated files. Show only what changed.

---

## 11. Review & Critique Rules

When asked to review code, check in this order:

1. **State machine** — backend enforcement, separate endpoint, tests
2. **Validation** — backend rejects bad input
3. **Spec alignment** — endpoints, fields, error shape
4. **Security** — no secrets, no trust of client
5. **Tests** — TC-SM-01–11 present and passing
6. **UI** — error states, acting user, valid transition buttons only
7. **Scope creep** — Stretch features added without request

Be direct about bugs. Suggest fixes, not vague praise.

---

## 12. Debugging Rules

When helping debug:

1. Reproduce from symptom (UI error, test failure, API response)
2. Trace layer: route → service → model → DB
3. For transition bugs, inspect `statusTransition.js` first
4. Do not suggest disabling validation as a fix
5. Recommend logging the session as PH-0XX in prompt-history.md

---

## 13. Documentation Rules

When asked to write docs:

| Document | Location | Tone |
|----------|----------|------|
| README | root | Step-by-step setup for new developer |
| requirement-analysis | `docs/` | Already exists — update only if scope changes |
| testing-notes | `docs/` | What was tested, commands, results |
| debugging-notes | `docs/` | Issues, root cause, fix |
| reflection | `docs/` | Honest — what worked, what didn't, what to improve |
| tool-workflow | root or `docs/` | Part A exercise artifact |

README must include:
- Prerequisites (Node, MongoDB)
- Install steps for backend and frontend
- `.env` setup from `.env.example`
- Seed command
- Run commands
- Test command

---

## 14. Git & Commit Guidance

Suggest commit messages like:

```
feat: add status transition service
feat: implement ticket api endpoints
test: add state machine integration tests
feat: add react ticket list and create form
fix: reject status field on generic ticket patch
docs: add readme and lifecycle artifacts
```

- One logical change per commit
- Do not commit `node_modules`, `.env`, or build artifacts
- User creates commits — do not commit unless explicitly asked

---

## 15. Handling Uncertainty

| Situation | Action |
|-----------|--------|
| Spec silent on detail | Choose simplest option; document in code comment or spec update |
| User prompt contradicts spec | Flag conflict; ask or follow spec |
| AI previously suggested wrong pattern | Correct it; note in prompt-history |
| Task too large for one turn | Propose next slice from `tasks.md` |
| Stretch requested before Core done | Warn that Core acceptance criteria come first |

---

## 16. Prohibited Shortcuts

Do **not**:

- Generate entire app in one file or one prompt
- Use in-memory arrays instead of MongoDB for "simplicity"
- Mock the database in production code paths
- Skip tests because "we'll add them later"
- Implement auth when task only needs acting user
- Copy generic CRUD without state machine
- Use `any` or ignore validation errors silently
- Add libraries without stating why (e.g. don't add Redux for Core)

---

## 17. Example Good Prompts (Encourage User to Use)

```
@project-context.md @spec.md @tasks.md

Implement T-301 to T-305: statusTransition.js service only.
No routes yet. Include getAllowedTransitions, canTransition, assertValidTransition.
```

```
@spec.md @backend/src/routes/tickets.js

Review PATCH /api/tickets/:id — confirm status cannot be changed.
Suggest fix if it can be bypassed.
```

```
@acceptance-criteria.md

Implement TC-SM-01 through TC-SM-11 integration tests using supertest and mongodb-memory-server.
```

---

## 18. Example Bad Prompts (Discourage)

| Bad prompt | Why |
|------------|-----|
| "Build the full ticket app" | Too large; no spec traceability |
| "Add login" | Out of Core scope |
| "Just make status editable in the form" | Bypasses state machine |
| "Skip tests for now" | Fails mandatory tier |
| "Use localStorage instead of MongoDB" | Breaks persistence requirement |

---

## 19. Spec Update Protocol

If implementation requires a design change:

1. State what changed and why
2. Update `spec.md` relevant section
3. Update `acceptance-criteria.md` if verification changes
4. Add PH entry documenting the decision
5. Do not silently drift from documented design

---

## 20. Definition of Done (Core)

Cursor should consider Core complete only when:

- [ ] All API endpoints in `spec.md` work
- [ ] State machine enforced on backend with dedicated endpoint
- [ ] TC-SM-01–11 integration tests pass
- [ ] React UI covers list, create, detail, comments, search, filter
- [ ] Invalid transitions show clear UI errors
- [ ] `npm run seed` and README work on clean setup
- [ ] No secrets in repo
- [ ] `prompt-history.md` covers multiple lifecycle phases
- [ ] `acceptance-criteria.md` Core checklist can be signed off

---

## 21. Quick Reference Card

```
Stack:     React + Express + MongoDB
Auth:      No (Core) — acting user dropdown
Status:    PATCH /api/tickets/:id/status only
Tests:     11 state machine integration tests required
Errors:    { error: { code, message, details } }
Docs:      spec.md is source of truth
Workflow:  Log prompts in prompt-history.md
Scope:     Core first — no Stretch unless asked
```
