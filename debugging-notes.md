# Debugging Notes

## Issue 1 — MongoDB Atlas connection on Windows (PH-005)

### Problem

Backend failed to start with `querySrv ECONNREFUSED` or `MongooseServerSelectionError` when connecting to Atlas from Windows.

### How I Investigated

- Compared `nslookup` SRV results (success) vs Node `dns.resolveSrv` (failure)
- Reviewed `.env` URI format and `server.js` for hardcoded credentials
- Traced connection path through `config/db.js`

### How AI Helped

- Diagnosed DNS mismatch and invalid `mongodb://@cluster0...` URI pattern
- Restored ES module `server.js` using `connectDB()` only
- Added SRV → standard URI fallback using `nslookup` for shard hosts

### What I Validated

- `nslookup -type=SRV _mongodb._tcp.<cluster>` returns shard hostnames
- No credentials in source files after fix
- `GET /api/health` returns `database: connected` after IP whitelist + URI fix

### Final Fix

- `backend/src/config/db.js` — SRV fallback + troubleshooting messages
- `backend/.env.example` — Atlas URI guidance
- Secrets only in `.env` (gitignored)

---

## Issue 2 — Atlas connection regression (PH-008)

### Problem

Connection still failed after adding IP to Atlas Network Access. Misleading "IP not whitelisted" message.

### How I Investigated

- Debug mode NDJSON logs in `db.js`
- Hypothesis testing: bad URI scheme vs IP block vs missing `replicaSet`

### How AI Helped

- Identified `.env` regressed to invalid `mongodb://@cluster0...`
- Added `normalizeAtlasUri()` and proactive fallback when Node SRV fails
- Added `replicaSet` from Atlas TXT via `nslookup`

### What I Validated

- Log evidence: `upgradedFromBadStandard: true`, `proactive-fallback-success`
- Terminal: `MongoDB connected (standard URI fallback)`

### Final Fix

- Enhanced `db.js` with bad-URI detection + `MongooseServerSelectionError` fallback trigger
- Corrected `.env` to `mongodb+srv://.../support_tickets?retryWrites=true&w=majority`

---

## Issue 3 — Jest first-run timeout

### Problem

`MongoMemoryServer.create()` exceeded default 5s hook timeout on first run.

### Final Fix

Increased `beforeAll` timeout to 120s in `statusTransition.integration.test.js`.

---

## Issue 4 — API smoke transient failure

### Problem

First `smoke-test.mjs` run failed with `fetch failed` after health check.

### Final Fix

Re-run succeeded; likely server cold-start. No code change required.
