# Data Model

**Source:** `docs/requirement-analysis.md` §5 · Mongoose models in `backend/src/models/`

## User (seeded only)

| Field | Type | Constraints |
| ----- | ---- | ----------- |
| id | ObjectId | PK |
| name | string | required, 1–100 chars |
| email | string | required, unique, valid email |
| role | enum | `agent`, `lead`, `admin` |

## Ticket

| Field | Type | Constraints |
| ----- | ---- | ----------- |
| id | ObjectId | PK |
| title | string | required, 3–200 chars |
| description | string | required, 10–5000 chars |
| priority | enum | `low`, `medium`, `high`, `critical`; default `medium` |
| status | enum | `open`, `in_progress`, `resolved`, `closed`, `cancelled`; default `open` |
| assignedTo | ObjectId? | ref User |
| createdBy | ObjectId | ref User, required |
| createdAt | Date | auto |
| updatedAt | Date | auto |

**Indexes:** `status`, `assignedTo`, text(`title`, `description`)

## Comment

| Field | Type | Constraints |
| ----- | ---- | ----------- |
| id | ObjectId | PK |
| ticketId | ObjectId | ref Ticket, required |
| message | string | required, 1–2000 chars |
| createdBy | ObjectId | ref User, required |
| createdAt | Date | auto |

**Index:** `ticketId` + `createdAt`

## Relationships

- User → creates many Tickets (`createdBy`)
- User → assigned to many Tickets (`assignedTo`)
- User → writes many Comments
- Ticket → has many Comments

## Status state machine

```
open         → in_progress, cancelled
in_progress  → resolved, cancelled
resolved     → closed
closed       → (terminal)
cancelled    → (terminal)
```

Enforced in `backend/src/services/statusTransition.js`.
