# Security owner actions

These steps require provider access, business records, or an owner decision. No live services or customer records were changed during this review.

## Email provider and domain authentication (F-01)

1. Create or select a Resend account using a company-controlled mailbox, enable MFA in the account security settings, and add `customworks.in` as a sending domain.
2. In Resend, open the domain's DNS instructions. Add the exact DKIM TXT records and any ownership-verification record it displays at the authoritative DNS provider. Do not change the DKIM selector or key text. Wait for Resend to show the domain as verified.
3. Publish one SPF TXT record at `@`. If the domain has no SPF record, use `v=spf1 include:amazonses.com ~all`. If one exists, merge `include:amazonses.com` into that existing SPF value; never publish two SPF records. Confirm the provider's current instructions before saving.
4. Publish a DMARC TXT record at `_dmarc` with `v=DMARC1; p=none; rua=mailto:orders@customworks.in; adkim=s; aspf=s; pct=100`. Ensure `orders@customworks.in` can receive aggregate reports. Monitor at least 14 days and correct every legitimate sender before moving to `p=quarantine; pct=25`, then `pct=100`, then `p=reject; pct=100`, with at least 14 days between changes.
5. In the backend host's secret settings, set `MAIL_FROM=orders@customworks.in`, `MAIL_REPLY_TO=orders@customworks.in`, `SMTP_HOST=smtp.resend.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER=resend`, and `SMTP_PASS` to the Resend API key. Restart only the non-production environment first and verify a delivered message's From, Reply-To, SPF, DKIM, and DMARC results.
6. Enable MFA for the email provider, DNS registrar, hosting provider, database provider, and Razorpay dashboard. Store recovery codes offline in the company password manager.

## Credentials and deployment (F-05, F-08, Secrets)

1. Rotate the Razorpay key ID and key secret because the repository history contains a hard-coded live credential. Rotate any matching credential in Razorpay, then update the backend environment with the new server-only values. Do not put either key in a `NEXT_PUBLIC_` variable.
2. Replace `JWT_SECRET` with at least 32 random bytes in the backend host's secret manager. Invalidate existing admin sessions after rollout. Set a separate random `ADMIN_REGISTRATION_SECRET`; use it only for explicitly authorized initial admin registration and rotate/remove it after setup.
3. Rotate SMTP/Gmail credentials if they were ever used in this repo's history. Rotate Cloudinary and database credentials if the historical secret scan identifies them. Never paste values into this file, issues, logs, or commits.
4. Configure `API_URL`, `NEXT_PUBLIC_API_URL`, app URLs, and Firebase client settings only in the appropriate app host settings. Review every `NEXT_PUBLIC_` value as public. Keep database, SMTP, Razorpay, webhook, JWT, Cloudinary, and Turnstile secrets server-only.
5. Enable the repository's `.github/workflows/security.yml` checks and review any Gitleaks findings before merge. Private repositories may require a Gitleaks license secret for the action; configure it only through repository secrets if required by the action's current documentation.

## DNS and TLS (F-09)

1. At the DNS provider, list every current subdomain and its target. Remove records that point to deleted hosting resources, then verify each remaining target is owned and active.
2. Add CAA records only after confirming the production host's current certificate issuers in its TLS documentation. Permit only those issuers and preserve any issuer required for renewal.
3. Enable DNSSEC at the registrar and publish the generated DS record there if both the DNS provider and registrar support it. Verify the chain with an independent DNSSEC validator.
4. Turn on registrar MFA and domain transfer lock. Store registrar recovery codes offline.
5. After production deployment and DNS changes, test `customworks.in`, `www.customworks.in`, and the admin/API hostnames with SSL Labs. Target A+; fix protocol, cipher, chain, and HSTS findings at the hosting/TLS layer. The HSTS preload header must only be enabled after every subdomain supports HTTPS.

## Owner verification and content (F-10, F-11)

Confirm or remove each claim before enabling `TRUST_CLAIMS.ownerConfirmed`:

- “Estd 2026” conflicts with “4+ Years Experience”. Confirm the legal/business start date and the period represented by experience.
- Verify “18,000+ Products Sold”, “4,000+ Orders Live”, “250+ Trusted Brands”, “40+ Premium Products”, “100% Quality Checks”, and “Express” delivery claims against dated source records. Clarify what “Orders Live” means.
- Confirm any 100% satisfaction/replacement promise against the written refund and replacement policy.
- The 256-bit encryption claim was removed; do not restore it without a current, scoped technical statement from Razorpay and the hosting/payment flow.
- Confirm the source and permission for every named testimonial and image. The current UI suppresses testimonials and catalog ratings until an owner-approved real review source exists. If ratings are restored, connect them to that source and derive counts and averages from records.
- Confirm the public mailing address and phone/WhatsApp number remain monitored. Ensure the privacy policy accurately names Neon/PostgreSQL hosting, Firebase, Razorpay, the verified-domain email provider, analytics, and any upload processor, with retention, deletion, and India DPDP Act contact details.

## Turnstile and public forms (F-07)

1. Create a Cloudflare Turnstile widget for the production storefront and approved staging domains. Set its site key in the relevant client environment and its secret key as a backend-only `TURNSTILE_SECRET_KEY`.
2. Configure the backend to verify each token server-side with Cloudflare's Siteverify endpoint before accepting contact, corporate/bulk quote, and other public form submissions. Reject missing, expired, duplicate, or invalid tokens with a generic response.
3. Confirm the form schema enums and length limits with the business, test valid and invalid contact/corporate submissions in staging, and set a global daily cap appropriate to expected enquiry volume.

## Upload storage, database, and recovery (F-03, Additional)

1. Configure a private object-storage bucket for artwork and invoices. Disable public listing and public object URLs; serve downloads through ownership-checked authorization and short-lived signed URLs with attachment disposition and `nosniff`.
2. Before moving current uploads, inventory their storage, ownership, retention requirements, and links. Add account/order quotas and a scheduled orphan cleanup only after setting business retention limits.
3. In Neon, confirm automated backups/PITR retention and document the active retention period. Take an encrypted export before any schema migration. To restore, create a separate recovery branch/database, restore the export or Neon recovery point there, run integrity checks, then follow the approved deployment runbook to cut over. Never test restore against production.
4. Configure a private, versioned backup location for uploaded artwork/invoices and document encryption, retention, restore tests, and deletion. The repo contains no verified backup/restore runbook; confirm the hosting account's current setup.

## Outstanding owner decisions

- Review the 10 high-severity storefront production dependency findings from `npm audit --omit=dev`. Current automatic remedies require major dependency changes to Firebase or shadcn; evaluate compatible patched releases and test Firebase authentication before changing either.

- Provide an authoritative server-side storefront price catalogue, including GST rates, option allowlists, coupon rules/expiry/stacking, shipping rules, and a migration/mapping to the current PostgreSQL product registry. Checkout currently has no trustworthy server-side catalogue to calculate its payable amount.
- Confirm whether guest artwork upload is required. If so, approve its retention and access model; otherwise require authenticated upload ownership.
- Confirm whether a supported MFA provider exists for admin accounts and whether one-time recovery codes are required.
- Select the operational audit-log destination, alert channel for failed payment webhooks, data retention period, and privacy/deletion contact.
