# Implementation Plan

**Project:** Support Ticket Management System (Core)  
**Source:** `tool-specific/cursor-workflow/tasks.md`  
**Status:** Core implementation complete (Phases 0–8, 5; Phase 9 partial; Phase 10 in progress)

## Overview

Phased delivery: backend foundation → data layer → state machine → REST API → integration tests → React UI → E2E verification → documentation.

## Task breakdown (summary)

| Phase | Focus | Tasks | Status |
| ----- | ----- | ----- | ------ |
| 0 | Repo setup | T-000–T-005 | Complete |
| 1 | Express + MongoDB | T-101–T-105 | Complete |
| 2 | Models + seed | T-201–T-208 | Complete |
| 3 | State machine service | T-301–T-305 | Complete |
| 4 | API routes | T-401–T-415 | Complete |
| 5 | Integration tests | T-501–T-516 | Complete |
| 6 | Frontend foundation | T-601–T-607 | Complete |
| 7 | List + create UI | T-701–T-710 | Complete |
| 8 | Detail + status + comments | T-801–T-810 | Complete |
| 9 | E2E verification | T-901–T-907 | 7/7 complete |
| 10 | Docs + submission | T-1001–T-1013 | Complete |

## Milestones

1. **M1** — API health + DB connected  
2. **M2** — Seed data + models  
3. **M3** — State machine service + 11 integration tests passing  
4. **M4** — Full REST API with status isolation  
5. **M5** — React UI with full ticket lifecycle  
6. **M6** — E2E verified + submission artifacts  

## AI usage plan

- One prompt per phase with `@spec.md`, `@tasks.md`, `@project-context.md`
- Log each phase in `prompt-history.md` (PH-XXX)
- Debug with runtime evidence (PH-008 Debug mode)
- Review AI output against acceptance criteria before merging

## Risks

| Risk | Mitigation |
| ---- | ---------- |
| Atlas connection on Windows | `db.js` SRV fallback; `database/setup-notes.md` |
| Status bypass via generic PATCH | Validators reject `status`; separate endpoint |
| AI over-scoping | `tasks.md` phase boundaries; Core vs Stretch in spec |
| Secrets in repo | `.gitignore` + `.env.example` only |

## Mitigation outcomes

- 11/11 integration tests pass
- 14/14 API smoke checks pass
- No `.env` in git tracked files
