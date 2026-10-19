# Admin decisions

The defaults below are authorized by the hardening brief. No overrides have been recorded.

| ID | Decision | Default | Override |
|---|---|---|---|
| D1 | Checkout pricing source of truth | PostgreSQL products plus server pricing service; client is display-only | None; use default |
| D2 | Inventory behavior | `track_stock` defaults false; tracked inventory decremented atomically | None; use default |
| D3 | Customer identity | Verified email required for checkout and order reads | None; use default |
| D4 | Archive uploads | ZIP/PSD disabled unless `ALLOW_ARCHIVE_UPLOADS=true` | None; use default |
| D5 | Rate limit store | Redis when `REDIS_URL` is set; otherwise in-memory and warn in production | None; use default |
| D6 | Admin MFA | TOTP required for owner/staff; recovery codes hashed; read-only optional | None; use default |
| D7 | Retention | Page views 90 days; unclaimed temporary uploads 24 hours | None; use default |
