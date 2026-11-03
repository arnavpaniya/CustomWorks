# Project Continuity Snapshot

**Last Updated**: 2026-11-04T00:42:00+05:30  
**Last Task**: Fixed product database image not showing in Admin Studio & Storefront.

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
- Product Image Streaming & Display Fix:
  - **Root Cause**: Backend Helmet had default `Cross-Origin-Resource-Policy: same-origin`, causing browsers on `customworks-admin.vercel.app` and `customworks.in` to block image loads from `customworks.onrender.com`. In addition, `admin/proxy.ts` CSP `img-src` was missing `https://customworks.onrender.com`.
  - **Backend (`backend/server.js` & `backend/routes/products.js`)**:
    - Configured Helmet with `crossOriginResourcePolicy: { policy: 'cross-origin' }`.
    - Added `Cross-Origin-Resource-Policy: cross-origin` and `Access-Control-Allow-Origin: *` to the `/api/products/images/:id` streaming route.
  - **Admin Security (`admin/proxy.ts`)**:
    - Added `https://customworks.onrender.com https://*.onrender.com https://www.customworks.in` to CSP `img-src`.
  - **Next Configs (`admin/next.config.ts` & `client/next.config.ts`)**:
    - Added remote patterns and set production `apiUrl` fallback to `https://customworks.onrender.com/api` so rewrites proxy reliably.
  - **Admin Studio UI (`admin/app/dashboard/page.tsx`)**:
    - Added `crossOrigin="anonymous"` to product image tags.
    - Updated `handleProductImgError` to intelligently retry via relative proxy and direct backend host before fallback.
- `admin/app/dashboard/page.tsx`:
  - Mobile responsive drawer and topbar hamburger menu.
- `client/components/layout/Footer.tsx`:
  - Mobile newsletter subscribe responsive layout.
- `CONTINUITY.md`:
  - Updated snapshot.
