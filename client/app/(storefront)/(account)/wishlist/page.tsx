"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag, Star, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useAuth } from "@/lib/useAuth";
import { useWishlistStore } from "@/store/wishlist.store";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { toast } from "sonner";

export default function WishlistPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const productIds = useWishlistStore((s) => s.productIds);
  const { removeItem } = useWishlistStore();
  const [addedToCart, setAddedToCart] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  const wishlist = useMemo(() => {
    return productIds
      .map((id) => {
        const prod = PRODUCTS_CATALOG.find((p) => p.id === id || p.slug === id);
        if (!prod) return null;
        return {
          id: prod.id,
          name: prod.name,
          slug: prod.slug,
          category: prod.category,
          startingPrice: prod.basePrice,
          rating: prod.rating || 5,
          reviewCount: prod.reviewCount || 0,
          badge: prod.badge,
          images: prod.images,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [productIds]);

  const handleRemove = (id: string) => {
    removeItem(id);
    toast.success("Item removed from wishlist.");
  };

  const handleAddToCart = (id: string) => {
    setAddedToCart(id);
    setTimeout(() => setAddedToCart(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={28} className="animate-spin text-brand-muted" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-brand-black">My Wishlist</h1>
          <p className="text-sm text-brand-muted mt-1">
            {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved
          </p>
        </div>
        <Link href="/products">
          <Button variant="outline" size="sm" className="gap-1.5">
            Browse Products <ArrowRight size={14} />
          </Button>
        </Link>
      </div>

      {/* Grid */}
      <AnimatePresence mode="popLayout">
        {wishlist.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {wishlist.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05, duration: 0.35 }}
                className="bg-white rounded-2xl border border-brand-border shadow-md overflow-hidden group hover:shadow-xl hover:border-brand-black/10 transition-all duration-300 flex flex-col"
              >
                {/* Product Image */}
                <div className="h-48 bg-brand-surface relative flex items-center justify-center overflow-hidden border-b border-brand-border">
                  <Link href={`/products/${item.slug}`} className="absolute inset-0 block z-0">
                    <Image
                      src={item.images?.[0] ?? "/images/placeholder-product.jpg"}
                      alt={item.name}
                      fill
                      className="object-contain p-4 group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </Link>

                  {/* Remove button */}
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm border border-brand-border flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 hover:border-red-200 transition-all shadow-sm"
                    aria-label="Remove from wishlist"
                  >
                    <Heart size={16} fill="currentColor" className="text-red-500" />
                  </button>

                  {/* Badge */}
                  {item.badge && (
                    <div className="absolute top-3 left-3 z-10">
                      <span className="text-[10px] font-black uppercase tracking-widest text-brand-black bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full border border-brand-border shadow-sm">
                        {item.badge}
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col">
                  {/* Category */}
                  <span className="text-[10px] font-bold uppercase tracking-widest text-brand-muted">
                    {item.category}
                  </span>

                  {/* Name */}
                  <h3 className="font-bold text-brand-black text-sm mt-1.5 mb-2 line-clamp-2 leading-snug">
                    <Link href={`/products/${item.slug}`} className="hover:text-brand-orange transition-colors">
                      {item.name}
                    </Link>
                  </h3>

                  {/* Price */}
                  <p className="text-sm text-brand-muted mb-3 mt-auto">
                    Starting from{" "}
                    <span className="font-black text-brand-black">
                      {item.startingPrice > 0 ? formatPrice(item.startingPrice) : "Quote on Request"}
                    </span>
                    {item.startingPrice > 0 && <span className="text-xs">/unit</span>}
                  </p>

                  {/* Rating */}
                  <div className="flex items-center gap-1.5 mb-4">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={12}
                          className={
                            idx < Math.floor(item.rating)
                              ? "text-amber-400 fill-amber-400"
                              : "text-zinc-200 fill-zinc-200"
                          }
                        />
                      ))}
                    </div>
                    <span className="text-xs text-brand-muted">
                      {item.rating} ({item.reviewCount})
                    </span>
                  </div>

                  {/* Actions */}
                  <Link href={`/products/${item.slug}`}>
                    <Button
                      variant="accent"
                      size="sm"
                      className="w-full gap-1.5 mt-auto"
                      onClick={() => handleAddToCart(item.id)}
                    >
                      {addedToCart === item.id ? (
                        "View Product →"
                      ) : (
                        <>
                          <ShoppingBag size={13} /> Customize & Order
                        </>
                      )}
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-brand-border p-16 text-center shadow-sm"
          >
            <div className="h-16 w-16 mx-auto rounded-2xl bg-red-50 flex items-center justify-center mb-4">
              <Heart size={28} className="text-red-300" />
            </div>
            <h3 className="font-bold text-brand-black text-lg mb-1">
              Your wishlist is empty
            </h3>
            <p className="text-sm text-brand-muted mb-6 max-w-sm mx-auto">
              Save products you love here. Browse our catalog and tap the heart
              icon to add items to your wishlist.
            </p>
            <Link href="/products">
              <Button variant="accent" size="md" className="gap-1.5">
                Browse Products <ArrowRight size={14} />
              </Button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
