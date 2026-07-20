# AI Prompts — Testing

## PH-010 — Integration tests

> Implement Phase 5 (T-501–T-516): Jest, Supertest, mongodb-memory-server. TC-SM-01–11. Assert INVALID_STATUS_TRANSITION on failures.

**Outcome:** `backend/tests/statusTransition.integration.test.js` — 11/11 pass

## PH-014 — E2E verification

> Run Phase 9 verification. npm test, API smoke, secrets audit, update testing-notes.

**Outcome:** `backend/scripts/smoke-test.mjs` — 14/14 pass

## Commands

```bash
cd backend && npm test
cd backend && node scripts/smoke-test.mjs
```

## Test DB choice

`mongodb-memory-server` — documented in `test-strategy.md` and PH-002 decision.
