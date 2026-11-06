# Project Continuity Snapshot

**Last Updated**: 2026-11-06T15:08:00+05:30  
**Last Task**: Executed complete data purge: cleared orders, order sequence reset to 1 (`CW-00001`), payments, notifications, audit logs, page views, and uploaded files.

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
- **Upload File Storage**: Uploaded design files persist in Neon DB (`uploaded_files` table) with fallback to local disk. Survives Render container rebuilds and ephemeral disk resets. Served via secure explicit `GET /uploads/:folder/:filename` handler (bypassing static directory exposure).
- **Design Previews & PDFs**: PDF artwork files cannot render in `<img>` tags; `DesignPreviewBox` detects `.pdf` and renders a dedicated badge card with view/download links. Image load errors fall back gracefully to product image or named placeholder rather than hiding into blank voids.
- **Invoices**: Express backend blocks static `/uploads` serving for security. HTML invoices inline assets as base64 (`data:image/png;base64,...`) or SVG so client PDF download and print view never drop images.
- **Custom Summary & Design Help**: Checkout serializes `customSummary` with `Artwork:`, `ArtworkUrl:`, `Needs Design Help`, and `Specs:`. Admin dashboard `parseCustomOptions` extracts `needsDesignHelp`, file lists, and specifications with fallback to `customization` and `options`.

## Recent Changes & Touchpoints
- `backend/store.js`:
  - Added `uploaded_files` table (`id`, `folder`, `filename`, `original_name`, `mime_type`, `data BYTEA`, `size_bytes`) in `initDB`.
  - Added `saveUploadedFile` and `getUploadedFile` helpers.
  - Added seed check for `CW-00001` design artwork to prevent missing preview.
- `backend/services/storageService.js`:
  - When `CLOUDINARY_URL` is absent, automatically saves upload file buffer to Neon DB `uploaded_files` table in addition to local disk.
- `backend/server.js`:
  - Added explicit, sanitized `GET /uploads/:folder/:filename` route handler with folder allowlist, database check first, and local disk fallback. Passes security audit (`privateFiles.test.js`).
- `admin/app/dashboard/page.tsx`:
  - Implemented `DesignPreviewBox` component handling PDFs, live image previews, product fallbacks, and named placeholders.
  - Replaced flawed `<img onError={e => display='none'}>` in Design Review cards and Order Inspector drawer.
  - Hooked hover overlay and download buttons directly to `downloadFile(firstUrl, filename)` with automatic fallback.
