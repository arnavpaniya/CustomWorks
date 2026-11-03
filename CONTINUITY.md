# Project Continuity Snapshot

**Last Updated**: 2026-11-04T00:03:00+05:30  
**Last Task**: Executed complete database test data cleanup. Reset all metrics and test records to 0.

## Architecture & Subsystems
- `client/` — Next.js 16 (App Router, Tailwind v4, Zustand, Port 3000)
- `backend/` — Express API (Neon PostgreSQL `store.js`, Nodemon, Port 4000)
- `admin/` — Next.js 16 Admin Dashboard (Claymorphic UI, Port 3002)
- **Database**: Live Neon PostgreSQL project `customworks` (`ep-calm-dawn-aqw1ocfk-pooler.c-8.us-east-1.aws.neon.tech`)

## Dev Run Commands
- Client: `cd client && npm run dev`
- Backend: `cd backend && npm run dev`
- Admin: `cd admin && npm run dev`
- Data Reset: `node backend/cleanup-data.js`

## Recent Changes & Touchpoints
- `backend/cleanup-data.js`:
  - Purged test orders (6 orders cleared).
  - Purged test payments (1 payment cleared).
  - Purged test notification logs (3 logs cleared).
  - Purged test newsletter subscribers & broadcasts (reset to 0).
  - Purged test page views (7869 views reset to 0).
  - Preserved admin users, product catalog (`products`), and system settings (`settings`).
- `CONTINUITY.md`:
  - Updated snapshot.
