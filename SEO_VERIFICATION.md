# SEO implementation verification

Date: 2026-10-20.

## Implemented and verified

- Known catalog product pages emit unique metadata, a canonical path, Open Graph and Twitter image metadata.
- Product JSON-LD is generated from checked-in catalog data, escapes `<`, and includes product name, description, internal SKU/MPN, CustomWorks brand, public image URLs and page URL. Offer, stock, ratings, reviews, shipping and return claims are omitted because source data is not sufficiently aligned or verified.
- Category routes render server-side with H1, product links/images, CollectionPage, ItemList and BreadcrumbList schema, canonical metadata and a category OG image.
- Sitemap includes public static routes, catalog categories, catalog products and image entries. `/_next/` and `/_next/image` are allowed by robots rules.
- Account/auth and cart/checkout/order-success routes have noindex metadata and `X-Robots-Tag` headers. Admin was not changed.
- Backend source review and existing test confirm Express does not expose the uploads directory through static serving.

## Build and crawl

Ran `npm run build`, which passed compilation, TypeScript and static generation. Backend tests passed (40/40). `tsc --noEmit` passed. Full client `npm run lint` fails on 66 errors and 58 warnings across existing unrelated files. ESLint on changed files exits 0, with unused import warnings in the existing product detail component.

Local production crawl (`next start` on loopback) against every sitemap URL:

- Sitemap URLs: 56; HTTP 200: 56; failures: 0.
- Catalog product pages: 38; missing Product schema: 0; missing canonicals: 0.
- Duplicate canonical URLs: 0; duplicate titles: 0.
- Product page images: 361; missing alt: 0; missing width/height: 0.
- All sitemap page images: missing alt: 0; missing width/height: 53.
- Unique rendered image URLs fetched: 127; fetch failures: 0; total bytes: 13,954,099; largest image: 869,350 bytes; over 200 KB: 8; over 300 KB: 3. No product image exceeded 300 KB.
- Private upload/admin URL markers in sitemap page HTML: 0.
- `robots.txt` and `sitemap.xml`: HTTP 200.
- Checked `/cart`, `/checkout`, `/dashboard`, `/orders`, `/login`, `/register`, and `/order-success`: each had noindex metadata and an `X-Robots-Tag` header. Account/auth use `nofollow`; cart/checkout/order-success use `follow`.
- Admin was not crawled because it is a separate app and its gate was not changed.

The route crawl checks sitemap URLs and rendered HTML. It does not perform internal-link orphan analysis or crawl remote production image hosts.

## Generated robots.txt

```text
User-Agent: *
Allow: /
Disallow: /api/
Disallow: /cart
Disallow: /checkout
Disallow: /dashboard
Disallow: /orders
Disallow: /account
Disallow: /order-success
Disallow: /wishlist
Disallow: /saved-designs
Disallow: /login
Disallow: /register
Disallow: /search
Disallow: /uploads/
Disallow: /admin/

Sitemap: https://www.customworks.in/sitemap.xml
```

## Sitemap sample

First 20 lines from the built XML:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
<url>
<loc>https://www.customworks.in</loc>
<changefreq>weekly</changefreq>
<priority>1</priority>
</url>
<url>
<loc>https://www.customworks.in/products</loc>
<changefreq>weekly</changefreq>
<priority>0.9</priority>
</url>
<url>
<loc>https://www.customworks.in/corporate</loc>
<changefreq>weekly</changefreq>
<priority>0.7</priority>
</url>
<url>
<loc>https://www.customworks.in/about</loc>
<changefreq>weekly</changefreq>
```

## Product JSON-LD sample

`/products/visiting-card-300gsm` emits this Product entity (remaining properties such as `description` and all five image URLs are present in the generated HTML):

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Premium Visiting Cards",
  "sku": "visiting-card-300gsm",
  "mpn": "visiting-card-300gsm",
  "brand": { "@type": "Brand", "name": "CustomWorks" },
  "image": [
    "https://www.customworks.in/products/visiting-cards/visiting-card-1.webp",
    "https://www.customworks.in/products/visiting-cards/visiting-card-2.webp",
    "https://www.customworks.in/products/visiting-cards/visiting-card-3.webp",
    "https://www.customworks.in/products/visiting-cards/visiting-card-4.webp",
    "https://www.customworks.in/products/visiting-cards/visiting-card-guide.webp"
  ],
  "url": "https://www.customworks.in/products/visiting-card-300gsm"
}
```

Description is the product catalog's existing text. Offer is omitted until the dynamic visible price and stock can be tied to one server-side source. No Google Merchant, TSV, Meta or Pinterest feeds exist yet, so feed samples and price-equality checks are not available.

## Remaining verification gaps

- Dynamic PostgreSQL-only products are absent from generated category, sitemap and schema output unless represented in the checked-in catalog. Live DB parity and `updated_at` are unavailable in the client app.
- Feed validators, IndexNow, SEO unit tests, Lighthouse CI, scheduled production crawl and real external previews are not implemented.
- The generated sitemap does not include DB products. Removed product 410/redirect behavior and redirect-on-slug-change are not implemented.
- Product HTML has crawlable server-rendered text/images for checked-in catalog data. DB-only items still rely on the client product API and are a discovery gap.
- Runtime customer-upload URLs and admin routes were not probed; the existing backend private-file test passed, and no private URL marker was present in crawl HTML.
- Live Search Console, Bing, Merchant Center and social preview tools require manual verification; see `SEO_MANUAL_TODO.md`.
