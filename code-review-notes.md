# Code Review Notes

## AI-Assisted Review Summary

Reviewed implementation against `tool-specific/cursor-workflow/spec.md` and `acceptance-criteria.md` after Phases 4–8.

**Strengths:**

- Status changes isolated to `PATCH /api/tickets/:id/status`
- `statusTransition.js` is pure logic, well-tested
- Consistent `{ data }` / `{ error }` API shape
- Frontend mirrors transition rules; no optimistic status update on failure
- `.env` gitignored; examples use placeholders

**Areas reviewed:**

- Route order (`/:id/status` vs `/:id`) — correct
- Validators reject `status` on create and generic PATCH — confirmed
- Comment ordering — oldest first (API sort + UI display)

## My Review Observations

1. **Port inconsistency** — Some docs reference 5000; project uses 5001. README updated in Phase 10.
2. **Duplicated transition map** — Frontend `utils/statusTransition.js` mirrors backend; acceptable for Core but could drift.
3. **TicketList shows `updatedAt`** — AC-LIST-02 mentions "created date"; shows updated (minor).
4. **T-901** — Restart persistence not re-verified in PH-014.

## Changes Made After Review

- Phase 10: README, submission artifacts, testing notes update
- PH-005/PH-008: `db.js` hardening (prior sessions)

## Suggestions Rejected (and why)

| Suggestion | Reason |
| ---------- | ------ |
| Add Redux/global store | Spec says useState/useEffect sufficient for Core |
| Share backend `statusTransition.js` with frontend | Different runtimes; mirror is simpler for exercise |
| Skip integration tests, rely on manual only | Mandatory per spec (TC-SM-01–11) |
