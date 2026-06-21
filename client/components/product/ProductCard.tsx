"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, Star } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWishlistStore } from "@/store/wishlist.store";
import { toast } from "sonner";

export interface Product {
  id: string;
  slug: string;
  name: string;
  basePrice: number;
  images: string[];
  category: string;
  rating?: number;
  reviewCount?: number;
  badge?: string;
  isNew?: boolean;
  originalPrice?: number;
}

interface ProductCardProps {
  product: Product;
  className?: string;
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const { toggleItem, hasItem } = useWishlistStore();
  const isFavorite = hasItem(product.id);
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group bg-white rounded-2xl overflow-hidden border border-brand-border hover:shadow-lg transition-shadow duration-300",
        className,
      )}
    >
      {/* Image */}
      <div className="relative aspect-square bg-brand-surface overflow-hidden">
        <Link href={`/products/${product.slug}`} className="absolute inset-0 z-0 block">
          <Image
            src={product.images[0] ?? "/images/placeholder-product.jpg"}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && <Badge variant="default">New</Badge>}
          {product.badge && <Badge variant="warning">{product.badge}</Badge>}
        </div>

        {/* Wishlist */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleItem(product.id);
            if (!isFavorite) {
              toast.success(`Added ${product.name} to wishlist!`);
            } else {
              toast.success(`Removed ${product.name} from wishlist.`);
            }
          }}
          className={cn(
            "absolute top-3 right-3 h-8 w-8 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 shadow-sm",
            isFavorite ? "text-red-500 bg-white opacity-100" : "text-brand-muted hover:text-red-500 hover:bg-white"
          )}
          aria-label={isFavorite ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        >
          <Heart size={15} className={isFavorite ? "fill-red-500 text-red-500" : ""} />
        </button>
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-xs text-[#9A9A9A] uppercase tracking-wider mb-1">
          {product.category}
        </p>
        <h3 className="text-sm font-semibold text-brand-black leading-tight mb-2 line-clamp-2">
          <Link href={`/products/${product.slug}`} className="hover:text-brand-orange hover:underline transition-all">
            {product.name}
          </Link>
        </h3>


        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            {product.originalPrice && (
              <span className="text-xs text-zinc-400 line-through font-semibold">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            <p className="text-base font-bold text-brand-black">
              {product.basePrice > 0 ? `From ${formatPrice(product.basePrice)}` : 'Price on Request'}
            </p>
          </div>
          <Link href={`/products/${product.slug}`}>
            <Button variant="accent" size="sm">
              Customize
            </Button>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
