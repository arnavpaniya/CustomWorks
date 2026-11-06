# Project Continuity Snapshot

**Last Updated**: 2026-11-06T15:23:00+05:30  
**Last Task**: Fixed "Item not found in order" on revision/approval upload (added array index fallback `String(idx) === String(itemId)`) and fixed Vercel 404 on viewing uploads by adding `/uploads/:path*` reverse proxy in `admin/next.config.ts` & `client/next.config.ts`.

## Architecture & Subsystems
- `client/` — Next.js 16 (App Router, Tailwind v4, Zustand, Port 3000)
- `backend/` — Express API (Neon Serverless PostgreSQL `store.js`, Port 4000)
- `admin/` — Next.js 16 Admin Dashboard (Claymorphic UI, Port 3002)
- **Database**: Live Neon PostgreSQL project `customworks` (Clean state, sequence restarted at 1)

## Dev Run Commands
- Client: `npm run dev --prefix client`
- Backend: `npm run dev --prefix backend`
- Admin: `npm run dev --prefix admin`
- Test: `npm --prefix backend test` (44/44 passing)
- Builds: `npm --prefix client run build` | `npm --prefix admin run build`

## Key Architectural Quirks & Gotchas
- **Upload File Storage & Proxies**: Uploaded design files persist in Neon DB (`uploaded_files` table). Served via `GET /uploads/:folder/:filename`. Next.js apps (`admin/next.config.ts` and `client/next.config.ts`) include `/uploads/:path*` in `rewrites()` so client and admin domains proxy upload requests directly to the Render backend without 404s.
- **Design Review Item IDs**: Order items in checkout lack dedicated UUIDs; `getPendingDesigns` emits `itemId` as item ID or stringified array index (`"0"`). All design endpoints in `backend/routes/designs.js` (`print-ready`, `submit-revision`, `submit-whatsapp-approval`, `approve`, `reject`) match items via `String(i.id) === String(itemId) || String(i.productId) === String(itemId) || String(idx) === String(itemId)`.
- **Design Previews & PDFs**: PDF artwork files cannot render in `<img>` tags; `DesignPreviewBox` detects `.pdf` and renders a dedicated badge card with view/download links. Image load errors fall back gracefully to product image or named placeholder rather than hiding into blank voids.
- **Invoices**: Express backend blocks static `/uploads` serving for security. HTML invoices inline assets as base64 (`data:image/png;base64,...`) or SVG so client PDF download and print view never drop images.
- **Custom Summary & Design Help**: Checkout serializes `customSummary` with `Artwork:`, `ArtworkUrl:`, `Needs Design Help`, and `Specs:`. Admin dashboard `parseCustomOptions` extracts `needsDesignHelp`, file lists, and specifications with fallback to `customization` and `options`.

## Recent Changes & Touchpoints
- `backend/routes/designs.js`:
  - Updated `print-ready`, `submit-revision`, and `submit-whatsapp-approval` handlers to match items by index (`String(idx) === String(itemId)`), fixing 404 "Item not found in order".
- `admin/next.config.ts` & `client/next.config.ts`:
  - Added `/uploads/:path*` reverse proxy rewrite to `${apiHost}/uploads/:path*`, fixing Vercel 404 when viewing or downloading uploaded design files.
- `backend/store.js`:
  - Added `uploaded_files` table (`id`, `folder`, `filename`, `original_name`, `mime_type`, `data BYTEA`, `size_bytes`) in `initDB`.
  - Added `saveUploadedFile` and `getUploadedFile` helpers.
- `backend/services/storageService.js`:
  - Automatically saves upload file buffer to Neon DB `uploaded_files` table in addition to local disk when `CLOUDINARY_URL` is absent.
- `backend/server.js`:
  - Added explicit, sanitized `GET /uploads/:folder/:filename` route handler with folder allowlist, database check first, and local disk fallback.
- `admin/app/dashboard/page.tsx`:
  - Implemented `DesignPreviewBox` handling PDFs, live previews, and product fallbacks.
