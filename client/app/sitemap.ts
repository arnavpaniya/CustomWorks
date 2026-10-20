import { MetadataRoute } from "next";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { absoluteUrl, imageAlt } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://customworks.in").replace(/\/$/, "");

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
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : route === "/products" ? 0.9 : 0.7,
  }));

  // Dynamic product routes
  const productRoutes = PRODUCTS_CATALOG.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
    images: product.images.map((image) => ({ url: absoluteUrl(image), title: product.name, caption: imageAlt(product) })),
  }));

  const categoryRoutes = [...new Set(PRODUCTS_CATALOG.map((product) => product.category))].map((category) => ({
    url: `${baseUrl}/categories/${category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
