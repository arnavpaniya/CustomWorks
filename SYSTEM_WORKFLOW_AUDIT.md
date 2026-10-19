# CustomWorks whole-system workflow audit

**Review type:** Static source and configuration review  
**Date:** 2026-10-20  
**Scope:** Storefront, customer authentication, checkout/payments, admin, Express API, PostgreSQL access, uploads/invoices, integrations, deployment/security automation.  
**Limits:** No production systems, databases, cloud consoles, secrets, customer records, or provider dashboards were accessed. No tests or live requests were run for this audit. Findings describe repository behavior and require runtime/configuration validation before concluding exposure in a deployed environment.

## Executive assessment

The system has a clear three-part architecture: browser storefront and admin frontends call a shared Express API; the API owns authentication checks and reads/writes PostgreSQL. Firebase authenticates customers, while the API issues short-lived JWT access tokens and database-backed refresh tokens for admins. Razorpay, Cloudinary/local disk, SMTP, and WhatsApp are connected through backend services.

The payment signature and provider-side capture checks are meaningful controls, and customer order reads generally compare the authenticated email to the order owner. However, several important invariants are not enforced server-side: checkout accepts client-computed prices; every authenticated admin role is effectively a superuser; files on local storage are served publicly; and admin sessions are not invalidated immediately by account or role changes. These issues merit remediation before treating the system as production-hardened.

## Findings

### High — Checkout trusts client-supplied price and order contents

`POST /api/orders/checkout` copies `items`, `subtotal`, `gst`, `shipping`, and `total` from the request into the persisted order. `razorpayService.createOrder` then charges the persisted `totalAmount`. Verification later confirms that the provider payment matches that same amount, not that the amount equals server-calculated catalog prices and rules. A customer can alter the request to buy arbitrary quantities/items for a lower amount; the resulting paid order still contains the client-supplied contents.

**Evidence:** [backend/routes/orders.js](/Users/arnavpaniya/CustomWorks/backend/routes/orders.js:18), [backend/services/razorpayService.js](/Users/arnavpaniya/CustomWorks/backend/services/razorpayService.js:22), [backend/routes/orders.js](/Users/arnavpaniya/CustomWorks/backend/routes/orders.js:308), [backend/store.js](/Users/arnavpaniya/CustomWorks/backend/store.js:262).

**Fix:** Treat the request as product IDs, selected options, and quantities only. Load active products and pricing rules from PostgreSQL on the server, validate stock/MOQ/variants, calculate all charges in integer minor units, and persist that canonical quote before creating the gateway order. Add idempotency and a defined expiry/reprice policy.

### High — Admin roles do not enforce least privilege

The auth middleware accepts `owner`, `staff`, `read-only`, `admin`, and `superadmin` but does not authorize by action. Route handlers use only this middleware for order, settings, product, leads, design, and invoice operations. Thus a read-only account can perform writes, and staff accounts can access owner-sensitive settings and all customer/order data. Any browser request with a bearer token to `GET /api/products` is also treated as admin without validating it, potentially returning archived products (low sensitivity but an authorization bypass of the intended public filter).

**Evidence:** [backend/middleware/auth.js](/Users/arnavpaniya/CustomWorks/backend/middleware/auth.js:29), [backend/routes/settings.js](/Users/arnavpaniya/CustomWorks/backend/routes/settings.js:127), [backend/routes/products.js](/Users/arnavpaniya/CustomWorks/backend/routes/products.js:5), [backend/routes/orders.js](/Users/arnavpaniya/CustomWorks/backend/routes/orders.js:7).

**Fix:** Define an explicit permission matrix and enforce it in route middleware; validate product tokens by running the auth middleware rather than checking header presence. Add object-level constraints where assignments or customer ownership matter. Add negative tests for every role against every protected action.

### High — Locally stored invoices and design files are public

Express serves the entire `backend/uploads` directory as static content before API routing and without authentication. The application writes invoices, artwork review screenshots, and customer temporary artwork into subdirectories there when Cloudinary is unavailable. The generated UUID filenames reduce guessing but do not make these objects private; a leaked URL, referrer, support log, or browser history is sufficient to retrieve them. Temporary uploads are also stored durably with no expiry/cleanup path found in the reviewed flow. Cloudinary uploads are configured as normal uploads, so privacy depends on the provider account/resource configuration and URL handling.

**Evidence:** [backend/server.js](/Users/arnavpaniya/CustomWorks/backend/server.js:91), [backend/routes/invoices.js](/Users/arnavpaniya/CustomWorks/backend/routes/invoices.js:12), [backend/routes/designs.js](/Users/arnavpaniya/CustomWorks/backend/routes/designs.js:46), [backend/services/storageService.js](/Users/arnavpaniya/CustomWorks/backend/services/storageService.js:24).

**Fix:** Keep customer documents in private object storage and serve through authenticated, ownership-checked download handlers or short-lived signed URLs. Store temporary uploads separately with strict quotas and automatic expiry. Verify Cloudinary access mode and existing object ACLs before migration.

### High — Admin login/refresh does not re-check account state or revoke access tokens

The login code issues JWTs from the stored role but does not reject unverified accounts (`is_verified` is not checked). The JWT is accepted without consulting the current admin row; password change, role change, account disablement, or suspected compromise therefore does not invalidate already-issued access tokens until their 15-minute expiration. Refresh tokens are one-per-admin and rotated, but reuse of an unknown token only clears browser cookies; it does not revoke the matched account’s other session or alert an operator. There is no MFA flow or disabled-account field in the schema.

**Evidence:** [backend/routes/auth.js](/Users/arnavpaniya/CustomWorks/backend/routes/auth.js:65), [backend/routes/auth.js](/Users/arnavpaniya/CustomWorks/backend/routes/auth.js:123), [backend/routes/auth.js](/Users/arnavpaniya/CustomWorks/backend/routes/auth.js:175), [backend/middleware/auth.js](/Users/arnavpaniya/CustomWorks/backend/middleware/auth.js:22), [backend/store.js](/Users/arnavpaniya/CustomWorks/backend/store.js:131).

**Fix:** Reject unverified/disabled accounts at login and refresh. Add admin status and token/session version or server-side session records checked on requests; revoke sessions on password, role, or status change. Require MFA for privileged accounts and alert on refresh-token reuse. Keep the public reset flow disabled until a secure owner recovery process exists.

### High — Admin role and refresh token are not bound to the current account state

Admin JWTs identify a username and role only. Authentication does not confirm the user still exists, is active, or retains that role. The refresh endpoint searches every admin refresh-token hash and can mint a JWT from that row. A role/account change can therefore leave stale privileges usable, and refresh lookup is a sequential bcrypt comparison across all admins (currently likely small, but creates avoidable load and an account-count scaling bottleneck).

**Evidence:** [backend/routes/auth.js](/Users/arnavpaniya/CustomWorks/backend/routes/auth.js:80), [backend/routes/auth.js](/Users/arnavpaniya/CustomWorks/backend/routes/auth.js:181), [backend/middleware/auth.js](/Users/arnavpaniya/CustomWorks/backend/middleware/auth.js:22).

**Fix:** Use opaque, indexed session IDs with hashed refresh secrets and rotation/reuse detection, and validate current account/session state. Avoid scanning all password-hash-cost refresh tokens for every refresh request.

### High — Database TLS certificate verification is disabled

The PostgreSQL client uses TLS with `rejectUnauthorized: false`. This encrypts transport but does not authenticate the database server certificate, so a network attacker able to intercept the connection could impersonate the database endpoint. Actual reachability depends on deployment networking/provider controls, which were not inspected.

**Evidence:** [backend/store.js](/Users/arnavpaniya/CustomWorks/backend/store.js:6).

**Fix:** Configure provider-supported certificate verification (or a verified CA bundle) and fail startup if the required TLS mode cannot be established. Confirm the deployed database provider’s recommended connection settings.

### High — Admin cookie authentication lacks explicit CSRF protection

Admin tokens are sent in cookies with `SameSite=Lax`; write routes accept those cookies and no CSRF token or Origin/Referer validation was found. CORS is not a CSRF control: it can prevent reading responses but may not prevent a browser from sending some cross-origin requests. The admin and API are intended to use separate hostnames under the same site, making same-site request behavior especially relevant. The exact browser/deployment topology must be confirmed.

**Evidence:** [backend/routes/auth.js](/Users/arnavpaniya/CustomWorks/backend/routes/auth.js:14), [backend/server.js](/Users/arnavpaniya/CustomWorks/backend/server.js:55), protected write routes such as [backend/routes/settings.js](/Users/arnavpaniya/CustomWorks/backend/routes/settings.js:144).

**Fix:** Require a CSRF token for cookie-authenticated state changes and validate exact allowed Origin/Referer values. Consider using bearer-only admin API requests if the frontend architecture supports it; keep credentials and token storage out of localStorage. Set production cookie flags deliberately (`Secure`, `HttpOnly`, restrictive `SameSite`, host-only scope).

### Medium — Customer Firebase token is copied into a JavaScript-readable cookie

The customer auth hook obtains the Firebase ID token and writes it into `customerToken` through `document.cookie`. The API also accepts it as a bearer token. Any script executing on the storefront origin can read and exfiltrate this cookie, increasing the impact of XSS or compromised third-party scripts. Firebase tokens are short-lived, but their refreshability and session duration should be considered.

**Evidence:** [client/lib/useAuth.ts](/Users/arnavpaniya/CustomWorks/client/lib/useAuth.ts:17), [backend/middleware/customerAuth.js](/Users/arnavpaniya/CustomWorks/backend/middleware/customerAuth.js:32).

**Fix:** Prefer Firebase SDK bearer tokens sent directly in Authorization headers. If server-rendered cookie auth is required, exchange the ID token server-side for a Firebase session cookie marked HttpOnly, Secure, and SameSite, with CSRF protection and explicit revocation policy.

### Medium — Payment verification is exposed as a state-changing GET

`GET /api/orders/:id/verify-payment` can mark an order paid after querying the payment provider. GET requests are intended to be safe and may be triggered by crawlers, browser prefetch, links, or cross-site navigation. The function also accepts payment identifiers/signatures in the query string, which are commonly retained in access logs and browser history. The browser calls it directly, then ignores its response and navigates to success regardless.

**Evidence:** [backend/routes/orders.js](/Users/arnavpaniya/CustomWorks/backend/routes/orders.js:261), [client/app/(storefront)/(public)/checkout/page.tsx](/Users/arnavpaniya/CustomWorks/client/app/(storefront)/(public)/checkout/page.tsx:482).

**Fix:** Use a POST endpoint with a request body, enforce idempotent state transitions, and avoid logging payment signatures. Let the signed provider webhook be the durable source of payment status; the client callback should only initiate a status refresh.

### Medium — Public temporary upload endpoint has no ownership lifecycle

`/api/designs/upload-temp` accepts unauthenticated files up to 10 MB. It has per-process IP rate limiting and basic extension/signature checks, but no total storage quota, per-user/checkout ownership binding, expiry, malware/content sanitization, or upload-to-order claim process visible in the route. At 10 MB per upload, repeated requests can exhaust disk/storage or fill provider quota. ZIP/PSD files are allowed, and local storage makes their URLs public.

**Evidence:** [backend/routes/designs.js](/Users/arnavpaniya/CustomWorks/backend/routes/designs.js:61), [backend/routes/designs.js](/Users/arnavpaniya/CustomWorks/backend/routes/designs.js:309), [backend/utils/uploadValidation.js](/Users/arnavpaniya/CustomWorks/backend/utils/uploadValidation.js:13), [backend/server.js](/Users/arnavpaniya/CustomWorks/backend/server.js:121).

**Fix:** Bind uploads to an authenticated session or abuse-resistant upload intent, enforce aggregate quotas and expiry, scan/transform files safely, reject archive bombs, and move private source files into private object storage. Use a shared limiter/store across API instances.

### Medium — Invoices redirect to a stored URL without restricting its destination

The customer invoice route checks order ownership, then redirects to `invoiceUrl` or `swipeInvoiceUrl` from the database. Admin order editing permits these URLs to be set. If an admin account is compromised or a stored URL is poisoned, the endpoint can become an open redirect from the trusted application origin. Invoices may also be stored at public third-party URLs.

**Evidence:** [backend/routes/invoices.js](/Users/arnavpaniya/CustomWorks/backend/routes/invoices.js:127), [backend/routes/orders.js](/Users/arnavpaniya/CustomWorks/backend/routes/orders.js:365).

**Fix:** Proxy downloads from a strict storage allowlist or validate exact host/scheme before redirecting. Prefer an opaque internal file ID over a mutable URL and set attachment, no-store, and nosniff headers.

### Medium — Admin settings endpoints accept arbitrary keys

All authenticated roles may write any setting key through the single-key and bulk endpoints. The public settings route merges all database settings into public website content. If a setting later contains internal configuration, or an attacker writes keys consumed by privileged features, this becomes disclosure or behavior manipulation. The currently seeded defaults appear intended for public website content, but the key space is unrestricted.

**Evidence:** [backend/routes/settings.js](/Users/arnavpaniya/CustomWorks/backend/routes/settings.js:110), [backend/routes/settings.js](/Users/arnavpaniya/CustomWorks/backend/routes/settings.js:144), [backend/routes/settings.js](/Users/arnavpaniya/CustomWorks/backend/routes/settings.js:157).

**Fix:** Split public content from operational secrets/settings, use allowlisted keys and schemas, and require owner permissions for operational settings. Ensure public reads select only explicitly public keys.

### Medium — Admin verification endpoint has no single-use guard and login ignores verification

The verification route sets `is_verified=true` and clears the token, but login does not check `is_verified`. The verification endpoint is rate-limited per IP, yet the code does not consume a verification code through a conditional update or otherwise enforce single-use under concurrency. This makes verification status non-operative as a login control and leaves a legacy credential flow in the public API.

**Evidence:** [backend/routes/auth.js](/Users/arnavpaniya/CustomWorks/backend/routes/auth.js:65), [backend/routes/auth.js](/Users/arnavpaniya/CustomWorks/backend/routes/auth.js:123).

**Fix:** Remove the legacy verification endpoint if not part of onboarding; otherwise make token consumption atomic and require verified status at login. Keep admin invitation/verification strictly owner-authorized.

### Medium — API and upload rate limits are process-local

Express rate limiters use their default in-memory store. A multi-instance deployment has independent counters per instance, and counters reset at process restart. `trust proxy` is set to one hop, so accuracy also depends on the production proxy chain matching that assumption. This weakens brute-force and upload-abuse controls under horizontal scaling.

**Evidence:** [backend/server.js](/Users/arnavpaniya/CustomWorks/backend/server.js:25), [backend/server.js](/Users/arnavpaniya/CustomWorks/backend/server.js:102), [backend/routes/designs.js](/Users/arnavpaniya/CustomWorks/backend/routes/designs.js:10).

**Fix:** Use a shared limiter store, verify trusted proxy count/headers in production, and add account-based throttling to admin authentication in addition to IP limits.

### Medium — Database schema changes run as part of application startup

Importing `backend/store.js` starts asynchronous schema initialization, and startup uses the same `DATABASE_URL` role for normal application queries and DDL. This gives the runtime application process migration privileges and creates race/failure ambiguity during restarts or multi-instance deploys. There is no separation between migration and runtime DB identities in the reviewed setup.

**Evidence:** [backend/store.js](/Users/arnavpaniya/CustomWorks/backend/store.js:36), [backend/store.js](/Users/arnavpaniya/CustomWorks/backend/store.js:42), [backend/store.js](/Users/arnavpaniya/CustomWorks/backend/store.js:131).

**Fix:** Move schema changes into versioned, reviewed migrations run once by a deployment identity. Give the runtime role only required DML permissions; use separate read/report roles where practical and confirm backup/PITR and restore drills operationally.

### Medium — Error and request logging may retain sensitive operational data

The global error handler logs exception messages and full stacks. Several handlers log full error objects. This can expose SQL details, filesystem paths, provider responses, or request-related personal data to log viewers; log retention/access controls were not available for review.

**Evidence:** [backend/server.js](/Users/arnavpaniya/CustomWorks/backend/server.js:162), examples in [backend/routes/auth.js](/Users/arnavpaniya/CustomWorks/backend/routes/auth.js:99) and [backend/routes/orders.js](/Users/arnavpaniya/CustomWorks/backend/routes/orders.js:71).

**Fix:** Use structured, redacted errors with request IDs; keep stack traces in a restricted sink, redact credentials/payment fields and customer data, and define retention/access policy. Do not log secrets or raw payment callbacks.

### Medium — Frontend payment flow has weak failure reconciliation

The checkout callback clears the cart before server verification, ignores a non-2xx verification response, and redirects the customer to success. The order-success page retries verification, but the user experience can report success while the order remains pending. This increases support and duplicate-order risk, though the server-side capture checks prevent this from directly marking an unpaid order as paid.

**Evidence:** [client/app/(storefront)/(public)/checkout/page.tsx](/Users/arnavpaniya/CustomWorks/client/app/(storefront)/(public)/checkout/page.tsx:482), [client/app/(storefront)/(public)/order-success/page.tsx](/Users/arnavpaniya/CustomWorks/client/app/(storefront)/(public)/order-success/page.tsx:40).

**Fix:** Preserve cart/order reference until API status is confirmed; show a neutral “confirming payment” state, poll an authenticated status endpoint, and rely on webhook reconciliation for eventual consistency.

### Low — Database mapper returns internal order notes to customer API

The shared order mapper includes `adminNotes`, and `/api/orders/public/:id` returns the mapped order to its authenticated customer owner. Internal operational notes may therefore be visible to the customer if staff enter sensitive content there.

**Evidence:** [backend/store.js](/Users/arnavpaniya/CustomWorks/backend/store.js:14), [backend/routes/orders.js](/Users/arnavpaniya/CustomWorks/backend/routes/orders.js:147).

**Fix:** Use separate customer and admin response DTOs and explicitly allowlist fields for each audience. Treat order notes as potentially customer-visible until this is changed.

### Low — Admin CSP is report-only and external script/image sources remain broad

The admin proxy sets a `Content-Security-Policy` request header for the app and a `Content-Security-Policy-Report-Only` response header, so browsers do not enforce the policy. The storefront CSP is also report-only and permits broad `https:` connections/images. These headers provide monitoring, not containment, until policy is validated and enforced.

**Evidence:** [admin/proxy.ts](/Users/arnavpaniya/CustomWorks/admin/proxy.ts:24), [client/next.config.ts](/Users/arnavpaniya/CustomWorks/client/next.config.ts:16), [backend/server.js](/Users/arnavpaniya/CustomWorks/backend/server.js:48).

**Fix:** Collect violations, tighten required hosts, and switch to enforced CSP after checking all real customer/admin flows. Keep inline script exceptions nonce/hash-based where possible.

## Workflow and trust-boundary map

1. **Customer signup/login:** Browser Firebase SDK handles email/password or Google sign-in. `useAuth` copies the Firebase ID token into a JavaScript-readable cookie. API verifies the Firebase RS256 signature and project issuer/audience, then trusts the token email. Email verification is not required by checkout/API.
2. **Catalog and storefront content:** Browser reads public products/settings and submits public leads and analytics. Product public filtering is status-based; catalog edits require any admin JWT. Public settings currently expose the whole shared settings map.
3. **Checkout/payment:** Browser submits cart items and computed amounts. API creates a PostgreSQL order, creates a Razorpay order using the persisted total, then returns order/payment IDs and public key. Client sends provider callback data to a GET verification route. API verifies HMAC, fetches provider payment and checks capture/order/currency/amount. Webhook separately validates signature, deduplicates events, and updates payment state.
4. **Customer order/account:** API fetches by email or order ID; Firebase identity email is compared to order email. Invoice route checks ownership then redirects to the stored file URL. There is no customer account/order data in Firebase beyond authentication/profile storage surfaced in browser code.
5. **Admin access:** Admin frontend login sends credentials to API. API bcrypt-checks the account, issues 15-minute JWT and seven-day refresh cookie, and stores a bcrypt hash of the refresh token. Admin frontend makes API calls with credentials and also uses bearer-token fallback. Next proxy can optionally verify Cloudflare Access; this protects only the admin frontend host, not the Express API. Production setup/protection must be verified externally.
6. **Admin actions:** API middleware verifies JWT signature/expiry and role membership, but does not apply per-role permissions or re-check account status. Admin handlers directly call shared store methods or issue direct SQL. Actions cover orders/payments/status, product catalog, leads, settings, design approvals, invoice generation/uploads, and notifications.
7. **Persistence/files/integrations:** `backend/store.js` uses one PostgreSQL pool/credential for runtime and startup DDL. Orders, products, admins, leads, settings, payment metadata, page views, and notification logs persist in PostgreSQL. Files go to Cloudinary when configured and otherwise local `backend/uploads`; static serving is public. SMTP and WhatsApp notifications are triggered from backend workflows.
8. **Build and security automation:** Three separate npm apps (`client`, `admin`, `backend`) have lockfiles. GitHub workflow runs production dependency audits and full-history Gitleaks on push/PR. Repository documentation records a historical Razorpay key-pattern hit in Git history requiring provider-side rotation confirmation. Previous local audit documentation records production dependency findings and full lint issues; those are not re-run as part of this static audit.

## Route inventory

| Area | Public/customer access | Admin access |
|---|---|---|
| Auth | `POST /api/auth/admin-login`, legacy `POST /admin-verify-email`, refresh cookie endpoint; public registration/password reset routes are disabled | `GET /admin-me`, `POST /admin-logout`, `POST /admin-change-password` |
| Orders | customer-auth checkout; customer/email and customer/order reads; payment verification GET; signed Razorpay webhook | list/detail, notifications, status, notes, manual payments, edit order |
| Products | public product list and `/public` | create/update/delete; current middleware does not distinguish roles |
| Designs | public temp upload | pending queue, approve/reject, print-ready, revised artwork and WhatsApp screenshot workflows |
| Invoices | customer-auth invoice redirect | generate and upload invoice |
| Leads | public submit | list/update |
| Analytics | public tracking ingest | authenticated summary |
| Settings | public settings read | authenticated settings read/write/bulk write |
| Files/health | public `/uploads/*`, root and `/api/health` | no per-file gate |

## Controls observed

- Admin JWT verification pins HS256 and rejects unknown roles; access JWT lifetime is 15 minutes.
- Admin password verification uses bcrypt; refresh token values are random and stored as bcrypt hashes.
- Customer Firebase token signature checks use Google public certificates plus project issuer/audience, and customer order routes perform email ownership checks.
- Razorpay callback verification uses timing-safe HMAC comparison and then checks provider payment capture, order ID, currency, and amount. Webhook signatures are checked against the raw body, and webhook event IDs are claimed once in PostgreSQL.
- Express uses Helmet, HTTPS redirect logic, CORS allowlisting, JSON request size defaults, and API/auth/checkout/upload rate limits.
- Upload validation checks an extension allowlist and leading file signatures for supported files.
- Admin Next proxy supports an optional verified Cloudflare Access JWT gate and noindex/security metadata. The gate is not equivalent to API authentication and requires deployment configuration.
- Public admin registration and self-service password reset are disabled; bootstrap/list-admin CLI scripts and deployment/manual follow-up are documented in the existing admin hardening fixlog.

## Audit actions by priority

1. Recompute and validate checkout price/content on the server; add abuse tests with altered price, quantity, product, and option payloads.
2. Introduce explicit RBAC permissions and safe customer/admin response schemas; verify every route and role combination.
3. Make customer files private, add expiring access and temp-file lifecycle, and review existing public file inventory.
4. Add MFA, account status checks, immediate session revocation, CSRF defenses, and secure recovery/invitation workflows.
5. Validate PostgreSQL certificates, split migration/runtime credentials, and verify DB network restrictions, least-privilege grants, backups, and restore drills.
6. Make payment verification a POST/status flow, avoid query-string signatures, and improve reconciliation UX without trusting the browser.
7. Constrain settings and stored URLs, use shared rate limits, and tighten redacted security logging.
8. Review provider/deployment configuration: Firebase authorized domains and email verification policy; Razorpay live/test key scopes and webhooks; Cloudinary resource privacy; SMTP sender and secret scopes; Cloudflare/Vercel protection on all admin/preview hosts; secret rotation history; database backup/restore evidence.
9. Re-run focused automated tests, role/IDOR/payment integration tests, file-access tests, dependency scans, and production-like browser workflows after fixes. This report did not run those checks.

## External validation still required

Repository inspection cannot determine whether the deployed database is publicly reachable, whether provider backups/PITR and alerts are enabled, which secrets are active or rotated, whether Cloudinary objects are public, whether all admin/preview hostnames are protected, whether production actually has `NODE_ENV=production`, or whether database roles and firewall rules are least-privileged. Those checks require read-only inspection of the relevant provider settings and logs. Do not share credentials or secret values during that review.
