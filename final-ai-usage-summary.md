# Final AI Usage Summary

**Project:** Support Ticket Management System  
**Tool:** Cursor  
**Entries:** PH-001 through PH-015 (`prompts/prompt-history.md`)

## By phase

| PH | Topic | Outcome |
| -- | ----- | ------- |
| PH-001 | Requirement analysis | `docs/requirement-analysis.md` |
| PH-002 | Spec, tasks, acceptance criteria | `tool-specific/cursor-workflow/` |
| PH-003 | Project context + Cursor rules | Persistent AI context files |
| PH-004 | Backend scaffold | Express + MongoDB foundation |
| PH-005 | Atlas debugging (Windows) | SRV fallback started |
| PH-006 | Models + seed | Phase 2 complete |
| PH-007 | State machine service | Phase 3 complete |
| PH-008 | Atlas debugging iteration 2 | URI normalization + proven fix |
| PH-009 | Ticket API routes | Phase 4 complete |
| PH-010 | Integration tests | 11/11 passing |
| PH-011 | React foundation | Phase 6 complete |
| PH-012 | List + create UI | Phase 7 complete |
| PH-013 | Detail + status + comments | Phase 8 complete |
| PH-014 | E2E verification | API smoke 14/14 |
| PH-015 | Documentation + submission | Phase 10 artifacts |

## AI mistakes corrected

1. Credentials/URI hardcoded in `server.js` during manual debugging
2. Incomplete Atlas fallback until bad URI + Mongoose error wrapping handled
3. Jest default timeout too low for mongodb-memory-server first download

## Validation approach

- Spec/tasks as source of truth for every phase prompt
- `npm test` after backend changes
- API smoke script for live verification
- Prompt history with accept/reject decisions
- Acceptance criteria checklist in `acceptance-criteria.md`

## Artifacts for reviewers

- `prompts/prompt-history.md` — full iteration log
- `ai-prompts/` — categorized summaries
- `tool-workflow.md` — workflow description
- `docs/reflection.md` — honest retrospective
