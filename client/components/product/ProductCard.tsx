"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, ArrowRight } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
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
  description?: string;
  moq?: number;
  increment?: number;
  quantityIncrement?: number;
  customizerType?: string;
  priceTiers?: any[];
  options?: any[];
  specifications?: string[] | Record<string, string>;
  careInstructions?: string[];
  gstRate?: number;
  gstExempt?: boolean;
  freeShipping?: boolean;
}

interface ProductCardProps {
  product: Product;
  className?: string;
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const { hasItem, addItem, removeItem } = useWishlistStore();
  const isFavorite = hasItem(product.id) || (product.slug ? hasItem(product.slug) : false);

  const primaryImage = product.images?.[0] ?? "/images/placeholder-product.jpg";
  const secondaryImage = product.images?.[1];

  const [imgSrc, setImgSrc] = useState(primaryImage);
  const [isHovered, setIsHovered] = useState(false);

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isFavorite) {
      removeItem(product.id);
      if (product.slug && product.slug !== product.id) removeItem(product.slug);
      toast.success(`Removed ${product.name} from wishlist`);
    } else {
      addItem(product.id);
      toast.success(`Saved ${product.name} to wishlist`);
    }
  };

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group relative bg-[color:var(--cw-paper)] rounded-2xl overflow-hidden border border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]/40 hover:shadow-[0_12px_32px_rgba(23,23,21,0.08)] transition-all duration-300 flex flex-col justify-between h-full select-none",
        className
      )}
    >
      <div>
        {/* 1:1 Aspect Ratio Image Container */}
        <div className="relative aspect-square w-full bg-[#EAE4D9]/60 overflow-hidden border-b border-[color:var(--cw-line)]">
          <Link
            href={`/products/${product.slug}`}
            className="absolute inset-0 z-0 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)]"
            aria-label={`View ${product.name}`}
          >
            {/* Primary Product Image */}
            <Image
              src={secondaryImage && isHovered ? secondaryImage : imgSrc}
              alt={product.name}
              width={640}
              height={640}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                "object-cover transition-all duration-500",
                isHovered ? "scale-105" : "scale-100"
              )}
              onError={() => setImgSrc("/images/placeholder-product.jpg")}
            />
          </Link>

          {/* Real Badges (Only when supported by actual data) */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
            {product.isNew && (
              <span className="bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                NEW
              </span>
            )}
            {product.badge && (
              <span className="bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-[color:var(--cw-ink)]/10 shadow-xs">
                {product.badge}
              </span>
            )}
          </div>

          {/* Wishlist Button (Accessible 40x40px touch target) */}
          <button
            onClick={handleToggleWishlist}
            className={cn(
              "absolute top-2 right-2 h-10 w-10 flex items-center justify-center rounded-full transition-all duration-200 z-10 cursor-pointer active:scale-90",
              isFavorite
                ? "bg-white text-red-500 shadow-sm opacity-100"
                : "bg-white/80 hover:bg-white text-[#777168] hover:text-red-500 shadow-2xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
            )}
            title={isFavorite ? "Remove from wishlist" : "Save to wishlist"}
            aria-label={isFavorite ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          >
            <Heart
              size={16}
              className={cn("transition-transform", isFavorite && "fill-red-500 text-red-500 scale-110")}
            />
          </button>
        </div>

        {/* Product Information Body */}
        <div className="p-3 sm:p-4">
          {/* Category */}
          <p className="text-[9.5px] sm:text-[10.5px] font-mono uppercase tracking-wider text-[#777168] mb-1 line-clamp-1 leading-tight">
            {product.category}
          </p>

          {/* Product Name */}
          <h3 className="font-dm-sans text-xs sm:text-sm font-bold text-[color:var(--cw-ink)] leading-snug line-clamp-2 mb-1 min-h-[2rem]">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-[#4A4843] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)]"
            >
              {product.name}
            </Link>
          </h3>

          {/* Real Metadata: MOQ */}
          {typeof product.moq === "number" && (
            <p className="text-[9.5px] sm:text-[10px] font-mono text-[#777168]">
              {product.moq === 1 ? "Single piece available" : `Min. run: ${product.moq} pcs`}
            </p>
          )}
        </div>
      </div>

      {/* Card Footer: Price & Customize Button */}
      <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-0">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 border-t border-[color:var(--cw-line)]/70 pt-2.5">
          {/* Price */}
          <Link
            href={`/products/${product.slug}`}
            className="flex flex-col min-w-0 w-full sm:w-auto group/price focus-visible:outline-none"
          >
            {Boolean(product.originalPrice && product.originalPrice > product.basePrice) && (
              <span className="text-[10px] sm:text-[10px] text-[#777168] line-through font-mono">
                {formatPrice(product.originalPrice!)}
              </span>
            )}
            <span className="font-dm-sans text-xs sm:text-sm font-bold text-[color:var(--cw-ink)] leading-tight">
              {product.basePrice > 0 ? (
                <>
                  <span className="text-[10px] font-normal text-[#777168] mr-1">From</span>
                  {formatPrice(product.basePrice)}
                </>
              ) : (
                "On request"
              )}
            </span>
          </Link>

          {/* Purchase / Customize Action (Hidden on mobile to give price full room; visible on laptop/desktop) */}
          <Link
            href={`/products/${product.slug}`}
            className="hidden sm:inline-flex items-center gap-1 bg-[color:var(--cw-ink)] hover:bg-[#252522] group-hover:bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] text-xs font-dm-sans font-semibold px-2.5 py-1.5 rounded-lg transition-all duration-200 shrink-0 cursor-pointer active:scale-95 shadow-xs"
          >
            <span>Customize</span>
            <ArrowRight size={10} className="stroke-[2.5]" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
