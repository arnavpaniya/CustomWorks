# Project Continuity Snapshot

**Last Updated**: 2026-11-03T23:53:00+05:30  
**Last Task**: Removed "Verifying session..." splash from admin login and "Synchronizing Command Ledger..." preloader overlay from dashboard.

## Architecture & Subsystems
- `client/` — Next.js 16 (App Router, Tailwind v4, Zustand, Port 3000)
- `backend/` — Express API (Neon PostgreSQL `store.js`, Nodemon, Port 4000)
- `admin/` — Next.js 16 Admin Dashboard (Claymorphic UI, Port 3002)
- **Database**: Live Neon PostgreSQL project `customworks`

## Dev Run Commands
- Client: `cd client && npm run dev`
- Backend: `cd backend && npm run dev`
- Admin: `cd admin && npm run dev`

## Key Architectural Quirks & Gotchas
- Preloaders removed from `admin/app/page.tsx` and `admin/app/dashboard/page.tsx` for immediate screen rendering without blocking session overlays.
- Order Lifecycle Pipeline:
  1. `order_received` (Payment completed/verified -> Invoicing Queue)
  2. `artwork_review` / `designing` (Invoice compiled/advanced -> Design Review)
  3. `approved_for_printing` / `printing_in_progress` (Design approved -> Printing Queue)
  4. `ready_to_ship` / `dispatched` / `delivered` (Printing completed -> Orders Ledger)

## Recent Changes & Touchpoints
- `admin/app/page.tsx`:
  - Removed blocking `checkingExistingSession` splash overlay (`Verifying session...`). Session verification runs transparently in background.
- `admin/app/dashboard/page.tsx`:
  - Removed full-screen overlay `<AnimatePresence>` loader (`Synchronizing Command Ledger...`).
- `CONTINUITY.md`:
  - Synchronized snapshot state.
