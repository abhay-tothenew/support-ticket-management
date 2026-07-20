# Support Ticket Management System

Full-stack support ticket app built for the **AI Capability Exercise** (Core scope). React + Express + MongoDB with a mandatory backend-enforced status state machine.

## Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** 9+
- **MongoDB** — MongoDB Atlas account **or** local MongoDB 6+
- **Git**

## Repository layout

| Path | Purpose |
| ---- | ------- |
| `backend/` | Express API (`backend/src/`) |
| `backend/tests/` | Integration tests (maps to submission `tests/`) |
| `frontend/` | React (Vite) UI (`frontend/src/`) |
| `docs/` | Requirement analysis, testing notes, reflection |
| `prompts/` | Prompt history (`prompt-history.md`) |
| `tool-specific/cursor-workflow/` | Spec, tasks, acceptance criteria, Cursor rules |
| `database/` | Setup notes and seed reference |

## Quick start

### 1. Clone and install

```bash
git clone <repo-url>
cd support-ticket-management

cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment variables

**Backend** — copy `backend/.env.example` to `backend/.env`:

```env
PORT=5001
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/support_tickets?retryWrites=true&w=majority
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Use `mongodb+srv://` for Atlas. For local MongoDB:

```env
MONGODB_URI=mongodb://localhost:27017/support_tickets
```

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5001
```

Never commit `.env` files (already in `.gitignore`).

### 3. Seed the database

```bash
cd backend
npm run seed
```

Creates 3 users, 5 tickets, and 3 comments.

### 4. Run the application

**Terminal 1 — API:**

```bash
cd backend
npm run dev
```

**Terminal 2 — UI:**

```bash
cd frontend
npm run dev
```

- API: http://localhost:5001 (or next free port — see console / `.dev-ports.json`)
- UI: http://localhost:5173 (or next free port — see Vite console)
- Health: http://localhost:<backend-port>/api/health

**Port conflicts:** If `5001` or `5173` are already in use, `npm run dev` picks the next available port instead of crashing. Start the **backend first** so `.dev-ports.json` records the API port for the Vite proxy. In dev, the frontend calls `/api` through the proxy (no manual `VITE_API_URL` update needed).

Select an **acting user** in the header before creating tickets or comments.

## Testing

### Integration tests (mandatory state machine)

```bash
cd backend
npm test
```

Runs 11 integration tests (TC-SM-01–11) with in-memory MongoDB. No Atlas connection required.

### API smoke test

With backend running and database seeded:

```bash
cd backend
node scripts/smoke-test.mjs
```

### Restart persistence test (T-901)

```bash
cd backend
node scripts/restart-persistence-test.mjs
```

Verifies users and tickets are unchanged after stopping and restarting the API server.

## API overview

| Method | Path | Purpose |
| ------ | ---- | ------- |
| GET | `/api/health` | Health check |
| GET | `/api/users` | List seeded users |
| GET | `/api/tickets` | List (`?q=`, `?status=`) |
| POST | `/api/tickets` | Create ticket |
| GET | `/api/tickets/:id` | Detail + comments |
| PATCH | `/api/tickets/:id` | Update fields (not status) |
| PATCH | `/api/tickets/:id/status` | Status transition only |
| POST | `/api/tickets/:id/comments` | Add comment |

Status changes **must** use `PATCH /:id/status`. Generic PATCH rejects `status` in the body.

## Status state machine

```
open         → in_progress, cancelled
in_progress  → resolved, cancelled
resolved     → closed
closed       → (terminal)
cancelled    → (terminal)
```

Invalid transitions return `400` with `INVALID_STATUS_TRANSITION`.

## Documentation

| Document | Location |
| -------- | -------- |
| Requirement analysis | `docs/requirement-analysis.md` |
| Spec & tasks | `tool-specific/cursor-workflow/` |
| Testing notes | `docs/testing-notes.md` |
| Debugging notes | `docs/debugging-notes.md` |
| Reflection | `docs/reflection.md` |
| Prompt history | `prompts/prompt-history.md` |
| Submission artifacts | Root-level `*.md` files |

## Atlas on Windows

If `mongodb+srv` fails with DNS errors, `backend/src/config/db.js` automatically falls back to a standard shard URI. See `database/setup-notes.md` and `docs/debugging-notes.md`.
