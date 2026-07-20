# API Contract

**Base URL:** `http://localhost:5001/api`  
**Full spec:** `tool-specific/cursor-workflow/spec.md` §5

## Response envelope

**Success:** `{ "data": ... }`  
**Error:** `{ "error": { "code", "message", "details" } }`

## Endpoints

### GET `/health`

**Purpose:** Health check  
**Response 200:** `{ "data": { "status": "ok", "database": "connected" | "disconnected" } }`

---

### GET `/users`

**Purpose:** List seeded users  
**Response 200:**

```json
{ "data": [{ "id": "...", "name": "...", "email": "...", "role": "agent" }] }
```

---

### GET `/tickets`

**Purpose:** List with search and filter  
**Query:** `q` (keyword), `status` (comma-separated)  
**Response 200:** `{ "data": [ ticket objects ] }`

---

### POST `/tickets`

**Purpose:** Create ticket (status defaults to `open`)  
**Body:** `{ title, description, priority?, assignedTo?, createdBy }`  
**Response 201:** Created ticket  
**Response 400:** `VALIDATION_ERROR` — `status` rejected if present

---

### GET `/tickets/:id`

**Purpose:** Detail with comments  
**Response 200:** Ticket + `comments[]`  
**Response 404:** `NOT_FOUND`

---

### PATCH `/tickets/:id`

**Purpose:** Update fields only (not status)  
**Allowed:** `title`, `description`, `priority`, `assignedTo`  
**Response 400:** `VALIDATION_ERROR` if `status` in body

---

### PATCH `/tickets/:id/status`

**Purpose:** State machine transition  
**Body:** `{ "status": "in_progress" }`  
**Response 200:** Updated ticket  
**Response 400:** `INVALID_STATUS_TRANSITION`

---

### POST `/tickets/:id/comments`

**Purpose:** Add comment  
**Body:** `{ message, createdBy }`  
**Response 201:** Created comment  
**Response 404:** Ticket not found

## Error codes

| Code | HTTP | When |
| ---- | ---- | ---- |
| `VALIDATION_ERROR` | 400 | Invalid input |
| `INVALID_STATUS_TRANSITION` | 400 | Illegal status change |
| `NOT_FOUND` | 404 | Missing resource |
| `INTERNAL_ERROR` | 500 | Unexpected error |
