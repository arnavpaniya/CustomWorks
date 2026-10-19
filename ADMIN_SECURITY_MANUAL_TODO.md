# Admin security owner actions

These actions require access to hosting, email, DNS, or production systems. Do not paste secrets into this repository or chat.

## A-01 Administrator accounts and enrollment

1. Before deployment, inventory the production `admins` table using the protected account listing CLI after it is added. Compare every ID, username, email, role, creation time, and last login to a known owner list.
   - From a trusted checkout with Node 22 or later, run `node --experimental-strip-types scripts/list-admins.ts` with the production `DATABASE_URL` supplied through the protected backend environment. Treat stdout as sensitive; do not commit or attach it to a ticket.
   - To create the first owner, run `node --experimental-strip-types scripts/create-owner.ts <username> <email>` from the repository root in a trusted interactive terminal. It reads `DATABASE_URL` from `backend/.env`, hides the password while prompting, and refuses if an owner already exists. Verify the binary/database target before running.
2. Disable unknown accounts: revoke the account's refresh/session tokens, set it disabled (the current schema has no disabled flag; add a migration before relying on this), and preserve evidence for review. Do not delete records until logs have been reviewed.
3. Rotate `JWT_SECRET`, database credentials, any registration/bootstrap secret, SMTP credentials, payment webhook/API credentials, Cloudinary credentials, and any other exposed token. Update only the correct production environment, then redeploy and verify old sessions fail.
4. Review API, hosting, mail-provider, payment-provider, and database audit/access logs for unauthorized creation, password resets, exports, or data access.
5. Choose an MFA provider and recovery process before enabling owner invitations. Owner decision required: invite delivery channel and which roles may be invited.
6. Run the one-time owner bootstrap only from a trusted operator workstation, with a restricted production DB connection, after verifying no owner exists. Do not add a public bootstrap URL.

## A-02 Network exposure and custom host

### Vercel Deployment Protection

1. In Vercel, open the admin project → **Settings → Deployment Protection**.
2. Enable Vercel Authentication / Deployment Protection for **Production** and **Preview** deployments, including deployments made from branches and direct URLs. Restrict access to the intended team members.
3. Confirm the protection applies to the production alias and every preview deployment, and verify an unauthenticated browser cannot reach the login page or API-backed admin.
4. Revisit protection after changing project/team plans because feature availability can vary.
5. When Vercel is the only access gate, leave the app's Cloudflare-only REQUIRE_ACCESS_GATE disabled; Vercel Deployment Protection itself must cover every deployment. Enable REQUIRE_ACCESS_GATE only when the Cloudflare JWT settings below are configured and verified.

### Cloudflare Access alternative

1. Put the admin hostname behind Cloudflare and create an Access self-hosted application for the entire admin hostname.
2. Add an allow policy for named operators (prefer an identity provider and MFA); deny everyone else. Do not create a public bypass for preview hosts.
3. If the app verifies `Cf-Access-Jwt-Assertion`, configure the corresponding team/audience values and validate the JWT signature against Cloudflare's published keys in server-side code. Never trust a client-supplied identity header by itself.
4. For the app-side gate in this branch, set `REQUIRE_ACCESS_GATE=true`, `CF_ACCESS_PUBLIC_KEY` to the PEM public key for the Access team, `CF_ACCESS_ISSUER` to the exact issuer URL (for example `https://<team>.cloudflareaccess.com`), and `CF_ACCESS_AUD` to the Access application's audience tag. Confirm the issuer, key, and audience against Cloudflare's dashboard. Test valid, expired, wrong-audience, bad-signature, and missing-assertion requests before enabling the setting. If any setting is missing or invalid, the application returns 404.

### IP allowlist option

Add an edge/network allowlist at Cloudflare or the hosting firewall for the office/VPN egress addresses. Keep a documented break-glass path and test from an allowed and disallowed network. Do not rely on an app-supplied `X-Forwarded-For` value unless the trusted proxy chain is configured and verified.

### Custom subdomain

1. Choose an admin-only hostname such as `admin.customworks.in`, add the DNS record required by Vercel/Cloudflare, and verify TLS before moving traffic.
2. Configure `APP_URL` to the exact HTTPS origin and limit API CORS to that origin plus the storefront only where needed.
3. Set admin session cookies with `__Host-` prefix, `Secure`, `HttpOnly`, `Path=/`, and no `Domain` attribute. Remove old broad-domain cookies and invalidate old sessions during cutover.
4. Keep the admin host separate from the storefront host; do not put sensitive files on a shared public origin.

## A-04/A-05 Auth decisions

- Select an MFA/TOTP implementation and recovery-code storage/notification process. Require MFA for all accounts and force enrollment before granting any admin access.
- Confirm the monitored security contact before publishing admin/public/.well-known/security.txt; the current security@customworks.in value is proposed and has not been validated.
- Self-service reset should remain disabled. Decide owner reset CLI/UI policy and verify forced MFA reenrollment and session revocation.
- Set `APP_URL` explicitly in every environment; do not derive links from request host headers.
- Ensure SMTP uses a verified business-domain sender and set `MAIL_FROM` only after DNS verification.

## A-07 Preview and environment scoping

1. In Vercel project → **Settings → Deployment Protection**, protect Preview and Production.
2. Use separate preview/development databases, keys, and Razorpay/test credentials. Never point non-production deployments at production databases or live payment credentials.
3. Scope production secrets to **Production** only, mark each as **Sensitive**, and remove obsolete variables.
4. Remove stale deployments and old preview URLs; review team members, access tokens, and integrations; enable 2FA for every Vercel team member.
5. In a trusted process, calculate the lowercase SHA-256 hex digest of the production `DATABASE_URL` and set only that digest as `PRODUCTION_DATABASE_URL_SHA256` in every non-production backend environment. Do not copy the production URL into preview/development settings. Confirm preview uses test Razorpay keys (`rzp_test_...`) and a separate database before deploy.

## A-10 Data and recovery

- Confirm provider-managed automated PostgreSQL backups/PITR are enabled, identify retention and recovery point, and run a restore drill into an isolated database. Record owner, frequency, and recovery time.
- The current backend uses a PostgreSQL connection string. RLS, table grants, separate report roles, and storefront anon-key tests are not present in the repository and require database-owner work. Do not expose a privileged DB key to the client.
- The API exposes a public static `/uploads` route. Inventory existing stored invoice/design files, then move them to private storage or add authorized download handlers with attachment disposition, no-store, and nosniff before treating these files as private.

## A-12/A-13 Operations

- Set incident alert recipients and verify delivery without sending test messages to customers.
- Publish a security contact address in `security.txt` only after the owner confirms an actively monitored address.
- Add GitHub CODEOWNERS and branch protection: require reviewed changes, signed commits, status checks, and 2FA for organization members. Confirm deployment credentials cannot bypass protections.
- Add .github/CODEOWNERS after confirming the exact GitHub usernames/team slug that should own this repository; the repository team identity was not available locally and is not guessed here.
- For CSP, exercise login, dashboard tabs, invoice generation, product/design image previews, and settings while the response is Report-Only. Review browser CSP violation reports/console entries and identify each required host. Update the allowlist, deploy again, then change the Proxy response header from Content-Security-Policy-Report-Only to Content-Security-Policy only after the flows work without unsafe-inline or unsafe-eval. Re-run the local header and UI checks after enforcement.

## Supply chain and secret response

- Review `npm audit --omit=dev` findings and the full-history secret-scan results before release. Rotate any credential identified in Git history, even if the current tree no longer contains it; do not copy the secret value into this file.
- Latest production audit: `admin` and `backend` each have zero findings; `client` has 10 high findings involving Firebase/Firestore/`@grpc/grpc-js` and the shadcn/ts-morph/fast-glob/braces/micromatch chain. Full audits also show 5 high in admin (ESLint Next plugin/config and glob dependencies), 3 high in backend (nodemon/chokidar/braces), and 2 additional development findings in client. npm proposes major version changes/downgrades for the affected direct packages; validate compatibility and maintenance status before applying. Existing CI scans full history with Gitleaks; local scan output was unavailable. The root `SECURITY_MANUAL_TODO.md` records a historical live Razorpay credential; rotate it at Razorpay and in production before release.
- A custom, value-withheld full-history scan found Razorpay live credential patterns in `client/app/(storefront)/(public)/checkout/page.tsx` and `backend/services/razorpayService.js` in commits `42c3430`, `84ab480`, and `a05c4ad`. Rotate the matching Razorpay key ID and secret in the Razorpay dashboard and production secret store, revoke the old key, invalidate sessions, and review payment logs. Six other generic secret-pattern matches in auth/test files may be sample values; inspect Gitleaks CI output before classifying them. No values are copied here. Gitleaks itself was not installed locally; the repository workflow is configured to scan full history.
- Configure Dependabot/Renovate, gitleaks, and `npm audit` checks in CI. Use `npm ci` in builds and review package lifecycle scripts when adding dependencies.
- Confirm `.env*` remains ignored and use `.env.example` with placeholders only.
