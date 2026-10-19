# CustomWorks codebase facts

**Read-only investigation date:** 2026-10-20  
**Current commit:** `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`  
**Evidence convention:** Every source citation below is a repository-relative path and line number at the commit above (`path:line @ 0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`). Uncommitted working-tree files were not used as evidence. The only newly created deliverable is this file; no application source was edited. Secret values were not read or printed.

## 1. Stack and deployment

### 1. Frameworks, runtime, packages, and advisories

**Answer:** Client and admin are Next.js 16.4.2 / React 19.3.1. `next --version` reported 16.4.2 in both apps. Backend is Express 4.22.3 on Node; local runtime was Node v24.20.0 and CI selects Node 24. `pg` is 8.21.0, Firebase Web SDK is 12.19.0, Razorpay is 2.9.8, and Helmet is 7.2.0. No `firebase-admin` package or ORM is used in application code. Backend package.json includes unused `mongoose` 8.24.5; persistence code uses `pg` directly.

I checked official advisories for current framework versions. The Next.js October 14, 2026 security release says affected Next versions are through 16.4.0 and lists 16.4.1 as patched; repository version 16.4.2 is above that fixed version. The related React Server Components advisory lists 19.3.1 as patched; the repository pins React 19.3.1. Razorpay 2.9.8 is above the affected `<=2.9.6` range in the SDK signature timing-attack report. These checks do not replace a successful lockfile audit. `npm audit --omit=dev` was attempted for all three apps but could not reach `registry.npmjs.org` (DNS/network unavailable), so current transitive advisory counts are **Unknown**. The repo's old audit notes are historical, not current results.

**Evidence:** `client/package.json:11-35`, `admin/package.json:11-29`, `backend/package.json:11-32`, `backend/server.js:1-6`, `.github/workflows/security.yml:12-18` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`. [Next.js Oct 14 security release](https://nextjs.org/blog/nextjs-security-update-october-14-2026), [React RSC advisory](https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3), [Razorpay SDK report](https://github.com/razorpay/razorpay-node/issues/479).

### 2. Deployment targets, process model, and disk

**Answer:** No `vercel.json`, Dockerfile, Procfile, Render/Railway manifest, Fly config, or deployment workflow is present in the repo. `admin/SECURITY_FIXLOG.md` describes Vercel hosting for admin and a Render-style proxy for the API, but this is documentation, not deployment evidence. `backend/server.js` calls `app.listen`, and the package start command is `node server.js`, so the API is written as a long-running Node process, not a serverless function. Whether the platform runs one or multiple instances is **Unknown**. The API writes to `backend/uploads`; whether that disk persists across deploys/restarts is **Unknown** and depends on the host/volume configuration. The repository code falls back to local disk when Cloudinary is absent.

**Evidence:** `backend/server.js:179-183`, `backend/package.json:6-10`, `backend/services/storageService.js:6-14`, `backend/routes/designs.js:18-30,46-59`, `backend/routes/invoices.js:12-25`, `SECURITY_FIXLOG.md:1-12` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 3. Hostnames, CORS, cookies, and proxy assumptions

**Answer:** API CORS origins hard-coded in code are `http://localhost:3000`, `:3001`, `:3002`, `https://customworks.in`, and `https://admin.customworks.in`; comma-separated `ALLOWED_ORIGINS` adds more. Requests without an `Origin` header are allowed. CORS allows credentials, methods GET/POST/PUT/PATCH/DELETE/OPTIONS, and headers Content-Type/Authorization/Cookie. Admin/customer cookies specify no `Domain` attribute, so are host-only; `Path=/`. The API uses `app.set('trust proxy', 1)`, assuming one trusted proxy hop. Actual proxy chain and production `ALLOWED_ORIGINS` are **Unknown**. Admin cookies use `HttpOnly`, `SameSite=Lax`, and `Secure` only when `NODE_ENV === 'production'`; no `__Host-` prefix. Customer token cookie has no HttpOnly flag (set in browser JS), is `Secure; SameSite=Lax; Path=/`, max-age 3600, no Domain.

**Evidence:** `backend/server.js:25-27,54-85`, `backend/routes/auth.js:14-36`, `client/lib/useAuth.ts:17-29` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 4. Environment variables (names only)

**Server/backend names found in code/examples:** `DATABASE_URL` (needed for DB), `JWT_SECRET` (needed for admin auth), `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (checkout), `RAZORPAY_WEBHOOK_SECRET` (webhook), `FIREBASE_PROJECT_ID` (optional; code fallback exists), `NODE_ENV`, `PORT`, `ALLOWED_ORIGINS`, `PRODUCTION_DATABASE_URL_SHA256`, `CLOUDINARY_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `MAIL_REPLY_TO`.

**Admin edge gate names:** `REQUIRE_ACCESS_GATE`, `CF_ACCESS_PUBLIC_KEY`, `CF_ACCESS_ISSUER`, `CF_ACCESS_AUD`. **Admin public build names:** `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`.

**Client server-only name:** `API_URL` (invoice proxy route). **Client public build names:** `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`.

`NEXT_PUBLIC_FIREBASE_API_KEY` and the other Firebase client configuration are intentionally browser-visible configuration, not Firebase service-account credentials. No sensitive server secret was found under a `NEXT_PUBLIC_` name. Hard-coded non-secret fallbacks include Firebase project ID `customwork-a58e0`, API URL, app URL, mail sender, SMTP port, and backend port. No credential fallback was found in active code. `ADMIN_REGISTRATION_SECRET` appears in `backend/.env.example` and older docs but is not read by active registration code (registration is disabled). Local ignored env files exist (`backend/.env`, `client/.env.local`); only their variable names were read. They include `MONGODB_URI` and `MONGODB_DB` in client local config, which source search did not find referenced. Actual production required/optional scopes and values are **Unknown**.

**Evidence:** `backend/.env.example:1-19`, `client/.env.example:1-10`, `admin/.env.example:1-2`, `admin/security/access-gate.js:31-39`, `backend/middleware/customerAuth.js:67`, `backend/utils/mailer.js:9-24`, `client/lib/firebase.ts:4-13`, `client/app/api/invoices/[id]/route.ts:10` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 2. Pricing and checkout

### 5. Product/pricing data and duplicated logic

**Answer:** A hard-coded client catalog exists in `client/lib/products-catalog.ts`; there is also a PostgreSQL `products` table edited through the admin API. Cart/customizer pricing logic is client-side in `client/lib/pricing-engine.ts`; shipping zones/rates are hard-coded in `client/lib/shipping-engine.ts`; checkout calculates subtotal/GST/shipping in the browser. Product rows have `price`, `variants`, `moq`, `stock`, and text fields `pricing_rules` and upload requirements. The order path does not load/validate those server-side product records before creating an order. GST exemptions/rates appear on client catalog items; shipping is computed by client shipping methods/location. No coupon validation or discount service/API was found; invoice generation infers a discount if its stored subtotal+GST+shipping exceeds stored total. Pricing policy is duplicated between catalog/customizer/cart/checkout and DB/admin data; exact source-of-truth policy is **Unknown**.

**Evidence:** `client/lib/products-catalog.ts:1-30`, `client/lib/pricing-engine.ts:1-160`, `client/lib/shipping-engine.ts:1-130`, `client/app/(storefront)/(public)/checkout/page.tsx:320-329,422-429`, `backend/store.js:42-52,92-99`, `backend/routes/products.js:5-73`, `backend/services/invoiceService.js:41-55` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 6. Checkout request fields, persistence, validation

**Answer:** `POST /api/orders/checkout` reads `items`, `address`, `subtotal`, `gst`, `shipping`, `total`, and `paymentMethod`. It persists `items` largely as supplied; address is reduced to name, phone, line1, line2, city, state, and pincode; customer snapshot uses address name/phone and authenticated token email/picture; pricing stores supplied subtotal/GST/shipping/total; payment method defaults to ONLINE but the store subsequently sets gateway method to Razorpay. The only checkout validation shown is presence/non-empty of `items` and `address`. No zod/joi/express-validator schema is used in backend routes. Basic client-side form validation does not establish server trust.

**Evidence:** `backend/routes/orders.js:18-54`, `backend/store.js:253-310`, `client/app/(storefront)/(public)/checkout/page.tsx:418-453` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 7. Coupons, discounts, tax, shipping

**Answer:** No coupon/discount endpoint or server validation was found. GST and shipping are calculated in the browser and sent as fields; item GST rate/exemption and shipping methods are client-defined. Server does not recompute those values. Invoice code displays a calculated residual discount but does not establish a coupon redemption record.

**Evidence:** `client/app/(storefront)/(public)/checkout/page.tsx:320-329,422-429`, `client/lib/products-catalog.ts:14-24`, `client/lib/shipping-engine.ts:92-130`, `backend/routes/orders.js:21-51`, `backend/services/invoiceService.js:41-55` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 8. Inventory decrement and race

**Answer:** Product stock is stored and admin-editable, but checkout does not read stock or decrement/reserve it. No transaction/row lock protects a stock reservation because no reservation exists in this path. Overselling is possible if stock is meant to be enforced. Product stock semantics are **Unknown**.

**Evidence:** `backend/routes/orders.js:18-61`, `backend/routes/products.js:35-67`, `backend/store.js:42-52,728-799` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 9. Amount representations and currency

**Answer:** Product price and payment amount columns are PostgreSQL `NUMERIC(10,2)`. Order pricing/payment data is also stored in JSONB, so JS values are numbers with typical floating-point semantics. Razorpay order amount is rounded to paise using `Math.round(total * 100)`. Currency is hard-coded INR; verification checks INR. Currency code is not an editable order field in the route.

**Evidence:** `backend/store.js:44-50,61-76,102-115`, `backend/services/razorpayService.js:26-42`, `backend/routes/orders.js:308-318,328-339` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 10. Idempotency and duplicate checkout

**Answer:** No idempotency key is read or stored for checkout or Razorpay order creation. Each accepted request increments a DB sequence to generate a new order ID and calls Razorpay. Repeated submissions can create multiple orders/payment intents. Webhook event dedupe does not deduplicate initial checkout attempts.

**Evidence:** `backend/routes/orders.js:18-61`, `backend/store.js:253-260`, `backend/routes/orders.js:425-438` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 3. Payments

### 11. Payment flow, events, refunds, failures, manual payment

**Answer:** `POST /api/orders/checkout` creates the DB order and Razorpay order. `GET /api/orders/:id/verify-payment` verifies client signature and fetches provider payment or fetches order payments; it marks paid only after captured/order/currency/amount checks. `POST /api/orders/webhook` verifies HMAC over raw request body, handles only `order.paid` and `payment.captured`, validates captured status/currency/amount, deduplicates event ID, and completes payment. Manual `POST /api/orders/:id/payments` calls `recordOrderPayment` without a Razorpay proof after admin middleware; its handler rejects an order whose `payment.status` is exactly `pending`, so it is a manual balance-clearance path for an already non-pending order. Any accepted admin role can call it. There is no refund route/service, no `payment.failed`, refund, or dispute webhook handling. Unknown events return `{received:true}` without state changes.

**Evidence:** `backend/routes/orders.js:18-75,241-259,261-363,415-447`, `backend/services/razorpayService.js:50-71,110-126`, `backend/store.js:400-443,443-529`, `backend/middleware/auth.js:29-46` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 12. Paid without provider verification

**Answer:** Yes, the manual payment helper sets `payment.status='paid'` and appends a payment history entry without provider verification. Its route is admin-JWT protected, but role-based authorization is not implemented; any recognized role may call it. The route’s current guard excludes `payment.status === 'pending'`, limiting which orders it can affect through this endpoint. Admin order editing accepts status/pricing/order fields but does not accept payment object in the shown handler.

**Evidence:** `backend/routes/orders.js:241-254,365-408`, `backend/store.js:400-430`, `backend/middleware/auth.js:29-46` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 13. Reconciliation / stuck pending

**Answer:** No cron, scheduled job, queue worker, or pending-order reconciliation task was found. The client `OrderPoller` calls payment verification, and webhooks update paid orders when received. Automatic recovery of a pending order after the customer leaves is **Unknown** beyond provider webhook delivery.

**Evidence:** `client/components/common/OrderPoller.tsx:1-55`, `backend/routes/orders.js:261-363,415-447`, `.github/workflows/security.yml:1-36` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 14. Payment data logging

**Answer:** No explicit logging of payment signatures, raw card details, UPI PIN, or full webhook body was found. `completeOrderPayment` persists callback signature and payment identifiers in `payments.razorpay_signature` and `gateway_response` when client verification supplied them. Error handlers log some provider/error objects; the webhook catch logs the error object, not `req.body`. Razorpay payment entity includes provider-selected method but not card/UPI secrets in the application code. Provider/web server access logs are **Unknown**.

**Evidence:** `backend/routes/orders.js:283-318,415-447`, `backend/store.js:443-515`, `backend/services/razorpayService.js:44-47,67-70,122-124` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 15. Secret-pattern history, Gitleaks, rotation evidence

**Answer:** Safe, value-suppressed git-history searches found Razorpay live-key-pattern history in `client/app/(storefront)/(public)/checkout/page.tsx` and `backend/services/razorpayService.js`, including commits `42c3430a825b6ff58bdabcdda11543ab39e7b683`, `84ab4800d133b5f63560400a880ef37185164477`, `a05c4adb00405955c164198a043cd782e4aa12b1`, and `77d84c49683a0520b6aeacd22b631603aeab9477`. A match in `backend/test/environmentGuard.test.js` is test-pattern coverage, not evidence of an active credential. Firebase web API-key-prefix history appears in `client/lib/firebase.ts` at `c4d029cb92c3cdf8dc55318d85015ef4092659ee` and `525c5f92dac0aeffac754a41c0994a1406d913ec`; web API key is public client config, not a Firebase service account key. The local `gitleaks` executable is absent. CI config runs full-history Gitleaks. Repository docs say the Razorpay live credential must be rotated, but contain no proof of rotation at Razorpay or in production settings. Status of rotation is **Unknown**. No secret values are reproduced here.

**Evidence:** `ADMIN_SECURITY_MANUAL_TODO.md:76-79`, `.github/workflows/security.yml:24-36`, `client/lib/firebase.ts:4-13`, `backend/services/razorpayService.js:1-8` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 4. Customer auth (Firebase)

### 16. Email verification, email trust, UID persistence

**Answer:** Backend checks that Firebase token contains an `email`, but does not check `email_verified`. Customer auth is used for checkout and invoices; `verifyCustomerOrAdmin` is used for customer email order list, public order-by-ID, and payment verification. Those routes trust the token email for ownership. Checkout stores authenticated email, name, and picture but not Firebase UID. No customer `users` table is created by this API. Whether Firebase project settings require verified emails is **Unknown**.

**Evidence:** `backend/middleware/customerAuth.js:53-88`, `backend/routes/orders.js:18-20,128-166,261-276`, `backend/routes/invoices.js:127-145`, `backend/store.js:262-310` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 17. Customer sign-in methods

**Answer:** Email/password and Google popup sign-in/sign-up are called in the client. Phone auth was not found. No code-level provider allow/deny list was found; enabled Firebase providers and authorized domains are **Unknown** from repo code.

**Evidence:** `client/app/(storefront)/(auth)/login/page.tsx:60-95`, `client/app/(storefront)/(auth)/register/page.tsx:96-136`, `client/lib/firebase.ts:1-20` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 18. Customer token storage and transmission

**Answer:** Firebase SDK maintains its own browser auth persistence (no explicit `setPersistence` call found). `useAuth` also copies the ID token into a JS-readable `customerToken` cookie. Flags: `Path=/`, `Max-Age=3600`, `SameSite=Lax`, `Secure`; no HttpOnly or Domain. Client calls send the token as `Authorization: Bearer ...` in some flows and `credentials: include` for cookie-based API requests. No customer token in app localStorage was explicitly found outside Firebase SDK-managed persistence.

**Evidence:** `client/lib/useAuth.ts:17-29`, `client/app/(storefront)/(public)/checkout/page.tsx:432-453`, `backend/middleware/customerAuth.js:23-52` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 19. Guest checkout

**Answer:** Guest checkout is not supported by the API: `POST /api/orders/checkout` requires a Firebase customer token. No guest order lookup mechanism was found. Customer order lookup requires Firebase authentication and checks email ownership; order detail uses an authenticated ID plus email ownership. Admin can access orders through admin routes.

**Evidence:** `backend/routes/orders.js:18-20,128-166`, `backend/middleware/customerAuth.js:32-88`, `client/app/(storefront)/(public)/checkout/page.tsx:418-453` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 20. Order ID format and public lookup

**Answer:** IDs are predictable sequential codes `CW-` plus a zero-padded six-digit PostgreSQL sequence. There is no unauthenticated order lookup by ID: `/api/orders/public/:id` requires a valid customer or admin identity and checks customer email. Despite the path label `public`, it is authenticated.

**Evidence:** `backend/store.js:253-258`, `backend/routes/orders.js:77-126,147-166` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 5. Admin auth and sessions

### 21. Admin token routes, claims, storage, flags

**Answer:** Routes issuing tokens: `POST /api/auth/admin-login` and `POST /api/auth/admin-refresh-token`. Validation: `GET /api/auth/admin-me` and all `authMiddleware` routes. Revocation: authenticated `POST /api/auth/admin-logout` clears DB refresh token and cookies; `POST /api/auth/admin-change-password` clears refresh token but does not revoke an already-issued access JWT. JWT claims are username, role, profilePic plus standard issued/expiry claims; secret is `JWT_SECRET`; algorithm is HS256 and expiry is 15 minutes. Refresh is random 32-byte hex, stored bcrypt-hashed, cookie expiry 7 days. Admin browser stores only `adminUser` in localStorage; actual JWT stays in HttpOnly cookie. Dashboard keeps string sentinel `cookies` in React state and may attach `Bearer cookies`; middleware explicitly ignores that fallback and uses cookie. Cookie flags: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` only in production, no Domain. API deployment must have correct `NODE_ENV` for Secure behavior; actual value **Unknown**.

**Evidence:** `backend/routes/auth.js:14-36,57-114,159-226,228-271`, `backend/middleware/auth.js:7-46`, `admin/app/page.tsx:27-68`, `admin/app/dashboard/page.tsx:231,484-500,923-925` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 22. Admin schema and CLI

**Answer:** `admins`: `id SERIAL PRIMARY KEY`, unique `username`, `password`, unique `email`, `reset_token`, `reset_token_expires`, `is_verified`, `verification_token`, `verification_token_expires`, `refresh_token`, `role`, `profile_pic`, `created_at`, `last_login`. No `is_active`, `disabled_at`, `token_version`, MFA, or failed-attempt column in schema. `scripts/create-owner.ts` creates an owner via operator CLI and refuses if an owner already exists; it does not require approval from an existing owner to create the first owner. `scripts/list-admins.ts` lists account metadata. No invite UI/API is active.

**Evidence:** `backend/store.js:131-160`, `scripts/create-owner.ts:35-84`, `scripts/list-admins.ts:1-28` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 23. Admin registration, reset, verification routes

**Answer:** Registration and self-service reset paths are still registered but deliberately respond 404 through reject middleware: `POST /api/auth/admin-register`, `/admin-forgot-password`, `/admin-reset-password`. `POST /api/auth/admin-verify-email` remains reachable without auth and updates verification state. It is unclear whether existing production rows have live verification tokens; DB was not accessed.

**Evidence:** `backend/routes/auth.js:117-157`, `backend/security/adminRegistration.js:1-5`, `backend/security/adminPasswordReset.js:1-5` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 24. Edge gate

**Answer:** Admin Next Proxy can optionally verify a Cloudflare Access JWT (signature, issuer, audience, time) when `REQUIRE_ACCESS_GATE=true`; absent config/assertion fails closed. The setting defaults to disabled. It gates the admin Next host only. Express API is a separate host and does not require Cloudflare assertion; it relies on API auth/CORS. Whether Cloudflare/Vercel Deployment Protection actually wraps deployed admin or API hosts is **Unknown**.

**Evidence:** `admin/proxy.ts:6-20,43-45`, `admin/security/access-gate.js:31-41`, `backend/server.js:142-150` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 6. Authorisation (full route matrix)

### 25. Express route table

**Global controls:** every `/api/*` route gets `apiLimiter` (100 requests/IP/15 minutes, in-memory default store). Admin roles accepted by `authMiddleware` are `owner`, `staff`, `read-only`, legacy `admin`, and `superadmin`; no route checks role-specific permissions. “Validated” below describes explicit handler validation, not type-schema validation. Database/table list reflects direct source calls.

| Method and mounted path | Auth / roles | Validation and extra limiter | Data read/write |
|---|---|---|---|
| GET `/api/auth/admin-me` | admin middleware; all listed roles | JWT | admins (claims only) |
| POST `/api/auth/admin-login` | public | username/password presence; authLimiter 5/IP/15m | admins (read/update login, refresh hash) |
| POST `/api/auth/admin-register` | public but disabled | always 404; authLimiter | none |
| POST `/api/auth/admin-forgot-password` | public but disabled | always 404; authLimiter | none |
| POST `/api/auth/admin-reset-password` | public but disabled | always 404; authLimiter | none |
| POST `/api/auth/admin-verify-email` | public | email/token presence, expiry and bcrypt compare; authLimiter | admins update |
| POST `/api/auth/admin-refresh-token` | refresh cookie | token hash comparison/rotation | admins read/update |
| POST `/api/auth/admin-logout` | admin; all roles | JWT | admins update |
| POST `/api/auth/admin-change-password` | admin; all roles | current/new password required, current bcrypt compare; no strength policy shown | admins read/update |
| GET `/api/orders` | admin; all roles | JWT | orders read, full map |
| POST `/api/orders/checkout` | customer Firebase auth | items/address presence only; checkoutLimiter 10/IP/15m | orders insert, sequence, Razorpay create |
| GET `/api/orders/customer/:email` | customer or admin | customer email must match URL; JWT otherwise | orders read by JSON email |
| GET `/api/orders/public/:id` | customer or admin | customer order email ownership check | orders read |
| GET `/api/orders/notifications` | admin; all roles | JWT | whatsapp_notifications read |
| GET `/api/orders/:id` | admin; all roles | hides missing/pending payment | orders read |
| PATCH `/api/orders/:id/status` | admin; all roles | no schema validation of status/tracking; order exists/not pending | orders read/update; may trigger mail |
| POST `/api/orders/:id/notes` | admin; all roles | note required and trim | orders read/update |
| POST `/api/orders/:id/payments` | admin; all roles | order exists and payment state not exactly pending | orders/payments read/write; manual paid helper |
| GET `/api/orders/:id/verify-payment` | customer or admin | customer ownership; provider signature/payment checks if supplied | orders/payments read/write |
| PUT `/api/orders/:id` | admin; all roles | required body fields only | orders read/update |
| POST `/api/orders/webhook` | public route, Razorpay HMAC | raw body/signature; only paid/captured events | webhook events, orders, payments read/write |
| GET `/api/designs/pending` | admin; all roles | JWT | orders read |
| PATCH `/api/designs/:orderId/:itemId/approve` | admin; all roles | order/item existence | orders read/update |
| PATCH `/api/designs/:orderId/:itemId/reject` | admin; all roles | non-empty reason; order/item existence | orders read/update |
| POST `/api/designs/:orderId/:itemId/print-ready` | admin; all roles | designerName and order/item existence | orders read/update |
| POST `/api/designs/:orderId/:itemId/submit-revision` | admin; all roles | multipart validation; order/item existence; upload limiter not applied to this route | orders read/update, local/cloud file, mail |
| POST `/api/designs/:orderId/:itemId/submit-whatsapp-approval` | admin; all roles | multipart validation, designerName, order/item existence | orders read/update, local/cloud file, notification/mail |
| POST `/api/designs/upload-temp` | public | file field, 10MB and magic bytes; uploadLimiter 5/IP/10m | file storage only |
| GET `/api/analytics/summary` | admin; all roles | JWT | page_views read/aggregate |
| POST `/api/analytics/track` | public | field checks/limits in handler; global limiter only | page_views insert |
| POST `/api/invoices/:orderId` | admin; all roles | order exists/not pending | orders read/update, local/cloud file, email |
| POST `/api/invoices/upload/:orderId` | admin; all roles | PDF extension/magic bytes, 5MB, order exists/not pending | orders read/update, local/cloud file, email |
| GET `/api/invoices/:orderId` | customer Firebase auth | token email must match order customer email | orders read; redirects to stored URL |
| GET `/api/products` | no auth; presence of any Bearer header selects full product response | no token validation; no input | products read |
| GET `/api/products/public` | public | none beyond DB handling | products read |
| POST `/api/products` | admin; all roles | name/price/stock presence | products insert |
| PUT `/api/products/:id` | admin; all roles | no complete schema validation shown | products update |
| DELETE `/api/products/:id` | admin; all roles | ID existence | products delete |
| POST `/api/leads` | public | bounds/type/email/phone checks and honeypot; extra limiter 5/IP/10m plus global `/api/leads` checkoutLimiter 10/IP/15m | leads insert |
| GET `/api/leads` | admin; all roles | JWT | leads read |
| PATCH `/api/leads/:id` | admin; all roles | status presence only | leads update |
| GET `/api/settings/public` | public | none | settings read, entire map merged into public response |
| GET `/api/settings` | admin; all roles | JWT | settings read |
| POST `/api/settings` | admin; all roles | key presence only | settings upsert |
| POST `/api/settings/bulk` | admin; all roles | settings object presence | settings upsert |
| GET `/api/health` | public | none | none |
| GET `/` | public | none; returns status/version message | none |
| GET `/uploads/*` | public static file middleware, not `/api` | no auth, no per-file validation | filesystem read |

All `/api` endpoints also pass through CORS, JSON parsing (where applicable), and global API limiter. Auth limiter applies to login, registration, reset, verification only. `GET /api/products` bearer-header branch is a public data-disclosure/authentication bypass for archived catalog items, not a privileged mutation route. Unauthenticated data-touching routes include analytics ingest, lead submission, public products/settings, payment webhook, customer-auth routes, and public static files; these are intentionally public/customer paths except the webhook must pass signature verification.

**Evidence:** `backend/server.js:91-153`, `backend/routes/auth.js:57-271`, `backend/routes/orders.js:7-447`, `backend/routes/designs.js:75-327`, `backend/routes/analytics.js:1-32`, `backend/routes/invoices.js:40-145`, `backend/routes/products.js:5-73`, `backend/routes/leads.js:9-121`, `backend/routes/settings.js:110-175`, `backend/middleware/auth.js:29-46` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 26. Role comparisons and read-only writes

**Answer:** The only authorization role check found is membership in the accepted-role array in `backend/middleware/auth.js`. `admin-me` returns the role, and frontend stores/displays it, but backend handlers do not check role-specific permissions. Therefore `read-only` can write to order statuses/notes/payments/details, designs, products, leads, and settings wherever that role can authenticate. Any accepted role can access all admin reads as well.

**Evidence:** `backend/middleware/auth.js:38-45`, `backend/routes/orders.js:192-254,365-408`, `backend/routes/designs.js:86-307`, `backend/routes/products.js:35-68`, `backend/routes/leads.js:92-120`, `backend/routes/settings.js:127-175` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 27. SQL interpolation

**Answer:** Source scan found SQL request values passed as `$1` parameters in route/store queries; no SQL query was found with request data concatenated or interpolated into the SQL string. Template literals used for SQL are fixed query text (including schema DDL) and parameter placeholders, not interpolated request values. User-controlled keys/data are passed as parameters for settings/products/orders. This is a source search, not dynamic query instrumentation.

**Evidence:** `backend/store.js:242-249,294-310,315-330,728-799`, `backend/routes/orders.js:203-206`, `backend/routes/settings.js:145-169` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 28. DB/mapped outputs returned to customers/public

**Answer:** Customer order endpoints return the full shared `mapOrderToClient` result. It contains order ID, date, customer snapshot (email/name/phone/profile pic), shipping address, cart items/customization, pricing, payment history/gateway IDs, status history, invoice and tracking URLs, internal `adminNotes`, artwork review URLs/notes. The customer endpoints check email ownership, but still expose internal notes and full payment/operational details to that customer. Public products return product data including stock, price, variants, pricing rules, images, and text fields; `/api/products` may expose archived items if any Bearer header is supplied or if no non-archived products remain. Public settings returns every settings row, including keys not present in the default allowlist. Leads submit returns the created lead to the submitting user; admins receive full lead records including personal contact data. API admin endpoints intentionally return broad order/product/lead data.

**Evidence:** `backend/store.js:14-33,713-799,1160-1230`, `backend/routes/orders.js:128-166`, `backend/routes/products.js:5-33`, `backend/routes/settings.js:110-124`, `backend/routes/leads.js:69-85,92-120` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 7. Files, uploads, invoices

### 29. Upload endpoints

| Endpoint | Caller and limits | Type validation | Storage/name | Scan/re-encode |
|---|---|---|---|---|
| `POST /api/designs/upload-temp` | Public, one `designFile`, 10MB, 5/IP/10m | Extension allowlist PNG/JPG/JPEG/PDF/PSD/ZIP plus `validateUploadedFile` magic bytes | Local `uploads/temp_designs`, UUID + original extension; Cloudinary normal upload when configured | No antivirus/content parser/re-encode observed |
| `POST /api/designs/:orderId/:itemId/submit-revision` | Any authenticated admin role, one revised file, 10MB | PNG/JPG/JPEG/PDF extension and magic bytes | Local artwork review directory or Cloudinary; UUID | No antivirus/content parser/re-encode observed |
| `POST /api/designs/:orderId/:itemId/submit-whatsapp-approval` | Any authenticated admin role, one screenshot, 10MB | Same extension/magic-byte check | Local artwork review directory or Cloudinary; UUID | No antivirus/content parser/re-encode observed |
| `POST /api/invoices/upload/:orderId` | Any authenticated admin role, one invoice, 5MB | PDF extension then common validator checks `%PDF-` signature | Local invoices directory or Cloudinary; UUID | No antivirus/content parser/re-encode observed |

`validateUploadedFile` checks size and first 16 bytes only; its signature map supports PNG/JPEG/PDF/ZIP/PSD. It is not a full format validator. Multer writes to disk before magic-byte validation. Temp upload has no order/session ownership binding or cleanup schedule in the route.

**Evidence:** `backend/routes/designs.js:18-72,181-244,309-325`, `backend/routes/invoices.js:12-38,84-125`, `backend/utils/uploadValidation.js:4-37`, `backend/services/storageService.js:24-54` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 30. Static directories, Cloudinary privacy, cleanup

**Answer:** Express serves `backend/uploads` at `/uploads/*` with no authentication. That includes local invoices, artwork, and temp designs. Cloudinary is configured for secure HTTPS URLs and random IDs but uses normal `upload`, not `authenticated`/private delivery; actual Cloudinary access controls are **Unknown**. A successful Cloudinary upload deletes the local file; a fallback/no-cloud upload leaves it. Temp file expiry/cleanup job was not found. `backend/cleanup-data.js` clears selected DB data, not upload files.

**Evidence:** `backend/server.js:91-100`, `backend/services/storageService.js:6-54`, `backend/routes/designs.js:47-59,309-325`, `backend/routes/invoices.js:12-25`, `backend/cleanup-data.js:1-57` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 31. Invoice generation and HTML

**Answer:** Backend invoice generator writes printable HTML (not PDFKit/Puppeteer) from DB order fields; HTML loads Google Fonts and html2pdf.js from CDNs and has print behavior. Admin also has browser-side jsPDF and browser print. Dynamic order item name/description and some customer/order fields are interpolated into generated HTML without HTML escaping, creating stored HTML injection if customer-supplied order data contains markup. The client invoice proxy fetches an upstream redirect URL from the stored invoice URL but restricts final host to the API host or `res.cloudinary.com`, requires HTTPS, and disables following further redirects. No general server-side fetch of arbitrary customer-supplied URL was found.

**Evidence:** `backend/services/invoiceService.js:23-69,120-220`, `admin/app/dashboard/page.tsx:55,1569`, `client/app/api/invoices/[id]/route.ts:10-35` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 32. Invoice URL writes and redirects/fetches

**Answer:** `invoiceUrl` is set by generated/manual invoice routes and can be changed through authenticated `PUT /api/orders/:id` (all accepted admin roles). `swipeInvoiceUrl` can be updated through `updateSwipeInvoice` in store; route caller was not found in currently registered API routes. Customer invoice API redirects to `invoiceUrl || swipeInvoiceUrl` without checking destination. The storefront Next invoice proxy follows the first redirect manually, allowlists API host or Cloudinary host, and returns attachment/no-store. Admin dashboard fetches a computed `fullUrl` for design/file processing; source does not show backend fetching customer URL. Customer pages render stored tracking/artwork URLs as links.

**Evidence:** `backend/routes/invoices.js:40-77,84-145`, `backend/routes/orders.js:365-408`, `backend/store.js:541-585`, `client/app/api/invoices/[id]/route.ts:10-35`, `admin/app/dashboard/page.tsx:1434` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 8. Frontend and XSS

### 33. HTML/DOM sinks and data-derived links/images

**Answer:** Search found no `eval`, `new Function`, `document.write`, or `innerHTML` use. One `dangerouslySetInnerHTML` is in `client/components/home/HowItWorks.tsx`, inserting a static CSS string, not user data. No unsanitized Markdown renderer was found. A separate server-side HTML construction issue exists in invoiceService (section 31). Dynamic customer/order-derived links and image sources include customer order `trackingUrl`, revised-artwork/screenshot URLs, item images, and uploaded checkout URLs. Admin renders CMS-controlled hero/links/images/testimonials/logos, product fields, order/customer notes, and lets staff edit tracking/invoice URLs. React text-node rendering escapes ordinary text, but URL schemes/hosts should be constrained before use in `href`/`src`. Admin target link/open behavior and customer-controlled URL source validation are not consistently enforced.

**Evidence:** `client/components/home/HowItWorks.tsx:151-155`, `client/app/(storefront)/(account)/orders/[id]/page.tsx:260-294,319`, `client/app/(storefront)/(public)/checkout/page.tsx:837`, `admin/app/dashboard/page.tsx:1434,3586-3751,5578-5605`, `backend/services/invoiceService.js:23-39` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 34. Third-party scripts/tags and SRI

**Answer:** Client loads Google Tag Manager/gtag, Google Fonts, Razorpay Checkout JS, and Google Maps iframe/content; Firebase SDK calls Google Identity Toolkit and Secure Token endpoints. Admin loads Google Fonts, QR image data via `api.qrserver.com`, and Cloudinary/Unsplash images; admin CSP permits Cloudflare/API and Firebase endpoints. Backend generated invoice loads Google Fonts and html2pdf.js from cdnjs. No `integrity=` SRI attribute was found for these external scripts. QR API receives encoded invoice-related data; exact QR payload includes invoice fields and should be inspected before treating it as non-sensitive.

**Evidence:** `client/app/layout.tsx:48-65`, `client/app/(storefront)/(public)/checkout/page.tsx:29-34`, `admin/app/invoice-generator/page.tsx:380-388`, `backend/services/invoiceService.js:66-69`, `client/next.config.ts:16`, `admin/proxy.ts:24-35` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 35. CSP values and enforcement impact

**Answer:** Client sends a report-only CSP allowing self, inline script/style, Google Tag Manager/Analytics, Razorpay, broad HTTPS images/connections, Google Fonts, Razorpay/Maps/Google frames. Admin Proxy constructs a nonce policy allowing self, nonce/strict-dynamic scripts, Google fonts, Cloudinary/Unsplash/QR images, CustomWorks API and Firebase connect, self frames; response header remains `Content-Security-Policy-Report-Only`. Backend Helmet disables CSP and adds report-only `default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`. None is currently enforced by these code paths. Enforcing client policy as written could break inline Google analytics, styling and remote assets/frames; enforcing admin policy could break fonts/QR images/API/Firebase if hosts are missing or Next's nonce doesn't propagate; backend policy would affect browser-rendered static invoice HTML/inline code but not normal API fetch semantics. Actual violation data is **Unknown**.

**Evidence:** `client/next.config.ts:7-18`, `admin/proxy.ts:24-40`, `backend/server.js:43-52`, `backend/services/invoiceService.js:66-70` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 9. Data, DB, logging

### 36. Tables, fields, indexes, PII, retention

**Answer:** Schema is initialized/migrated in `backend/store.js`; no migration directory or explicit secondary index declarations were found. Constraints visible in source are primary keys, `admins.username/email UNIQUE`, settings key PK, and FKs from payments/order and WhatsApp notifications/order. No indexes on order customer email JSON fields, date, page-view time, or status are declared in code.

| Table | Columns visible in schema | Personal/financial data |
|---|---|---|
| `products` | id PK, name, price NUMERIC, stock, status, variants, images, moq, description, specifications, pricing_rules, upload_requirements | no direct personal data |
| `orders` | id PK, date, customer_snapshot JSONB, shipping_address JSONB, items JSONB, pricing JSONB, payment JSONB, status, status_history JSONB, invoice_url, swipe_invoice_id/url, tracking_number/url, admin_notes JSONB, artwork_review JSONB | customer name/email/phone/address/profile image; items/customization/files; prices and gateway metadata; staff notes |
| `page_views` | id serial PK, visitor_id, page, referrer, ip, created_at | IP, visitor ID, page/referrer; no user-agent column |
| `payments` | id serial PK, order_id FK, Razorpay order/payment/signature, Cashfree order/payment IDs, status, method, amount NUMERIC, gateway_response JSONB, created_at | payment IDs/signatures and provider response |
| `razorpay_webhook_events` | event_id PK, received_at | provider event identifiers |
| `admins` | id serial PK, username UNIQUE, password hash, email UNIQUE, reset/verification token hashes and expiries, is_verified, refresh_token hash, role, profile_pic, created_at, last_login | admin identity/auth secrets |
| `leads` | id serial PK, name, phone, product_requirement, quantity, additional_notes, status, created_at, updated_at | name, phone and submitted email may be embedded in notes |
| `whatsapp_notifications` | id serial PK, order_id FK, phone, event, message, admin_user, sent_at | phone, customer names/order details, message/URLs |
| `settings` | key PK, value | mostly public CMS/notification flags; arbitrary values possible |

`gstin` is not a dedicated column in the shown schema; presence in JSON content is **Unknown**. No application retention/delete schedule was found for orders/leads/payments/notifications/page views or uploaded files. `cleanup-data.js` and `seed-historical.js` perform broad destructive deletion/truncation and should be treated as operator scripts. DPDP retention/deletion process is **Unknown**.

**Evidence:** `backend/store.js:42-201`, `backend/cleanup-data.js:11-57`, `backend/seed-historical.js:59-61` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 37. Database connection, roles, DDL, migrations

**Answer:** Backend uses one `pg.Pool` with `DATABASE_URL` and SSL `{rejectUnauthorized:false}`; pool max is not set (node-postgres default applies). The same runtime credential executes DDL at module import/startup and application DML. CLI/seed scripts also take `DATABASE_URL`; separate DB roles/credentials are not defined in repo. No migration folder found; schema changes are inline `CREATE TABLE IF NOT EXISTS` and `ALTER TABLE` in `initDb`. TLS encrypts but does not verify the server certificate. Actual DB provider role grants/network exposure are **Unknown**.

**Evidence:** `backend/store.js:4-11,36-40,42-225,231-232`, `scripts/create-owner.ts:47-60`, `scripts/list-admins.ts:11-18` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 38. Logging and audit trail

**Answer:** Backend uses `console.*` plus a small JSON `console.log` helper; no logger package, request ID middleware, or dedicated audit-log table was found. Global error handler logs message and stack, path/method/IP. Routes often log whole error objects, provider error messages, customer auth error messages, or full enquiry/checkout-related errors. Mailer logs customer email and order ID; WhatsApp simulation logs destination phone/name and complete message; notification bodies are persisted. No code was found logging request headers/tokens or raw request bodies, but provider/platform logs are **Unknown**. DB order status history and WhatsApp notification rows provide partial operational history, not comprehensive immutable audit logging.

**Evidence:** `backend/server.js:21-32,162-176`, `backend/middleware/customerAuth.js:85-90`, `backend/routes/auth.js:99-101,153-155`, `backend/routes/orders.js:71-74,296-306,359-361`, `backend/services/whatsappService.js:40-55`, `backend/utils/mailer.js:244-270`, `backend/store.js:341-360` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 39. Analytics ingestion

**Answer:** Public `POST /api/analytics/track` stores visitor ID, page, referrer, and `req.ip` in `page_views`; no user-agent storage was found. DB columns cap visitor ID/page/referrer at 100/255/255 characters; handler’s exact validation and API limiter are the only visible input bounds. Global API limit is 100 requests per IP per 15 minutes (process-local memory). There is no retention cleanup in code; analytics summary queries a recent 30-day window, but old records remain unless externally deleted.

**Evidence:** `backend/routes/analytics.js:17-32`, `backend/store.js:80-90,1050-1110`, `backend/server.js:102-110,140` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 10. Notifications and integrations

### 40. SMTP/WhatsApp content, recipients, and injection

**Answer:** SMTP sender defaults to `orders@customworks.in`; reply-to defaults to sender. SMTP host/user/pass are environment values, port defaults 587, secure defaults false. Recipient comes from the order's customer email. Mailer escapes dynamic first name, tracking number/status/URL for HTML and rejects CR/LF in recipient/subject. Template subject inserts order ID directly (generated server-side sequential ID). WhatsApp integration is currently a console “simulation” plus DB logging, not an observed provider API send; recipient phone and name come from order data; notes, tracking URLs, invoice URL may enter the message. User-controlled text is not HTML in WhatsApp, but can influence message content and links. There is no explicit per-recipient notification limiter. Actual SMTP provider/from-domain verification is **Unknown**.

**Evidence:** `backend/utils/mailer.js:9-27,56-90,200-263`, `backend/services/whatsappService.js:3-55`, `backend/store.js:181-193` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 41. Callback/redirect URL from request headers

**Answer:** No payment callback URL is built from request headers in the reviewed API. HTTPS middleware does redirect to `https://${req.headers.host}${req.url}`, so its redirect host depends on the forwarded request Host header unless the hosting proxy validates it. The app uses `trust proxy=1`; actual host-header filtering is **Unknown**.

**Evidence:** `backend/server.js:25-38` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 42. SSRF / outbound fetches

**Answer:** Fixed-host requests include Google certificate retrieval (`axios.get` fixed Google URL). Invoice proxy fetches API URL from server environment, then follows one stored invoice redirect only after HTTPS and hostname allowlist (`API host` or `res.cloudinary.com`) and blocks subsequent redirects. No backend outbound fetch URL directly sourced from user request data was found. Admin browser fetches some data-derived image URLs; that is browser-side fetching, not backend SSRF. Stored order/tracking/invoice URLs should still be host/scheme validated before redirect/render.

**Evidence:** `backend/middleware/customerAuth.js:12-29`, `client/app/api/invoices/[id]/route.ts:10-26`, `admin/app/dashboard/page.tsx:1434`, `backend/routes/invoices.js:127-140` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## 11. Quality, tests, CI

### 43. Tests, lint, type-check

**Answer:** Backend uses Node’s built-in `node:test`; 6 test files, 12 tests passed in this investigation (registration/password reset, auth middleware, environment guard, Razorpay HMAC/webhook, upload validation). Admin uses Node `node:test`; 2 files, 4 tests passed (Cloudflare access gate/request headers). No client test files or client test script were found. GitHub Actions does not run test/lint/type-check jobs. Current lint results: client failed, 71 errors and 26 warnings; admin failed, 59 errors and 28 warnings. `tsc --noEmit` passed in client and admin. Backend test command passed. Next version was 16.4.2 in client and admin. Build was not run.

**Evidence:** `backend/package.json:6-10`, `backend/test/`, `admin/package.json:6-11`, `admin/security/*.test.js`, `client/package.json:1-20`, `.github/workflows/security.yml:1-36` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 44. GitHub workflows, secrets, branch protection, Dependabot

**Answer:** Only `.github/workflows/security.yml` was found. Triggers: push to `main` and all pull requests. `permissions: contents: read`. Matrix runs `npm ci` and `npm audit --omit=dev` for backend/client/admin; separate Gitleaks action checks full history with fetch-depth 0 and `GITHUB_TOKEN`. No other GitHub secret name is referenced. Workflow does not run tests, lint, type-check, build, or deployment. For fork PRs, the workflow references only the automatic `GITHUB_TOKEN` and declares read-only contents permission; no repository secret is referenced in YAML. Actual Actions token behavior/repo settings are **Unknown**. `.github/dependabot.yml` schedules weekly npm updates for all three apps and GitHub Actions. No CODEOWNERS/branch-protection config found; server-side repository settings are **Unknown**.

**Evidence:** `.github/workflows/security.yml:1-36`, `.github/dependabot.yml:1-18` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 45. TODO/FIXME/HACK comments

**Answer:** Security-oriented TODO/FIXME/HACK search found no backend/admin auth/payment markers. One application TODO is `client/config/trust-claims.ts:1`, asking the owner to confirm public testimonial claims. Search output was filtered to source files and excluded package locks/build artifacts.

**Evidence:** `client/config/trust-claims.ts:1` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 46. Debug/dead code and dangerous scripts

**Answer:** No `/api/debug` or test route was found. `/` returns a public “API up” message, status, and version `1.0.0`; `/api/health` returns `ok`. `backend/seed-historical.js` truncates page_views/payments/orders before inserting sample records; `backend/cleanup-data.js` deletes notifications/payments/orders/leads. They are separate scripts and not part of normal start command, but are destructive if run against a live `DATABASE_URL`. No default admin credential seed was found; owner creation is explicit CLI. Mongoose package is unused by code. No actual credential values are included here.

**Evidence:** `backend/server.js:152-160`, `backend/seed-historical.js:1-75`, `backend/cleanup-data.js:1-57`, `scripts/create-owner.ts:1-84` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 47. Production-looking data/config files

**Answer:** Ignored local files `backend/.env` and `client/.env.local` exist; values were not inspected/output, and they are not tracked by Git. Tracked examples are `.env.example` files. `backend/uploads` directory contents were not present/listed in this workspace check. No SQL dump, CSV, backup, SQLite, or DB dump file was found in the working tree. Whether production data exists outside this checkout is **Unknown**.

**Evidence:** `git ls-files` and filesystem inventory at `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`; tracked config examples `backend/.env.example`, `client/.env.example`, `admin/.env.example`.

## 12. Operations

### 48. Backup, restore, rollback, rotation, incident response

**Answer:** `INCIDENT_RESPONSE.md` documents triage, secret rotation, containment, communication, and recovery steps. `ADMIN_SECURITY_MANUAL_TODO.md` and `SECURITY_MANUAL_TODO.md` document operator actions, deployment, and rotation recommendations. No automated backup/restore/rollback script or tested recovery evidence was found. Provider backups/PITR, retention, restore drills, and whether old Razorpay credentials were revoked are **Unknown**.

**Evidence:** `INCIDENT_RESPONSE.md:1-45`, `ADMIN_SECURITY_MANUAL_TODO.md:1-80`, `SECURITY_MANUAL_TODO.md:1-45` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 49. Rate limits

| Scope | Window and limit | Store / note |
|---|---|---|
| All `/api/*` | 100/IP/15m | Default in-memory express-rate-limit store |
| Admin login, register, forgot/reset, verify | 5/IP/15m | In-memory; disabled routes still pass limiter |
| Checkout | 10/IP/15m | In-memory |
| All `/api/leads` mount | 10/IP/15m | In-memory checkout limiter |
| Lead submit handler | 5/IP/10m | Additional in-memory limiter; leads have two route-specific limiters plus global API limiter |
| Temp design upload | 5/IP/10m | In-memory; other authenticated design file routes have only global API limit |

Limiters do not share counters across API instances. Auth has no account-based failed-login counter in this code. Accurate client IP depends on the configured proxy chain.

**Evidence:** `backend/server.js:102-140`, `backend/routes/leads.js:4-10`, `backend/routes/designs.js:10-16`, `backend/server.js:25-27` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

### 50. Feature flags, maintenance mode, impersonation

**Answer:** Optional Cloudflare gate is the only clear security feature flag (`REQUIRE_ACCESS_GATE`). Email notification flags are stored in settings. No maintenance mode or admin impersonation feature was found.

**Evidence:** `admin/security/access-gate.js:31-39`, `backend/store.js:203-215`, `backend/utils/mailer.js:30-52` @ `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`.

## Ten questions code alone cannot settle

1. **Actual deployment providers, instance count, and disk persistence** — inspect Vercel/Render/other project settings, service scaling, volumes, and deployment history.
2. **Production hostnames, DNS/proxy chain, and trust-proxy correctness** — inspect DNS, CDN/load-balancer config, and forwarded-header rules.
3. **Which deployed environment variables are set and their scopes** — inspect provider secret managers by name/scope only; do not export or share values.
4. **Whether historical Razorpay key material remains valid or was rotated** — verify active/revoked keys in Razorpay dashboard and production secret rotation records.
5. **Whether customer Firebase email verification/provider restrictions are enabled** — inspect Firebase Authentication provider settings, email verification policy, and authorized domains.
6. **Whether Cloudinary resources are publicly deliverable and which files exist** — inspect account delivery/access controls, resource inventory, and access logs.
7. **PostgreSQL certificate/network/access/backup posture** — inspect DB TLS requirements, firewall/IP allowlist, user grants, backups/PITR, retention and restore-drill evidence.
8. **Whether admin host and previews are protected by Cloudflare/Vercel MFA gates** — inspect every alias and preview deployment's access policies and verify unauthenticated access externally.
9. **Whether GitHub branch protection and workflow checks are required** — inspect repository rulesets, required status checks, bypass actors, Actions permissions, and fork-PR settings.
10. **Actual personal-data retention, deletion, incident monitoring, and legal notice process** — inspect operational procedures, support systems, provider logs, privacy owner decisions, and DPDP deletion/retention policy.

## Current highest-risk observations

- Checkout amount and item detail are accepted from the browser and then used as the canonical order; provider capture verification compares against that same client-originated total (`backend/routes/orders.js:18-61,308-318`).
- Admin `read-only` role can mutate because role checks only test membership (`backend/middleware/auth.js:38-45`).
- Local upload tree is statically public (`backend/server.js:91-100`).
- Invoice HTML embeds unescaped order fields (`backend/services/invoiceService.js:23-39`).
- Admin account verification is not checked at login; no MFA/status/token-version field exists (`backend/routes/auth.js:65-114`, `backend/store.js:131-160`).
- Payment verification is a GET with query-string payment signature (`backend/routes/orders.js:261-318`); no refund/dispute reconciliation worker exists.
- DB TLS verification is disabled and schema DDL runs at process startup with the same app credential (`backend/store.js:6-11,36-40`).
- Admin cookie writes lack explicit CSRF tokens/Origin validation in this source; access gate is optional and does not cover API.
- Static and customer order DTOs expose internal order notes and operational data (`backend/store.js:14-33`, `backend/routes/orders.js:147-166`).
- Current npm advisory audit could not complete because registry network access failed; prior audit documents are not a substitute for a current run.
