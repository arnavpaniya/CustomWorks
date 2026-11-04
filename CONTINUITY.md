# Project Continuity Snapshot

**Last Updated**: 2026-11-04T19:17:00+05:30  
**Last Task**: Added State & City dropdowns with automatic Pincode lookup.

## Architecture & Subsystems
- `client/` — Next.js 16 (App Router, Tailwind v4, Zustand, Port 3000)
- `backend/` — Express API (Neon PostgreSQL `store.js`, Nodemon, Port 4000)
- `admin/` — Next.js 16 Admin Dashboard (Claymorphic UI, Port 3002)
- **Database**: Live Neon PostgreSQL project `customworks`

## Dev Run Commands
- Client: `cd client && npm run dev`
- Backend: `cd backend && npm run dev`
- Admin: `cd admin && npm run dev`
- Data Reset: `node backend/cleanup-data.js`

## Recent Changes & Touchpoints
- **Pincode Auto-Lookup & Location Dropdowns**:
  - `client/lib/india-locations.ts` & `admin/lib/india-locations.ts`:
    - Full list of all 36 Indian States and Union Territories (`INDIA_STATES`).
    - Comprehensive directory of major cities and districts mapped per state (`INDIA_CITIES_BY_STATE`).
    - Smart pincode prefix routing map + resolver.
  - `client/app/api/pincode/[pincode]/route.ts` & `backend/routes/pincode.js`:
    - Fast server-side lookup endpoint querying Postal Pincode API with timeout and static prefix fallback.
    - Caches responses for 7 days (`Cache-Control: public, s-maxage=604800`).
  - `client/components/common/IndiaLocationFields.tsx`:
    - Reusable interactive location selector component.
    - Enters 6-digit Pincode -> auto-detects and auto-populates City & State.
    - State dropdown dynamically cascades the available cities for that state.
    - City dropdown includes all state cities, preserves auto-detected city, and includes "+ Other / Enter City Manually" fallback.
  - `client/app/(storefront)/(public)/checkout/page.tsx`:
    - Integrated `IndiaLocationFields` into shipping address step.
    - Relaxed city validation regex (`/^[a-zA-Z\s\-().,]+$/`) to support hyphenated and parenthesized city/district names.
  - `client/app/(storefront)/(account)/dashboard/page.tsx`:
    - Replaced manual city/state/pincode inputs with `IndiaLocationFields` in profile edit and onboarding modals.
  - `admin/app/dashboard/page.tsx`:
    - Upgraded order inspector address edit form with auto-filling pincode input and cascading State & City dropdowns.
- `CONTINUITY.md`:
  - Updated snapshot.
