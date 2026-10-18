# Security hardening fix log

Architecture discovered before code changes: `client` is a Next.js storefront, `admin` is a separate Next.js admin UI, and `backend` is an Express API backed by PostgreSQL/Neon. Storefront customer identity uses Firebase ID tokens; the API verifies them. Admin identity uses JWT cookies. The backend manages orders, Razorpay, invoices, lead forms, artwork, SMTP email, and a local `/uploads` directory with optional Cloudinary upload. Both Next apps are now pinned to 16.4.1. No database or production service was accessed.

## F-01 — Partially fixed

- Files: `backend/utils/mailer.js`, `backend/routes/settings.js`, `backend/services/invoiceService.js`, storefront contact/policy/product/order pages, `client/config/contact.ts`.
- Problem: Gmail sender/SMTP setup and hard-coded Gmail contact links; dynamic email content was interpolated into HTML without escaping.
- Fix: configurable `MAIL_FROM` (default `orders@customworks.in`), generic verified-domain SMTP environment configuration, Reply-To, CR/LF checks, HTML escaping, HTTPS-only tracking link handling, and shared storefront contact address.
- Verification: source scan found no hard-coded Gmail SMTP sender in the changed files; storefront TypeScript check passed after the email-link changes.
- Open: provider/DNS setup and delivery were not verified; steps are in `SECURITY_MANUAL_TODO.md`. Some runtime site-content and admin settings may still supply email values.

## F-02 — Needs owner input

- Files: none.
- Finding: checkout passes client-computed totals, while the API's PostgreSQL product registry does not provide a confirmed mapping for all storefront product IDs, option matrices, coupons, GST, or shipping. The full configurable pricing engine exists only in client code. There is no safe source of truth to compute the same business price server-side without inventing prices or breaking checkout.
- Verification: read the checkout payload, catalog/pricing engine, and backend product registry. No checkout endpoint test was run.
- Open: provide the authoritative server catalogue and coupon/shipping/GST rules listed in `SECURITY_MANUAL_TODO.md`. Checkout still trusts client pricing and must not be described as fixed.

## F-03 — Partially fixed

- Files: `backend/routes/designs.js`, `backend/routes/invoices.js`, `backend/utils/uploadValidation.js`, `backend/test/uploadValidation.test.js`.
- Problem: client MIME type was trusted, SVG and opaque file formats were accepted, temporary uploads allowed 50 MB, and invoice names included order IDs.
- Fix: random UUID filenames, path basename handling, extension allowlists, file signature checks, SVG rejection, 10 MB temporary limit, 5-per-10-minute temp upload IP limiter, and PDF upload limit. Added focused signature tests.
- Verification: `node --test backend/test/uploadValidation.test.js` passed (2 tests); Node syntax checks passed.
- Open: local uploads remain publicly served; no image metadata stripping or full polyglot detection; no per-account or per-order storage cap; no orphan cleanup; Cloudinary URLs are not private signed downloads. Owner storage decision in manual TODO.

## F-04 — Partially fixed

- Files: `backend/routes/orders.js`, `backend/routes/invoices.js`, `client/app/api/invoices/[id]/route.ts`, order detail page.
- Problem: non-owner order lookups returned 403 and invoice redirects were unauthenticated.
- Fix: order ownership mismatches return 404; invoice endpoint verifies Firebase identity and order email ownership; storefront uses a same-origin authenticated attachment proxy with URL host restrictions.
- Verification: client TypeScript check passed. No two-user API integration test was available/run.
- Open: `/uploads` is still mounted publicly, and other order/design/download flows need a complete access-control audit and tests. Cloudinary object permissions need provider verification.

## F-05 — Partially fixed

- Files: `backend/services/razorpayService.js`, `backend/routes/orders.js`, `backend/store.js`, `backend/server.js`, checkout page.
- Problem: hard-coded live Razorpay credentials, ordinary string signature comparison, no raw webhook signature requirement, and missing order/payment amount binding.
- Fix: remove hard-coded keys; require server env keys; compare HMACs in constant time; capture raw JSON body; require a valid webhook signature; store Razorpay order ID; verify captured payment order ID, INR currency, and amount in paise; dedupe webhook event IDs.
- Verification: Node syntax checks passed; `node --test backend/test/*.test.js` passed (4 tests), including valid/forged HMAC checks. No live payment/webhook was attempted. No endpoint replay/tamper integration tests were added.
- Open: rotate the key found in git history; verify webhook secret and deployed webhook settings; implement durable atomic idempotency and alerting; validate fully in staging with Razorpay test keys.

## F-06 — Partially fixed

- Files: `client/next.config.ts`.
- Fix: disabled remote image optimization, set an empty remote host allowlist, trimmed image sizes, and set a cache TTL. Direct external image rendering no longer routes through the optimizer.
- Verification: config source inspected. `/_next/image` rejection was not verified against a running app.
- Open: run a local HTTP rejection test and confirm all required remote imagery still behaves acceptably after build.

## F-07 — Partially fixed

- Files: `backend/routes/leads.js`, `client/components/contact/SmartEnquiryForm.tsx`.
- Fix: honeypot, 5-per-10-minute IP limit, input length, email/phone, quantity, and enum validation cover the shared contact/corporate form route.
- Verification: Node syntax check and client TypeScript check passed. No spam request test was run.
- Open: server-side Turnstile verification, durable global cap, and schema-library validation remain. Provision keys/widget as documented in `SECURITY_MANUAL_TODO.md`.

## F-08 — Partially fixed

- Files: `backend/middleware/auth.js`, `backend/routes/auth.js`, `backend/server.js`, both Next package manifests/lockfiles.
- Fix: removed fallback JWT signing secret, restricted admin role values, added a registration secret gate, changed admin cookies to SameSite=Lax, and removed email identifiers from auth rate-limit logs. API auth strips the internal middleware subrequest header.
- Verification: auth middleware/routes passed Node syntax checks; both Next builds and TypeScript checks pass on 16.4.1. No admin auth integration test was run.
- Finding: Next was upgraded from 16.2.6 to 16.4.1. Admin and backend production dependency audits report no findings. Storefront production audit still reports 10 high findings, principally in Firebase's gRPC dependency and the shadcn toolchain; npm reports only major-version remedies, so no forced downgrade was applied. The CI workflow gates production dependencies and scans history with Gitleaks.
- Open: admin MFA, login lockout, audit logs, admin route-level authorization review, and 401/403 tests remain.

## F-09 — Partially fixed

- Files: `client/next.config.ts`, `admin/next.config.ts`, `backend/server.js`, `client/public/.well-known/security.txt`.
- Fix: common HSTS, nosniff, referrer, permissions, frame-deny headers; report-only CSP; powered-by disabled; no production source maps; strict mode; admin noindex; security.txt.
- Verification: configuration inspected. No local `curl -sI` was run; HSTS and CSP behavior needs the deployed TLS/host review.
- Open: refine CSP from report data, CSP enforcement, ensure cookie security across customer auth, correct security contact, robots/sitemap checks, DNS/TLS steps in manual TODO.

## F-10 — Partially fixed

- Files: `client/config/trust-claims.ts`, `WhyUs.tsx`, `MarqueeDivider.tsx`, `Testimonials.tsx`, `ProductCard.tsx`, `ProductDetailClient.tsx`, `products-catalog.ts`.
- Fix: centralized the identified trust claims with owner-confirmation markers; disabled unconfirmed stats and testimonials; removed hard-coded catalog ratings/review counts, the fabricated product review section, and the 256-bit badge. The `Estd 2026` / `4+ Years Experience` contradiction is explicit in config and manual TODO.
- Verification: storefront TypeScript check passed.
- Open: dynamic site-content and admin settings still contain stats/testimonial values; owner must verify/remove them before turning claims back on.

## F-11 — Fixed in app copy

- Files: contact page and `backend/utils/mailer.js`.
- Fix: added the OTP/UPI PIN/card-data safety notice to the contact page and transactional email footer.
- Verification: source review; storefront TypeScript check passed.
- Open: no live email send was performed.

## Additional repo-wide items

- Accounts — Partially fixed: admin has bcrypt hashing and rate limiting already; fallback JWT secret removed and cookies tightened. Firebase tokens are still copied into a JavaScript-readable customer cookie; customer auth/session and MFA coverage need work.
- API routes/actions — Partially fixed: individual route review found uneven validation and auth. CORS allowlist exists, but CSRF controls, schemas, method policy, generic error handling, and full route tests remain.
- Database/RLS — Needs owner input: PostgreSQL/Neon uses parameterized SQL; no Supabase RLS layer or anon-key test found. Production schema/policies and Neon ACLs were not accessed.
- Secrets — Partially fixed: code defaults for Razorpay and JWT removed. `.env.example` files are provided. Git-history scan and key rotation remain required; do not publish values.
- Dependencies/CI — Partially fixed: Next pinned to 16.4.1; runtime dependencies updated where safe; admin/backend production audits clean; storefront audit has 10 unresolved high findings described above. `.github/workflows/security.yml` runs production audits and Gitleaks on pull requests and main pushes. No local Gitleaks binary was available, so the history scan awaits CI. Full development dependency audit findings still need review.
- Invoices/PDF — Partially fixed: invoice download owner check and path-safe UUID naming added. Escaping all invoice fields, generation rate limit, and private file delivery remain.
- Logging/monitoring — Partially fixed: auth limiter no longer logs email/username; webhook event body logging removed. Structured PII/payment-safe logging and alerting remain.
- Privacy/DPDP — Needs owner input: policy and processor/retention details require owner and processor-account confirmation.
- Backups/recovery — Needs owner input: no verified backup/restore runbook in repo; follow the Neon and private-upload steps in `SECURITY_MANUAL_TODO.md`.
