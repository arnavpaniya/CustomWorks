# System manual follow-up

Provider and production-console work is intentionally not performed from this local repository.

## Credentials

- [ ] In Razorpay Dashboard, revoke the exposed live API key pair and create a replacement pair. Update the backend production environment (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) and redeploy. Never paste the values into this repository or a support message.
- [ ] In Razorpay Dashboard, regenerate the webhook signing secret, update `RAZORPAY_WEBHOOK_SECRET` in the backend production environment, update the webhook endpoint configuration, then send a test event and verify the event is accepted.
- [ ] Confirm old credentials no longer work. Rotation cannot be verified from this repository; history remains unchanged as requested.

## Catalog and pricing

- [ ] Export the current PostgreSQL product catalog through an approved read-only procedure. Compare each product ID, status, base price, MOQ, variants, pricing rules, GST rate/exemption, and free-shipping rule with `client/lib/products-catalog.ts` and the client pricing/shipping engines.
- [ ] Resolve each difference with the business owner and enter explicit server-readable pricing rules in the admin catalog. Checkout must remain unavailable for products lacking complete server rules.
- [ ] Verify representative tier, option, tax, shipping-zone, and pincode totals against approved business examples before enabling the new checkout for customers.

## External configuration verification

- [ ] Confirm Firebase email verification policy, authorized domains, provider allowlist, and server credential setup for revocation checks.
- [ ] Confirm Cloudinary asset privacy and decide how to migrate existing public assets before changing delivery modes.
- [ ] Confirm PostgreSQL provider CA bundle, runtime/migration roles, backups/PITR, network allowlist, and restore procedure.
- [ ] Configure Redis for shared API rate limits if required by the deployment topology.
- [ ] Configure verified SMTP sender DNS records (SPF, DKIM, DMARC) and confirm sender ownership.
- [ ] Confirm Cloudflare Access/API gate, production hostnames, trusted proxy hop count, and public API hostname from the deployment dashboard.

## Customer-facing copy

- [ ] Approve each trust claim in `client/config/trust-claims.ts` before it appears publicly.

## Deployment caveat

Do not deploy database migrations, rotate production credentials, delete/migrate stored files, or alter provider settings until the corresponding local migration and runbook are reviewed. No production database, real customer data, or live key was accessed during this work.
