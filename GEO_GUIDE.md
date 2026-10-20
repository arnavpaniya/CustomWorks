# Generative Engine Optimization (GEO)

GEO work in this repository prioritizes crawlable, useful, source-backed public content. Search engines can only cite pages they can discover, fetch, index and understand. This does not guarantee inclusion in AI answers or a specific citation rate.

## Implemented

- `/faq` is a public, server-rendered Q&A page built from the existing published `CONTACT_CONFIG.faq` answers. The same visible questions and answers are represented in FAQPage JSON-LD.
- `/llms.txt` provides a plain-text directory of public routes, categories and checked-in catalog products, with canonical URLs and descriptions drawn directly from catalog records. It is a convenience for systems that choose to consume the proposed file format; Google says this file does not improve Google Search or AI-feature visibility.
- Existing server-rendered product and category pages, canonicals, sitemap, robots rules and JSON-LD remain the discovery foundation.
- Price, availability, stock and shipping facts are not added to GEO copy because the client catalog and PostgreSQL API are not yet reconciled into one public server-side source.

## Editorial requirements for future work

- Keep product claims grounded in confirmed product data; show material, dimensions, options, MOQ, price, stock and turnaround only when the responsible source is clear.
- Write original category and help content from CustomWorks' actual printing and production experience. Do not mass-generate near-duplicate pages for query variations.
- Keep important answers in visible HTML with a clear heading, direct answer and links to the relevant product or policy. Structured data must match visible content.
- Add a named reviewer and review date when the business can confirm who owns a policy or technical claim. Do not fabricate expertise, testimonials, customer counts, certifications or performance claims.
- Reconcile the hard-coded catalog with the database before publishing database-only products in `/llms.txt`, sitemaps, schema or feeds.

## Measurement

- Verify the domain in Google Search Console, request indexing for priority public pages, and inspect Google's generative AI performance reporting when available to the property.
- Verify the domain in Bing Webmaster Tools, submit the sitemap, and review its AI Performance report for cited pages and grounding queries.
- Record citation visibility over time from first-party webmaster reports. Third-party GEO scores cannot guarantee or directly measure how a private model retrieves or cites a page.

## References

- [Google: Optimizing your website for generative AI features on Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/bing-webmaster-guidelines-30fba23a)
- [Bing Webmaster Tools AI Performance](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c)
- [llms.txt proposal](https://llmstxt.org/)
