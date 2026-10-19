# Admin security hardening fixlog

## Architecture summary (discovery before changes)

- **Admin UI:** Next.js App Router 16.4.2 / React 19.3.1 in `admin/`. It consists of a login page, a client-rendered dashboard, and an invoice generator. A Next Proxy now handles the optional edge gate and security headers; there are no Next API routes, server actions, or server-side database access.
- **Authentication:** The UI calls a separate Express API (`backend/`) using `adminToken` and `adminRefreshToken` HTTP-only cookies. Access tokens are HS256 JWTs; refresh tokens are bcrypt hashes in the `admins` row. Existing role checks recognize `admin` and `superadmin`; there is no owner/staff/read-only permission model or MFA.
- **Data stores:** `backend/store.js` connects directly to PostgreSQL using `DATABASE_URL`, initializes/migrates tables at process startup, and exports shared data-access methods. Orders, payments, products, leads, settings, invoices, notification logs, and administrators are stored there. The admin UI also uses browser localStorage for the username and JWT fallback handling is present in the API middleware.
- **Third parties:** Vercel hosts the Next.js admin; the API is configured for a Render-style proxy. The code integrates Razorpay, Cloudinary, Nodemailer/SMTP, Google customer auth, and WhatsApp notification services. No Supabase or ORM is used. `client/` is the separate storefront.
- **External security boundary:** Admin data authorization is implemented in Express handlers/middleware, not in Next.js. The API has public storefront endpoints and admin endpoints sharing the same Express app and database.
- **Public build variables:** `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL` (example only); code reads both. These are public configuration, not secrets. No other `NEXT_PUBLIC_` reference was found in the admin source.

## A-01 — Public administrator creation

- **Files changed:** `admin/app/page.tsx`, `backend/routes/auth.js`, `backend/security/adminRegistration.js`, `backend/store.js`, `backend/middleware/auth.js`, `scripts/create-owner.ts`, `scripts/list-admins.ts`, `backend/test/adminRegistration.test.js`.
- **Finding:** Registration was not open to a request without the `x-admin-registration-secret`, which returned 404. However, the route created arbitrary administrator roles based only on a reusable environment secret, with no authenticated owner session. The public UI exposed a registration form. It was therefore not safely owner-authorized.
- **Fix:** Removed public registration UI. The API registration route now always returns 404, independent of request headers/body. Added a transactional one-time owner CLI (refuses if an owner exists), account listing CLI, `created_at`/`last_login` tracking, and owner role acceptance in authentication middleware. Account listing output is limited to requested account metadata.
- **Verification:** `node --test backend/test/adminRegistration.test.js` passed 3 tests: unauthenticated request, caller-supplied owner fields, and forged registration-secret header all return 404. `node --check` passed for API and test modules. Admin type-check passed after resolving an import error. The production database was not contacted, so account inventory and live route behavior remain unverified. Existing admin login still accepts legacy `admin`/`superadmin` roles.
- **Status:** Partially fixed (owner invite, MFA enrolment, and production DB inventory still require implementation/owner decisions).

## Route and data-access inventory

The Next.js UI has no API handlers or server actions. Backend authorization is currently endpoint-level `authMiddleware` (which accepts `admin`/`superadmin` but does not distinguish their permissions). Public storefront endpoints are identified as such below. This is an inventory of Express route declarations; database methods live in `backend/store.js` and are called by these routes. The API has no pagination in its list methods today.

| Method and route | Current gate / intended role |
|---|---|
| GET `/api/auth/admin-me` | authenticated admin |
| POST `/api/auth/admin-login` | public login (rate limit) |
| POST `/api/auth/admin-register` | disabled; owner-only invite replacement required |
| POST `/api/auth/admin-verify-email` | public verification (legacy flow; owner input needed) |
| POST `/api/auth/admin-refresh-token` | refresh cookie (legacy; server-side revocation incomplete) |
| POST `/api/auth/admin-logout` | authenticated admin |
| POST `/api/auth/admin-forgot-password`, `/admin-reset-password` | disabled; always 404 pending owner reset tooling |
| POST `/api/auth/admin-change-password` | authenticated admin |
| GET `/api/orders` | authenticated admin; list all |
| POST `/api/orders/checkout` | customer auth |
| GET `/api/orders/customer/:email`, `/public/:id`, `/:id/verify-payment` | customer or admin verification |
| GET `/api/orders/notifications`, `/:id`; PATCH `/:id/status`; POST `/:id/notes`, `/:id/payments`; PUT `/:id` | authenticated admin |
| POST `/api/orders/webhook` | payment provider signature (must verify configured secret) |
| GET `/api/designs/pending`; PATCH `/:orderId/:itemId/approve`, `/reject`; POST `/:orderId/:itemId/print-ready`, `/submit-revision`, `/submit-whatsapp-approval` | authenticated admin |
| POST `/api/designs/upload-temp` | public upload (rate limit and file validation) |
| GET `/api/analytics/summary` | authenticated admin |
| POST `/api/analytics/track` | public analytics ingest |
| POST `/api/invoices/:orderId`; POST `/api/invoices/upload/:orderId` | authenticated admin |
| GET `/api/invoices/:orderId` | customer auth |
| GET `/api/products` and `/public` | public product reads |
| POST `/api/products`; PUT/DELETE `/api/products/:id` | authenticated admin; should be owner/staff per least privilege |
| POST `/api/leads` | public lead submission |
| GET `/api/leads`; PATCH `/api/leads/:id` | authenticated admin |
| GET `/api/settings/public` | public settings read |
| GET `/api/settings`; POST `/api/settings`, `/bulk` | authenticated admin; should be owner-only for sensitive settings |
| GET `/api/health`, `/` | public status (health currently bare `ok`; root leaks version/status text) |
| GET `/uploads/*` | public static file server; invoice/design files are not individually authorized today |

### Data-access functions

`backend/store.js` exposes data methods directly and does not perform role checks itself. Access is inherited from the API handler (where present), so direct internal calls are trusted and least-privilege is not enforced in the data layer. Function inventory:

- Orders/payments: `getOrders`, `getOrdersByCustomerEmail`, `createOrder`, `getOrderById`, `setOrderGatewayId`, `getOrderByGatewayId`, `claimWebhookEvent`, `updateOrderStatus`, `addOrderNote`, `recordOrderPayment`, `completeOrderPayment`, `updateOrderInvoiceUrl`, `updateSwipeInvoice`, `updateOrderDetails`, `updateOrderArtworkReview`.
- Designs: `approveDesignItem`, `rejectDesignItem`, `getPendingDesigns`.
- Products: `getProducts`, `addProduct`, `updateProduct`, `deleteProduct`.
- Analytics: `recordPageView`, `getAnalyticsSummary`.
- Leads: `getLeads`, `createLead`, `updateLeadStatus`.
- WhatsApp notifications: `getWhatsappNotifications`, `logWhatsappNotification`.
- Settings: `getSettings`, `updateSetting`.

Parameterized SQL is used throughout the inspected store methods. The module connects with one broad `DATABASE_URL` role, initializes schema on import, and has no read-only report role or row-level policies.

## A-02 to A-13 and extra items

| ID | Status | Evidence / limitation |
|---|---|---|
| A-02 Network exposure | Partially fixed | Added opt-in server-side Cloudflare Access JWT signature/issuer/audience/expiry verification in Next Proxy. Missing config fails closed with 404 when enabled. Unit tests cover valid, expired, wrong audience, bad signature, and local-disabled mode; local HTTP request with the gate enabled and no assertion returned 404. Deployment protection/DNS and production config still need owner setup. |
| A-03 Stored XSS | Partially fixed | Source scan found no dangerouslySetInnerHTML in admin/backend, and customer values are generally React text nodes. Strict CSP Report-Only is in place. Customer-controlled href/image URLs, SVG/file handling, and payload tests across mail/PDF/exports remain. |
| A-04 Authentication strength | Partially fixed | Login has per-IP rate limiting; current auth lacks MFA, shared account/IP throttling, generic timing-equalized unknown-user behavior, breach checking, and login notifications. |
| A-05 Password reset | Partially fixed | Public forgot/reset paths now return 404 before legacy handlers, the login link is removed, and the UI directs operators to an owner. Unit test covers empty, enumeration, and token/password payloads. Owner reset CLI/UI with forced MFA re-enrollment is still needed; route-level API test not run against a live backend. |
| A-06 Authorization | Partially fixed | API inventory is above. Middleware roles remain broad and are not enforced with least privilege per action. Next has no server actions/routes. Admin/storefront Next and React are pinned to Next 16.4.2 / React 19.3.1. Admin/backend production audits report no findings. Current Next advisories list 16.4.1 as patched for Oct 14 criticals; this repo uses 16.4.2, and the x-middleware-subrequest header is stripped. Per-role/object authorization remains incomplete. |
| A-07 Preview scoping | Partially fixed | Backend refuses non-production startup with `rzp_live_` credentials, a DB URL labeled production/prod, or a URL whose SHA-256 matches `PRODUCTION_DATABASE_URL_SHA256`. Unit tests cover both protections. Owner must configure the URL fingerprint in non-production and set Vercel scopes/protection. |
| A-08 Exports/PDF/email | Needs review | Admin PDF generation is browser-side jsPDF; no repository CSV/XLSX export endpoint found in the listed admin pages. Backend email and invoice flows need sink-by-sink escaping and rate/queue controls. |
| A-09 Sessions/CSRF | Partially fixed | Existing API uses short-lived JWT and DB-stored refresh hash, but no absolute/idle server-side session, `__Host-` cookie, session inventory, complete CSRF/origin policy, or access-token revocation. |
| A-10 Database | Needs owner input | Direct PostgreSQL means Supabase RLS/anon-key checks do not apply. There is no separate report role and the runtime DB role is broad. Migrations happen on API startup. Backup, grants and privilege verification require DB owner. |
| A-11 Image optimizer | Fixed in code | Next Image has no remote patterns (admin uses local optimized assets and external `<img>` previews), no `domains`, smaller device/image sizes, and a one-hour minimum TTL. Local unconfigured image URL returned 400; configured sizes exclude 3840. |
| A-12 Audit/incident | Partially fixed | `INCIDENT_RESPONSE.md` created. No append-only security event table or alert delivery has been implemented. |
| A-13 Headers/config | Partially fixed | Added nonce-based CSP Report-Only through Next Proxy, no `unsafe-inline`/`unsafe-eval`, restrictive directives, required headers, `no-store`, robots metadata and `/robots.txt`; minimalized login copy. Local curl verified headers on `/` and `/dashboard`, and verified gate-denial headers with a 404. Proxy gate-denial responses also set the required security headers. CSP remains Report-Only pending violation review. `security.txt` has a proposed contact that owner must verify. |
| Supply chain / repo hygiene | Partially fixed | All direct package versions are exact, Dependabot config added, and backend/admin test scripts added. Production audits: admin 0, backend 0, client 10 high. Full audits: admin 5 high (eslint-config-next/plugin, braces, fast-glob, micromatch), backend 3 high (nodemon/chokidar/braces), client 12 high. Suggested fixes require major downgrades (Next ESLint config 14.2.35, nodemon 1.14.10, Firebase 9.14.0, shadcn 1.0.0), so documented, not forced. A custom value-withheld history scan found historical Razorpay live credentials in checkout and the backend Razorpay service at commits 42c3430, 84ab480, and a05c4ad; other heuristic matches need Gitleaks triage. Existing CI uses npm ci, production audits, and Gitleaks with full history fetch. Gitleaks was not installed locally, so its scan result remains unverified. `.env*` is ignored. |

### Files changed or reviewed by issue

| ID | Files changed or reviewed | Verification |
|---|---|---|
| A-01 | Changed: admin login page; auth route/middleware; DB schema; bootstrap/list CLIs; registration handler and tests. | Registration tests pass for unauthenticated, forged-role, and forged-secret calls. Production DB inventory was not run. |
| A-02 | Changed: Next Proxy and Cloudflare JWT verifier/tests; manual TODO. | JWT signature/issuer/audience/expiry tests pass; no live edge provider config tested. |
| A-03 | Reviewed: admin dashboard/invoice UI, backend uploads/mailer. Changed CSP in Proxy. | No dangerouslySetInnerHTML found; full customer payload test matrix not run. |
| A-04 | Changed: backend non-production environment guard and tests. Reviewed auth route. | Guard tests pass; MFA, lockout, and account timing remain missing. |
| A-05 | Changed: auth routes, password-reset rejector, login page, tests. | Reset handler/UI source tests pass; no live API integration test. |
| A-06 | Changed: Next Proxy/header cleaner, backend middleware, tests, Next/React manifests and locks. | Forged internal-header tests and build pass; complete role/object matrix not run. |
| A-07 | Changed: backend startup guard/test and backend env example. | Live-key and production-DB fingerprint tests pass; Vercel env scope not inspected. |
| A-08 | Reviewed: admin PDF code, backend invoice and mail services. | No CSV/XLSX route found; no malicious payload round-trip tests. |
| A-09 | Changed: admin no-store response config. Reviewed backend cookies/session. | Local headers verified; session/CSRF lifecycle incomplete. |
| A-10 | Reviewed: backend store, routes and server startup. | SQL source review only; no database access, backup restore, or grants test. |
| A-11 | Changed: admin Next image config. | Local optimizer rejection test returned 400. |
| A-12 | Added: incident response document. | Runbook review only; audit log/alert delivery absent. |
| A-13 | Changed: Next config, Proxy CSP, layout/page, robots route, security.txt. | Local curl header checks pass on login and dashboard. Security contact requires owner confirmation. |
| Supply chain | Changed: direct pins/lockfiles, Dependabot config. | Builds and audits as summarized above; local history scanner unavailable. |

### Verification summary

- Admin: Next production build and TypeScript check passed; 4 admin unit tests passed; targeted ESLint on changed UI/Proxy/security files passed. Whole admin lint still fails with 59 errors in the existing dashboard.
- Backend: 12 unit tests passed, including registration/reset, forged middleware header, environment guard, Razorpay service and upload validation.
- Storefront: production build and TypeScript check passed on the upgraded Next/React versions. Whole storefront lint still fails with 71 existing errors.
- HTTP checks: login and dashboard returned 200 with required security headers; image optimizer remote URL returned 400; with REQUIRE_ACCESS_GATE=true and no Cloudflare assertion, response returned 404 with security headers.
- Registry audits: production findings are admin 0, backend 0, storefront 10 high. Full findings are admin 5 high, backend 3 high, storefront 12 high. Historical credential matches and rotation actions are listed in the manual TODO.
- Worktree: several unstaged storefront files appeared during this task and were not included in the commits.
