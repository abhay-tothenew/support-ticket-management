# Technical Specification — Support Ticket Management System

**Version:** 1.0  
**Status:** Approved for Core implementation  
**Stack:** React · Node.js · Express · MongoDB  
**Derived from:** `docs/requirement-analysis.md`

---

## 1. Overview

A full-stack internal support ticket application. Users create, view, update, comment on, search, and progress tickets through an enforced status lifecycle. The backend is the source of truth for validation and state transitions.

### 1.1 Core Objectives


| Objective            | Implementation focus                                            |
| -------------------- | --------------------------------------------------------------- |
| Ticket lifecycle     | CRUD + comments + status state machine                          |
| Data persistence     | MongoDB with seed script                                        |
| Search & filter      | Backend keyword search + status filter                          |
| Engineering judgment | Isolated status transition logic + integration tests            |
| AI workflow evidence | Spec-driven development via this document and related artifacts |


### 1.2 Out of Scope (Core)

- Authentication and authorization
- User management UI (users are seeded only)
- Stretch features: pagination, priority/assignee filters, OpenAPI, Docker, CI

---

## 2. Architecture

### 2.1 High-Level Diagram

```mermaid
flowchart LR
    subgraph client [React Frontend]
        UI[Ticket UI]
    end

    subgraph server [Express API]
        Routes[Route Layer]
        Services[Service Layer]
        Validators[Validators]
    end

    subgraph data [MongoDB]
        Users[(users)]
        Tickets[(tickets)]
        Comments[(comments)]
    end

    UI -->|REST JSON| Routes
    Routes --> Validators
    Routes --> Services
    Services --> Users
    Services --> Tickets
    Services --> Comments
```



### 2.2 Layer Responsibilities


| Layer          | Responsibility                                           |
| -------------- | -------------------------------------------------------- |
| **Routes**     | HTTP handling, request parsing, response formatting      |
| **Validators** | Request body/query validation (express-validator or Joi) |
| **Services**   | Business logic, state machine, database operations       |
| **Models**     | Mongoose schemas, indexes, references                    |
| **Frontend**   | UI, client-side validation, API client, error display    |


### 2.3 Design Principles

1. **Backend enforces all business rules** — especially status transitions
2. **Separate status endpoint** — generic ticket update must not change `status`
3. **Thin routes, testable services** — state machine lives in a dedicated service module
4. **Consistent API errors** — predictable shape for frontend handling
5. **Seed-first development** — sample data enables immediate UI and test work

---

## 3. Data Model

### 3.1 User Collection (`users`)

Seeded only in Core. Read via API for assignee/actor selection.

```javascript
{
  _id: ObjectId,
  name: String,      // required, trim, 1-100 chars
  email: String,     // required, unique, lowercase
  role: String,      // enum: 'agent' | 'lead' | 'admin'
  createdAt: Date,
  updatedAt: Date
}
```

### 3.2 Ticket Collection (`tickets`)

```javascript
{
  _id: ObjectId,
  title: String,           // required, trim, 3-200 chars
  description: String,     // required, trim, 10-5000 chars
  priority: String,        // enum: 'low' | 'medium' | 'high' | 'critical', default 'medium'
  status: String,          // enum: 'open' | 'in_progress' | 'resolved' | 'closed' | 'cancelled', default 'open'
  assignedTo: ObjectId,    // ref: users, optional (null = unassigned)
  createdBy: ObjectId,     // ref: users, required
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**

- `{ status: 1 }`
- `{ assignedTo: 1 }`
- `{ title: 'text', description: 'text' }` (for keyword search)

### 3.3 Comment Collection (`comments`)

```javascript
{
  _id: ObjectId,
  ticketId: ObjectId,   // ref: tickets, required
  message: String,      // required, trim, 1-2000 chars
  createdBy: ObjectId,  // ref: users, required
  createdAt: Date
}
```

**Indexes:**

- `{ ticketId: 1, createdAt: 1 }`

### 3.4 Entity Relationships

- User **creates** many Tickets (`createdBy`)
- User **assigned to** many Tickets (`assignedTo`)
- User **writes** many Comments (`createdBy`)
- Ticket **has** many Comments (`ticketId`)

---

## 4. Status State Machine

### 4.1 Transition Map

```javascript
const ALLOWED_TRANSITIONS = {
  open:         ['in_progress', 'cancelled'],
  in_progress:  ['resolved', 'cancelled'],
  resolved:     ['closed'],
  closed:       [],
  cancelled:    []
};
```

### 4.2 Rules


| Rule   | Detail                                                                    |
| ------ | ------------------------------------------------------------------------- |
| R-SM-1 | Only transitions in the map are permitted                                 |
| R-SM-2 | `closed` and `cancelled` are terminal — no further transitions            |
| R-SM-3 | Status changes go through `PATCH /api/tickets/:id/status` only            |
| R-SM-4 | Generic `PATCH /api/tickets/:id` must strip or reject `status` field      |
| R-SM-5 | Invalid transition returns HTTP 400 with code `INVALID_STATUS_TRANSITION` |
| R-SM-6 | Frontend shows only valid next statuses for current state                 |


### 4.3 Service API

```javascript
// backend/services/statusTransition.js

function getAllowedTransitions(currentStatus) → string[]

function canTransition(fromStatus, toStatus) → boolean

function assertValidTransition(fromStatus, toStatus) → void  // throws TransitionError
```

---

## 5. REST API Specification

**Base URL:** `http://localhost:5000/api`  
**Content-Type:** `application/json`

### 5.1 Standard Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary",
    "details": {
      "field": "reason"
    }
  }
}
```

**Error codes:**


| Code                        | HTTP | When                          |
| --------------------------- | ---- | ----------------------------- |
| `VALIDATION_ERROR`          | 400  | Invalid input                 |
| `INVALID_STATUS_TRANSITION` | 400  | Status transition not allowed |
| `NOT_FOUND`                 | 404  | Ticket or user not found      |
| `INTERNAL_ERROR`            | 500  | Unexpected server error       |


### 5.2 Endpoints

#### GET `/users`

List seeded users for assignee dropdown and acting-user context.

**Response 200:**

```json
{
  "data": [
    { "id": "...", "name": "Alice Agent", "email": "alice@example.com", "role": "agent" }
  ]
}
```

---

#### GET `/tickets`

List tickets with optional search and filter.

**Query parameters:**


| Param    | Type   | Description                                              |
| -------- | ------ | -------------------------------------------------------- |
| `q`      | string | Case-insensitive keyword search on title and description |
| `status` | string | Comma-separated statuses, e.g. `open,in_progress`        |


**Response 200:**

```json
{
  "data": [
    {
      "id": "...",
      "title": "Login page broken",
      "description": "...",
      "priority": "high",
      "status": "open",
      "assignedTo": { "id": "...", "name": "Alice Agent" },
      "createdBy": { "id": "...", "name": "Bob Lead" },
      "createdAt": "2025-06-30T10:00:00.000Z",
      "updatedAt": "2025-06-30T10:00:00.000Z"
    }
  ]
}
```

---

#### POST `/tickets`

Create a new ticket. Status always defaults to `open`.

**Request body:**

```json
{
  "title": "Login page broken",
  "description": "Users cannot log in after latest deploy",
  "priority": "high",
  "assignedTo": "userObjectId or null",
  "createdBy": "userObjectId"
}
```

**Response 201:** Created ticket object  
**Response 400:** Validation error

---

#### GET `/tickets/:id`

Get ticket detail with comments.

**Response 200:**

```json
{
  "data": {
    "id": "...",
    "title": "...",
    "description": "...",
    "priority": "high",
    "status": "open",
    "assignedTo": { "id": "...", "name": "Alice Agent" },
    "createdBy": { "id": "...", "name": "Bob Lead" },
    "createdAt": "...",
    "updatedAt": "...",
    "comments": [
      {
        "id": "...",
        "message": "Investigating now",
        "createdBy": { "id": "...", "name": "Alice Agent" },
        "createdAt": "..."
      }
    ]
  }
}
```

**Response 404:** Ticket not found

---

#### PATCH `/tickets/:id`

Update ticket fields. **Must not change status.**

**Allowed fields:** `title`, `description`, `priority`, `assignedTo`

**Request body (partial):**

```json
{
  "title": "Updated title",
  "priority": "critical",
  "assignedTo": "userObjectId"
}
```

**Response 200:** Updated ticket  
**Response 400:** Validation error or `status` field rejected  
**Response 404:** Ticket not found

---

#### PATCH `/tickets/:id/status`

Change ticket status via state machine.

**Request body:**

```json
{
  "status": "in_progress"
}
```

**Response 200:** Updated ticket with new status  
**Response 400:** `INVALID_STATUS_TRANSITION`  
**Response 404:** Ticket not found

---

#### POST `/tickets/:id/comments`

Add a comment to a ticket.

**Request body:**

```json
{
  "message": "Root cause identified",
  "createdBy": "userObjectId"
}
```

**Response 201:** Created comment  
**Response 400:** Validation error  
**Response 404:** Ticket not found

---

## 6. Validation Rules

### 6.1 Ticket Create/Update


| Field         | Rules                                              |
| ------------- | -------------------------------------------------- |
| `title`       | Required on create; 3–200 chars                    |
| `description` | Required on create; 10–5000 chars                  |
| `priority`    | Optional; must be valid enum                       |
| `assignedTo`  | Optional; must reference existing user if provided |
| `createdBy`   | Required on create; must reference existing user   |
| `status`      | Rejected on generic PATCH                          |


### 6.2 Status Transition


| Field    | Rules                                                                        |
| -------- | ---------------------------------------------------------------------------- |
| `status` | Required; must be valid enum; transition must be allowed from current status |


### 6.3 Comment


| Field       | Rules                                  |
| ----------- | -------------------------------------- |
| `message`   | Required; 1–2000 chars                 |
| `createdBy` | Required; must reference existing user |


---

## 7. Frontend Specification

### 7.1 Tech Choices


| Area        | Choice                                                |
| ----------- | ----------------------------------------------------- |
| Framework   | React (Vite recommended)                              |
| Routing     | React Router                                          |
| HTTP client | fetch or axios                                        |
| Styling     | CSS modules, Tailwind, or plain CSS (team preference) |
| State       | useState/useEffect for Core; no global store required |


### 7.2 Routes


| Path           | Page             | Purpose                          |
| -------------- | ---------------- | -------------------------------- |
| `/`            | TicketListPage   | List, search, filter             |
| `/tickets/new` | CreateTicketPage | Create form                      |
| `/tickets/:id` | TicketDetailPage | Detail, update, status, comments |


### 7.3 Global Context: Acting User

Since Core has no auth, the app uses a header **Acting User** dropdown:

- Populated from `GET /api/users`
- Selection stored in `localStorage` (`actingUserId`)
- Used as `createdBy` on ticket/comment creation

### 7.4 Page Behaviors

#### TicketListPage

- Fetch tickets on load and when search/filter changes
- Search input debounced (~300ms)
- Status filter: multi-select or dropdown
- Each row links to `/tickets/:id`
- States: loading, empty, error

#### CreateTicketPage

- Form: title, description, priority, assignee
- Client-side required field checks
- On success: redirect to detail or list
- On error: show validation messages

#### TicketDetailPage

- Display all ticket fields
- Inline or modal edit for title, description, priority, assignee
- **StatusActions:** buttons for valid next statuses only
- On transition error: show API message, keep displayed status unchanged
- Comment list: oldest first
- Comment form at bottom

### 7.5 Component Tree

```
App
├── Layout
│   ├── Header (title, ActingUserSelect)
│   └── Outlet
├── TicketListPage
│   ├── SearchBar
│   ├── StatusFilter
│   └── TicketList
│       └── TicketRow
├── CreateTicketPage
│   └── TicketForm
└── TicketDetailPage
    ├── TicketInfo
    ├── TicketEditForm
    ├── StatusActions
    ├── CommentList
    │   └── CommentItem
    └── CommentForm
```

---

## 8. Database Setup

### 8.1 Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/support_tickets
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 8.2 Seed Data Requirements


| Collection | Minimum count | Notes                          |
| ---------- | ------------- | ------------------------------ |
| users      | 3             | agent, lead, admin roles       |
| tickets    | 5             | Mix of statuses and priorities |
| comments   | 3             | Spread across tickets          |


### 8.3 Scripts


| Script | Command        | Purpose                |
| ------ | -------------- | ---------------------- |
| `dev`  | `npm run dev`  | Start API with nodemon |
| `seed` | `npm run seed` | Populate database      |
| `test` | `npm test`     | Run integration tests  |


---

## 9. Testing Specification

### 9.1 Mandatory: State Machine Integration Tests

**File:** `backend/tests/statusTransition.integration.test.js`  
**Tools:** Jest (or Vitest), Supertest, mongodb-memory-server


| ID       | From        | To          | Expected |
| -------- | ----------- | ----------- | -------- |
| TC-SM-01 | open        | in_progress | 200      |
| TC-SM-02 | in_progress | resolved    | 200      |
| TC-SM-03 | resolved    | closed      | 200      |
| TC-SM-04 | open        | cancelled   | 200      |
| TC-SM-05 | in_progress | cancelled   | 200      |
| TC-SM-06 | open        | resolved    | 400      |
| TC-SM-07 | open        | closed      | 400      |
| TC-SM-08 | in_progress | open        | 400      |
| TC-SM-09 | resolved    | in_progress | 400      |
| TC-SM-10 | closed      | open        | 400      |
| TC-SM-11 | cancelled   | open        | 400      |


### 9.2 Test Setup

- Use isolated in-memory MongoDB per test suite
- Seed minimal user + ticket before each transition test
- Assert response status and `error.code` for failures
- Assert `ticket.status` in database after success

---

## 10. Project Structure

```
support-ticket-system/
├── README.md
├── .env.example
├── .gitignore
├── backend/
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Ticket.js
│   │   │   └── Comment.js
│   │   ├── routes/
│   │   │   ├── users.js
│   │   │   └── tickets.js
│   │   ├── services/
│   │   │   ├── ticketService.js
│   │   │   ├── commentService.js
│   │   │   └── statusTransition.js
│   │   ├── validators/
│   │   │   └── ticketValidators.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   └── scripts/
│   │       └── seed.js
│   └── tests/
│       └── statusTransition.integration.test.js
├── frontend/
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── api/
│       │   └── client.js
│       ├── components/
│       ├── pages/
│       └── hooks/
│           └── useActingUser.js
├── docs/
│   └── requirement-analysis.md
├── prompts/
│   └── prompt-history.md
└── tool-specific/
    └── cursor-workflow/
        ├── project-context.md
        ├── spec.md
        ├── tasks.md
        ├── acceptance-criteria.md
        └── cursor-rules-or-instructions.md
```

---

## 11. Security & Configuration


| Item               | Requirement                                        |
| ------------------ | -------------------------------------------------- |
| Secrets            | Never commit `.env`; provide `.env.example`        |
| CORS               | Allow `CLIENT_URL` in development                  |
| Input sanitization | Trim strings; validate ObjectIds                   |
| Error leakage      | Do not expose stack traces in production responses |


---

## 12. Traceability


| Requirement (requirement-analysis.md) | This spec section        |
| ------------------------------------- | ------------------------ |
| FR-1 Create ticket                    | §5.2 POST `/tickets`     |
| FR-5 Status transitions               | §4, §5.2 PATCH `/status` |
| FR-7 Search & filter                  | §5.2 GET `/tickets`      |
| FR-6 Comments                         | §5.2 POST `/comments`    |
| TC-SM-01–11                           | §9.1                     |


---

## 13. Implementation Order (Recommended)

1. Backend models + DB connection
2. `statusTransition.js` service
3. Seed script
4. Ticket routes (CRUD + status + comments)
5. State machine integration tests
6. React scaffold + API client
7. List, create, detail pages
8. Search, filter, error states
9. README and final artifacts

