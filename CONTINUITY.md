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
   - Verified production build and live dev server on `http://localhost:3002`.
