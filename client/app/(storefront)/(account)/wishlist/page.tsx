"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Heart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useAuth } from "@/lib/useAuth";
import { useWishlistStore } from "@/store/wishlist.store";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { useDynamicProducts } from "@/lib/site-content";
import { toast } from "sonner";

function WishlistCardImage({ src, alt }: { src: string; alt: string }) {
  const [imgSrc, setImgSrc] = useState(src || "/images/placeholder-product.jpg");

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
      className="object-contain p-3 transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03] sm:p-5"
      onError={() => setImgSrc("/images/placeholder-product.jpg")}
    />
  );
}

export default function WishlistPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const productIds = useWishlistStore((s) => s.productIds);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const { products: dynamicProducts, loading: productsLoading } = useDynamicProducts();

  useEffect(() => {
    if (!loading && !user) router.replace("/login?redirect=/wishlist");
  }, [user, loading, router]);

  // Combine dynamic products from API (which includes newly created products from Admin) with catalog fallback
  const allProducts = useMemo(() => {
    if (dynamicProducts && dynamicProducts.length > 0) {
      return dynamicProducts;
    }
    return PRODUCTS_CATALOG;
  }, [dynamicProducts]);

  const wishlist = useMemo(() => {
    if (!productIds.length) return [];
    return productIds
      .map((id) => {
        const norm = String(id).toLowerCase().trim();
        return (
          allProducts.find(
            (product) =>
              String(product.id).toLowerCase().trim() === norm ||
              String(product.slug).toLowerCase().trim() === norm
          ) ||
          PRODUCTS_CATALOG.find(
            (product) =>
              String(product.id).toLowerCase().trim() === norm ||
              String(product.slug).toLowerCase().trim() === norm
          )
        );
      })
      .filter((product): product is (typeof allProducts)[number] => Boolean(product));
  }, [productIds, allProducts]);

  if (loading || (productsLoading && productIds.length > 0 && wishlist.length === 0)) {
    return (
      <main className="min-h-[60vh] bg-[color:var(--cw-paper3)] px-4 py-8 text-[color:var(--cw-ink)] sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="mb-7 h-12 w-48 rounded-none bg-[color:var(--cw-line)]/70 pb-5" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: Math.min(productIds.length || 4, 4) }).map((_, i) => (
              <div key={i} className="aspect-[3/4] border border-[color:var(--cw-line)] bg-[color:var(--cw-paper)]" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-[60vh] bg-[color:var(--cw-paper3)] px-4 py-8 text-[color:var(--cw-ink)] sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[color:var(--cw-line)] pb-5 sm:mb-9">
          <div>
            <p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.2em] text-[#6B675F]">
              Your collection / {wishlist.length} saved
            </p>
            <h1 className="mt-2 font-anton text-4xl uppercase leading-none sm:text-5xl">Wishlist</h1>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider underline decoration-[color:var(--cw-ink)]/30 underline-offset-4 hover:decoration-[color:var(--cw-ink)]"
          >
            Shop products <ArrowRight size={14} />
          </Link>
        </header>

        {wishlist.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {wishlist.map((item) => (
              <article key={item.id} className="group flex min-w-0 flex-col border border-[color:var(--cw-line)] bg-[color:var(--cw-paper)]">
                <div className="relative aspect-square overflow-hidden border-b border-[color:var(--cw-line)] bg-white">
                  <Link href={`/products/${item.slug}`} aria-label={`View ${item.name}`} className="absolute inset-0">
                    <WishlistCardImage
                      src={item.images?.[0] ?? "/images/placeholder-product.jpg"}
                      alt={item.name}
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      removeItem(item.id);
                      if (item.slug && item.slug !== item.id) removeItem(item.slug);
                      toast.success("Removed from wishlist");
                    }}
                    aria-label={`Remove ${item.name} from wishlist`}
                    className="absolute right-2 top-2 z-10 grid h-9 w-9 place-items-center border border-[color:var(--cw-line)] bg-[color:var(--cw-paper)] text-[color:var(--cw-ink)] transition-colors hover:bg-[color:var(--cw-ink)] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cw-ink)]"
                  >
                    <X size={15} />
                  </button>
                  {item.badge && (
                    <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate bg-[color:var(--cw-lime)] px-2 py-1 font-dm-sans text-[9px] font-bold uppercase tracking-wider">
                      {item.badge}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <p className="font-dm-sans text-[9px] font-bold uppercase tracking-[.14em] text-[#77736B] sm:text-[10px]">
                    {item.category}
                  </p>
                  <h2 className="mt-1 line-clamp-2 min-h-[2.5rem] font-anton text-base uppercase leading-tight sm:min-h-[3rem] sm:text-xl">
                    <Link
                      href={`/products/${item.slug}`}
                      className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cw-ink)]"
                    >
                      {item.name}
                    </Link>
                  </h2>
                  <p className="mt-2 text-[11px] leading-4 text-[#77736B]">
                    From{" "}
                    <strong className="text-[color:var(--cw-ink)]">
                      {item.basePrice > 0 ? formatPrice(item.basePrice) : "Quote on request"}
                    </strong>
                    {item.basePrice > 0 ? " / unit" : ""}
                  </p>
                  <Link href={`/products/${item.slug}`} className="mt-4 block">
                    <Button
                      variant="accent"
                      size="sm"
                      className="h-10 w-full gap-1 rounded-none border border-[color:var(--cw-ink)] bg-[color:var(--cw-lime)] px-2 font-dm-sans text-[10px] font-bold uppercase tracking-wide text-[color:var(--cw-ink)] shadow-[2px_2px_0_#171715] hover:bg-[#d5ff32] sm:text-xs"
                    >
                      Customize <ArrowRight size={13} />
                    </Button>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <section className="border border-[color:var(--cw-line)] bg-[color:var(--cw-paper)] px-6 py-14 text-center sm:py-20">
            <span className="mx-auto mb-5 grid h-14 w-14 place-items-center border border-[color:var(--cw-line)] bg-[color:var(--cw-paper3)]">
              <Heart size={23} />
            </span>
            <p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.18em] text-[#77736B]">
              Saved for later
            </p>
            <h2 className="mt-2 font-anton text-3xl uppercase sm:text-4xl">Nothing pinned yet</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#66645E]">
              Tap the heart on a product to keep it close while you plan your next print run.
            </p>
            <Link href="/products" className="mt-6 inline-flex">
              <Button
                variant="accent"
                size="md"
                className="gap-2 rounded-none border border-[color:var(--cw-ink)] bg-[color:var(--cw-lime)] font-dm-sans text-[color:var(--cw-ink)] shadow-[3px_3px_0_#171715] hover:bg-[#d5ff32]"
              >
                Shop products <ArrowRight size={15} />
              </Button>
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
