# SEO manual and data TODO

## Required business data

- [ ] Establish one server-side product source that exposes public slug, category, status, update timestamp, price as displayed (including GST treatment), MOQ and stock/availability. Reconcile each DB product with `client/lib/products-catalog.ts`; record confirmed differences before enabling Offer schema or feeds.
- [ ] Confirm real product GTINs/MPNs. Until then feeds must omit identifiers or set `identifier_exists=no` only after Merchant Center rules are confirmed for the catalog.
- [ ] Confirm shipping prices/regions/weight/dimensions and return policy. Add shipping/return structured data only after confirmation.
- [ ] Confirm business logo original URL/dimensions, official social profile URLs, public contact details and whether a public studio address/hours should be published.
- [ ] Verify provenance and permission for ratings/reviews before using review schema. Current client trust claims and catalog ratings are not emitted as structured data.
- [ ] Add owner-approved SEO titles, descriptions, canonical overrides, image alt/captions and noindex flags to product management data; admin form integration remains outstanding.
- [ ] Add real category introduction copy and confirm whether public brand pages exist. The category route presently uses factual category labels and a short generated intro only.
- [ ] Confirm canonical host (www/non-www) and trailing slash policy, then configure and verify a 301 redirect at the hosting/CDN layer.
- [ ] Confirm stable public catalog image URLs, dimensions, MIME types, rights/copyright credit where applicable, and public-vs-private Cloudinary folder separation. Never include customer artwork, invoices or design-review files in public page content, schema, feeds or sitemaps.

## Search and commerce submissions

- [ ] Verify `customworks.in` in Google Search Console using DNS; submit sitemap; inspect Product and Image enhancement reports.
- [ ] Set up Google Merchant Center free listings, claim the website, and configure India shipping, returns and tax. Upload/schedule a validated product feed after price/identifier policy is confirmed.
- [ ] Verify the domain in Bing Webmaster Tools and submit sitemap; configure IndexNow key and endpoint after deployment environment setup.
- [ ] Claim the site and configure Rich Pins/catalog in Pinterest; provide a validated catalog feed.
- [ ] Configure Meta Commerce Manager and its catalog feed.
- [ ] Test home, category and product URLs with Facebook Sharing Debugger (also used by WhatsApp), LinkedIn Post Inspector, and X Card Validator.
- [ ] Run Google Rich Results Test and Merchant Center diagnostics against production after deployment.

## Engineering follow-up

- [ ] Expose DB-backed public products in the Next server runtime and use them consistently for SSR pages, metadata, schema, sitemap and shopping feeds.
- [ ] Add Google Merchant RSS and TSV catalog feeds, skip/report invalid products, and validate URL/image response, MIME type, size, price, required fields and duplicates.
- [ ] Add IndexNow key endpoint, asynchronous debounced pings on product create/update/delete, and batch submission script.
- [ ] Add `X-Robots-Tag` noindex headers for private/store routes while retaining existing admin gate and noindex behavior. Confirm noindex metadata and headers on cart, checkout, accounts, auth, order-success, internal search, filtered/sorted duplicates, and admin.
- [ ] Add paginated category routes with crawlable anchor links, HTML sitemap and orphan-product checks.
- [ ] Add SEO unit tests, crawl audit, Lighthouse CI and scheduled production audit/issue workflow.
- [ ] Add manual image-alt override and missing-alt warning in admin only after reviewing its form/RBAC implementation. Admin app is explicitly excluded from the current implementation scope.
- [ ] Add descriptive filenames/public IDs for new catalog uploads, dimensions/format checks, image re-encoding and EXIF removal after confirming current upload flow and avoiding changes to customer file handling.
