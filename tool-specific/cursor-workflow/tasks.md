# Implementation Tasks — Support Ticket Management System

**Version:** 1.0  
**Status:** Ready to execute  
**Spec reference:** `tool-specific/cursor-workflow/spec.md`  
**Acceptance reference:** `tool-specific/cursor-workflow/acceptance-criteria.md`

---

## How to Use This Document

- Work top-to-bottom; later tasks depend on earlier ones
- Check off items as completed: `[x]`
- Log meaningful AI interactions in `prompts/prompt-history.md` per task or task group
- Do not start Stretch tasks until all **Core** tasks are complete and tested
- Commit in small, logical chunks tied to task IDs where possible

---

## Phase 0: Project Setup


| ID    | Task                                                                                              | Status | Notes                                  |
| ----- | ------------------------------------------------------------------------------------------------- | ------ | -------------------------------------- |
| T-000 | Initialize git repo and root `.gitignore`                                                         | `[x]`  | Exclude `node_modules`, `.env`, `dist` |
| T-001 | Create monorepo folder structure (`backend/`, `frontend/`, `docs/`, `prompts/`, `tool-specific/`) | `[x]`  | Per spec §10                           |
| T-002 | Add `.env.example` at backend root                                                                | `[x]`  | `PORT`, `MONGODB_URI`, `CLIENT_URL`    |
| T-003 | Save `docs/requirement-analysis.md`                                                               | `[x]`  | From PH-001                            |
| T-004 | Verify cursor-workflow artifacts present                                                          | `[x]`  | spec, tasks, acceptance-criteria       |
| T-005 | Initialize `prompts/prompt-history.md` with PH-001                                                | `[x]`  | Log PH-002 after this phase            |


**Exit criteria:** Repo structure exists; workflow docs in place; no secrets committed.

---

## Phase 1: Backend Foundation


| ID    | Task                                         | Status | Notes                                                    |
| ----- | -------------------------------------------- | ------ | -------------------------------------------------------- |
| T-101 | Scaffold Express app (`app.js`, `server.js`) | [ ]    | JSON middleware, CORS, health route                      |
| T-102 | MongoDB connection module (`config/db.js`)   | [ ]    | Connect on startup; graceful error                       |
| T-103 | Central error handler middleware             | [ ]    | Consistent `{ error: { code, message, details } }` shape |
| T-104 | Install dependencies                         | [ ]    | express, mongoose, cors, dotenv, express-validator       |
| T-105 | Dev script with nodemon                      | [ ]    | `npm run dev`                                            |


**Exit criteria:** `GET /api/health` returns 200; DB connects with valid `MONGODB_URI`.

**Prompt to log (PH-002):** Backend scaffold with Express + MongoDB connection.

---

## Phase 2: Data Models & Seed


| ID    | Task                                  | Status | Notes                             |
| ----- | ------------------------------------- | ------ | --------------------------------- |
| T-201 | Create `User` Mongoose model          | [ ]    | name, email, role enum            |
| T-202 | Create `Ticket` Mongoose model        | [ ]    | All fields per spec §3.2          |
| T-203 | Create `Comment` Mongoose model       | [ ]    | ticketId ref, message, createdBy  |
| T-204 | Add indexes on Ticket                 | [ ]    | status, assignedTo, text index    |
| T-205 | Add index on Comment                  | [ ]    | ticketId + createdAt              |
| T-206 | Write seed script (`scripts/seed.js`) | [ ]    | 3 users, 5 tickets, 3 comments    |
| T-207 | Add `npm run seed` script             | [ ]    | Clear + insert or upsert strategy |
| T-208 | Verify seed data in MongoDB           | [ ]    | Manual or script check            |


**Exit criteria:** `npm run seed` populates database; data visible in MongoDB.

**Prompt to log (PH-003):** Mongoose schemas and seed data.

---

## Phase 3: State Machine Service (Priority)


| ID    | Task                                        | Status | Notes                                |
| ----- | ------------------------------------------- | ------ | ------------------------------------ |
| T-301 | Create `statusTransition.js` service        | [ ]    | `ALLOWED_TRANSITIONS` map            |
| T-302 | Implement `getAllowedTransitions(status)`   | [ ]    | Returns array of valid next statuses |
| T-303 | Implement `canTransition(from, to)`         | [ ]    | Boolean check                        |
| T-304 | Implement `assertValidTransition(from, to)` | [ ]    | Throws `TransitionError` with code   |
| T-305 | Export terminal state constants             | [ ]    | `closed`, `cancelled`                |


**Exit criteria:** Service is pure logic — no HTTP dependencies; ready for unit/integration tests.

**Prompt to log (PH-004):** State machine service — iteration 1.

---

## Phase 4: Backend API — Users & Tickets


| ID    | Task                                        | Status | Notes                                 |
| ----- | ------------------------------------------- | ------ | ------------------------------------- |
| T-401 | `GET /api/users` route                      | [ ]    | Return id, name, email, role          |
| T-402 | Request validators for ticket create/update | [ ]    | express-validator or Joi              |
| T-403 | `ticketService.js` — create ticket          | [ ]    | Default status `open`                 |
| T-404 | `POST /api/tickets`                         | [ ]    | Validate + return 201                 |
| T-405 | `ticketService.js` — list tickets           | [ ]    | Support `q` and `status` query params |
| T-406 | `GET /api/tickets`                          | [ ]    | Populate assignee and creator names   |
| T-407 | `ticketService.js` — get by id              | [ ]    | Include comments, populated users     |
| T-408 | `GET /api/tickets/:id`                      | [ ]    | 404 if not found                      |
| T-409 | `ticketService.js` — update fields          | [ ]    | Must NOT update status                |
| T-410 | `PATCH /api/tickets/:id`                    | [ ]    | Reject `status` in body               |
| T-411 | `ticketService.js` — transition status      | [ ]    | Uses `assertValidTransition`          |
| T-412 | `PATCH /api/tickets/:id/status`             | [ ]    | 400 on invalid transition             |
| T-413 | `commentService.js` — add comment           | [ ]    | Verify ticket exists                  |
| T-414 | `POST /api/tickets/:id/comments`            | [ ]    | Return 201                            |
| T-415 | Manual API smoke test                       | [ ]    | Postman, curl, or REST client         |


**Exit criteria:** All endpoints from spec §5.2 work against seeded data.

**Prompt to log (PH-005):** Ticket routes — ensure status isolated from generic PATCH.

---

## Phase 5: Integration Tests (Mandatory)


| ID    | Task                              | Status | Notes                                  |
| ----- | --------------------------------- | ------ | -------------------------------------- |
| T-501 | Install test deps                 | [ ]    | jest, supertest, mongodb-memory-server |
| T-502 | Test app factory (no listen)      | [ ]    | Export `app` for supertest             |
| T-503 | Test setup/teardown               | [ ]    | In-memory DB per suite                 |
| T-504 | TC-SM-01: open → in_progress      | [ ]    | Expect 200                             |
| T-505 | TC-SM-02: in_progress → resolved  | [ ]    | Expect 200                             |
| T-506 | TC-SM-03: resolved → closed       | [ ]    | Expect 200                             |
| T-507 | TC-SM-04: open → cancelled        | [ ]    | Expect 200                             |
| T-508 | TC-SM-05: in_progress → cancelled | [ ]    | Expect 200                             |
| T-509 | TC-SM-06: open → resolved         | [ ]    | Expect 400                             |
| T-510 | TC-SM-07: open → closed           | [ ]    | Expect 400                             |
| T-511 | TC-SM-08: in_progress → open      | [ ]    | Expect 400                             |
| T-512 | TC-SM-09: resolved → in_progress  | [ ]    | Expect 400                             |
| T-513 | TC-SM-10: closed → open           | [ ]    | Expect 400                             |
| T-514 | TC-SM-11: cancelled → open        | [ ]    | Expect 400                             |
| T-515 | Assert `error.code` on failures   | [ ]    | `INVALID_STATUS_TRANSITION`            |
| T-516 | `npm test` passes in CI/local     | [ ]    | Document in README                     |


**Exit criteria:** All 11 state machine tests pass.

**Prompt to log (PH-006):** Integration tests — note any AI mistakes in transition cases.

---

## Phase 6: Frontend Foundation


| ID    | Task                                    | Status | Notes                                          |
| ----- | --------------------------------------- | ------ | ---------------------------------------------- |
| T-601 | Scaffold React app (Vite)               | [ ]    | `frontend/`                                    |
| T-602 | Install react-router-dom                | [ ]    |                                                |
| T-603 | API client module (`api/client.js`)     | [ ]    | Base URL from env                              |
| T-604 | `useActingUser` hook                    | [ ]    | Fetch users; persist selection in localStorage |
| T-605 | Layout with header + ActingUserSelect   | [ ]    |                                                |
| T-606 | Configure routes                        | [ ]    | `/`, `/tickets/new`, `/tickets/:id`            |
| T-607 | Shared Loading, ErrorMessage components | [ ]    | Reuse across pages                             |


**Exit criteria:** App runs; acting user selectable; routes navigate.

**Prompt to log (PH-007):** React scaffold and API client.

---

## Phase 7: Frontend — Ticket List & Create


| ID    | Task                                       | Status | Notes                                   |
| ----- | ------------------------------------------ | ------ | --------------------------------------- |
| T-701 | TicketListPage — fetch and display tickets | [ ]    | Title, status, priority, assignee, date |
| T-702 | SearchBar with debounced `q` param         | [ ]    |                                         |
| T-703 | StatusFilter component                     | [ ]    | Comma-separated status to API           |
| T-704 | Empty and loading states                   | [ ]    |                                         |
| T-705 | Link each row to detail page               | [ ]    |                                         |
| T-706 | CreateTicketPage + TicketForm              | [ ]    | title, description, priority, assignee  |
| T-707 | Client-side validation                     | [ ]    | Required fields                         |
| T-708 | Submit with `createdBy` from acting user   | [ ]    |                                         |
| T-709 | Handle API validation errors               | [ ]    | Show field/summary errors               |
| T-710 | Redirect on success                        | [ ]    | To detail or list                       |


**Exit criteria:** User can create and list tickets from UI.

**Prompt to log (PH-008):** Ticket list and create form.

---

## Phase 8: Frontend — Ticket Detail, Status, Comments


| ID    | Task                                        | Status | Notes                                                              |
| ----- | ------------------------------------------- | ------ | ------------------------------------------------------------------ |
| T-801 | TicketDetailPage — fetch ticket by id       | [ ]    |                                                                    |
| T-802 | TicketInfo display                          | [ ]    | All fields + populated names                                       |
| T-803 | TicketEditForm — update fields              | [ ]    | PATCH without status                                               |
| T-804 | StatusActions — show valid transitions only | [ ]    | Use `getAllowedTransitions` logic mirrored client-side or from API |
| T-805 | Handle transition API errors                | [ ]    | Show message on 400; don't update UI status                        |
| T-806 | Disable buttons while request in flight     | [ ]    |                                                                    |
| T-807 | CommentList — oldest first                  | [ ]    |                                                                    |
| T-808 | CommentForm — submit comment                | [ ]    |                                                                    |
| T-809 | Refresh comments after add                  | [ ]    |                                                                    |
| T-810 | 404 handling for missing ticket             | [ ]    |                                                                    |


**Exit criteria:** Full ticket lifecycle operable from UI; invalid transitions show clear errors.

**Prompt to log (PH-009):** Status actions and error handling — log iteration if AI suggests wrong approach.

---

## Phase 9: End-to-End Verification


| ID    | Task                                      | Status | Notes                                                   |
| ----- | ----------------------------------------- | ------ | ------------------------------------------------------- |
| T-901 | Restart backend + MongoDB — data persists | [ ]    |                                                         |
| T-902 | Full manual walkthrough                   | [ ]    | Create → list → detail → update → comment → status flow |
| T-903 | Test invalid status transition in UI      | [ ]    | If UI allows, API must reject; error visible            |
| T-904 | Test search returns correct results       | [ ]    |                                                         |
| T-905 | Test status filter                        | [ ]    |                                                         |
| T-906 | Test empty search/filter results          | [ ]    |                                                         |
| T-907 | Verify no secrets in repo                 | [ ]    | `git log`, `.env` not tracked                           |


**Exit criteria:** All Core acceptance criteria pass (see acceptance-criteria.md).

**Prompt to log (PH-010):** E2E verification and any bugs found.

---

## Phase 10: Documentation & Submission Artifacts


| ID     | Task                                  | Status | Notes                     |
| ------ | ------------------------------------- | ------ | ------------------------- |
| T-1001 | Write README — prerequisites          | [ ]    | Node, MongoDB             |
| T-1002 | Write README — install steps          | [ ]    | backend + frontend        |
| T-1003 | Write README — env setup              | [ ]    | Copy `.env.example`       |
| T-1004 | Write README — seed and run           | [ ]    |                           |
| T-1005 | Write README — run tests              | [ ]    |                           |
| T-1006 | Complete `tool-workflow.md` (Part A)  | [ ]    | AI workflow foundation    |
| T-1007 | Add `project-context.md`              | [ ]    | Persistent Cursor context |
| T-1008 | Add `cursor-rules-or-instructions.md` | [ ]    | Project rules for Cursor  |
| T-1009 | Write `docs/testing-notes.md`         | [ ]    | What was tested, how      |
| T-1010 | Write `docs/debugging-notes.md`       | [ ]    | Issues encountered        |
| T-1011 | Write `docs/reflection.md`            | [ ]    | Honest retrospective      |
| T-1012 | Draft PR description                  | [ ]    | Summary + test plan       |
| T-1013 | Final prompt-history review           | [ ]    | All phases covered        |


**Exit criteria:** New developer can run app from README; all lifecycle artifacts present.

**Prompt to log (PH-011):** README and reflection.

---

## Phase 11: Stretch (Optional)

Only after Phase 10 is complete.


| ID     | Task                              | Status | Notes |
| ------ | --------------------------------- | ------ | ----- |
| T-1101 | Filter by priority and assignee   | [ ]    |       |
| T-1102 | Sorting and pagination            | [ ]    |       |
| T-1103 | User CRUD + role management       | [ ]    |       |
| T-1104 | JWT authentication                | [ ]    |       |
| T-1105 | Protected routes (frontend + API) | [ ]    |       |
| T-1106 | Unit tests for services           | [ ]    |       |
| T-1107 | OpenAPI / Swagger docs            | [ ]    |       |
| T-1108 | Docker Compose setup              | [ ]    |       |
| T-1109 | GitHub Actions CI                 | [ ]    |       |


---

## Task Dependency Graph

```mermaid
flowchart TD
    P0[Phase 0: Setup] --> P1[Phase 1: Backend Foundation]
    P1 --> P2[Phase 2: Models & Seed]
    P2 --> P3[Phase 3: State Machine]
    P3 --> P4[Phase 4: API Routes]
    P3 --> P5[Phase 5: Integration Tests]
    P4 --> P5
    P4 --> P6[Phase 6: Frontend Foundation]
    P6 --> P7[Phase 7: List & Create]
    P7 --> P8[Phase 8: Detail & Status]
    P8 --> P9[Phase 9: E2E Verification]
    P5 --> P9
    P9 --> P10[Phase 10: Docs & Artifacts]
    P10 --> P11[Phase 11: Stretch]
```



---

## Suggested Commit Messages


| After phase | Example commit                                        |
| ----------- | ----------------------------------------------------- |
| Phase 1     | `chore: scaffold express api with mongodb connection` |
| Phase 2     | `feat: add mongoose models and seed script`           |
| Phase 3     | `feat: add ticket status transition service`          |
| Phase 4     | `feat: implement ticket and comment api endpoints`    |
| Phase 5     | `test: add state machine integration tests`           |
| Phase 6–8   | `feat: add react frontend for ticket management`      |
| Phase 10    | `docs: add readme and lifecycle artifacts`            |


---

## Progress Tracker


| Phase                   | Total tasks | Done  | %      |
| ----------------------- | ----------- | ----- | ------ |
| 0 — Setup               | 6           | 6     | 100%   |
| 1 — Backend foundation  | 5           | 0     | 0%     |
| 2 — Models & seed       | 8           | 0     | 0%     |
| 3 — State machine       | 5           | 0     | 0%     |
| 4 — API routes          | 15          | 0     | 0%     |
| 5 — Integration tests   | 16          | 0     | 0%     |
| 6 — Frontend foundation | 7           | 0     | 0%     |
| 7 — List & create       | 10          | 0     | 0%     |
| 8 — Detail & status     | 10          | 0     | 0%     |
| 9 — E2E verification    | 7           | 0     | 0%     |
| 10 — Docs & artifacts   | 13          | 0     | 0%     |
| **Core total**          | **102**     | **0** | **0%** |


