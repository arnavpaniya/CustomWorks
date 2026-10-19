# Security baseline

Baseline captured on branch `system-hardening`, starting at commit `98d5cd6b0b0af8494c02585293741daa1a8cc6b2` (the current `main` tip). The requested evidence docs refer to earlier commit `0ebb0d4256debf7b7683e0dbf8164e981aed7b5d`; the current checkout includes later storefront changes.

## Architecture

- `client`: Next.js storefront; Firebase customer authentication; browser-side catalog, cart and checkout.
- `admin`: Next.js admin console; cookie-authenticated API access and Cloudflare Access gate support.
- `backend`: long-running Express API; PostgreSQL through `pg`; Razorpay payments; Cloudinary or local file storage; SMTP/WhatsApp integrations.
- Trust boundaries include browser to API, customer/admin authentication, payment provider callbacks/webhooks, app to PostgreSQL, and API to file and messaging providers. Deployment/provider configuration is external to this repository.

## Baseline commands

`npm ci` was attempted in all three apps. The sandboxed attempts failed with `ENOTFOUND registry.npmjs.org`; retrying with approved registry access succeeded. npm reported high-severity dependency findings: client 12, admin 5, backend 3. Installation warned that install scripts for selected packages were blocked by npm policy.

| App | Lint | TypeScript | Tests | Build |
|---|---|---|---|---|
| Client | Failed: ESLint could not load its `stylish` formatter (`Cannot find module .../eslint/lib/cli-engine/formatters/stylish.js`). No reliable lint count from this run. | Pass: `npx tsc --noEmit` | No test script configured | Failed in Next/Webpack minifier: `_webpack.WebpackError is not a constructor` |
| Admin | Failed: 59 errors, 28 warnings | Pass: `npx tsc --noEmit` | Pass: 4 tests | Pass: Next production build |
| Backend | No lint or TypeScript script configured | Not configured | Pass: 12 tests | No build script configured (Node runtime app) |

These are baseline results only. They do not assert that the application is secure or that external provider configuration is correct. Build commands may load local Next environment files; no environment values were read or printed.

## Dependency audit

The `npm ci` audit summaries are not a substitute for a captured `npm audit --omit=dev` report. A complete audit will be recorded after the security changes and where the registry is available.
