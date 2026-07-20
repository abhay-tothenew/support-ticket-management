# AI Prompts — Implementation

Phased prompts used (see PH-004 through PH-013):

| Phase | Prompt pattern |
| ----- | -------------- |
| 1 | Backend scaffold — Express + MongoDB |
| 2 | Mongoose models and seed |
| 3 | State machine service |
| 4 | Ticket and user API routes; status only via `/status` |
| 5 | Integration tests TC-SM-01–11 |
| 6 | React foundation — router, API client, acting user |
| 7 | Ticket list and create UI |
| 8 | Detail, edit, status actions, comments |

## Example (Phase 7)

> Implement Phase 7 (T-701–T-710): ticket list and create UI. Debounced search, status filter, TicketForm with validation, redirect on success. Reference @spec.md @tasks.md @api/client.js

## Rules followed

- One phase per prompt
- Log as PH-XXX in prompt-history.md
- No Stretch features unless Core complete
