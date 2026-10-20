import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

const categorySlug = (category: string) => category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const clean = (value: string) => value.replace(/\s+/g, " ").trim();

export async function GET() {
  const categories = [...new Set(PRODUCTS_CATALOG.map((product) => product.category))];
  const categoryLinks = categories.map((category) => `- [${category}](${SITE_URL}/categories/${categorySlug(category)}): Public category page with listed products.`);
  const productEntries = PRODUCTS_CATALOG.map((product) => {
    const description = clean(product.description);
    return `### ${product.name}\n- URL: ${SITE_URL}/products/${product.slug}\n- Category: ${product.category}\n- Description: ${description}\n- Product images: ${product.images.map((image) => image.startsWith("http") ? image : `${SITE_URL}${image.startsWith("/") ? "" : "/"}${image}`).join(", ")}`;
  });

  const content = [
    "# CustomWorks",
    "> Official public pages for CustomWorks products, custom printing enquiries, corporate orders, policies and contact information.",
    "",
    "Use the linked page as the source of truth. Product configuration, price, availability and delivery details can depend on the current product or order; refer to the product page and published policies rather than inferring missing details.",
    "",
    "## Important pages",
    `- [Home](${SITE_URL}/): CustomWorks storefront.`,
    `- [Products](${SITE_URL}/products): Browse the public product catalogue.`,
    `- [Frequently asked questions](${SITE_URL}/faq): Answers about printing requests, corporate enquiries, artwork and order status.`,
    `- [Corporate and bulk enquiries](${SITE_URL}/corporate): Information and enquiry form for business orders.`,
    `- [Contact](${SITE_URL}/contact): Contact options and location details.`,
    `- [Shipping policy](${SITE_URL}/shipping-policy): Published shipping and production information.`,
    `- [Returns and replacements](${SITE_URL}/refund-policy): Published return and replacement policy.`,
    `- [Sitemap](${SITE_URL}/sitemap.xml): Crawlable public route list.`,
    "",
    "## Product categories",
    ...categoryLinks,
    "",
    "## Public products",
    ...productEntries,
    "",
    "## Source and freshness",
    "This index reflects the checked-in public storefront catalog and is regenerated on a one-hour cache interval. Product pages are authoritative for current details. Customer artwork, invoices, order records and design-review files are private and intentionally excluded.",
    "",
  ].join("\n");

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
