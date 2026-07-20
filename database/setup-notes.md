# Database Setup Notes

## Database

- **Name:** `support_tickets` (via `MONGODB_URI` path)
- **ODM:** Mongoose 8
- **Collections:** `users`, `tickets`, `comments`

## Schema reference

Models live in `backend/src/models/`:

- `User.js` — name, email, role
- `Ticket.js` — title, description, priority, status, assignedTo, createdBy, timestamps
- `Comment.js` — ticketId, message, createdBy, createdAt

Indexes: `status`, `assignedTo`, text on title/description; `ticketId` + `createdAt` on comments.

## Seed data

```bash
cd backend
npm run seed
```

**Script:** `backend/src/scripts/seed.js`

| Collection | Count | Notes |
| ---------- | ----- | ----- |
| users | 3 | agent, lead, admin |
| tickets | 5 | Mixed statuses and priorities |
| comments | 3 | Spread across tickets |

Seed clears existing data before insert (destructive — dev only).

## MongoDB Atlas

1. Create a free Atlas cluster.
2. **Database Access** — create user with read/write on `support_tickets`.
3. **Network Access** — add your IP (or `0.0.0.0/0` for dev only).
4. Copy connection string → `backend/.env` as `MONGODB_URI`.
5. Use `mongodb+srv://` format; URL-encode special characters in password (`@` → `%40`).

**Do not use:** `mongodb://user:pass@cluster0.xxx.mongodb.net` — invalid for Atlas direct connection.

## Local MongoDB alternative

```env
MONGODB_URI=mongodb://localhost:27017/support_tickets
```

Ensure MongoDB service is running, then `npm run seed`.

## Windows SRV DNS fallback

`backend/src/config/db.js` handles:

- Invalid `mongodb://` URIs with cluster hostname → upgrade path
- Node `querySrv` failure → standard URI via `nslookup` shard resolution
- `replicaSet` from Atlas TXT record

See `docs/debugging-notes.md` (PH-005, PH-008).

## Verification

```bash
cd backend
npm run dev
# GET http://localhost:5001/api/health → "database": "connected"
npm run seed
```
