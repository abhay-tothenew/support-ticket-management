# AI Prompts — Debugging

## PH-005 — Atlas connection (Windows)

> Fix MongoDB Atlas connection errors — querySrv ECONNREFUSED, invalid URI format

**Symptoms:** Node DNS fails SRV; hardcoded credentials in server.js  
**Fix:** Restore `connectDB()`; SRV → standard URI fallback in `db.js`

## PH-008 — Atlas iteration 2 (Debug mode)

> Connection still failing after IP whitelist — use runtime evidence

**Symptoms:** Bad `mongodb://@cluster0...` in `.env`; Mongoose wraps SRV errors  
**Fix:** `normalizeAtlasUri()`, proactive fallback, `replicaSet` from TXT

## Prompt pattern for debugging

1. Provide terminal error + `.env` format (not credentials)
2. Ask for root cause before accepting fix
3. Validate with `GET /api/health` and logs
4. Log in `docs/debugging-notes.md`
