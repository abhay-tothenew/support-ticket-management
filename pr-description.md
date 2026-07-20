# PR Description

## Summary

Implements the **Core** scope of the Support Ticket Management System: full-stack ticket CRUD, comments, keyword search, status filtering, backend-enforced state machine, integration tests, and React UI with acting-user context.

## Features Implemented

- User, Ticket, Comment entities with MongoDB persistence and seed script
- REST API with separate status transition endpoint
- State machine integration tests (TC-SM-01–11)
- React UI: list, search, filter, create, detail, edit, status actions, comments
- Atlas connection resilience on Windows (`config/db.js`)

## Technical Changes

- **Backend:** Express, Mongoose, express-validator, Jest + Supertest
- **Frontend:** React (Vite), React Router, fetch API client
- **Testing:** mongodb-memory-server for isolated integration tests
- **Docs:** README, submission artifacts, prompt history (PH-001–PH-015)

## Database Changes

- Collections: `users`, `tickets`, `comments`
- Indexes on status, assignedTo, text search, comment ticketId
- Seed: 3 users, 5 tickets, 3 comments

## Testing Done

- [x] `npm test` — 11/11 integration tests
- [x] `node scripts/smoke-test.mjs` — 14/14 API checks
- [x] `npm run build` — frontend builds
- [x] T-901 restart persistence — `node scripts/restart-persistence-test.mjs`

## AI Usage Summary

Cursor used for spec-driven phased implementation. 15 prompt-history entries. Key corrections: Atlas URI handling (PH-005, PH-008). See `final-ai-usage-summary.md`.

## Screenshots / Demo Notes

1. Start backend (`:5001`) and frontend (`:5173`)
2. Select acting user in header
3. Create ticket → view in list → open detail → add comment → transition status
4. Test search/filter on list page
5. Terminal status buttons only show valid next states

## Known Limitations

- No authentication (Core uses acting-user dropdown)
- No pagination or priority/assignee filters (Stretch)
- UI E2E not automated (manual walkthrough)
- README ports: backend **5001** (not default 5000 in some docs)

## Future Improvements

- JWT auth, user management UI, CI pipeline, OpenAPI, Docker Compose
