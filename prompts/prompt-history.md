# Prompt History — Support Ticket Management System

**Primary tool:** Cursor  
**Stack:** React · Node.js · Express · MongoDB  
**Project:** AI Capability Exercise — Support Ticket Management (Core)  
**Maintained by:** Abhay Pratap Singh  

## How to read this document

Each entry (`PH-XXX`) records a meaningful AI interaction: context given, prompt, response summary, my decision, and resulting artifact. Entries are ordered chronologically.

## Summary


| Metric                | Value                                                                                         |
| --------------------- | --------------------------------------------------------------------------------------------- |
| Entries               | 14                                                                                            |
| Phases covered        | Requirement analysis, Planning, Implementation, Debugging                                     |
| AI mistakes corrected | Hardcoded Atlas URI in `server.js` (PH-005); invalid `mongodb://@cluster0` in `.env` (PH-008) |


## Index


| ID     | Phase                | Topic                                           | Artifact                                                                                |
| ------ | -------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| PH-001 | Requirement analysis | Core scope breakdown                            | `docs/requirement-analysis.md`                                                          |
| PH-002 | Planning             | Specs, tasks, & acceptance criteria             | `tool-specific/cursor-workflow/spec.md`, `tasks.md`, `acceptance-criteria.md`           |
| PH-003 | Planning             | project-context and cursor rules                | `tool-specific/cursor-workflow/project-context.md`, `cursor-rules-or-instructions.md`   |
| PH-004 | Implementation       | Backend scaffold — Express + MongoDB            | `backend/src/`*, `backend/package.json`, `backend/.env.example`                         |
| PH-005 | Debugging            | Atlas MongoDB connection failures (Windows)     | `backend/src/server.js`, `backend/src/config/db.js`, `backend/.env.example`             |
| PH-006 | Implementation       | Mongoose models and seed data (Phase 2)         | `backend/src/models/`*, `backend/src/constants/enums.js`, `backend/src/scripts/seed.js` |
| PH-007 | Implementation       | State machine service (Phase 3)                 | `backend/src/services/statusTransition.js`, `backend/src/errors/TransitionError.js`     |
| PH-008 | Debugging            | Atlas connection fix — iteration 2 (Debug mode) | `backend/src/config/db.js`, `backend/.env`, `backend/.env.example`                      |
| PH-009 | Implementation       | Ticket & user API routes (Phase 4)            | `backend/src/routes/`*, `backend/src/services/`*, `backend/src/validators/`*, `backend/src/utils/*` |
| PH-010 | Implementation       | State machine integration tests (Phase 5)     | `backend/tests/statusTransition.integration.test.js`, `backend/jest.config.js`                        |
| PH-011 | Implementation       | React frontend foundation (Phase 6)           | `frontend/src/`*, `frontend/.env.example`                                                             |
| PH-012 | Implementation       | Ticket list and create UI (Phase 7)           | `frontend/src/pages/TicketListPage.jsx`, `frontend/src/components/{SearchBar,StatusFilter,TicketList,TicketRow,TicketForm}.jsx` |
| PH-013 | Implementation       | Ticket detail, status, comments (Phase 8)     | `frontend/src/pages/TicketDetailPage.jsx`, `frontend/src/components/{TicketInfo,TicketEditForm,StatusActions,CommentList,CommentForm}.jsx` |
| PH-014 | Verification         | E2E verification and API smoke (Phase 9)      | `docs/testing-notes.md`, `backend/scripts/smoke-test.mjs`, `acceptance-criteria.md` |


---

## Entry Log

### PH-001 | Requirement analysis — Core scope breakdown

**Date:** 2025-06-30  
**Phase:** Requirement analysis  
**Cursor mode:** Chat (Agent)  
**Goal:** Turn the exercise brief into a structured, implementable requirement analysis for Core scope before any coding begins.

**Context provided:**

- Full participant guide for the AI Capability Exercise (Part A, Part B, Part C structure)
- Project option: **Support Ticket Management System**
- Mandatory Core features: entities (User, Ticket, Comment), CRUD, comments, keyword search, status filter, backend validation, state machine
- Stretch items explicitly marked as out of scope for this pass
- Chosen stack: **React** (frontend), **Node.js + Express** (backend), **MongoDB** (database)
- Constraints stated:
  - Users are seeded only — no user-management UI in Core
  - Authentication is optional (Stretch only)
  - State machine is mandatory and must be enforced on the backend
  - Database persistence, seed data, migration/setup scripts, and integration tests for state machine are required
  - Lifecycle artifacts (prompt history, design notes, reflection) matter as much as the app

**Prompt:**

> Draft the requirement analysis as per the requirements of Support Ticket Management System. I am going to use React for frontend, node js and express js for backend and mongodb.

**AI response (summary):**

- Produced a structured requirement analysis document covering:
  - Executive summary and business context
  - Stakeholders, scope (in/out), and Core vs Stretch separation
  - Domain model for User, Ticket, Comment with field-level constraints
  - ER diagram (Mermaid)
  - Status state machine: allowed transitions, terminal states, invalid examples, enforcement rules
  - Functional requirements (FR-1 to FR-8) broken down by feature
  - REST API endpoint proposal with separate `PATCH /api/tickets/:id/status` for transitions
  - Frontend page/component breakdown and UI state requirements
  - Backend and frontend validation rules
  - Non-functional requirements (setup, security, maintainability)
  - MongoDB setup, seed data, and `.env.example` guidance
  - Mandatory integration test cases (TC-SM-01 to TC-SM-11)
  - Error handling matrix, acceptance criteria checklist, assumptions, risks, and open questions
  - Suggested repository structure including `prompts/` and `tool-specific/cursor-workflow/`

**My decision:**

- Accepted with changes
- [] Accepted as-is
- Rejected
- Partially used

**What I changed and why:**

- **Separate status endpoint:** Kept AI's recommendation to isolate status transitions from generic ticket updates — avoids bypassing the state machine via a generic PATCH.
- **Acting user for Core:** Accepted proposed default (header dropdown + localStorage) since there is no auth UI in Core; will confirm in design.md.
- **Comment ordering:** Noted AI's open question — will standardize on oldest-first in design.md for conversation readability.
- **Test DB approach:** Accepted `mongodb-memory-server` as default for integration tests — document final choice in `testing-notes.md` once scaffold exists.
- **Did not implement yet:** Requirement analysis only; no code generated in this session (requirement-first workflow).

**Outcome / artifact:**

- File: `docs/requirement-analysis.md`
- Related follow-ups: `tool-specific/cursor-workflow/spec.md`, `tasks.md`, `acceptance-criteria.md`
- Commit: 739d2e8b2d03daa621a63ecb6a2f72b5e0036a28

**Reflection:**

- Starting with a full requirement analysis before scaffolding gave clear boundaries between Core and Stretch and surfaced the state machine as the highest-risk area early.
- Next time I will attach `tool-specific/cursor-workflow/project-context.md` in the same session so later prompts inherit consistent stack and scope constraints without re-pasting the brief.

---

### PH-002 | Planning — Spec, tasks, and acceptance criteria

**Date:** 2025-06-30  
**Phase:** Planning / design  
**Cursor mode:** Chat (Agent)  
**Goal:** Derive implementable spec, task breakdown, and testable acceptance criteria from requirement analysis.

**Context provided:**

- @docs/requirement-analysis.md
- Exercise Cursor workflow requirements (spec.md, tasks.md, acceptance-criteria.md)
- Stack: React, Express, MongoDB
- Core scope only; state machine as priority

**Prompt:**

> Now related follow-ups related tool-specific folder where i need folllowing flow of folder: tool-specific/cursor-workflow/spec.md, tasks.md, acceptance-criteria.md

**AI response (summary):**

- spec.md: architecture, API contract, state machine service, frontend structure, test spec
- tasks.md: 11 phases, 102 Core tasks with dependencies and commit guidance
- acceptance-criteria.md: testable criteria with traceability to spec and tasks

**My decision:** [x] Accepted with changes

**What I changed and why:**

- (Add any edits you make after review)

**Outcome / artifact:**

- `tool-specific/cursor-workflow/spec.md`
- `tool-specific/cursor-workflow/tasks.md`
- `tool-specific/cursor-workflow/acceptance-criteria.md`

**Reflection:**

- Spec-driven docs give Cursor persistent context for implementation prompts.

---

### PH-003 | Planning — project-context and cursor rules

**Date:** 2025-06-30  
**Phase:** Planning / design  
**Goal:** Complete Cursor workflow artifacts for persistent AI context

**Context provided:**

- @tool-specific/cursor-workflow/spec.md
- @tool-specific/cursor-workflow/tasks.md
- @tool-specific/cursor-workflow/acceptance-criteria.md
- Exercise Cursor tool-specific expectations

**Prompt:**

> For cursor-workflow, only 2 files are left: project-context.md and cursor-rules-or-instructions.md

**Outcome:**

- `tool-specific/cursor-workflow/project-context.md`
- `tool-specific/cursor-workflow/cursor-rules-or-instructions.md`

**Reflection:**

- Cursor workflow folder complete; ready to begin Phase 1 backend implementation with @project-context.md attached.

---

### PH-004 | Implementation — Backend scaffold with Express + MongoDB connection

**Date:** 2026-07-02  
**Phase:** Implementation  
**Cursor mode:** Chat (Agent)  
**Goal:** Complete Phase 1 (T-101–T-105): Express API foundation with MongoDB connection, central error handling, and health route — no ticket routes yet.

**Context provided:**

- `@tool-specific/cursor-workflow/project-context.md`
- `@tool-specific/cursor-workflow/spec.md`
- `@tool-specific/cursor-workflow/tasks.md`
- `@tool-specific/cursor-workflow/cursor-rules-or-instructions.md`
- Constraints stated:
  - Core scope only — Phase 1 exit criteria
  - Separate `app.js` (exportable for future Supertest) and `server.js` (listen on startup)
  - Consistent API error shape: `{ error: { code, message, details } }`
  - CORS limited to `CLIENT_URL`
  - Do not implement ticket routes, models, or seed script in this pass

**Prompt:**

> Implement Phase 1 (T-101 to T-105): Express scaffold, MongoDB connection, error handler, health route.  
> Core scope only. Do not implement ticket routes yet.

**AI response (summary):**

- Scaffolded `backend/` with ES modules (`"type": "module"`)
- **T-101:** `app.js` — JSON middleware, CORS, `GET /api/health`; `server.js` — startup entry
- **T-102:** `config/db.js` — `connectDB()` on startup; graceful failure with `process.exit(1)` if connection fails
- **T-103:** `middleware/errorHandler.js` + `errors/AppError.js` — `NOT_FOUND`, `INTERNAL_ERROR`, and extensible error codes per spec
- **T-104:** Installed `express`, `mongoose`, `cors`, `dotenv`, `express-validator`; `nodemon` as dev dependency
- **T-105:** `npm run dev` via nodemon; `npm start` for production-style run
- Health response: `{ data: { status: "ok", database: "connected" | "disconnected" } }`
- Added `backend/.env.example` and `backend/.gitignore` (excludes `.env`, `node_modules`)

**Tasks completed:**


| ID    | Task                      | Status |
| ----- | ------------------------- | ------ |
| T-101 | Express scaffold          | Done   |
| T-102 | MongoDB connection module | Done   |
| T-103 | Central error handler     | Done   |
| T-104 | Install dependencies      | Done   |
| T-105 | Dev script with nodemon   | Done   |


**My decision:**

- Accepted as-is
- Accepted with changes
- Rejected
- Partially used

**What I changed and why:**

- (Add any edits after review — e.g. env values, logging behavior, health payload fields)

**Verification:**


| Check                                   | Result                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------- |
| `GET /api/health` returns 200           | Verified (returns `database: "disconnected"` when MongoDB is not running) |
| DB connects with valid `MONGODB_URI`    | Requires local MongoDB running — not verified in AI session               |
| Unknown route returns spec error shape  | Verified — `404` with `{ error: { code: "NOT_FOUND", ... } }`             |
| Server fails gracefully without MongoDB | Verified — logs connection error and exits with code 1                    |


**Acceptance criteria (Phase 1 exit criteria from `tasks.md`):**

- `GET /api/health` returns 200
- DB connects with valid `MONGODB_URI` (pending local MongoDB verification)
- Full Core acceptance (AC-REPO-*, API endpoints, state machine tests) — deferred to later phases

**Outcome / artifact:**

- `backend/package.json`
- `backend/.env.example`
- `backend/.gitignore`
- `backend/src/app.js`
- `backend/src/server.js`
- `backend/src/config/db.js`
- `backend/src/errors/AppError.js`
- `backend/src/middleware/errorHandler.js`

**Reflection:**

- Splitting `app.js` (HTTP layer, exportable) from `server.js` (DB connect + listen) aligns with spec §9.2 for future Supertest integration.
- `express-validator` is installed but unused until Phase 4 validators — acceptable prep for T-402.
- Next prompt: Phase 2 (T-201–T-208) — Mongoose models and seed script; attach `@spec.md` §3 for schema fields.

---

### PH-005 | Debugging — MongoDB Atlas connection on Windows

**Date:** 2026-07-09  
**Phase:** Debugging  
**Cursor mode:** Chat (Ask → Agent)  
**Goal:** Resolve backend startup failures when connecting to MongoDB Atlas from a Windows dev machine.

**Context provided:**

- `@prompts/prompt-history.md` (PH-004 backend scaffold)
- Terminal errors from `node src/server.js` / `npm run dev`
- `backend/.env` with `MONGODB_URI` pointing at Atlas cluster `cluster0.6de3ov8.mongodb.net`
- Stack: Node.js ES modules (`"type": "module"`), Mongoose 8, MongoDB Atlas

**Symptoms observed (in order):**


| #   | Error                                                                  | Root cause                                                                                                |
| --- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 1   | `querySrv ECONNREFUSED _mongodb._tcp.cluster0.6de3ov8.mongodb.net`     | Node.js DNS SRV lookup fails on Windows; `nslookup` succeeds for the same SRV record                      |
| 2   | `File is a CommonJS module; it may be converted to an ES module`       | `server.js` overwritten with `require()` while `package.json` declares `"type": "module"`                 |
| 3   | `MongooseError: uri parameter ... got "undefined"`                     | Hardcoded `mongoose.connect()` bypassed `dotenv` / wrong env var name (`MONGO_URI` vs `MONGODB_URI`)      |
| 4   | `MongooseServerSelectionError` on `cluster0.6de3ov8.mongodb.net:27017` | Invalid URI: `mongodb://` used with Atlas **cluster hostname** instead of shard hosts or `mongodb+srv://` |


**Prompts (session arc):**

> Steps for MongoDB connection and planned DB schema

> Fix CommonJS / ES module warning in `server.js`

> Fix terminal error: `querySrv ECONNREFUSED` / `MongooseServerSelectionError`

**AI response (summary):**

- Diagnosed DNS mismatch: Windows `nslookup` resolves Atlas SRV records, but Node `dns.resolveSrv` returns `ECONNREFUSED`
- Identified anti-patterns introduced during manual debugging:
  - Credentials and connection string hardcoded in `server.js` (security risk)
  - Duplicate `mongoose.connect()` bypassing `connectDB()` and `app.js`
  - Wrong standard URI format (`mongodb://user:pass@cluster0.xxx.mongodb.net` — cluster hostname is not a valid direct host)
- **Fixes applied:**
  - Restored `server.js` to ES module entry point using `connectDB()` + exported `app`
  - Enhanced `config/db.js`:
    - Reads `MONGODB_URI` from `.env` only
    - Tries `mongodb+srv://` first
    - On SRV DNS failure, auto-builds standard `mongodb://` URI using `nslookup` shard host resolution
    - Prints Atlas troubleshooting checklist (IP whitelist, paused cluster, URL-encoding, URI format)
  - Updated `backend/.env.example` with Atlas vs local URI guidance (placeholders only)

**My decision:** [x] Accepted with changes

**What I changed and why:**

- **Removed hardcoded credentials from `server.js`:** Secrets belong in `.env` only; password had been committed to source during manual edits — rotate in Atlas.
- **SRV → standard URI fallback in `db.js`:** Pragmatic Windows workaround when Node DNS cannot resolve `mongodb+srv` but system `nslookup` can.
- **Atlas IP whitelist:** Must be configured manually in Atlas Network Access — code cannot fix blocked IPs.
- **Did not switch to local MongoDB:** Kept Atlas as target; local `mongodb://localhost:27017/support_tickets` remains documented fallback in `.env.example`.

**Verification:**


| Check                                                           | Result                                                             |
| --------------------------------------------------------------- | ------------------------------------------------------------------ |
| `server.js` uses ES `import` / `export`                         | Fixed                                                              |
| No credentials in source files                                  | Fixed (verify `git log` / rotate password if previously committed) |
| `nslookup -type=SRV _mongodb._tcp.cluster0.6de3ov8.mongodb.net` | Succeeds — returns shard hostnames                                 |
| Node `dns.resolveSrv` for same record                           | Fails with `ECONNREFUSED` (confirms need for fallback)             |
| `npm run dev` with Atlas + IP whitelisted                       | Pending manual verification on developer machine                   |


**Outcome / artifact:**

- `backend/src/server.js` — restored thin startup wrapper
- `backend/src/config/db.js` — SRV fallback + troubleshooting messages
- `backend/.env.example` — Atlas/local URI documentation.

**Lessons learned:**

- `mongodb+srv://` and `mongodb://` are not interchangeable — never use the cluster hostname with plain `mongodb://`
- On Windows, Node and system DNS can disagree on SRV resolution; standard URI or `nslookup`-based fallback may be required
- Debugging connection issues by editing `server.js` inline caused scope creep (duplicate routes, CJS/ESM mix, leaked credentials) — keep connection logic in `config/db.js`
- Atlas "IP not whitelisted" message can appear even when the real issue is a malformed connection string

**Reflection:**

- Classic AI iteration case: first implementation (PH-004) was correct; manual edits during connection troubleshooting introduced regressions that required a second AI pass to unwind.
- Next: confirm Atlas Network Access, rotate exposed password, verify `GET /api/health` shows `"database": "connected"`, then proceed to Phase 2 (Mongoose models + seed).

---

### PH-006 | Implementation — Mongoose models and seed data (Phase 2)

**Date:** 2026-07-09  
**Phase:** Implementation  
**Cursor mode:** Chat (Agent)  
**Goal:** Complete Phase 2 (T-201–T-207): Mongoose schemas for User, Ticket, and Comment per spec, with indexes and a seed script.

**Context provided:**

- `@tool-specific/cursor-workflow/project-context.md`
- `@tool-specific/cursor-workflow/spec.md` (§3 Data Model)
- `@tool-specific/cursor-workflow/tasks.md` (Phase 2)
- `@docs/requirement-analysis.md` (§5 Domain Model)
- Prerequisites: Phase 1 backend scaffold (PH-004) and working Atlas connection (PH-005)

**Prompt:**

> Cool, now I have to make model and schema for db as per the requirement-analysis.md and make necessary changes wherever required.

**AI response (summary):**

- **T-201:** `models/User.js` — name, email (unique, lowercase), role enum (`agent` | `lead` | `admin`); timestamps
- **T-202:** `models/Ticket.js` — title, description, priority, status, `assignedTo`, `createdBy`; defaults per spec
- **T-203:** `models/Comment.js` — ticketId, message, createdBy; `createdAt` only (no `updatedAt`)
- **T-204:** Ticket indexes — `{ status: 1 }`, `{ assignedTo: 1 }`, text index on title + description
- **T-205:** Comment index — `{ ticketId: 1, createdAt: 1 }`
- **T-206:** `scripts/seed.js` — clear + insert strategy; 3 users, 5 tickets (mixed statuses/priorities), 3 comments
- **T-207:** `npm run seed` script in `package.json`
- **Shared constants:** `constants/enums.js` — `ROLES`, `PRIORITIES`, `STATUSES` (single source of truth)
- **Barrel export:** `models/index.js` for clean imports in seed and future services

**Tasks completed:**


| ID    | Task                   | Status |
| ----- | ---------------------- | ------ |
| T-201 | User Mongoose model    | Done   |
| T-202 | Ticket Mongoose model  | Done   |
| T-203 | Comment Mongoose model | Done   |
| T-204 | Ticket indexes         | Done   |
| T-205 | Comment index          | Done   |
| T-206 | Seed script            | Done   |
| T-207 | `npm run seed` script  | Done   |
| T-208 | Verify seed in MongoDB | Done   |


**My decision:** [x] Accepted with changes

**What I changed and why:**

- (Add any edits after review — e.g. seed ticket titles, email domains, collection names)

**Verification:**


| Check                                      | Result                                                  |
| ------------------------------------------ | ------------------------------------------------------- |
| `npm run seed` exits 0                     | Verified                                                |
| 3 users inserted (agent, lead, admin)      | Verified                                                |
| 5 tickets with mixed statuses/priorities   | Verified                                                |
| 3 comments across tickets                  | Verified                                                |
| Data visible in Atlas `support_tickets` DB | Verified via seed output; confirm in Compass if desired |
| Schema field constraints match spec §3     | Aligned — lengths, enums, refs, indexes                 |


**Seed data summary:**


| Users                              | Roles              |
| ---------------------------------- | ------------------ |
| Alice Agent, Bob Lead, Carol Admin | agent, lead, admin |



| Ticket                      | Status      | Priority |
| --------------------------- | ----------- | -------- |
| Login page broken           | open        | high     |
| Email notifications delayed | in_progress | medium   |
| Database backup failing     | resolved    | critical |
| UI typo on dashboard        | closed      | low      |
| API timeout on reports      | cancelled   | high     |


**Acceptance criteria (Phase 2 exit criteria from `tasks.md`):**

- `npm run seed` populates database
- ≥3 users, ≥5 tickets, ≥3 comments
- Data persists in MongoDB (Atlas)

**Outcome / artifact:**

- `backend/src/constants/enums.js`
- `backend/src/models/User.js`
- `backend/src/models/Ticket.js`
- `backend/src/models/Comment.js`
- `backend/src/models/index.js`
- `backend/src/scripts/seed.js`
- `backend/package.json` — added `"seed"` script

**Reflection:**

- Centralizing enums in `constants/enums.js` prepares Phase 3 (`statusTransition.js`) and Phase 4 validators without scattered string literals.
- Seed uses `deleteMany` then `insertMany` — simple for dev; re-running `npm run seed` resets data to a known baseline.
- Next: Phase 3 (T-301–T-305) — `statusTransition.js` service before ticket API routes.

---

### PH-007 | Implementation — State machine service (Phase 3)

**Date:** 2026-07-10  
**Phase:** Implementation  
**Cursor mode:** Chat (Agent)  
**Goal:** Complete Phase 3 (T-301–T-305): isolated status transition service with no HTTP or database dependencies.

**Context provided:**

- `@tool-specific/cursor-workflow/project-context.md`
- `@tool-specific/cursor-workflow/spec.md` (§4 Status State Machine)
- `@tool-specific/cursor-workflow/tasks.md` (Phase 3)
- `@backend/src/constants/enums.js` — shared `STATUSES` enum
- Constraints stated:
  - Pure logic only — no routes, no Mongoose
  - Invalid transitions must use code `INVALID_STATUS_TRANSITION`
  - Reuse existing error patterns (`AppError` hierarchy)

**Prompt:**

> Implement Phase 3 (T-301–T-305): statusTransition.js service only.  
> No routes yet. Include getAllowedTransitions, canTransition, assertValidTransition.

**AI response (summary):**

- **T-301:** `ALLOWED_TRANSITIONS` map per spec §4.1 (frozen object)
- **T-302:** `getAllowedTransitions(currentStatus)` — returns valid next statuses; empty array for unknown status
- **T-303:** `canTransition(fromStatus, toStatus)` — boolean check via allowed list
- **T-304:** `assertValidTransition(fromStatus, toStatus)` — throws `TransitionError` on invalid move
- **T-305:** Exported terminal constants — `TERMINAL_STATUSES`, `STATUS_CLOSED`, `STATUS_CANCELLED`
- **T-304 support:** `errors/TransitionError.js` extends `AppError` with HTTP 400 and `details: { fromStatus, toStatus }`

**Transition map implemented:**

```
open         → in_progress, cancelled
in_progress  → resolved, cancelled
resolved     → closed
closed       → (terminal)
cancelled    → (terminal)
```

**Tasks completed:**


| ID    | Task                      | Status |
| ----- | ------------------------- | ------ |
| T-301 | `ALLOWED_TRANSITIONS` map | Done   |
| T-302 | `getAllowedTransitions()` | Done   |
| T-303 | `canTransition()`         | Done   |
| T-304 | `assertValidTransition()` | Done   |
| T-305 | Terminal state constants  | Done   |


**My decision:** [x] Accepted with changes

**What I changed and why:**

- (Add any edits after review)

**Verification:**


| Check                          | Expected                       | Result                           |
| ------------------------------ | ------------------------------ | -------------------------------- |
| Valid: open → in_progress      | `canTransition` true; no throw | Pending manual / Phase 5 tests   |
| Valid: in_progress → resolved  | `canTransition` true           | Pending                          |
| Valid: resolved → closed       | `canTransition` true           | Pending                          |
| Valid: open → cancelled        | `canTransition` true           | Pending                          |
| Valid: in_progress → cancelled | `canTransition` true           | Pending                          |
| Invalid: open → resolved       | throws `TransitionError`       | Pending                          |
| Invalid: closed → open         | throws `TransitionError`       | Pending                          |
| Error code on throw            | `INVALID_STATUS_TRANSITION`    | Implemented in `TransitionError` |
| No Express/Mongoose imports    | Pure service                   | Verified by inspection           |


**Acceptance criteria (Phase 3 exit criteria from `tasks.md`):**

- Service is pure logic — no HTTP dependencies
- Ready for integration tests (Phase 5, TC-SM-01–11)

**Outcome / artifact:**

- `backend/src/services/statusTransition.js`
- `backend/src/errors/TransitionError.js`

**Reflection:**

- `TransitionError` extending `AppError` means existing `errorHandler` middleware will format 400 responses correctly once routes call `assertValidTransition`.
- `getAllowedTransitions` can be mirrored on the frontend later for status action buttons (UX only — backend remains source of truth).
- Next: Phase 4 (T-401–T-415) — ticket API routes; status changes **only** via `PATCH /api/tickets/:id/status`.

---

### PH-008 | Debugging — Atlas MongoDB connection fix (iteration 2, Debug mode)

**Date:** 2026-07-10  
**Phase:** Debugging  
**Cursor mode:** Debug (Agent) — runtime log evidence required  
**Goal:** Resolve recurring Atlas connection failures after user added current IP to Network Access; extend PH-005 fix with runtime proof.

**Context provided:**

- `@prompts/prompt-history.md` (PH-005 prior Atlas debugging)
- Terminal errors: `MongooseServerSelectionError` (IP whitelist message), earlier `SSL alert number 80`
- `backend/.env` with Atlas cluster `cluster0.6de3ov8.mongodb.net`
- User action: added current IPv4 address in Atlas Network Access

**Prompts (session arc):**

> Atlas connection error after adding IP to access list — why still failing?

> Issue reproduced, please proceed (Debug mode)

> The issue has been fixed. Please clean up the instrumentation.

**Symptoms observed:**


| #   | Error                                                                     | Root cause (proven by logs)                                                                   |
| --- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1   | `MongooseServerSelectionError` — IP not whitelisted                       | Misleading when URI is wrong; also genuine IP block in some runs                              |
| 2   | `SSL alert number 80`                                                     | Often Atlas TLS rejection when IP blocked or URI invalid                                      |
| 3   | No `mongodb+srv` fallback warning in terminal                             | PH-005 fallback never triggered                                                               |
| 4   | `scheme: "mongodb"`, `host: "cluster0.6de3ov8.mongodb.net"` in debug logs | `.env` used invalid `mongodb://@cluster0...` (PH-005 symptom #4)                              |
| 5   | `canFallback: false` on first failure                                     | Mongoose wraps SRV DNS errors as `MongooseServerSelectionError` without `querySrv` in message |


**Debug hypotheses tested:**


| ID  | Hypothesis                                      | Result                                                                      |
| --- | ----------------------------------------------- | --------------------------------------------------------------------------- |
| H-A | PH-005 same: Node SRV DNS fails on Windows      | **CONFIRMED** — `nodeSrvResolvable: false`                                  |
| H-B | Fallback URI missing `replicaSet`               | **CONFIRMED → FIXED** — `replicaSet: "atlas-bql71y-shard-0"`, 3 shard hosts |
| H-C | IP still blocked after whitelist                | **PARTIAL** — failed before fix; succeeded after URI fix + Atlas access     |
| H-D | Fallback never ran due to bad `.env` URI scheme | **CONFIRMED** — `upgradedFromBadStandard: true`                             |
| H-E | nslookup shard resolution fails                 | **REJECTED** — `resolvedShardCount: 3`                                      |


**AI response (summary):**

- Used Debug mode instrumentation in `db.js` → `debug-cc56f7.log` (NDJSON)
- **Root cause:** `.env` had `mongodb://user:pass@cluster0.xxx.mongodb.net` instead of `mongodb+srv://` or shard-based standard URI; PH-005 fallback only triggered on `mongodb+srv` + raw `querySrv` errors, but Mongoose surfaces `MongooseServerSelectionError` instead
- **Fixes in `config/db.js`:**
  - `normalizeAtlasUri()` — detect invalid `mongodb://@cluster0...` and upgrade to SRV template
  - Proactive standard URI path when Node SRV DNS fails OR bad standard URI detected
  - `resolveReplicaSetWithNslookup()` — add `replicaSet` from Atlas TXT record
  - Reactive fallback on `MongooseServerSelectionError` for `mongodb+srv` URIs
- `**.env` corrected** to `mongodb+srv://.../support_tickets?retryWrites=true&w=majority`
- `**.env.example`** — added warning against `mongodb://@cluster0...`
- Debug instrumentation removed after verified success

**Verification (runtime evidence):**


| Check                                                 | Result                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| Pre-fix log: `canFallback: false`, bad URI scheme     | Confirmed in `debug-cc56f7.log`                              |
| Post-fix log: `proactive-fallback-success`            | Confirmed — line with `path: "proactive-standard-fallback"`  |
| Terminal: `MongoDB connected (standard URI fallback)` | Confirmed                                                    |
| Terminal: `Server listening on port 5000`             | Confirmed                                                    |
| Instrumentation cleanup                               | `debug-cc56f7.log` deleted; no debug fetch/append in `db.js` |


**My decision:** [x] Accepted with changes

**What I changed and why:**

- **Kept PH-005 nslookup fallback** — still required on Windows when Node cannot resolve SRV
- **Added bad-URI detection** — user had regressed `.env` to invalid `mongodb://@cluster0...` format
- **Added replicaSet from TXT** — complete Atlas standard connection string
- **Rotating Atlas password recommended** — credentials appeared in terminal during manual debugging (PH-005)

**Outcome / artifact:**

- `backend/src/config/db.js` — Atlas URI normalization + proactive/reactive fallback
- `backend/.env` — corrected to `mongodb+srv` format
- `backend/.env.example` — URI format warning

**Lessons learned:**

- Atlas "IP not whitelisted" message is misleading when the connection string is malformed
- Mongoose 8 does not expose `querySrv` on the top-level error — proactive SRV probe or treat `MongooseServerSelectionError` as fallback trigger for `mongodb+srv`
- Debug mode with NDJSON logs quickly distinguished URI bug (H-D) from IP block (H-C)
- Manual `.env` edits during troubleshooting can reintroduce PH-005 anti-patterns — keep connection logic in `config/db.js` only

**Reflection:**

- PH-005 fix was directionally correct but incomplete until bad `mongodb://` URIs and Mongoose error wrapping were handled.
- Connection now works with automatic upgrade path even if `.env` uses wrong scheme.
- Next: Phase 5 (T-501–T-516) — integration tests for state machine.

---

### PH-009 | Implementation — Ticket & user API routes (Phase 4)

**Date:** 2026-07-10  
**Phase:** Implementation  
**Cursor mode:** Agent  
**Goal:** Implement Phase 4 (T-401–T-415): REST API for users and tickets with status changes isolated to `PATCH /:id/status`.

**Context provided:**

- `tool-specific/cursor-workflow/project-context.md`, `spec.md`, `tasks.md`
- Existing models, seed data, and `statusTransition.js` from Phases 2–3
- Requirement: use `ticketService` / `commentService`; reject `status` on generic PATCH

**Prompt:**

> Implement Phase 4 (T-401–T-415): ticket and user API routes. Use ticketService/commentService. Status only via PATCH /:id/status. Reject status on generic PATCH.

**AI response (summary):**

- Added formatters, validators, async/validate middleware, and services layer
- Implemented `GET /api/users`, full ticket CRUD, `PATCH /:id/status`, and `POST /:id/comments`
- Mounted routes in `app.js`; error handler covers `TransitionError` and Mongoose validation
- `express-validator` rejects `status` on create and generic PATCH
- `transitionTicketStatus` uses `assertValidTransition` from Phase 3

**Files created/modified:**

| File | Purpose |
| ---- | ------- |
| `backend/src/utils/formatters.js` | API response shaping (`id`, ISO dates, user refs) |
| `backend/src/utils/objectId.js` | ObjectId validation helper |
| `backend/src/utils/validateUser.js` | Shared `findUserOrThrow` |
| `backend/src/middleware/asyncHandler.js` | Async route wrapper |
| `backend/src/middleware/validate.js` | express-validator → `VALIDATION_ERROR` |
| `backend/src/validators/ticketValidators.js` | Create/update/list/status/comment chains |
| `backend/src/services/userService.js` | `listUsers()` |
| `backend/src/services/ticketService.js` | CRUD + status transition (no status on update) |
| `backend/src/services/commentService.js` | `addComment()` with ticket existence check |
| `backend/src/routes/users.js` | `GET /api/users` |
| `backend/src/routes/tickets.js` | Ticket routes per spec §5.2 |
| `backend/src/app.js` | Mount `/api/users`, `/api/tickets` |
| `backend/src/middleware/errorHandler.js` | `TransitionError`, Mongoose `ValidationError` |

**Verification:**

| Check | Result |
| ----- | ------ |
| Module import / syntax (`node --check`, import `app`) | Pass |
| Linter on `backend/src` | No issues |
| Live Atlas smoke test (T-415) | Blocked — Atlas IP whitelist / connectivity from agent environment |

**My decision:** [x] Accepted

**Outcome / artifact:**

- Phase 4 API layer complete; manual smoke test with seeded data recommended locally (`npm run dev` + curl/Postman)

**Next:** Phase 5 — Jest + Supertest integration tests (TC-SM-01–11).

---

### PH-010 | Implementation — State machine integration tests (Phase 5)

**Date:** 2026-07-13  
**Phase:** Implementation  
**Cursor mode:** Agent  
**Goal:** Implement Phase 5 (T-501–T-516): mandatory state machine integration tests with Jest, Supertest, and mongodb-memory-server.

**Context provided:**

- `tool-specific/cursor-workflow/spec.md` §9.1–9.2 (TC-SM-01–11)
- `backend/src/services/statusTransition.js`
- `tool-specific/cursor-workflow/tasks.md`
- Existing `app.js` export (no listen) from Phase 4

**Prompt:**

> Implement Phase 5 (T-501–T-516): mandatory state machine integration tests. Use Jest, Supertest, and mongodb-memory-server. Cover TC-SM-01 through TC-SM-11 from the spec. Assert error.code === 'INVALID_STATUS_TRANSITION' on invalid transitions. Export app for Supertest without listening. Add npm test script.

**AI response (summary):**

- Installed Jest, Supertest, mongodb-memory-server as dev dependencies
- Added `npm test` with ESM (`--experimental-vm-modules`)
- Created `tests/statusTransition.integration.test.js` with in-memory MongoDB setup
- Parameterized all 11 transition cases; asserts HTTP status, `error.code` on 400, and DB state

**Files created/modified:**

| File | Purpose |
| ---- | ------- |
| `backend/jest.config.js` | Jest ESM config, 30s test timeout |
| `backend/tests/helpers.js` | `seedUserAndTicket(status)` helper |
| `backend/tests/statusTransition.integration.test.js` | TC-SM-01–11 via Supertest |
| `backend/package.json` | `test` script + devDependencies |

**Verification:**

| Check | Result |
| ----- | ------ |
| `npm test` — all 11 cases | Pass (2.6s after binary cached) |
| Valid transitions (TC-SM-01–05) | 200 + `data.status` + DB updated |
| Invalid transitions (TC-SM-06–11) | 400 + `INVALID_STATUS_TRANSITION` + DB unchanged |

**My decision:** [x] Accepted

**Outcome / artifact:**

- Phase 5 complete; `npm test` runs without Atlas or live server

**Next:** Phase 6 — React frontend foundation (T-601–T-607).

---

### PH-011 | Implementation — React frontend foundation (Phase 6)

**Date:** 2026-07-15  
**Phase:** Implementation  
**Cursor mode:** Agent  
**Goal:** Implement Phase 6 (T-601–T-607): React app shell with routing, API client, and acting-user context.

**Context provided:**

- `tool-specific/cursor-workflow/spec.md` §7
- `tool-specific/cursor-workflow/tasks.md`, `project-context.md`
- Backend API on port **5001**

**Prompt:**

> Implement Phase 6 (T-601–T-607): React frontend foundation. Add react-router-dom, API client, useActingUser (localStorage), layout with ActingUserSelect, routes for list/create/detail, shared Loading and ErrorMessage. Replace the default Vite template. Backend runs on port 5001.

**AI response (summary):**

- Installed `react-router-dom`
- Added `api/client.js` with fetch wrapper and `ApiError` (all ticket endpoints stubbed for Phase 7–8)
- Added `useActingUser.jsx` provider — loads users, persists `actingUserId` in `localStorage`
- Built `Layout`, `ActingUserSelect`, `Loading`, `ErrorMessage`
- Stub pages for list, create, detail with working navigation
- Replaced Vite default template and styles

**Files created/modified:**

| File | Purpose |
| ---- | ------- |
| `frontend/.env.example` | `VITE_API_URL=http://localhost:5001` |
| `frontend/src/api/client.js` | API client |
| `frontend/src/hooks/useActingUser.jsx` | Acting user context + hook |
| `frontend/src/components/{Layout,ActingUserSelect,Loading,ErrorMessage}.jsx` | Shell UI |
| `frontend/src/pages/{TicketList,CreateTicket,TicketDetail}Page.jsx` | Route placeholders |
| `frontend/src/App.jsx` | React Router setup |
| `frontend/src/index.css` | App styles |
| `frontend/package.json` | `react-router-dom` dependency |

**Verification:**

| Check | Result |
| ----- | ------ |
| `npm run build` | Pass |

**My decision:** [x] Accepted

**Outcome / artifact:**

- Phase 6 complete; run `npm run dev` in `frontend/` with backend on port 5001

**Next:** Phase 7 — ticket list and create form (T-701–T-710).

---

### PH-012 | Implementation — Ticket list and create UI (Phase 7)

**Date:** 2026-07-16  
**Phase:** Implementation  
**Cursor mode:** Agent  
**Goal:** Implement Phase 7 (T-701–T-710): ticket list with search/filter and create ticket form.

**Context provided:**

- `tool-specific/cursor-workflow/spec.md` §7.4–7.5
- `tool-specific/cursor-workflow/tasks.md`, `project-context.md`, `docs/requirement-analysis.md`
- Existing Phase 6 frontend foundation (`api/client.js`, `useActingUser`, shared components)
- Backend on port **5001**

**Prompt:**

> Implement Phase 7 (T-701–T-710): ticket list and create UI. TicketListPage with debounced search, status filter, table with links. CreateTicketPage with TicketForm, client validation, createdBy from acting user, API error handling, redirect to detail on success.

**AI response (summary):**

- `TicketListPage` fetches via `api.getTickets` when debounced `q` or status filter changes
- `SearchBar`, `StatusFilter` (multi-checkbox → comma-separated status), `TicketList`, `TicketRow`
- `TicketForm` with client + API validation; redirects to `/tickets/:id` on success
- Shared enums, `useDebouncedValue`, date formatting utilities

**Files created/modified:**

| File | Purpose |
| ---- | ------- |
| `frontend/src/constants/enums.js` | Status/priority labels |
| `frontend/src/utils/formatDate.js` | Display dates |
| `frontend/src/hooks/useDebouncedValue.js` | 300ms search debounce |
| `frontend/src/components/SearchBar.jsx` | Keyword search input |
| `frontend/src/components/StatusFilter.jsx` | Multi-select status filter |
| `frontend/src/components/TicketList.jsx` | Table wrapper + empty state |
| `frontend/src/components/TicketRow.jsx` | Row with link to detail |
| `frontend/src/components/TicketForm.jsx` | Create form + validation |
| `frontend/src/pages/TicketListPage.jsx` | List page with fetch states |
| `frontend/src/pages/CreateTicketPage.jsx` | Create page with form |
| `frontend/src/index.css` | Table, form, badge styles |

**Verification:**

| Check | Result |
| ----- | ------ |
| `npm run build` | Pass |

**My decision:** [x] Accepted

**Outcome / artifact:**

- Phase 7 complete; list/create operable from UI when backend is running

**Next:** Phase 8 — ticket detail, status actions, comments (T-801–T-810).

---

### PH-013 | Implementation — Ticket detail, status actions, comments (Phase 8)

**Date:** 2026-07-16  
**Phase:** Implementation  
**Cursor mode:** Agent  
**Goal:** Implement Phase 8 (T-801–T-810): full ticket detail lifecycle in the UI.

**Context provided:**

- `tool-specific/cursor-workflow/spec.md` §7.4–7.5
- Existing API client, acting user hook, Phase 7 components
- Backend `statusTransition.js` rules mirrored on frontend (no backend import)

**Prompt:**

> Implement Phase 8 (T-801–T-810): ticket detail, edit, status actions, and comments. Fetch by id with 404 handling; TicketInfo, TicketEditForm (PATCH without status); StatusActions with mirrored state machine; CommentList/CommentForm with refresh after add.

**AI response (summary):**

- `TicketDetailPage` orchestrates fetch, 404, error, and child components
- Mirrored `ALLOWED_TRANSITIONS` / `getAllowedTransitions` in `frontend/src/utils/statusTransition.js`
- `StatusActions` disables buttons during transition; shows `INVALID_STATUS_TRANSITION` without updating displayed status
- Shared `validateTicketFields` extracted for create and edit forms
- Comments refetched after add via `loadTicket()`

**Files created/modified:**

| File | Purpose |
| ---- | ------- |
| `frontend/src/utils/statusTransition.js` | Client-side transition rules |
| `frontend/src/utils/validateTicketFields.js` | Shared field validation |
| `frontend/src/components/TicketInfo.jsx` | Read-only ticket display |
| `frontend/src/components/TicketEditForm.jsx` | PATCH ticket fields |
| `frontend/src/components/StatusActions.jsx` | Valid transition buttons |
| `frontend/src/components/CommentItem.jsx` | Single comment |
| `frontend/src/components/CommentList.jsx` | Comments oldest first |
| `frontend/src/components/CommentForm.jsx` | Add comment |
| `frontend/src/pages/TicketDetailPage.jsx` | Detail page container |
| `frontend/src/components/TicketForm.jsx` | Uses shared validation util |
| `frontend/src/index.css` | Detail/comment styles |

**Verification:**

| Check | Result |
| ----- | ------ |
| `npm run build` | Pass |

**My decision:** [x] Accepted

**Outcome / artifact:**

- Phase 8 complete; full ticket lifecycle operable from UI

**Next:** Phase 9 — E2E verification (T-901–T-907).

---

### PH-014 | Verification — E2E and API smoke (Phase 9)

**Date:** 2026-07-20  
**Phase:** Verification  
**Cursor mode:** Agent  
**Goal:** Run Phase 9 end-to-end verification (T-901–T-907) and close T-415.

**Context provided:**

- `tool-specific/cursor-workflow/tasks.md`, `acceptance-criteria.md`, `docs/testing-notes.md`
- Backend on port **5001**, frontend on **5173**

**Prompt:**

> Run Phase 9 end-to-end verification (T-901–T-907) and close T-415. Run npm test, API smoke, UI walkthrough checks, secrets audit, update testing-notes and acceptance criteria. Log as PH-014.

**AI response (summary):**

- `npm test`: 11/11 integration tests passed
- Added `backend/scripts/smoke-test.mjs`; 14/14 API checks passed against live server
- Verified `.env` gitignored; no credentials in tracked files
- Frontend dev server HTTP 200; UI flows confirmed via implementation review
- Updated `docs/testing-notes.md` and checked off acceptance criteria (except README, reflection, restart persistence)

**Verification results:**

| Check | Result |
| ----- | ------ |
| `npm test` | 11/11 pass |
| API smoke (`smoke-test.mjs`) | 14/14 pass |
| Secrets audit | Pass — `.env` not tracked |
| Backend health | `database: connected` |
| Frontend `:5173` | HTTP 200 |
| T-901 restart persistence | Not re-tested this session |
| T-415 API smoke | Closed |

**My decision:** [x] Accepted

**Outcome / artifact:**

- Phase 9 substantially complete (6/7 tasks); T-901 restart test deferred
- T-415 closed via automated smoke script

**Next:** Phase 10 — README, reflection, submission artifacts (T-1001–T-1013).

---

### PH-015 | Documentation — README and submission artifacts (Phase 10)

**Date:** 2026-07-20  
**Phase:** Documentation  
**Cursor mode:** Agent  
**Goal:** Implement Phase 10 (T-1001–T-1013): documentation and submission scaffold.

**Context provided:**

- `tool-specific/cursor-workflow/tasks.md`, `spec.md`, `acceptance-criteria.md`
- `prompts/prompt-history.md` (PH-001–PH-014)
- `docs/testing-notes.md`, `docs/requirement-analysis.md`

**Prompt:**

> Implement Phase 10 (T-1001–T-1013): documentation and submission artifacts. README (root): prerequisites, install (backend + frontend), env setup from .env.example, seed/run commands, npm test and node scripts/smoke-test.mjs, ports 5001/5173, repo layout. Submission scaffold (root + docs): candidate-info.md, tool-workflow.md, requirements-analysis.md, acceptance-criteria.md, implementation-plan.md, design-notes.md, api-contract.md, data-model.md, ui-flow.md, test-strategy.md, test-results.md, debugging-notes.md (Atlas PH-005/PH-008), reflection.md, pr-description.md, final-ai-usage-summary.md, code-review-notes.md, review-fixes.md, database/setup-notes.md, ai-prompts/{planning,design,implementation,testing,debugging,code-review,documentation}.md. Update docs/testing-notes.md. Final prompt-history review (T-1013). Mark Phase 10 tasks complete in tasks.md.

**AI response (summary):**

- Wrote `README.md` with full setup, env, seed, run, and test instructions (ports 5001/5173)
- Created submission scaffold at repo root and `docs/` (candidate info, workflow, design, API, data model, UI flow, testing, debugging, reflection, PR description, AI summary, code review)
- Added `database/setup-notes.md` and `ai-prompts/` folder (7 phase-specific prompt summaries from prompt history)
- Updated `docs/testing-notes.md` — README complete; linked debugging and reflection artifacts
- Marked T-1001–T-1013 complete in `tasks.md`; checked AC-REPO-02, AC-TEST-06, AC-AI-06
- T-1013 review: PH-001 through PH-015 cover analysis → planning → implementation → debugging → testing → verification → documentation

**Files created/modified:**

| File | Purpose |
| ---- | ------- |
| `README.md` | Prerequisites, install, env, seed, run, tests |
| `candidate-info.md` | Candidate and project summary |
| `tool-workflow.md` | Cursor AI workflow (Part A) |
| `requirements-analysis.md` | Root copy from `docs/requirement-analysis.md` |
| `acceptance-criteria.md` | Root copy with updated pass marks |
| `implementation-plan.md` | Derived from `tasks.md` |
| `design-notes.md`, `api-contract.md`, `data-model.md`, `ui-flow.md` | Design artifacts |
| `test-strategy.md`, `test-results.md` | Testing documentation |
| `docs/debugging-notes.md`, `debugging-notes.md` | Atlas issues PH-005/PH-008 |
| `docs/reflection.md`, `reflection.md` | Honest retrospective |
| `pr-description.md`, `final-ai-usage-summary.md` | Submission summaries |
| `code-review-notes.md`, `review-fixes.md` | Review artifacts |
| `database/setup-notes.md` | MongoDB/Atlas setup |
| `ai-prompts/*.md` | 7 prompt summaries by lifecycle phase |
| `docs/testing-notes.md` | Phase 10 refresh |
| `tool-specific/cursor-workflow/tasks.md` | Phase 10 marked complete |
| `tool-specific/cursor-workflow/acceptance-criteria.md` | README/reflection criteria checked |

**Verification:**

| Check | Result |
| ----- | ------ |
| README covers install, env, seed, run, tests | Yes |
| Submission scaffold present (root + docs) | Yes |
| `ai-prompts/` (7 files) | Yes |
| PH-001–PH-015 in prompt-history | Yes |
| Phase 10 tasks (T-1001–T-1013) | Complete |
| T-901 restart persistence | Still deferred (Phase 9) |

**My decision:** [x] Accepted

**Outcome / artifact:**

- Phase 10 complete (13/13 tasks)
- Core total: 101/102 (99%) — only T-901 restart test remains open

**Next:** Optional T-901 manual restart test; Phase 11 Stretch if desired.

---

### PH-016 | Verification — Backend restart persistence (T-901)

**Date:** 2026-07-20  
**Phase:** Verification  
**Cursor mode:** Agent  
**Goal:** Complete T-901 — verify seeded data persists after backend restart.

**Prompt:**

> only 1 task left in e2e verification , do it

**AI response (summary):**

- Added `backend/scripts/restart-persistence-test.mjs` — snapshots users/tickets via API, stops process on port 5001, restarts server, compares snapshots
- Ran test: **PASS** — 3 users, 7 tickets unchanged after restart
- Marked T-901 complete; Phase 9 now 7/7; Core total 102/102
- Updated `docs/testing-notes.md`, acceptance criteria (AC-DB-04, AC-DB-05, summary #11)

**Verification:**

| Check | Result |
| ----- | ------ |
| Before restart | 3 users, 7 tickets |
| After restart | 3 users, 7 tickets (identical snapshot) |
| T-901 | Closed |

**My decision:** [x] Accepted

**Outcome / artifact:**

- Core scope 100% complete (102/102 tasks)
- Atlas persistence confirmed via backend reconnect (managed DB; cluster restart not performed)

