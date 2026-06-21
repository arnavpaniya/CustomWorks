"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Star, Share2, ChevronRight, ChevronDown, Info, Mail, Package, MessageCircle, X, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";
import QuoteSubmissionForm from "@/components/customizer/QuoteSubmissionForm";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { calculatePricing } from "@/lib/pricing-engine";
import { useDesignStore } from "@/store/design.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { toast } from "sonner";

interface ProductDetailClientProps {
  slug: string;
}

const CONTACT_EMAIL = "orders.customworks@gmail.com";

export default function ProductDetailClient({ slug }: ProductDetailClientProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [showWizard, setShowWizard] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const { toggleItem, hasItem } = useWishlistStore();

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product?.name || 'CustomWorks Product',
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Product link copied to clipboard!");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const product = PRODUCTS_CATALOG.find((p) => p.slug === slug || p.id === slug);
  const isFavorite = hasItem(product?.id || "");
  
  const setProduct = useDesignStore((s) => s.setProduct);
  const selectedVariantId = useDesignStore((s) => s.variantId);
  const setVariant = useDesignStore((s) => s.setVariant);
  const quantity = useDesignStore((s) => s.quantity);
  const setQuantity = useDesignStore((s) => s.setQuantity);
  const getUnitPrice = useDesignStore((s) => s.getUnitPrice);
  const getPricingResult = useDesignStore((s) => s.getPricingResult);
  const options = useDesignStore((s) => s.options);
  const setOption = useDesignStore((s) => s.setOption);

  // Filter options: only show select-type options on the product page (not bannerDimensions)
  const selectableOptions = (product?.options || []).filter(
    (opt) => opt.type === "select" && opt.key !== "bannerDimensions"
  );

  // Helper: compute the adjusted unit price for a given quantity using current options
  const getAdjustedTierPrice = (qty: number) => {
    if (!product) return 0;
    const result = calculatePricing(product, selectedVariantId, qty, options);
    return result.unitPrice;
  };

  // Initialize the design store with this product on mount
  useEffect(() => {
    if (product) {
      setProduct(product.id);
    }
  }, [product, setProduct]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
        <p className="text-brand-muted mb-8">The printing category you requested does not exist or has been moved.</p>
        <Link href="/products">
          <Button variant="accent">Browse All Products</Button>
        </Link>
      </div>
    );
  }

  // Get active pricing tiers
  const activeTiers = product.priceTiers || [];

  const priceResult = getPricingResult();
  const unitPrice = priceResult.unitPrice;
  const totalPrice = priceResult.totalPrice;
  const isEmailEnquiry = priceResult.isEmailEnquiry;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-[#6B6B6B] mb-8" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-[#0A0A0A]">Home</Link>
        <ChevronRight size={12} />
        <Link href="/products" className="hover:text-[#0A0A0A]">Products</Link>
        <ChevronRight size={12} />
        <span className="text-[#0A0A0A] font-medium">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Image gallery */}
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:self-start lg:sticky lg:top-8">
          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-x-visible pb-2 sm:pb-0 order-2 sm:order-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0",
                    activeImage === i ? "border-[#0A0A0A]" : "border-transparent hover:border-[#E5E5E5]",
                  )}
                  aria-label={`Product image ${i + 1}`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    width={64}
                    height={64}
                    className="object-cover w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Main image */}
          <div className="flex-1 relative aspect-square rounded-2xl overflow-hidden bg-[#F5F5F5] border border-brand-border order-1 sm:order-2">
            <Image
              src={product.images[activeImage] ?? "/images/placeholder-product.jpg"}
              alt={product.name}
              fill
              className="object-contain p-0"
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            {product.badge && (
              <div className="absolute top-4 left-4">
                <Badge variant="warning">{product.badge}</Badge>
              </div>
            )}
          </div>
        </div>

        {/* Product info */}
        <div className="flex flex-col">
          <div className="mb-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] mb-1">
              {product.category}
            </p>
            <h1 className="text-3xl sm:text-4xl font-black text-[#0A0A0A] leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Price display */}
          <div className="mb-6 p-4 rounded-xl bg-brand-surface border border-brand-border">
            <p className="text-sm text-brand-muted mb-1">Price</p>
            {isEmailEnquiry ? (
              <p className="text-2xl font-black text-brand-orange">Quote on Request</p>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  {priceResult.originalUnitPrice && (
                    <span className="text-lg text-zinc-400 line-through font-semibold">
                      {formatPrice(priceResult.originalUnitPrice)}
                    </span>
                  )}
                  <span className="text-3xl font-black text-brand-black">
                    {formatPrice(unitPrice)}
                  </span>
                  <span className="text-sm text-brand-muted">per piece</span>
                </div>
                <div className="text-sm text-brand-black font-semibold mt-1">
                  Total:{" "}
                  {priceResult.originalTotalPrice && (
                    <span className="line-through text-zinc-400 font-semibold mr-1.5">
                      {formatPrice(priceResult.originalTotalPrice)}
                    </span>
                  )}
                  {formatPrice(totalPrice)} <span className="font-normal text-brand-muted text-xs">(exclusive of taxes)</span>
                </div>
                {product.priceTiers && product.priceTiers.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.id === "visiting-card-300gsm" &&
                    (options.gsm === "300gsm" || !options.gsm) &&
                    (options.corners === "sharp" || !options.corners) &&
                    (options.printSides === "double-sided" || !options.printSides) ? (
                      <span className="text-xs bg-orange-50 text-brand-orange border border-brand-orange/30 px-3 py-1 rounded-full font-bold inline-flex items-center gap-1 animate-pulse">
                        🎉 Opening Sale: Flat ₹1.20/card for this configuration!
                      </span>
                    ) : (
                      <span className="text-xs bg-amber-50 text-brand-orange border border-amber-200 px-3 py-1 rounded-full font-bold inline-flex items-center gap-1">
                        🔥 Buy more to unlock lower pricing!
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Product Configuration Options */}
          {selectableOptions.length > 0 && (
            <div className="mb-6 space-y-4">
              {selectableOptions.map((opt) => (
                <div key={opt.key} className="space-y-2">
                  <label htmlFor={`opt-${opt.key}`} className="text-sm font-semibold text-brand-black block">
                    {opt.name}
                  </label>
                  <div className="relative">
                    <select
                      id={`opt-${opt.key}`}
                      value={options[opt.key] || opt.defaultValue}
                      onChange={(e) => setOption(opt.key, e.target.value)}
                      className="w-full appearance-none px-4 py-3 pr-10 bg-white border border-brand-border rounded-xl text-brand-black text-sm font-semibold focus:outline-none focus:border-brand-black focus:ring-1 focus:ring-brand-black shadow-2xs cursor-pointer transition-all duration-200 hover:border-zinc-400"
                    >
                      {opt.choices?.map((choice) => (
                        <option key={choice.value} value={choice.value}>
                          {choice.label}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-zinc-500">
                      <ChevronDown size={16} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MOQs & Quantity */}
          <div className="mb-6">
            <div className="mb-2">
              <span className="text-sm font-semibold text-brand-black">Order Quantity</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const newQty = quantity - 1;
                  if (newQty >= product.moq) {
                    setQuantity(newQty);
                  } else {
                    toast.error(`Minimum order quantity for this product is ${product.moq}`);
                  }
                }}
                disabled={quantity <= product.moq}
                className="h-12 w-12 flex items-center justify-center rounded-xl border border-brand-border bg-white text-brand-black hover:bg-brand-surface disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg transition-colors cursor-pointer"
                aria-label="Decrease quantity"
              >
                -
              </button>
              <input
                type="number"
                min={product.moq}
                value={quantity || ""}
                onChange={(e) => setQuantity(Number(e.target.value))}
                onBlur={() => {
                  if (quantity < product.moq) {
                    setQuantity(product.moq);
                    toast.error(`Quantity adjusted to minimum order quantity (${product.moq})`);
                  }
                }}
                className="w-24 h-12 border border-brand-border rounded-xl bg-white text-brand-black font-bold text-center focus:outline-none focus:ring-2 focus:ring-brand-black [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                onClick={() => {
                  setQuantity(quantity + 1);
                }}
                className="h-12 w-12 flex items-center justify-center rounded-xl border border-brand-border bg-white text-brand-black hover:bg-brand-surface font-bold text-lg transition-colors cursor-pointer"
                aria-label="Increase quantity"
              >
                +
              </button>
              {quantity < product.moq && (
                <span className="text-xs text-red-500 flex items-center gap-1 font-medium ml-2">
                  <Info size={12} /> MOQ of {product.moq} required
                </span>
              )}
            </div>

            {product.priceTiers && product.priceTiers.length > 0 && !isEmailEnquiry && (
              <div className="mt-4">
                <button 
                  onClick={() => setIsPricingModalOpen(true)}
                  className="text-sm font-bold underline text-brand-black hover:text-brand-orange transition-colors cursor-pointer"
                >
                  View Volume Pricing
                </button>
              </div>
            )}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3 mb-8">
            <div className="flex flex-col sm:flex-row gap-3">
              {isEmailEnquiry ? (
                <>
                  <Button
                    variant="accent"
                    className="w-full sm:flex-1 h-14 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider shadow-md"
                    onClick={() => {
                      if (quantity < product.moq) {
                        toast.error(`Minimum order quantity for this product is ${product.moq}`);
                        setQuantity(product.moq);
                        return;
                      }
                      setShowWizard(true);
                    }}
                  >
                    Customise & Get Quote
                  </Button>
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Quote request for ${product.name}`)}&body=${encodeURIComponent(
                      `Hi CustomWorks,\n\nI want to enquire about "${product.name}", Quantity: ${quantity}.\n\nPlease share a quote.`
                    )}`}
                    className="w-full sm:flex-1"
                  >
                    <Button
                      variant="outline"
                      className="w-full h-14 flex items-center justify-center gap-2 border-[#E5E5E5] text-brand-black hover:bg-brand-surface hover:text-brand-black hover:border-brand-black/20 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider"
                    >
                      <Mail size={16} />
                      Enquire by Email
                    </Button>
                  </a>
                </>
              ) : (
                <Button
                  variant="accent"
                  className="w-full sm:flex-1 h-14 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider shadow-md"
                  onClick={() => {
                    if (quantity < product.moq) {
                      toast.error(`Minimum order quantity for this product is ${product.moq}`);
                      setQuantity(product.moq);
                      return;
                    }
                    setShowWizard(true);
                  }}
                >
                  Customise and Add to Cart
                </Button>
              )}
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  toggleItem(product.id);
                  if (!isFavorite) {
                    toast.success(`Added ${product.name} to wishlist!`);
                  } else {
                    toast.success(`Removed ${product.name} from wishlist.`);
                  }
                }}
                className={cn(
                  "h-14 flex-1 sm:flex-none sm:w-14 flex items-center justify-center rounded-2xl border transition-colors cursor-pointer",
                  isFavorite 
                    ? "border-red-500 bg-red-50 hover:border-red-600" 
                    : "border-[#E5E5E5] hover:border-[#0A0A0A]"
                )}
                aria-label="Add to wishlist"
              >
                <Heart size={18} className={isFavorite ? "fill-red-500 text-red-500" : "text-[#6B6B6B]"} />
                <span className="sm:hidden ml-2 text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Wishlist</span>
              </button>
              <button
                onClick={handleShare}
                className="h-14 flex-1 sm:flex-none sm:w-14 flex items-center justify-center rounded-2xl border border-[#E5E5E5] hover:border-[#0A0A0A] transition-colors cursor-pointer"
                aria-label="Share product"
              >
                <Share2 size={18} className="text-[#6B6B6B]" />
                <span className="sm:hidden ml-2 text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Share</span>
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="border-t border-[#E5E5E5] pt-6">
            <h2 className="text-sm font-bold text-[#0A0A0A] mb-2">Corporate Category Details</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed mb-4">{product.description}</p>
            {product.moq > 1 && (
              <div className="p-3 bg-brand-surface rounded-lg border border-dashed border-brand-border flex items-start gap-2.5">
                <Info size={14} className="text-brand-orange mt-0.5" />
                <span className="text-xs text-brand-muted">
                  <strong>Notice:</strong> This is a bulk contract category. Single piece samples are not available. Minimum bulk run is strictly set to <strong>{product.moq} items</strong>.
                </span>
              </div>
            )}
            {product.id === "custom-stickers" && (
              <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-dashed border-amber-200 flex items-start gap-2.5">
                <Info size={14} className="text-brand-orange mt-0.5" />
                <span className="text-xs text-brand-black">
                  <strong>Note:</strong> Stickers are uncut. If required in custom cut then{" "}
                  <a
                    href="https://wa.me/919632022529"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-bold text-brand-orange hover:text-brand-orange/80 transition-colors"
                  >
                    contact us on WhatsApp
                  </a>.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quote Submission Form Modal */}
      {showWizard && (
        <QuoteSubmissionForm
          productId={product.id}
          productName={product.name}
          onClose={() => setShowWizard(false)}
        />
      )}

      {/* Pricing Modal */}
      {isPricingModalOpen && product.priceTiers && (
        <div 
          onClick={() => setIsPricingModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <motion.div 
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="bg-[#0A0A0A] text-white rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] w-full max-w-md overflow-hidden border border-zinc-800"
          >
            {/* Header */}
            <div className="relative p-6 border-b border-zinc-800 bg-gradient-to-br from-zinc-900/50 to-[#0A0A0A]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 bg-brand-orange/20 rounded-2xl border border-brand-orange/30">
                    <Tag className="w-5 h-5 text-brand-orange animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white leading-tight">
                      Volume Discount Pricing
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Buy in bulk to get wholesale rates
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsPricingModalOpen(false)}
                  className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Premium Summary Grid */}
              {(() => {
                const currentAdjustedPrice = getAdjustedTierPrice(quantity);
                const activeTier = product.priceTiers.find(t => quantity >= t.min && quantity <= t.max) || product.priceTiers[0];
                const activeTierIdx = product.priceTiers.indexOf(activeTier);
                const nextTier = activeTierIdx < product.priceTiers.length - 1 ? product.priceTiers[activeTierIdx + 1] : null;
                const nextTierAdjustedPrice = nextTier ? getAdjustedTierPrice(nextTier.min) : 0;
                
                return (
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-center">
                      <p className="text-[10px] font-black text-zinc-500 uppercase tracking-wider">Your Unit Price</p>
                      <p className="text-xl font-black text-brand-orange mt-1">
                        {formatPrice(currentAdjustedPrice)}
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">At current quantity</p>
                    </div>
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-center">
                      {nextTier ? (
                        <>
                          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-wider">Unlock Next Tier</p>
                          <p className="text-xs font-bold text-white mt-1.5 leading-snug">
                            Buy <span className="text-brand-orange font-black">{(nextTier.min - quantity).toLocaleString()}</span> more to get it at <span className="text-brand-orange font-black">{formatPrice(nextTierAdjustedPrice)}/pc</span>!
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-wider">Best Rate Unlocked</p>
                          <p className="text-xs font-bold text-green-400 mt-1.5 leading-snug">
                            You are currently getting our best wholesale price!
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-2">
                {/* Table Header */}
                <div className="grid grid-cols-3 text-[10px] font-black text-zinc-500 uppercase tracking-widest pb-2 px-4 border-b border-zinc-800">
                  <span>Quantity</span>
                  <span className="text-right">Price / Unit</span>
                  <span className="text-right">Discount</span>
                </div>

                {/* Scrollable Table Rows — prices adjusted for selected options */}
                <div className="max-h-[220px] overflow-y-auto pr-1 space-y-1 mt-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-zinc-800 [&::-webkit-scrollbar-thumb]:rounded-full">
                  {(() => {
                    const firstTierAdjusted = getAdjustedTierPrice(product.priceTiers[0].min);
                    return product.priceTiers.map((tier, idx) => {
                      const isActive = quantity >= tier.min && quantity <= tier.max;
                      const tierAdjustedPrice = getAdjustedTierPrice(tier.min);
                      const discount = firstTierAdjusted > 0 ? Math.round(((firstTierAdjusted - tierAdjustedPrice) / firstTierAdjusted) * 100) : 0;
                      
                      return (
                        <div 
                          key={idx} 
                          className={cn(
                            "grid grid-cols-3 items-center py-2 px-3 rounded-xl transition-all duration-150 border",
                            isActive 
                              ? "bg-brand-orange/10 border-brand-orange/40 shadow-lg" 
                              : "border-transparent hover:bg-zinc-900/50"
                          )}
                        >
                          {/* Quantity */}
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "text-xs font-semibold",
                              isActive ? "text-brand-orange font-bold" : "text-zinc-300"
                            )}>
                              {tier.min.toLocaleString()}
                              {tier.max && tier.max !== Infinity ? ` - ${tier.max.toLocaleString()}` : '+'}
                            </span>
                          </div>

                          {/* Price — option-adjusted */}
                          <span className={cn(
                            "text-xs text-right",
                            isActive ? "text-brand-orange font-bold" : "text-zinc-100 font-semibold"
                          )}>
                            {formatPrice(tierAdjustedPrice)}
                          </span>

                          {/* Discount */}
                          <div className="text-right">
                            {discount > 0 ? (
                              <span className={cn(
                                "text-[9px] font-bold px-1.5 py-0.5 rounded-full inline-block border",
                                isActive 
                                  ? "bg-green-500/20 text-green-400 border-green-500/30" 
                                  : "bg-green-500/5 text-green-500/80 border-green-500/10"
                              )}>
                                Save {discount}%
                              </span>
                            ) : (
                              <span className="text-[10px] text-zinc-650 italic font-normal pr-1">-</span>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-zinc-800 bg-[#121212] flex justify-end gap-3">
              <Button 
                onClick={() => setIsPricingModalOpen(false)}
                className="w-full bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl py-3 px-6 font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Done
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
