# Prompt History — Support Ticket Management System

**Primary tool:** Cursor  
**Stack:** React · Node.js · Express · MongoDB  
**Project:** AI Capability Exercise — Support Ticket Management (Core)  
**Maintained by:** Abhay Pratap Singh  

## How to read this document

Each entry (`PH-XXX`) records a meaningful AI interaction: context given, prompt, response summary, my decision, and resulting artifact. Entries are ordered chronologically.

## Summary


| Metric                | Value                |
| --------------------- | -------------------- |
| Entries               | 1                    |
| Phases covered        | Requirement analysis |
| AI mistakes corrected | — (none in PH-001)   |


## Index


| ID             | Phase                           | Topic                                                     | Artifact                                                                                                                                  |
| -------------- | ------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| PH-001PH-002 | Requirement analysisPlanning | Core scope breakdownSpecs, tasks, & acceptance criteria | `docs/requirement-analysis.md``docs/cursor-workflow/specs.md docs/cursor-workflow/tasks.md docs/cursor-workflow/acceptance-criteria.md` |


---

## Entry Log

### PH-001 | Requirement analysis — Core scope breakdown

**Date:** 2025-06-30  
**Phase:** Requirement analysis  
**Cursor mode:** Chat (Agent)  
**Goal:** Turn the exercise brief into a structured, implementable requirement analysis for Core scope before any coding begins.

**Context provided:**

- Full participant guide for the AI Capability Exercise (Part A, Part B, Part C structure)
- Project option: **Support Ticket Management System**
- Mandatory Core features: entities (User, Ticket, Comment), CRUD, comments, keyword search, status filter, backend validation, state machine
- Stretch items explicitly marked as out of scope for this pass
- Chosen stack: **React** (frontend), **Node.js + Express** (backend), **MongoDB** (database)
- Constraints stated:
  - Users are seeded only — no user-management UI in Core
  - Authentication is optional (Stretch only)
  - State machine is mandatory and must be enforced on the backend
  - Database persistence, seed data, migration/setup scripts, and integration tests for state machine are required
  - Lifecycle artifacts (prompt history, design notes, reflection) matter as much as the app

**Prompt:**

> Draft the requirement analysis as per the requirements of Support Ticket Management System. I am going to use React for frontend, node js and express js for backend and mongodb.

**AI response (summary):**

- Produced a structured requirement analysis document covering:
  - Executive summary and business context
  - Stakeholders, scope (in/out), and Core vs Stretch separation
  - Domain model for User, Ticket, Comment with field-level constraints
  - ER diagram (Mermaid)
  - Status state machine: allowed transitions, terminal states, invalid examples, enforcement rules
  - Functional requirements (FR-1 to FR-8) broken down by feature
  - REST API endpoint proposal with separate `PATCH /api/tickets/:id/status` for transitions
  - Frontend page/component breakdown and UI state requirements
  - Backend and frontend validation rules
  - Non-functional requirements (setup, security, maintainability)
  - MongoDB setup, seed data, and `.env.example` guidance
  - Mandatory integration test cases (TC-SM-01 to TC-SM-11)
  - Error handling matrix, acceptance criteria checklist, assumptions, risks, and open questions
  - Suggested repository structure including `prompts/` and `tool-specific/cursor-workflow/`

**My decision:**

- Accepted with changes
- [] Accepted as-is
- Rejected
- Partially used

**What I changed and why:**

- **Separate status endpoint:** Kept AI’s recommendation to isolate status transitions from generic ticket updates — avoids bypassing the state machine via a generic PATCH.
- **Acting user for Core:** Accepted proposed default (header dropdown + localStorage) since there is no auth UI in Core; will confirm in design.md.
- **Comment ordering:** Noted AI’s open question — will standardize on oldest-first in design.md for conversation readability.
- **Test DB approach:** Accepted `mongodb-memory-server` as default for integration tests — document final choice in `testing-notes.md` once scaffold exists.
- **Did not implement yet:** Requirement analysis only; no code generated in this session (requirement-first workflow).

**Outcome / artifact:**

- File: `docs/requirement-analysis.md`
- Related follow-ups: `tool-specific/cursor-workflow/spec.md`, `tasks.md`, `acceptance-criteria.md`
- Commit: 739d2e8b2d03daa621a63ecb6a2f72b5e0036a28

**Reflection:**

- Starting with a full requirement analysis before scaffolding gave clear boundaries between Core and Stretch and surfaced the state machine as the highest-risk area early.
- Next time I will attach `tool-specific/cursor-workflow/project-context.md` in the same session so later prompts inherit consistent stack and scope constraints without re-pasting the brief.

---

### PH-002 | Planning — Spec, tasks, and acceptance criteria

**Date:** 2025-06-30  
**Phase:** Planning / design  
**Cursor mode:** Chat (Agent)  
**Goal:** Derive implementable spec, task breakdown, and testable acceptance criteria from requirement analysis.

**Context provided:**

- @docs/requirement-analysis.md
- Exercise Cursor workflow requirements (spec.md, tasks.md, acceptance-criteria.md)
- Stack: React, Express, MongoDB
- Core scope only; state machine as priority

**Prompt:**

> Now related follow-ups related tool-specific folder where i need folllowing flow of folder: tool-specific/cursor-workflow/spec.md, tasks.md, acceptance-criteria.md

**AI response (summary):**

- spec.md: architecture, API contract, state machine service, frontend structure, test spec
- tasks.md: 11 phases, 102 Core tasks with dependencies and commit guidance
- acceptance-criteria.md: testable criteria with traceability to spec and tasks

**My decision:** [x] Accepted with changes

**What I changed and why:**

- (Add any edits you make after review)

**Outcome / artifact:**

- `tool-specific/cursor-workflow/spec.md`
- `tool-specific/cursor-workflow/tasks.md`
- `tool-specific/cursor-workflow/acceptance-criteria.md`

**Reflection:**

- Spec-driven docs give Cursor persistent context for implementation prompts.

---

### PH-003 | Planning — project-context and cursor rules

**Date:** 2025-06-30  
**Phase:** Planning / design  
**Goal:** Complete Cursor workflow artifacts for persistent AI context

**Context provided:**

- @tool-specific/cursor-workflow/spec.md
- @tool-specific/cursor-workflow/tasks.md
- @tool-specific/cursor-workflow/acceptance-criteria.md
- Exercise Cursor tool-specific expectations

**Prompt:**

> For cursor-workflow, only 2 files are left: project-context.md and cursor-rules-or-instructions.md

**Outcome:**

- `tool-specific/cursor-workflow/project-context.md`
- `tool-specific/cursor-workflow/cursor-rules-or-instructions.md`

**Reflection:**

- Cursor workflow folder complete; ready to begin Phase 1 backend implementation with @project-context.md attached.

