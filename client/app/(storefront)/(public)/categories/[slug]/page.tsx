import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { absoluteUrl, safeJsonLd, SITE_URL } from "@/lib/seo";

const slugFor = (category: string) => category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const categories = [...new Set(PRODUCTS_CATALOG.map((product) => product.category))];

export function generateStaticParams() {
  return categories.map((category) => ({ slug: slugFor(category) }));
}

function getCategory(slug: string) {
  return categories.find((category) => slugFor(category) === slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Category not found", robots: { index: false, follow: true } };
  const products = PRODUCTS_CATALOG.filter((product) => product.category === category);
  const image = absoluteUrl(products[0]?.images[0] || "/images/shop-hero-banner.png");
  return {
    title: `${category} | Custom printed products`.slice(0, 60),
    description: `Browse ${category.toLowerCase()} available for custom printing from CustomWorks.`.slice(0, 155),
    alternates: { canonical: `/categories/${slug}` },
    openGraph: { type: "website", title: category, description: `Browse ${category.toLowerCase()} available for custom printing.`, url: `${SITE_URL}/categories/${slug}`, images: [{ url: image, width: 1200, height: 1200, alt: `${category} products` }] },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  const products = PRODUCTS_CATALOG.filter((product) => product.category === category);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: category,
    url: `${SITE_URL}/categories/${slug}`,
    mainEntity: { "@type": "ItemList", itemListElement: products.map((product, index) => ({ "@type": "ListItem", position: index + 1, url: `${SITE_URL}/products/${product.slug}`, name: product.name })) },
    breadcrumb: { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products` }, { "@type": "ListItem", position: 3, name: category, item: `${SITE_URL}/categories/${slug}` }] },
  };
  return <section className="min-h-screen bg-[#F5F0E6] px-4 py-12 sm:px-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
    <div className="mx-auto max-w-7xl">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm"><Link href="/">Home</Link> / <Link href="/products">Products</Link> / {category}</nav>
      <h1 className="mb-3 text-4xl font-bold">{category}</h1>
      <p className="mb-8 max-w-2xl">Browse {category.toLowerCase()} in the CustomWorks catalogue. Product descriptions and listed starting prices are shown on each product page.</p>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => <li key={product.id} className="rounded-xl border bg-white p-3">
          <Link href={`/products/${product.slug}`} className="block">
            <div className="relative mb-3 aspect-square"><Image src={product.images[0] || "/images/placeholder-product.jpg"} alt={`${product.name}, ${category.toLowerCase()}`} width={640} height={640} sizes="(max-width:640px) 50vw, 25vw" className="h-full w-full object-contain" /></div>
            <h2 className="font-semibold">{product.name}</h2>
            <p className="mt-1 text-xs text-neutral-600">{product.description.split("\n")[0]}</p>
          </Link>
        </li>)}
      </ul>
    </div>
  </section>;
}
