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
- [ ] Configure each active product's `pricing_rules` JSON using version 1: `{"version":1,"gstRateBps":1200,"gstExempt":false,"freeShipping":false,"variants":{"standard":{"pricePaisa":125}},"options":{"finish":{"values":[{"value":"matte","adjustmentPaisa":0}]}},"tiers":[{"min":1,"max":100,"pricePaisa":125}]}`. Rules are stored in the existing `products.pricing_rules` field; prices/options/tiers must be approved server-side values. `tiers`, `variants`, and `options` are optional. Missing/invalid rule JSON causes checkout to return `PRICING_UNAVAILABLE`.
- [ ] Confirm the front end's product options and serialized variant IDs have matching entries in the database rules. The production DB was not queried, so specific catalog mismatches and a full parity matrix are **Unknown**.

## External configuration verification

- [ ] Confirm Firebase email verification policy, authorized domains, provider allowlist, and server credential setup for revocation checks.
- [ ] For revocation-aware Firebase checks, add a service account JSON to the backend runtime as `FIREBASE_SERVICE_ACCOUNT_JSON` through the host's secret manager and ensure its IAM scope permits Firebase Auth user/token verification. Without it, the API validates signature/issuer/audience/expiry but cannot detect revoked tokens until normal token expiry.
- [ ] Confirm Cloudinary asset privacy and decide how to migrate existing public assets before changing delivery modes.
- [ ] Confirm PostgreSQL provider CA bundle, runtime/migration roles, backups/PITR, network allowlist, and restore procedure.
- [ ] Configure Redis for shared API rate limits if required by the deployment topology.
- [ ] In Razorpay Dashboard, open **Account & Settings → Webhooks**, verify the backend webhook URL, and enable `order.paid`, `payment.captured`, `payment.failed`, `refund.created`, `refund.processed`, `refund.failed`, and the supported `payment.dispute.*` events. Send test events after the deployment is ready.
- [ ] Before applying the payment unique index, run a read-only duplicate check on `(order_id, razorpay_payment_id)` and resolve duplicates through an approved process; never delete payment records automatically.
- [ ] Configure verified SMTP sender DNS records (SPF, DKIM, DMARC) and confirm sender ownership.
- [ ] Confirm Cloudflare Access/API gate, production hostnames, trusted proxy hop count, and public API hostname from the deployment dashboard.

## Customer-facing copy

- [ ] Approve each trust claim in `client/config/trust-claims.ts` before it appears publicly.

## Deployment caveat

Do not deploy database migrations, rotate production credentials, delete/migrate stored files, or alter provider settings until the corresponding local migration and runbook are reviewed. No production database, real customer data, or live key was accessed during this work.
