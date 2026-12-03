# Smart Campus Room Availability Checker

Classroom project (fictional data only, no login, no database, no real AI calls).
Pick a room from a fictional catalog, enter a **start time** (minutes after midnight) and a **duration**
(minutes) and press "Check availability". The rule engine decides Available / Unavailable / Invalid input
and shows a reason code (AC1–AC6). The optional "Explain availability" button asks a **mock LLM adapter**
for a short explanation; it never changes the decision.

## Requirements
- Node.js 18 or newer (tested with Node 20+) and npm

## Setup
```bash
npm ci          # install the exact dependency versions from package-lock.json
npm run dev     # start the local dev server (http://localhost:5173)
```

## Tests and checks
```bash
npm test        # Vitest unit + UI tests (vitest run)
npm run lint    # ESLint
npm run build   # type-check (tsc -b) + production build (vite build)
```
All three must pass before a pull request can be merged.

## Shared acceptance criteria
| AC | Rule |
|---|---|
| AC1 | start time is in the future (fixed "now" = 09:00) |
| AC2 | duration is > 0 and ≤ 120 minutes |
| AC3 | overlapping bookings are unavailable (touching endpoints are allowed) |
| AC4 | a blocked room is unavailable |
| AC5 | the result is clear; bookings remain unchanged |
| AC6 | invalid inputs show understandable feedback |

## Folder layout
- `src/data/rooms.ts` – fictional rooms and bookings (frozen, never mutated)
- `src/domain/` – contract/validation (`contract.ts`), availability rules, filters, time helpers, explanation pipeline and mock adapter
- `src/components/` – UI components
- `src/tests/` – Vitest unit and UI tests
- `docs/practice13/` – Practice 13 workflow evidence (issues, review, agent task)

## Team workflow
Work happens in issues → feature branches → pull requests. Nobody pushes directly to `main`;
every PR needs passing tests and approval from a human reviewer who is not the author.
See AGENTS.md for the rules AI coding agents must follow.
