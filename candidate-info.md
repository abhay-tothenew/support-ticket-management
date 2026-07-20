# Candidate Information

**Name:** Abhay Pratap Singh  
**Role:** Software Engineer (AI Capability Exercise participant)  
**Primary Technology Stack:** React · Node.js · Express · MongoDB

**Primary AI Tool Used:** Cursor (Agent mode)  
**Project Option Selected:** Support Ticket Management System

**Assessment Start Date:** 2025-06-30  
**Submission Date:** 2026-07-20

## Project Summary

Built a full-stack internal support ticket application with strict status state machine enforcement on the backend, integration tests for all valid/invalid transitions, keyword search, status filtering, comments, and a React UI with acting-user context (no auth in Core scope).

## Tools Used

| Tool | Purpose |
| ---- | ------- |
| Cursor | Primary AI assistant — planning, implementation, debugging, documentation |
| Node.js + Express | REST API |
| React (Vite) | Frontend |
| MongoDB Atlas | Persistence |
| Jest + Supertest + mongodb-memory-server | Integration tests |
| Git | Version control |

## Setup Summary

1. Clone repo → `npm install` in `backend/` and `frontend/`
2. Copy `.env.example` → `.env` in both packages (Atlas URI in backend, API URL in frontend)
3. `cd backend && npm run seed`
4. `npm run dev` in backend (port 5001) and frontend (port 5173)
5. `npm test` in backend for state machine tests

See [README.md](README.md) for full instructions.
