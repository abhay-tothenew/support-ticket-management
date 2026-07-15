# Testing Notes — Support Ticket Management System

**Last updated:** 2026-07-14  
**Stack:** Jest · Supertest · mongodb-memory-server · Express API

This document records what was tested, how it was run, and the results. Setup commands belong in the root README; this file focuses on verification evidence.

---

## Summary

| Category | Status | Count |
| -------- | ------ | ----- |
| State machine integration tests (mandatory) | Pass | 11/11 |
| Manual API smoke test (T-415) | Pending | — |
| Frontend / E2E (Phases 7–9) | Not started | — |

---

## Automated Tests

### State machine integration tests (TC-SM-01–11)

**Spec reference:** `tool-specific/cursor-workflow/spec.md` §9.1–9.2  
**File:** `backend/tests/statusTransition.integration.test.js`  
**Helper:** `backend/tests/helpers.js` (`seedUserAndTicket`)

#### Command

```bash
cd backend
npm test
```

Runs Jest with ESM (`node --experimental-vm-modules`). No running server or Atlas connection required.

#### Tools

| Tool | Purpose |
| ---- | ------- |
| Jest | Test runner |
| Supertest | HTTP assertions against exported `app` (no `listen`) |
| mongodb-memory-server | Isolated in-memory MongoDB per suite |

#### Test database approach

- **Choice:** `mongodb-memory-server` (not Atlas, not a shared dev DB)
- **Lifecycle:** `MongoMemoryServer` started in `beforeAll`; `mongoose.connection.dropDatabase()` before each case
- **Seeding:** Each case creates one user and one ticket at the required `from` status via Mongoose (not via seed script)
- **First run:** May take up to ~2 minutes while the MongoDB binary downloads; hook timeout is 120s in `beforeAll`

#### Endpoint under test

```
PATCH /api/tickets/:id/status
Body: { "status": "<target>" }
```

#### Test cases

| ID | From | To | Expected HTTP | Assertions on success | Assertions on failure |
| -- | ---- | -- | ------------- | --------------------- | --------------------- |
| TC-SM-01 | open | in_progress | 200 | `data.status`, DB updated | — |
| TC-SM-02 | in_progress | resolved | 200 | `data.status`, DB updated | — |
| TC-SM-03 | resolved | closed | 200 | `data.status`, DB updated | — |
| TC-SM-04 | open | cancelled | 200 | `data.status`, DB updated | — |
| TC-SM-05 | in_progress | cancelled | 200 | `data.status`, DB updated | — |
| TC-SM-06 | open | resolved | 400 | — | `error.code === INVALID_STATUS_TRANSITION`, DB unchanged |
| TC-SM-07 | open | closed | 400 | — | `error.code === INVALID_STATUS_TRANSITION`, DB unchanged |
| TC-SM-08 | in_progress | open | 400 | — | `error.code === INVALID_STATUS_TRANSITION`, DB unchanged |
| TC-SM-09 | resolved | in_progress | 400 | — | `error.code === INVALID_STATUS_TRANSITION`, DB unchanged |
| TC-SM-10 | closed | open | 400 | — | `error.code === INVALID_STATUS_TRANSITION`, DB unchanged |
| TC-SM-11 | cancelled | open | 400 | — | `error.code === INVALID_STATUS_TRANSITION`, DB unchanged |

#### Results (local)

**Date:** 2026-07-14  
**Environment:** Windows, `backend/` directory  
**Outcome:** 11 passed, 0 failed (~3.5s after binary cached)

```
Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
```

#### Acceptance criteria covered

| Criterion | Status |
| --------- | ------ |
| AC-TEST-01 Integration test file exists | Met |
| AC-TEST-02 All valid transitions tested (5) | Met |
| AC-TEST-03 All invalid transitions tested (6) | Met |
| AC-TEST-04 `npm test` passes locally | Met |
| AC-TEST-05 Tests use isolated test database | Met |
| AC-SM-OK-01–05 | Met (automated) |
| AC-SM-FAIL-01–06 | Met (automated) |

---

## Manual Tests

### API smoke test (T-415)

**Status:** Pending  
**Prerequisites:** `npm run seed`, `npm run dev`, Atlas or local MongoDB connected

| Check | Command / action | Expected | Done |
| ----- | ---------------- | -------- | ---- |
| Health | `GET /api/health` | 200, `database: connected` | [ ] |
| Users | `GET /api/users` | 200, seeded users | [ ] |
| List tickets | `GET /api/tickets` | 200, seeded tickets | [ ] |
| Search | `GET /api/tickets?q=login` | Filtered results | [ ] |
| Status filter | `GET /api/tickets?status=open` | Filtered results | [ ] |
| Create ticket | `POST /api/tickets` | 201 | [ ] |
| Get detail | `GET /api/tickets/:id` | 200 with comments | [ ] |
| Update fields | `PATCH /api/tickets/:id` | 200, status unchanged | [ ] |
| Reject status on PATCH | `PATCH /api/tickets/:id` with `{ status }` | 400 `VALIDATION_ERROR` | [ ] |
| Valid transition | `PATCH /api/tickets/:id/status` | 200 | [ ] |
| Invalid transition | `PATCH /api/tickets/:id/status` | 400 `INVALID_STATUS_TRANSITION` | [ ] |
| Add comment | `POST /api/tickets/:id/comments` | 201 | [ ] |

**Notes:** _(fill in after manual run)_

---

### End-to-end walkthrough (Phase 9)

**Status:** Not started — frontend not yet implemented

Planned checks once UI exists:

- Acting user selection persisted in `localStorage`
- Create ticket → appears in list
- Search and status filter from UI
- Detail page: edit fields, add comment, status actions
- Invalid transition shows API error without updating UI state

---

## Not Tested / Out of Scope (Core)

| Area | Reason |
| ---- | ------ |
| Authentication / JWT | Stretch scope |
| User CRUD | Stretch scope |
| Unit tests for services | Optional stretch |
| CI pipeline | Optional stretch |
| Load / performance | Out of Core scope |

---

## Known Issues

| Issue | Impact | Workaround |
| ----- | ------ | ---------- |
| First `npm test` may timeout if Mongo binary download is slow | Hook failure on cold start | Re-run; `beforeAll` allows 120s |
| Jest ESM warning (`ExperimentalWarning: VM Modules`) | Console noise only | Expected with `"type": "module"` |

---

## Related Artifacts

- Spec §9: `tool-specific/cursor-workflow/spec.md`
- Acceptance criteria: `tool-specific/cursor-workflow/acceptance-criteria.md`
- Debugging log: `docs/debugging-notes.md` _(Atlas connection issues)_
- Prompt history: `prompts/prompt-history.md` (PH-010 — integration tests)
