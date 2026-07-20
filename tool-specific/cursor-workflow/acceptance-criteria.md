# Acceptance Criteria — Support Ticket Management System (Core)

**Version:** 1.0  
**Scope:** Core (mandatory) only  
**Spec reference:** `tool-specific/cursor-workflow/spec.md`  
**Tasks reference:** `tool-specific/cursor-workflow/tasks.md`

---

## How to Use This Document

Each criterion is **testable** and maps to a verification method:
- **Manual** — UI or API walkthrough
- **Automated** — `npm test`
- **Inspect** — README, repo structure, or code review

Mark each item when verified: `[x]`

---

## 1. Repository & Setup

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-REPO-01 | Repository contains `backend/` and `frontend/` | Inspect | [x] |
| AC-REPO-02 | `README.md` has setup instructions for a clean machine | Manual | [x] |
| AC-REPO-03 | `.env.example` exists; no `.env` or secrets committed | Inspect | [x] |
| AC-REPO-04 | Database seed script exists and is documented | Manual | [x] |
| AC-REPO-05 | `prompts/prompt-history.md` exists with lifecycle entries | Inspect | [x] |
| AC-REPO-06 | `tool-specific/cursor-workflow/` artifacts present | Inspect | [x] |

---

## 2. Database & Persistence

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-DB-01 | MongoDB stores users, tickets, and comments | Inspect | [x] |
| AC-DB-02 | `npm run seed` (or documented equivalent) populates sample data | Manual | [x] |
| AC-DB-03 | Seed includes ≥3 users, ≥5 tickets, ≥3 comments | Manual | [x] |
| AC-DB-04 | Data survives backend restart | Manual | [x] |
| AC-DB-05 | Data survives MongoDB restart | Manual | [x] |

---

## 3. User Entity (Seeded Only)

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-USER-01 | Users have `id`, `name`, `email`, `role` | Inspect / API | [x] |
| AC-USER-02 | `GET /api/users` returns seeded users | Manual / API | [x] |
| AC-USER-03 | No user create/update/delete UI in Core | Inspect | [x] |
| AC-USER-04 | Acting user context available for `createdBy` | Manual | [x] |

---

## 4. Create Ticket

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-CREATE-01 | User can open create ticket form in UI | Manual | [x] |
| AC-CREATE-02 | Form captures title, description, priority, assignee | Manual | [x] |
| AC-CREATE-03 | Submitting valid form creates ticket in database | Manual | [x] |
| AC-CREATE-04 | New ticket status is `open` | Manual / API | [x] |
| AC-CREATE-05 | `createdBy` set from acting user | Manual / API | [x] |
| AC-CREATE-06 | Missing required fields rejected by backend (400) | API | [x] |
| AC-CREATE-07 | UI shows meaningful error on validation failure | Manual | [x] |
| AC-CREATE-08 | UI shows success feedback and navigates appropriately | Manual | [x] |

**Given/When/Then:**

> **Given** the acting user is selected and the create form is open  
> **When** the user submits a valid title, description, and priority  
> **Then** a ticket with status `open` appears in the list and in MongoDB

---

## 5. List Tickets

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-LIST-01 | Ticket list page displays tickets from database | Manual | [x] |
| AC-LIST-02 | Each row shows title, status, priority, assignee, created date | Manual | [x] |
| AC-LIST-03 | List is not hardcoded — data comes from API | Inspect | [x] |
| AC-LIST-04 | Loading state shown while fetching | Manual | [x] |
| AC-LIST-05 | Empty state shown when no tickets match | Manual | [x] |
| AC-LIST-06 | Error state shown on API failure | Manual | [x] |
| AC-LIST-07 | Clicking a ticket navigates to detail view | Manual | [x] |

---

## 6. View Ticket Detail

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-DETAIL-01 | Detail page shows title, description, priority, status | Manual | [x] |
| AC-DETAIL-02 | Detail page shows assignee and creator names | Manual | [x] |
| AC-DETAIL-03 | Detail page shows created and updated timestamps | Manual | [x] |
| AC-DETAIL-04 | Comments displayed in chronological order (oldest first) | Manual | [x] |
| AC-DETAIL-05 | Non-existent ticket shows 404 / not found state | Manual | [x] |

---

## 7. Update Ticket Fields

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-UPDATE-01 | User can update title from UI | Manual | [x] |
| AC-UPDATE-02 | User can update description from UI | Manual | [x] |
| AC-UPDATE-03 | User can update priority from UI | Manual | [x] |
| AC-UPDATE-04 | User can reassign ticket to another seeded user | Manual | [x] |
| AC-UPDATE-05 | Changes persist after page refresh | Manual | [x] |
| AC-UPDATE-06 | `updatedAt` changes on successful update | API | [x] |
| AC-UPDATE-07 | Invalid assignee ID rejected by backend (400) | API | [x] |
| AC-UPDATE-08 | Generic update endpoint does not change status | API | [x] |

**Given/When/Then:**

> **Given** a ticket with status `open`  
> **When** the user updates only the title via PATCH `/api/tickets/:id`  
> **Then** the title changes and status remains `open`

---

## 8. Status State Machine (Signature Criteria)

### 8.1 Valid Transitions Must Succeed

| ID | From | To | Verification | Pass |
|----|------|-----|--------------|------|
| AC-SM-OK-01 | open | in_progress | Automated TC-SM-01 | [x] |
| AC-SM-OK-02 | in_progress | resolved | Automated TC-SM-02 | [x] |
| AC-SM-OK-03 | resolved | closed | Automated TC-SM-03 | [x] |
| AC-SM-OK-04 | open | cancelled | Automated TC-SM-04 | [x] |
| AC-SM-OK-05 | in_progress | cancelled | Automated TC-SM-05 | [x] |

### 8.2 Invalid Transitions Must Be Rejected

| ID | From | To | Verification | Pass |
|----|------|-----|--------------|------|
| AC-SM-FAIL-01 | open | resolved | Automated TC-SM-06 | [x] |
| AC-SM-FAIL-02 | open | closed | Automated TC-SM-07 | [x] |
| AC-SM-FAIL-03 | in_progress | open | Automated TC-SM-08 | [x] |
| AC-SM-FAIL-04 | resolved | in_progress | Automated TC-SM-09 | [x] |
| AC-SM-FAIL-05 | closed | open | Automated TC-SM-10 | [x] |
| AC-SM-FAIL-06 | cancelled | open | Automated TC-SM-11 | [x] |

### 8.3 Enforcement & UX

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-SM-UX-01 | Backend returns HTTP 400 on invalid transition | Automated | [x] |
| AC-SM-UX-02 | Error response includes code `INVALID_STATUS_TRANSITION` | Automated | [x] |
| AC-SM-UX-03 | UI shows only valid next statuses for current state | Manual | [x] |
| AC-SM-UX-04 | UI displays clear error when transition rejected | Manual | [x] |
| AC-SM-UX-05 | UI does not show incorrect status after failed transition | Manual | [x] |
| AC-SM-UX-06 | Status changes use dedicated endpoint, not generic PATCH | Inspect / API | [x] |
| AC-SM-UX-07 | Terminal states (`closed`, `cancelled`) have no further actions | Manual | [x] |

**Given/When/Then (invalid transition):**

> **Given** a ticket with status `open`  
> **When** the client requests transition to `resolved`  
> **Then** the API returns 400 with `INVALID_STATUS_TRANSITION` and the ticket status remains `open`

---

## 9. Comments

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-COMMENT-01 | User can add comment on ticket detail page | Manual | [x] |
| AC-COMMENT-02 | Comment requires non-empty message | Manual / API | [x] |
| AC-COMMENT-03 | Comment persists in database | Manual | [x] |
| AC-COMMENT-04 | New comment appears in thread after submit | Manual | [x] |
| AC-COMMENT-05 | Comment shows author name and timestamp | Manual | [x] |
| AC-COMMENT-06 | Comment on non-existent ticket returns 404 | API | [x] |
| AC-COMMENT-07 | Empty message rejected by backend (400) | API | [x] |

---

## 10. Search & Filter

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-SEARCH-01 | Keyword search input exists on list page | Manual | [x] |
| AC-SEARCH-02 | Search queries title and description | Manual | [x] |
| AC-SEARCH-03 | Search is case-insensitive | Manual | [x] |
| AC-SEARCH-04 | Search executed on backend (not client-only filter) | Inspect | [x] |
| AC-FILTER-01 | Status filter exists on list page | Manual | [x] |
| AC-FILTER-02 | Filter by single status works | Manual | [x] |
| AC-FILTER-03 | Search and filter can be combined | Manual | [x] |
| AC-FILTER-04 | No matches shows appropriate empty state | Manual | [x] |

**Given/When/Then (search):**

> **Given** a ticket titled "Login page broken"  
> **When** the user searches for "login"  
> **Then** that ticket appears in the results

**Given/When/Then (filter):**

> **Given** tickets with mixed statuses  
> **When** the user filters by `open`  
> **Then** only open tickets are displayed

---

## 11. Validation & Error Handling

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-VAL-01 | Backend validates required fields on ticket create | API | [x] |
| AC-VAL-02 | Backend validates enum values (priority, status) | API | [x] |
| AC-VAL-03 | Backend validates ObjectId references | API | [x] |
| AC-VAL-04 | API errors follow consistent JSON shape | Inspect | [x] |
| AC-VAL-05 | Frontend shows validation errors from API | Manual | [x] |
| AC-VAL-06 | Frontend shows network/server error states | Manual | [x] |
| AC-VAL-07 | 404 errors handled gracefully in UI | Manual | [x] |

---

## 12. Testing (Mandatory Tier)

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-TEST-01 | Integration test file exists for state machine | Inspect | [x] |
| AC-TEST-02 | All valid transitions tested (5 cases) | Automated | [x] |
| AC-TEST-03 | All invalid transitions tested (6 cases) | Automated | [x] |
| AC-TEST-04 | `npm test` passes locally | Automated | [x] |
| AC-TEST-05 | Tests use isolated test database | Inspect | [x] |
| AC-TEST-06 | README documents how to run tests | Inspect | [x] |

---

## 13. AI Workflow Artifacts

| ID | Criterion | Verification | Pass |
|----|-----------|--------------|------|
| AC-AI-01 | `docs/requirement-analysis.md` exists | Inspect | [x] |
| AC-AI-02 | `tool-specific/cursor-workflow/spec.md` exists | Inspect | [x] |
| AC-AI-03 | `tool-specific/cursor-workflow/tasks.md` exists | Inspect | [x] |
| AC-AI-04 | `prompts/prompt-history.md` shows iteration across phases | Inspect | [x] |
| AC-AI-05 | At least one documented AI mistake and correction | Inspect | [x] |
| AC-AI-06 | `docs/reflection.md` exists with honest retrospective | Inspect | [x] |

---

## 14. Core Completion Checklist (Summary)

All must pass for Core to be considered complete:

| # | Summary criterion | Pass |
|---|-------------------|------|
| 1 | Create ticket via UI | [x] |
| 2 | List tickets from database | [x] |
| 3 | View ticket detail with comments | [x] |
| 4 | Update fields and reassign | [x] |
| 5 | Add comments | [x] |
| 6 | Valid status transitions succeed | [x] |
| 7 | Invalid status transitions rejected by backend | [x] |
| 8 | UI handles transition errors clearly | [x] |
| 9 | Keyword search works | [x] |
| 10 | Status filter works | [x] |
| 11 | Data survives restart | [x] |
| 12 | Backend validation prevents invalid records | [x] |
| 13 | No secrets in repo | [x] |
| 14 | State machine integration tests pass | [x] |
| 15 | README enables local setup | [x] |

---

## 15. Traceability Matrix

| Acceptance ID | Spec section | Task phase |
|---------------|--------------|------------|
| AC-CREATE-* | §5.2 POST `/tickets` | Phase 4, 7 |
| AC-SM-OK-* / AC-SM-FAIL-* | §4, §9.1 | Phase 3, 5 |
| AC-SM-UX-* | §4.2, §7.4 | Phase 4, 8 |
| AC-SEARCH-* / AC-FILTER-* | §5.2 GET `/tickets` | Phase 4, 7 |
| AC-COMMENT-* | §5.2 POST `/comments` | Phase 4, 8 |
| AC-TEST-* | §9 | Phase 5 |
| AC-AI-* | Exercise requirements | Phase 0, 10 |

---

## 16. Sign-Off Template

Complete before submission:

```markdown
## Core Sign-Off

**Date:** YYYY-MM-DD  
**Verified by:** [Your name]

- [ ] All AC-REPO criteria pass
- [ ] All AC-DB criteria pass
- [ ] All AC-SM-* criteria pass (automated + manual)
- [ ] All AC-SEARCH / AC-FILTER criteria pass
- [ ] All AC-TEST criteria pass
- [ ] All 15 summary checklist items pass
- [ ] Prompt history and reflection complete

**Known gaps (if any):**
- 

**Stretch completed (if any):**
- 
```
