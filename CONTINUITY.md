# Project Continuity Snapshot

**Last Updated**: 2026-10-23
**Current Task**: Full Stack Backend, Database & Admin Panel Integration & Redesign.

## Architecture & Subsystems
- **`client/`**: Next.js 16 (Turbopack, Tailwind CSS v4, Framer Motion, Zustand). Port `3000`. Configured with `NEXT_PUBLIC_API_URL=http://localhost:4000/api`.
- **`backend/`**: Node.js + Express API + Neon PostgreSQL pool (`store.js`). Port `4000`. Running with nodemon on port 4000.
- **`admin/`**: Next.js Admin portal (Next.js 16, Tailwind v4). Port `3002`. Configured with `NEXT_PUBLIC_API_URL=http://localhost:4000/api`.
- **Database**: Live Neon PostgreSQL project `customworks` (`restless-boat-24412003`), org `org-royal-violet-65388846`, region `aws-us-east-1`.

## Live Database Verified
- Tables: `orders`, `products` (38 items), `leads`, `admins` (3 admins: Arnav, tanmay, mohith), `payments`, `settings`, `whatsapp_notifications`, `page_views`, `audit_log`, `razorpay_webhook_events`.
- Connection verified and tested directly and via pooled endpoint.
- Public APIs tested: `GET /api/products/public`, `GET /api/settings/public`.

## Active Goals
1. Connect Main Website, Backend API, and Admin Panel locally and in production (Done).
2. Admin Panel Redesign (Task 1 Complete):
   - Transformed entire Admin Panel into full Claymorphism with subtle warm porcelain/eggshell foundation (`#F4F1EA`), soft pastel accents (lavender `#F2EEFB`, mint `#EDF7F1`, sky `#EDF4FB`, peach `#FCF1EC`, butter `#FDF8EB`), and crisp ink typography (`#1C1E23`).
   - Implemented clay utilities in `admin/app/globals.css`: `clay-card`, `clay-panel`, `clay-btn-primary`, `clay-btn-secondary`, `clay-btn-inset-active`, `clay-input` (debossed), and pastel clay badges (`clay-badge-lavender`, `clay-badge-emerald`, `clay-badge-amber`, `clay-badge-rose`, `clay-badge-sky`, `clay-badge-slate`).
   - Redesigned Admin Login (`admin/app/page.tsx`), Admin Layout (`admin/app/layout.tsx`), Dashboard Shell & Sidebar (`admin/app/dashboard/page.tsx`), and Invoice Generator (`admin/app/invoice-generator/page.tsx`).
   - **Dev Login Bypass Mode Enabled**: Admin login requirement temporarily stopped so the user can make edits freely:
     - `admin/app/page.tsx`: Automatically forwards straight to `/dashboard`, setting developer session (`Arnav`).
     - `admin/app/dashboard/page.tsx`: Removed login redirect kickout; keeps session active.
     - `backend/middleware/auth.js`: Allows dev requests without token or with bypass token to authenticate as owner `Arnav`.
3. Mobile View Alignment & Responsiveness Fixes (Task 2 Complete):
   - Product Details (`ProductDetailClient.tsx`):
     - Feature Chips: Removed rigid `truncate` that cut "Premium Card Stock (300 GSM)" into "300 ..."; now wraps cleanly via `line-clamp-2` with `min-h-[74px]`.
     - Trust Strip: Replaced overflow-prone flex wrap with a responsive 3-column grid (`grid grid-cols-3 gap-1.5 sm:gap-3`) preventing "Quality Guarantee" from being clipped on mobile.
     - Product Options: Replaced fixed `h-9` with `min-h-[38px] py-1.5 px-3` preventing awkward button height & text clipping on long option labels.
     - Gallery Thumbnails: Added `px-1 gap-2 snap-x scroll-smooth overscroll-x-contain` with `w-15 h-15` so all thumbnails fit comfortably without awkward edge cutoffs.
   - Homepage How It Works (`HowItWorks.tsx`):
     - Cycle Steps: Replaced `truncate` with `line-clamp-2 sm:line-clamp-none break-words` so step taglines ("Bring your sketch, vector file, or simple requirement") display fully without "...".
     - Return Loop Note: Added `flex-wrap gap-2` preventing text collision and clipping of "CONTINUOUS LOOP".
   - Catalogue Grid (`ProductCard.tsx`):
     - Category Eyebrow: Replaced rigid `truncate` with `line-clamp-1 text-[9.5px]` preventing truncation of longer categories ("MARKETING & PROMOT...").
     - Card Footer: Optimized price & `Customize` button padding (`px-2 sm:px-2.5 py-1.5`) for compact 2-column mobile display without edge collision.
   - Verified 33/33 Next.js routes built cleanly with 0 TypeScript/lint errors.
