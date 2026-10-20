import type { Metadata } from "next";
import ProductDetailClient from "./ProductDetailClient";

import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { imageAlt, productJsonLd, safeJsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS_CATALOG.find((p) => p.slug === slug || p.id === slug);
  const name = product ? product.name : "Product";
  const description = product?.description || "Browse custom printed products from CustomWorks.";
  const relativeImages = product && product.images.length > 0 ? product.images : ["/images/placeholder-product.jpg"];
  
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://customworks.in";
  const images = relativeImages.map(img => img.startsWith("http") ? img : `${appUrl}${img}`);

  return {
    title: { absolute: `${name} | CustomWorks`.slice(0, 60) },
    description: description.replace(/\s+/g, " ").slice(0, 155),
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      type: "website",
      title: name,
      description: description,
      url: `${appUrl}/products/${slug}`,
      images: images.map((url) => ({ url, alt: product ? imageAlt(product) : `${name} product`, width: 1200, height: 1200 })),
    },
    twitter: {
      card: "summary_large_image",
      title: name,
      description: description,
      images: images,
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = PRODUCTS_CATALOG.find((p) => p.slug === slug || p.id === slug);
  return <>
    {product && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(productJsonLd(product)) }} />}
    <ProductDetailClient slug={slug} />
  </>;
}
