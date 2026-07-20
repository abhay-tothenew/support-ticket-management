# Test Strategy

## Test Scope

| Layer | In scope (Core) | Out of scope |
| ----- | --------------- | ------------ |
| State machine API | Mandatory — TC-SM-01–11 | — |
| API smoke | All endpoints | — |
| UI E2E | Manual walkthrough | Automated browser tests |
| Unit tests | — | Stretch |
| Load/performance | — | — |

## Unit Tests

Not implemented in Core. Business logic concentrated in `statusTransition.js` covered by integration tests.

## Component Tests

Not implemented. React components verified via manual E2E and build (`npm run build`).

## API / Integration Tests

**File:** `backend/tests/statusTransition.integration.test.js`  
**Tools:** Jest, Supertest, mongodb-memory-server  
**Database:** In-memory per suite; `dropDatabase()` before each case

**Coverage:** All 5 valid and 6 invalid status transitions via `PATCH /api/tickets/:id/status`

```bash
cd backend && npm test
```

## API Smoke Test

**File:** `backend/scripts/smoke-test.mjs`  
**Target:** Live server + Atlas/local MongoDB

```bash
cd backend && node scripts/smoke-test.mjs
```

14 checks: health, CRUD, search, filter, status isolation, transitions, comments, 404.

## Edge Case Tests

| Case | How tested |
| ---- | ---------- |
| Invalid transition | TC-SM-06–11 |
| Status on generic PATCH | Smoke test |
| Empty search results | Smoke test |
| 404 ticket | Smoke test + UI `TicketDetailPage` |
| Terminal states | TC-SM-10, TC-SM-11 + UI `StatusActions` |

## Tests Not Covered (and why)

| Area | Reason |
| ---- | ------ |
| Auth / JWT | Stretch scope |
| User CRUD | Stretch scope |
| Browser automation (Cypress/Playwright) | Time; manual E2E sufficient for Core |
| Backend restart persistence | `restart-persistence-test.mjs` — T-901 pass |
| Load testing | Out of Core scope |

## Related

- Results: `test-results.md`
- Notes: `docs/testing-notes.md`
