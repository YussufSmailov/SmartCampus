# Smart Campus Room Availability Checker

Classroom project (fictional data only, no login, no database, no real AI calls).
Pick a room from a fictional catalog, enter a start and end time in minutes after midnight and press
"Check availability". The rule engine in `src/domain/availability.ts` decides (AC1-AC6).
The optional "Explain availability" button asks a **mock LLM adapter** for a short student-friendly
explanation of that decision; it never changes the decision.

## Setup
npm ci, then npm run dev (local), npm test, npm run lint, npm run build.

## Folder layout
- `src/data/rooms.ts` - fictional rooms and bookings (frozen)
- `src/domain/` - availability rules, room filters, time helpers, explanation pipeline and mock adapter
- `src/components/` - UI components (FilterPanel, RoomList, TimeField, ResultBanner, ExplainPanel)
- `src/tests/` - Vitest unit and UI tests

See AGENTS.md for the rules AI coding agents must follow.
