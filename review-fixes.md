# Review Fixes

Changes made in response to code review and debugging sessions.

| # | Issue | Fix | File(s) |
| - | ----- | --- | ------- |
| 1 | Hardcoded Atlas URI in server.js | Restored thin `server.js` + `connectDB()` | `backend/src/server.js` |
| 2 | Invalid `mongodb://@cluster0` URI | `normalizeAtlasUri()` + SRV fallback | `backend/src/config/db.js` |
| 3 | Mongoose error hides SRV failure | Proactive/reactive fallback on `MongooseServerSelectionError` | `backend/src/config/db.js` |
| 4 | Missing `replicaSet` in fallback URI | `resolveReplicaSetWithNslookup()` | `backend/src/config/db.js` |
| 5 | Jest hook timeout on first run | 120s `beforeAll` timeout | `statusTransition.integration.test.js` |
| 6 | JSX in `.js` hook file | Renamed to `useActingUser.jsx` | `frontend/src/hooks/` |
| 7 | Circular import risk in commentService | Extracted `validateUser.js` | `backend/src/utils/validateUser.js` |
| 8 | Empty README | Full setup docs | `README.md` |

No open review blockers at submission time.
