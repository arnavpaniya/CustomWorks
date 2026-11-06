# Project Continuity Snapshot

**Last Updated**: 2026-11-06T09:47:00+05:30  
**Last Task**: Fixed design review metadata/file rendering, clay visual styling for printing queue & order inspector drawer, operator logs persistence, and Google Ads purchase conversion tag.

## Architecture & Subsystems
- `client/` — Next.js 16 (App Router, Tailwind v4, Zustand, Port 3000)
- `backend/` — Express API (Neon Serverless PostgreSQL `store.js`, Port 4000)
- `admin/` — Next.js 16 Admin Dashboard (Claymorphic UI, Port 3002)
- **Database**: Live Neon PostgreSQL project `customworks`

## Dev Run Commands
- Client: `npm run dev --prefix client`
- Backend: `npm run dev --prefix backend`
- Admin: `npm run dev --prefix admin`
- Test: `npm --prefix backend test` (44/44 passing)
- Builds: `npm --prefix client run build` | `npm --prefix admin run build`

## Key Architectural Quirks & Gotchas
- **Invoices**: Express backend blocks static `/uploads` serving for security. HTML invoices must inline assets as base64 (`data:image/png;base64,...`) or SVG so client PDF download and print view never drop images.
- **Invoice Builder**: Saving edits in `admin/app/invoice-generator/page.tsx` must preserve existing order status and line item prices (`item.unitPrice`), never forcing `artwork_review` or setting rate 0.
- **Design Approvals**: `getPendingDesigns` scans orders in `artwork_review` and items marked `pending_approval`/`change_requested`. Items preserve `customSummary`, `options`, `designPreviewUrl`.
- **Custom Summary & Design Help**: Checkout serializes `customSummary` with `Artwork:`, `ArtworkUrl:`, `Needs Design Help`, and `Specs:`. Admin dashboard `parseCustomOptions` extracts `needsDesignHelp`, file lists, and specifications with fallback to `customization` and `options`.

## Recent Changes & Touchpoints
- `client/app/(storefront)/(public)/order-success/page.tsx`:
  - Added Google Ads purchase conversion event tracking (`AW-18534905847/5JddCMHw7rIdEPfvkIZF`) with dynamic order value and transaction ID, guarded to fire once per confirmation.
- `client/app/(storefront)/(public)/checkout/page.tsx`:
  - Robust `parseCustomSummary` supporting whitespace-agnostic delimiter and `serializeCustomSummary` ensuring `needsHelp`, `specs`, and artwork files are always forwarded in checkout payload.
- `admin/app/dashboard/page.tsx`:
  - Restyled Printing Queue cards to native clay theme (`bg-white`, border `#E8E4DC`, text `#1C1E23`, detail container `#FAF8F5`).
  - Restyled Order Inspector slide-in drawer from dark legacy classes (`bg-[#070b13]`, `bg-[#111827]`) to full clay theme (`bg-[#FAF8F5]`, header `bg-white`, cards `bg-white` border `#E8E4DC`).
  - Replaced stock Unsplash photo placeholder with actual product thumbnail or clean package icon.
  - Enhanced `parseCustomOptions` to return `needsDesignHelp` and extract multi-file URLs/names and design specifications from all sources.
  - Added prominent "Design Help Needed" amber badge and alert box in Design Review cards and Order Inspector.
  - Added `credentials: "include"` and `changedBy: operatorName` to `handleAdvanceStatus` and `handleAddNote` so operator logs persist accurately.
- `backend/routes/orders.js` & `backend/store.js`:
  - Enforced recording operator identity (`(req.admin && req.admin.username) || changedBy || operatorName || 'Admin'`) in status history and operator notes.
  - Added `amount` to `GET /:id/status` and `POST /:id/verify-payment` responses for accurate analytics tracking.
- `backend/services/storageService.js`:
  - Added local disk fallback in `uploadToCloud` when `CLOUDINARY_URL` is absent.
