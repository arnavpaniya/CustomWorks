import type { ProductCatalogItem } from "@/lib/products-catalog";

export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://www.customworks.in").replace(/\/$/, "");

export function imageAlt(product: Pick<ProductCatalogItem, "name" | "category">) {
  return `${product.name} custom printed ${product.category.toLowerCase()}`;
}

export function productJsonLd(product: ProductCatalogItem) {
  const images = product.images.map((image) => absoluteUrl(image));
  // Price and stock are omitted until a server-side source can be aligned with
  // the configurable quantity and option price shown by the client UI.
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    mpn: product.id,
    brand: { "@type": "Brand", name: "CustomWorks" },
    image: images,
    url: `${SITE_URL}/products/${product.slug}`,
  };
}

export function siteJsonLd() {
  const logoUrl = absoluteUrl("/images/logo-light-v2.png");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "CustomWorks",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: logoUrl, width: 1024, height: 584 },
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "CustomWorks", url: SITE_URL, publisher: { "@id": `${SITE_URL}/#organization` } },
    ],
  };
}

export function absoluteUrl(path: string) {
  return path.startsWith("https://") || path.startsWith("http://") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function safeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
