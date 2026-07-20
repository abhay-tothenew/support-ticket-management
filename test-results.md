# Test Results

**Date:** 2026-07-20  
**Environment:** Windows · Node.js · backend port 5001

## Integration tests (`npm test`)

```
Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
Time:        ~3.4s
```

| ID | From | To | Expected | Result |
| -- | ---- | -- | -------- | ------ |
| TC-SM-01 | open | in_progress | 200 | Pass |
| TC-SM-02 | in_progress | resolved | 200 | Pass |
| TC-SM-03 | resolved | closed | 200 | Pass |
| TC-SM-04 | open | cancelled | 200 | Pass |
| TC-SM-05 | in_progress | cancelled | 200 | Pass |
| TC-SM-06 | open | resolved | 400 | Pass |
| TC-SM-07 | open | closed | 400 | Pass |
| TC-SM-08 | in_progress | open | 400 | Pass |
| TC-SM-09 | resolved | in_progress | 400 | Pass |
| TC-SM-10 | closed | open | 400 | Pass |
| TC-SM-11 | cancelled | open | 400 | Pass |

Invalid cases assert `error.code === 'INVALID_STATUS_TRANSITION'`.

## API smoke test (`node scripts/smoke-test.mjs`)

**Result:** 14/14 passed

See `docs/testing-notes.md` for full checklist.

## Frontend build

```
cd frontend && npm run build
✓ built successfully
```

## Gaps

| Item | Status |
| ---- | ------ |
| T-901 backend restart persistence | **Pass** — 3 users, 7 tickets unchanged |
| Full manual UI click-through | Recommended before sign-off |
