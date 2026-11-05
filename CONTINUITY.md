# Project Continuity Snapshot

**Last Updated**: 2026-11-06T03:51:00+05:30  
**Last Task**: Purged test orders, payments, notifications, page views, and reset order ID sequence to 1. Preserved admin accounts & product catalog.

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
- **Design Approvals**: `getPendingDesigns` scans orders in `artwork_review` and items marked `pending_approval`/`change_requested`. Items must preserve `customSummary`, `options`, `designPreviewUrl`.

## Recent Changes & Touchpoints
- `backend/services/invoiceService.js`:
  - Inlined base64 logo (`client/public/images/logo-light-v2.png`) and cursive verified signature.
  - Dynamically generated UPI payment QR code via `qrcode.toDataURL`.
- `client/app/(storefront)/(public)/checkout/page.tsx`:
  - Passes `customSummary` and `designPreviewUrl` in `items` payload during checkout.
- `backend/schemas/checkout.js` & `backend/services/pricingService.js` & `backend/store.js`:
  - Allowed and forwarded `customSummary`, `designPreviewUrl`, `options` through checkout validation and `calculateOrderPricing`.
  - Added `price: unitPaisa / 100` alongside `unitPrice`.
- `admin/app/dashboard/page.tsx`:
  - Restyled Design Review cards to native Clay Theme (`clay-card` white, `#FAF8F5` details box, `#1C1E23` text contrast).
  - Added catalog product image fallback and multi-file download pills.
- `admin/app/invoice-generator/page.tsx`:
  - Fixed line item rate extraction fallback (`item.price ?? item.unitPrice`).
  - Preserved existing `orderStatus` and item design metadata when saving.
