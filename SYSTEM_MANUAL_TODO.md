# System manual follow-up

Provider and production-console work is intentionally not performed from this local repository.

## Credentials

- [ ] Razorpay key-history findings are in commits `42c3430a825b6ff58bdabcdda11543ab39e7b683`, `84ab4800d133b5f63560400a880ef37185164477`, `a05c4adb00405955c164198a043cd782e4aa12b1`, and `77d84c49683a0520b6aeacd22b631603aeab9477` in `client/app/(storefront)/(public)/checkout/page.tsx` and `backend/services/razorpayService.js`. Do not rewrite history. In Razorpay Dashboard, switch to **Live Mode → Account & Settings → API Keys**, regenerate the live pair, save it only in a secure password manager, and update the backend host's `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` secrets. Redeploy and confirm the previous pair is rejected. Current menu wording may vary by account permissions.
- [ ] In Razorpay Dashboard, open **Account & Settings → Webhooks**, edit the backend webhook endpoint, regenerate its secret, save it in the backend host as `RAZORPAY_WEBHOOK_SECRET`, and save the webhook configuration. Send a test event and confirm the API returns success. Configure test and live modes separately where available.
- [ ] Confirm old credentials no longer work. Rotation cannot be verified from this repository; history remains unchanged as requested.

## Catalog and pricing

- [ ] Export the current PostgreSQL product catalog through an approved read-only procedure. Compare each product ID, status, base price, MOQ, variants, pricing rules, GST rate/exemption, and free-shipping rule with `client/lib/products-catalog.ts` and the client pricing/shipping engines.
- [ ] Resolve each difference with the business owner and enter explicit server-readable pricing rules in the admin catalog. Checkout must remain unavailable for products lacking complete server rules.
- [ ] Verify representative tier, option, tax, shipping-zone, and pincode totals against approved business examples before enabling the new checkout for customers.
- [ ] Configure each active product's `pricing_rules` JSON using version 1: `{"version":1,"gstRateBps":1200,"gstExempt":false,"freeShipping":false,"variants":{"standard":{"pricePaisa":125}},"options":{"finish":{"values":[{"value":"matte","adjustmentPaisa":0}]}},"tiers":[{"min":1,"max":100,"pricePaisa":125}]}`. Rules are stored in the existing `products.pricing_rules` field; prices/options/tiers must be approved server-side values. `tiers`, `variants`, and `options` are optional. Missing/invalid rule JSON causes checkout to return `PRICING_UNAVAILABLE`.
- [ ] Confirm the front end's product options and serialized variant IDs have matching entries in the database rules. The production DB was not queried, so specific catalog mismatches and a full parity matrix are **Unknown**.

## External configuration verification

- [ ] Confirm Firebase email verification policy, authorized domains, provider allowlist, and server credential setup for revocation checks.
- [ ] For revocation-aware Firebase checks, add a service account JSON to the backend runtime as `FIREBASE_SERVICE_ACCOUNT_JSON` through the host's secret manager and ensure its IAM scope permits Firebase Auth user/token verification. Without it, the API validates signature/issuer/audience/expiry but cannot detect revoked tokens until normal token expiry.
- [ ] Confirm Cloudinary asset privacy and decide how to migrate existing public assets before changing delivery modes.
- [ ] Existing `/uploads/...` links stop resolving because unauthenticated static serving has been removed. Inventory existing order artwork, invoices, signatures, and logos; run an approved read-only URL inventory; then prepare a migration mapping to authenticated file IDs. No files were deleted or moved in this work.
- [ ] Set `ALLOWED_FILE_URL_HOSTS` to a comma-separated list of exact approved HTTPS invoice/tracking hosts (including the configured Cloudinary delivery host if applicable). Legacy invoice records on other hosts will return 404 until reviewed and migrated.
- [ ] Generated invoices now use the browser's Print / Save as PDF flow. Verify it in supported browsers; no invoice PDF library or remote font/script dependency is loaded by the generated document.
- [ ] Keep `ALLOW_ARCHIVE_UPLOADS` unset/false. If archives are later approved, define archive-bomb limits and scanning before setting it to true; the current switch only controls extensions and file signatures.
- [ ] Production startup now requires Cloudinary, or an explicit `ALLOW_LOCAL_STORAGE=true` override. Verify authenticated delivery and local volume backup/permissions before allowing that override.
- [ ] Confirm PostgreSQL provider CA bundle, runtime/migration roles, backups/PITR, network allowlist, and restore procedure.
- [ ] Configure Redis for shared API rate limits if required by the deployment topology.
- [ ] In Razorpay Dashboard, open **Account & Settings → Webhooks**, verify the backend webhook URL, and enable `order.paid`, `payment.captured`, `payment.failed`, `refund.created`, `refund.processed`, `refund.failed`, and the supported `payment.dispute.*` events. Send test events after the deployment is ready.
- [ ] Before applying the payment unique index, run a read-only duplicate check on `(order_id, razorpay_payment_id)` and resolve duplicates through an approved process; never delete payment records automatically.
- [ ] Configure verified SMTP sender DNS records (SPF, DKIM, DMARC) and confirm sender ownership.
- [ ] Confirm Cloudflare Access/API gate, production hostnames, trusted proxy hop count, and public API hostname from the deployment dashboard.
- [ ] Set backend `PUBLIC_API_HOST` to the exact comma-separated production API hostnames and `TRUST_PROXY_HOPS` to the verified reverse-proxy hop count before production startup; the production API now returns 400 when the Host is absent from this allowlist.
- [ ] Configure `REQUIRE_ACCESS_GATE_API` and a verified Cloudflare Access JWT/service-token strategy. The backend API gate is not implemented yet, so do not assume the admin console's existing gate protects direct API access.

## Administrator access

- [ ] Before enabling the new admin login behavior, inventory existing admin rows with a read-only query and confirm each intended operator has `is_verified = true` and `is_active = true`. Unverified/disabled users receive the same generic login failure.
- [ ] Plan a controlled owner enrollment for TOTP. The current code does not yet enforce MFA, issue invite tokens, or provide recovery-code enrollment; do not treat D6 as implemented.
- [ ] The current refresh token remains a single hashed value per admin. Opaque session families, reuse-triggered family revocation, per-IP lockout, and token-version checks on every request are outstanding.
- [ ] Confirm the admin console and API share the expected cookie domain/origin behavior after deployment. Non-local secure cookies use the `__Host-` prefix; localhost uses the unprefixed development cookie.

## Customer-facing copy

- [ ] Approve each trust claim in `client/config/trust-claims.ts` before it appears publicly.

## Deployment caveat

Do not deploy database migrations, rotate production credentials, delete/migrate stored files, or alter provider settings until the corresponding local migration and runbook are reviewed. No production database, real customer data, or live key was accessed during this work.
