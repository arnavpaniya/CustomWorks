"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Star, X, Loader2 } from "lucide-react";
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
  description?: string;
  moq?: number;
}

interface ProductCardProps {
  product: Product;
  className?: string;
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const { toggleItem, hasItem } = useWishlistStore();
  const isFavorite = hasItem(product.id);
  const [imgSrc, setImgSrc] = useState(product.images[0] ?? "/images/placeholder-product.jpg");

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !title || !body) {
      toast.error("Please fill out all fields.");
      return;
    }
    setLoading(true);
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setLoading(false);
    toast.success("Review submitted for verification! Thank you.");
    setReviewModalOpen(false);
    // Reset form
    setName("");
    setRating(5);
    setTitle("");
    setBody("");
  };

  return (
    <>
      <motion.article
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "group bg-white rounded-2xl overflow-hidden border border-brand-border hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between h-full",
          className,
        )}
      >
        <div>
          {/* Image */}
          <div className="relative aspect-square bg-brand-surface overflow-hidden">
            <Link href={`/products/${product.slug}`} className="absolute inset-0 z-0 block">
              <Image
                src={imgSrc}
                alt={product.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                onError={() => setImgSrc("/images/placeholder-product.jpg")}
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
                "absolute top-3 right-3 h-8 w-8 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 shadow-sm cursor-pointer",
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

            {/* Rating Stars and Write Review option */}
            <div className="flex items-center gap-1.5 mb-3 flex-wrap">
              <div className="flex items-center gap-0.5 text-amber-400">
                <Star size={13} className="fill-amber-400 text-amber-400 stroke-[1.5]" />
                <span className="text-xs font-bold text-brand-black">{product.rating || 4.9}</span>
              </div>
              <span className="text-[10px] text-brand-muted font-medium">({product.reviewCount || 120})</span>
              <span className="text-zinc-300">•</span>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setReviewModalOpen(true);
                }}
                className="text-[10px] font-bold text-brand-orange hover:underline cursor-pointer"
              >
                Write Review
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 pt-0">
          <div className="flex items-center justify-between gap-2 border-t border-zinc-50 pt-3">
            <div className="flex items-baseline gap-1.5">
              {product.originalPrice && (
                <span className="text-xs text-zinc-400 line-through font-semibold">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <p className="text-sm sm:text-base font-bold text-brand-black">
                {product.basePrice > 0 ? `From ${formatPrice(product.basePrice)}` : 'Price on Request'}
              </p>
            </div>
            <Link href={`/products/${product.slug}`} className="flex-shrink-0">
              <Button variant="accent" size="sm" className="h-9 text-xs">
                Customize
              </Button>
            </Link>
          </div>
        </div>
      </motion.article>

      {/* Write Review Modal */}
      <AnimatePresence>
        {reviewModalOpen && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            onClick={() => setReviewModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 w-full max-w-md shadow-2xl overflow-hidden relative z-10 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-6">
                <div>
                  <h3 className="font-black text-lg text-brand-black">Write a Review</h3>
                  <p className="text-xs text-brand-muted mt-0.5 line-clamp-1">{product.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="p-1.5 text-zinc-400 hover:text-brand-black rounded-full hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* Rating selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-black uppercase tracking-wider block">Rating</label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isHighlighted = (hoveredRating !== null ? star <= hoveredRating : star <= rating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoveredRating(star)}
                          onMouseLeave={() => setHoveredRating(null)}
                          onClick={() => setRating(star)}
                          className="text-amber-400 p-0.5 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                        >
                          <Star 
                            size={24} 
                            className={cn(
                              "stroke-[1.5]",
                              isHighlighted ? "fill-amber-400 text-amber-400" : "fill-transparent text-zinc-300"
                            )} 
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name */}
                <div className="space-y-1.5">
                  <label htmlFor="reviewer-name" className="text-xs font-bold text-brand-black uppercase tracking-wider block">Your Name</label>
                  <input
                    id="reviewer-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Mehta"
                    className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-brand-black shadow-3xs"
                  />
                </div>

                {/* Title */}
                <div className="space-y-1.5">
                  <label htmlFor="review-title" className="text-xs font-bold text-brand-black uppercase tracking-wider block">Review Title</label>
                  <input
                    id="review-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Excellent fit and material"
                    className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-brand-black shadow-3xs"
                  />
                </div>

                {/* Review Body */}
                <div className="space-y-1.5">
                  <label htmlFor="review-body" className="text-xs font-bold text-brand-black uppercase tracking-wider block">Review</label>
                  <textarea
                    id="review-body"
                    required
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Share your thoughts about this product's printing, material, or fit..."
                    className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-brand-black shadow-3xs resize-none"
                  />
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 flex items-center justify-center gap-2 bg-brand-orange text-white hover:bg-brand-orange/95 font-bold rounded-xl"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Review"
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
