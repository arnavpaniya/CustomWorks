import { MetadataRoute } from "next";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://customworks.in";

  // Static routes (only indexable pages)
  const staticRoutes = [
    "",
    "/products",
    "/corporate",
    "/about",
    "/contact",
    "/faq",
    "/privacy-policy",
    "/terms",
    "/refund-policy",
    "/shipping-policy",
    "/payment-policy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : route === "/products" ? 0.9 : 0.7,
  }));

  // Dynamic product routes
  const productRoutes = PRODUCTS_CATALOG.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
