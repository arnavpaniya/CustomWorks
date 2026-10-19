# CustomWorks admin incident response

## First response

1. Record the report time, reporter, affected systems, and suspected time window. Preserve logs and deployment/database snapshots; do not include passwords, tokens, card data, or unnecessary customer details in notes.
2. Restrict access at the edge (Vercel Deployment Protection or Cloudflare Access) and disable compromised admin accounts. Revoke refresh tokens and all server-side sessions; if the current JWT/session design cannot revoke access tokens immediately, rotate `JWT_SECRET` and invalidate every session.
3. Pause affected integrations if needed: payment operations/webhooks, email sending, file upload/download, or admin exports. Do not alter production orders/payments while investigating unless required to contain an active incident.
4. Notify the security owner and technical owner. Use a separate trusted channel for credentials.

## Account and session containment

- Disable the suspected account(s), revoke every refresh/session token, remove pending invites, and require password reset plus MFA reenrollment before restoring access.
- Review admin creation/invite, role changes, login success/failure, MFA, reset, session revocation, exports, bulk actions, refunds, deletions, and settings-change events.
- Review Vercel/Cloudflare access logs, API logs, database access logs, email provider logs, payment provider dashboards, and storage/CDN logs for the time window.

## Secret rotation checklist

Inventory the actual configured secrets from the provider secret manager without copying values into tickets or this document. Rotate as applicable:

- `DATABASE_URL` / PostgreSQL credentials
- `JWT_SECRET` and any session signing/encryption keys
- administrator bootstrap/invitation secrets (if configured)
- Razorpay API key/secret and webhook secret; any other payment provider credentials
- SMTP host credentials and email API keys
- Cloudinary/storage credentials and signed URL keys
- Google/Firebase identity credentials and OAuth client secrets
- Cloudflare Access/Vercel deployment tokens, GitHub tokens, CI credentials, and third-party integration tokens
- any other environment variable containing credentials, private keys, or bearer tokens

Update the correct environment scope, redeploy, and verify old credentials and sessions are rejected. Revoke old keys at their issuer.

## Recovery

1. Contain the access path and patch the vulnerable code/configuration.
2. Restore data only from a verified clean backup into an isolated environment first. Validate integrity and business events before any production restore.
3. Record the restore point, validation results, and data lost/changed. Re-enable integrations gradually and monitor audit/security logs.
4. Preserve evidence and maintain a timeline of decisions and actions.

## Notifications and legal review

Assess what personal data was accessed, altered, or exfiltrated; when the incident occurred; affected individuals; and whether payment or identity providers must be notified. The privacy/legal owner must determine applicable notice obligations and timelines, including India's Digital Personal Data Protection Act and rules in force at the time, contractual duties, and any sector-specific requirements. Notify affected customers and authorities where required, using approved and accurate wording.

## Closure

Document root cause, impact, containment, recovery, secret rotations, customer/authority notifications, and follow-up actions. Assign owners and deadlines, then verify each action before closing the incident.
