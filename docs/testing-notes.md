# Testing Notes — Support Ticket Management System

**Last updated:** 2026-07-20  
**Stack:** Jest · Supertest · mongodb-memory-server · Express API · React (Vite)

This document records what was tested, how it was run, and the results.

---

## Summary

| Category | Status | Notes |
| -------- | ------ | ----- |
| State machine integration tests (TC-SM-01–11) | **Pass** | 11/11 — `npm test` |
| Manual API smoke test (T-415) | **Pass** | 14/14 — `node scripts/smoke-test.mjs` |
| End-to-end UI walkthrough (Phase 9) | **Partial** | Dev servers verified; flows implemented; click-through recommended for reviewer |
| Backend restart persistence (T-901) | **Pass** | 3 users, 7 tickets unchanged after backend restart |
| Secrets in repo (T-907) | **Pass** | `.env` gitignored; no credentials in tracked files |

---

## Automated Tests

### State machine integration tests (TC-SM-01–11)

**File:** `backend/tests/statusTransition.integration.test.js`

```bash
cd backend
npm test
```

**Result (2026-07-20):** 11 passed, 0 failed (~3.4s)

```
Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
```

Covers AC-SM-OK-01–05, AC-SM-FAIL-01–06, AC-SM-UX-01, AC-SM-UX-02, AC-TEST-01–05.

---

## API Smoke Test (T-415)

**Script:** `backend/scripts/smoke-test.mjs`  
**Target:** `http://localhost:5001`  
**Prerequisites:** `npm run seed`, backend running with valid `MONGODB_URI`

```bash
cd backend
node scripts/smoke-test.mjs
```

**Result (2026-07-20):** 14/14 passed

| Check | Result |
| ----- | ------ |
| `GET /api/health` | 200, `database: connected` |
| `GET /api/users` | 200, ≥3 users |
| `GET /api/tickets` | 200, seeded tickets |
| `GET /api/tickets?q=login` | 200 |
| `GET /api/tickets?status=open` | 200 |
| Empty search `?q=zzznomatchzzz` | 200, empty array |
| `GET /api/tickets/:id` | 200 with `comments` array |
| `PATCH /api/tickets/:id` with `{ status }` | 400 `VALIDATION_ERROR` |
| Valid status transition | 200 |
| Invalid status transition | 400 `INVALID_STATUS_TRANSITION` |
| `POST /api/tickets` | 201 |
| `PATCH /api/tickets/:id` (title only) | 200, status unchanged |
| `POST /api/tickets/:id/comments` | 201 |
| `GET` invalid ticket id | 404 |

---

## End-to-End Verification (Phase 9)

**Environment:** Windows · backend `:5001` · frontend `:5173`

### T-901 — Data persistence

**Script:** `backend/scripts/restart-persistence-test.mjs`

```bash
cd backend
node scripts/restart-persistence-test.mjs
```

**Procedure:** Snapshot users/tickets via API → stop process on port 5001 → start `node src/server.js` → re-fetch and compare.

**Result (2026-07-20):** **PASS**

| Check | Before | After |
| ----- | ------ | ----- |
| Users | 3 | 3 |
| Tickets | 7 | 7 |
| Snapshot match | — | Identical IDs, titles, statuses |

MongoDB is **Atlas** (managed cloud). Data lives in the cluster, not the Node process. Backend restart forces a fresh Mongoose connection to Atlas; unchanged API responses confirm database persistence. A separate Atlas cluster restart was not performed (not required for local dev verification).

### T-902 — UI walkthrough (implementation + server check)

| Step | Status | Evidence |
| ---- | ------ | -------- |
| Acting user in header (`localStorage`) | Implemented | `useActingUser.jsx` |
| Create ticket → detail redirect | Implemented | `TicketForm.jsx` → `navigate(/tickets/:id)` |
| List tickets from API | Implemented | `TicketListPage.jsx` |
| Search (debounced `q`) | Implemented | `SearchBar` + `useDebouncedValue` |
| Status filter | Implemented | `StatusFilter` → comma-separated `status` |
| Empty search results | API verified | smoke test empty query |
| Detail: view, edit, comment, status | Implemented | Phase 8 components |
| Frontend dev server | Running | HTTP 200 on `http://localhost:5173` |

**Recommendation:** Perform one manual click-through before submission sign-off.

### T-903 — Invalid transition UX

- **API:** invalid transition returns `INVALID_STATUS_TRANSITION` (smoke test).
- **UI:** `StatusActions` only renders `getAllowedTransitions(currentStatus)`; errors shown via `ErrorMessage`; parent state updates only on successful `onStatusUpdated` (status unchanged on failure).

### T-904 / T-905 / T-906 — Search and filter

- API smoke: search and status filter return 200; empty search returns `[]`.
- UI sends `q` and `status` query params to backend (not client-only filtering).

### T-907 — No secrets in repo

```bash
git check-ignore backend/.env frontend/.env   # both ignored
git ls-files | grep '\.env$'                  # no output
```

No hardcoded Atlas credentials in tracked source files (only placeholders in `.env.example` and documentation examples).

---

## Acceptance Criteria Status (Phase 9)

| Area | Verified in this session |
| ---- | ------------------------ |
| State machine (automated) | Yes — 11/11 |
| API endpoints (smoke) | Yes — 14/14 |
| Status isolation on PATCH | Yes |
| Secrets not committed | Yes |
| README setup docs | Yes — `README.md` (Phase 10, PH-015) |
| DB restart persistence | Yes — T-901 automated script |
| Full UI click-through | Partial — code + servers verified |

---

## Known Issues

| Issue | Impact | Workaround |
| ----- | ------ | ---------- |
| First `npm test` may timeout while Mongo binary downloads | Hook failure on cold start | Re-run; `beforeAll` allows 120s |
| Jest ESM `ExperimentalWarning` | Console noise only | Expected with `"type": "module"` |
| API smoke first run may fail if server cold-starting | Transient `fetch failed` | Re-run smoke script |

---

## Related Artifacts

- Acceptance criteria: `tool-specific/cursor-workflow/acceptance-criteria.md`
- Debugging: `docs/debugging-notes.md` (PH-005, PH-008)
- Reflection: `docs/reflection.md`
- Prompt history: `prompts/prompt-history.md` (PH-014 — E2E; PH-015 — documentation)
