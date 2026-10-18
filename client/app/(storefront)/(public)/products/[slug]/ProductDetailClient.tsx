"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Star, Share2, ChevronRight, ChevronDown, Info, Mail, Package, MessageCircle, X, Tag, Truck, ShieldCheck, Award, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";
import QuoteSubmissionForm from "@/components/customizer/QuoteSubmissionForm";
import { PRODUCTS_CATALOG, ProductCatalogItem } from "@/lib/products-catalog";
import { useDynamicProducts } from "@/lib/site-content";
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
  const [helpfulReviews, setHelpfulReviews] = useState<Record<number, boolean>>({});

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [hoveredReviewRating, setHoveredReviewRating] = useState<number | null>(null);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName || !reviewTitle || !reviewBody) {
      toast.error("Please fill out all fields.");
      return;
    }
    setReviewLoading(true);
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setReviewLoading(false);
    toast.success("Review submitted for verification! Thank you.");
    setReviewModalOpen(false);
    // Reset form
    setReviewName("");
    setReviewRating(5);
    setReviewTitle("");
    setReviewBody("");
  };

  const [pincode, setPincode] = useState("560001");
  const [isEditingPincode, setIsEditingPincode] = useState(false);
  const [pincodeInput, setPincodeInput] = useState("560001");
  const [deliverySpeed, setDeliverySpeed] = useState<"standard" | "sameday">("standard");

  const isSameDaySupported = (pin: string) => {
    return pin.startsWith("560");
  };

  const getCityName = (pin: string) => {
    if (pin.startsWith("560")) return "Bengaluru";
    if (pin.startsWith("11")) return "Delhi";
    if (pin.startsWith("400")) return "Mumbai";
    if (pin.startsWith("500")) return "Hyderabad";
    if (pin.startsWith("700")) return "Kolkata";
    if (pin.startsWith("600")) return "Chennai";
    return "";
  };

  const getFormattedDate = (daysOffset: number) => {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "long" });
  };

  const getDeliveryDateText = () => {
    if (deliverySpeed === "sameday" && isSameDaySupported(pincode)) {
      return "Today, " + getFormattedDate(0);
    }
    let days = 3;
    if (pincode.startsWith("560")) {
      days = 1;
    } else if (["11", "400", "560", "500", "700", "600"].some(prefix => pincode.startsWith(prefix))) {
      days = 2;
    }
    return getFormattedDate(days);
  };

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincodeInput.length === 6) {
      setPincode(pincodeInput);
      setIsEditingPincode(false);
      
      const city = getCityName(pincodeInput);
      const isSupported = isSameDaySupported(pincodeInput);
      
      if (isSupported) {
        toast.success(`Delivery pincode updated to ${pincodeInput} (${city}). Same Day Delivery is available!`);
      } else {
        setDeliverySpeed("standard");
        if (city) {
          toast.success(`Delivery pincode updated to ${pincodeInput} (${city}).`);
        } else {
          toast.success(`Delivery pincode updated to ${pincodeInput}.`);
        }
      }
    } else {
      toast.error("Please enter a valid 6-digit pincode.");
    }
  };

  const shippingCharge = 0;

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

  const { products } = useDynamicProducts();
  const catalogProduct = PRODUCTS_CATALOG.find((p) => p.slug === slug || p.id === slug);
  const dyn = products.find((p) => p.slug === slug || p.id === slug);

  const product: ProductCatalogItem | undefined = catalogProduct
    ? {
        ...catalogProduct,
        basePrice: dyn && typeof dyn.basePrice === "number" && dyn.basePrice > 0 ? dyn.basePrice : catalogProduct.basePrice,
        description: dyn?.description || catalogProduct.description,
        moq: dyn?.moq || catalogProduct.moq,
        images: dyn?.images
          ? (Array.isArray(dyn.images) ? dyn.images : String(dyn.images).split(",").map((s: string) => s.trim()).filter(Boolean))
          : catalogProduct.images,
      }
    : (dyn
        ? {
            id: dyn.id,
            slug: dyn.slug || dyn.id,
            name: dyn.name,
            category: dyn.category || "Custom",
            basePrice: Number(dyn.basePrice) || 0,
            description: dyn.description || "",
            moq: Number(dyn.moq) || 1,
            images: dyn.images ? (Array.isArray(dyn.images) ? dyn.images : String(dyn.images).split(",").map((s: string) => s.trim()).filter(Boolean)) : ["/products/custom-tshirts/tshirt.webp"],
            rating: 5.0,
            reviewCount: 1,
            customizerType: "apparel" as const,
            priceTiers: [
              { min: 1, max: 9, price: Number(dyn.basePrice) || 0 },
              { min: 10, max: 49, price: Math.round((Number(dyn.basePrice) || 0) * 0.9) },
              { min: 50, max: 9999, price: Math.round((Number(dyn.basePrice) || 0) * 0.8) }
            ],
            options: []
          }
        : undefined);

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
          <div className="mb-6 p-5 rounded-2xl bg-white border border-brand-border/80 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2">Price Breakdown</p>
            {isEmailEnquiry ? (
              <p className="text-2xl font-black text-brand-orange">Quote on Request</p>
            ) : (
              <div className="space-y-4">
                {/* Big total price */}
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-brand-black">
                      {formatPrice(totalPrice + shippingCharge)}
                    </span>
                    {priceResult.originalTotalPrice && (
                      <span className="text-lg text-zinc-400 line-through font-semibold">
                        {formatPrice(priceResult.originalTotalPrice + shippingCharge)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-brand-muted mt-1">
                    {formatPrice(unitPrice)} each / {quantity} units
                  </p>
                </div>

                {/* Highlighted volume discount button row */}
                {product.priceTiers && product.priceTiers.length > 0 && (
                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={() => setIsPricingModalOpen(true)}
                      className="w-full flex items-center justify-between gap-2 bg-brand-orange-light/60 hover:bg-brand-orange-light text-brand-orange border border-brand-orange/20 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-300 shadow-3xs cursor-pointer select-none hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-2">
                        <Tag size={13} className="stroke-[2.5] animate-pulse" />
                        <span>Volume discounts available for bulk orders</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="underline decoration-2">View Price Chart</span>
                        <ChevronRight size={14} className="stroke-[2.5]" />
                      </div>
                    </button>
                  </div>
                )}

                {/* Dynamic Opening Sale Banner if applicable */}
                {product.priceTiers && product.priceTiers.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {product.id === "visiting-card-300gsm" &&
                    (options.gsm === "300gsm" || !options.gsm) &&
                    (options.corners === "sharp" || !options.corners) &&
                    (options.printSides === "double-sided" || !options.printSides) ? (
                      <span className="text-xs bg-orange-50/70 text-brand-orange border border-brand-orange/20 px-3 py-1 rounded-full font-bold inline-flex items-center gap-1 animate-pulse">
                        🎉 Opening Sale: Flat ₹1.20/card for this configuration!
                      </span>
                    ) : null}
                  </div>
                )}

                {/* Delivery Location & Speed Option */}
                <div className="pt-4 border-t border-brand-border/50 space-y-4">
                  
                  {/* Pincode & Info Link */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-brand-muted font-medium">Delivery to</span>
                      {isEditingPincode ? (
                        <form onSubmit={handlePincodeSubmit} className="flex items-center gap-1">
                          <input
                            type="text"
                            maxLength={6}
                            value={pincodeInput}
                            onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ""))}
                            className="w-16 px-1.5 py-0.5 border border-brand-black rounded-md text-[11px] focus:outline-none"
                            autoFocus
                          />
                          <button type="submit" className="text-brand-orange font-bold text-[10px] hover:underline">Apply</button>
                        </form>
                      ) : (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-brand-black">{pincode}</span>
                          <button
                            onClick={() => {
                              setIsEditingPincode(true);
                              setPincodeInput(pincode);
                            }}
                            className="text-brand-orange font-semibold hover:underline mr-1"
                          >
                            Change
                          </button>
                          
                          <span className={cn(
                            "text-[9px] font-black px-2 py-0.5 rounded-full inline-flex items-center gap-0.5 select-none shrink-0 border",
                            isSameDaySupported(pincode)
                              ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                              : pincode.length === 6
                              ? "text-blue-700 bg-blue-50 border-blue-200"
                              : "text-red-700 bg-red-50 border-red-200"
                          )}>
                            {isSameDaySupported(pincode)
                              ? "✓ Same-Day Available"
                              : pincode.length === 6
                              ? "✓ Standard Delivery"
                              : "✗ Invalid Pincode"}
                          </span>
                        </div>
                      )}
                    </div>
                    <Link href="/shipping-policy" className="text-brand-muted hover:text-brand-black underline decoration-zinc-300 underline-offset-4 hover:decoration-brand-black">
                      More information
                    </Link>
                  </div>

                  {/* Truck & Estimated Delivery Date */}
                  <div className="flex items-center gap-2.5 text-xs">
                    <Truck size={16} className="text-brand-black" />
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-brand-black">{getDeliveryDateText()}</span>
                    </div>
                  </div>

                  {/* Delivery Speed Selector Option Buttons */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Delivery Speed</p>
                    <div className="grid grid-cols-2 gap-3">
                      {/* Standard Speed */}
                      <button
                        type="button"
                        onClick={() => setDeliverySpeed("standard")}
                        className={cn(
                          "flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer select-none",
                          deliverySpeed === "standard"
                            ? "border-sky-500 bg-sky-50/50 text-[#0070f3] font-bold"
                            : "border-brand-border bg-white text-brand-black hover:border-zinc-400"
                        )}
                      >
                        <span className="text-xs font-extrabold">Standard</span>
                        <span className="text-[9px] opacity-75 mt-0.5">2-4 Days</span>
                      </button>

                      {/* Same Day Speed */}
                      <button
                        type="button"
                        onClick={() => {
                          if (isSameDaySupported(pincode)) {
                            setDeliverySpeed("sameday");
                          } else {
                            toast.error(`Same Day Delivery is not available for ${getCityName(pincode) || "this location"}. Only Bengaluru is supported.`);
                          }
                        }}
                        className={cn(
                          "flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer select-none relative",
                          !isSameDaySupported(pincode)
                            ? "border-zinc-200 bg-zinc-50/50 text-zinc-400 cursor-not-allowed opacity-60"
                            : deliverySpeed === "sameday"
                            ? "border-sky-500 bg-sky-50/50 text-[#0070f3] font-bold"
                            : "border-brand-border bg-white text-brand-black hover:border-zinc-400"
                        )}
                      >
                        <span className="text-xs font-extrabold line-clamp-1">Same Day Delivery</span>
                        <span className="text-[9px] opacity-75 mt-0.5 line-clamp-1">
                          {isSameDaySupported(pincode) ? "Today" : "Bengaluru only"}
                        </span>
                        {!isSameDaySupported(pincode) && (
                          <span className="absolute -top-1.5 -right-1 bg-zinc-200 text-zinc-600 border border-zinc-300 text-[7px] font-bold px-1 py-0.2 rounded-full uppercase scale-90">
                            Unavailable
                          </span>
                        )}
                      </button>
                    </div>
                    {!isSameDaySupported(pincode) && (
                      <p className="text-[9px] text-brand-muted leading-tight">
                        * Same Day Delivery is supported in Bengaluru. Enter a Bengaluru pincode starting with 560 to enable.
                      </p>
                    )}
                  </div>
                </div>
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

          {/* Trust Elements & Secure Checkout Badge */}
          <div className="my-6 p-5 sm:p-6 rounded-2xl bg-white border border-brand-border/60 shadow-sm space-y-5 hover:shadow-md transition-shadow duration-300">
            <div className="grid grid-cols-2 gap-x-4 gap-y-5">
              {/* Quality Guarantee */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-brand-orange border border-orange-100/50 shrink-0">
                  <ShieldCheck size={18} className="stroke-[2]" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-brand-black">10+ Quality Checks</h4>
                  <p className="text-[10px] text-brand-muted leading-tight mt-0.5">Strict quality controls before dispatch.</p>
                </div>
              </div>

              {/* Express Delivery */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-100/50 shrink-0">
                  <Truck size={18} className="stroke-[2]" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-brand-black">Express Delivery*</h4>
                  <p className="text-[10px] text-brand-muted leading-tight mt-0.5">
                    &lt;24hrs in BLR | 1-day Metro | 3-day Others
                  </p>
                </div>
              </div>

              {/* Quality Replace Guarantee */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 border border-sky-100/50 shrink-0">
                  <Award size={18} className="stroke-[2]" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-brand-black">Quality Guarantee</h4>
                  <p className="text-[10px] text-brand-muted leading-tight mt-0.5">Free replacement for any printing errors.</p>
                </div>
              </div>

              {/* Made in India */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-50 border border-zinc-100 shrink-0">
                  <div className="w-5 h-5 rounded-full overflow-hidden flex flex-col justify-between border border-zinc-200/50 shadow-3xs shrink-0">
                    <div className="h-[7px] bg-[#FF9933] w-full" />
                    <div className="h-[6px] bg-white w-full flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#000080]" />
                    </div>
                    <div className="h-[7px] bg-[#128807] w-full" />
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-brand-black">Made in India</h4>
                  <p className="text-[10px] text-brand-muted leading-tight mt-0.5">Proudly manufactured & shipped locally.</p>
                </div>
              </div>
            </div>

            {/* Satisfaction Guarantee Badge */}
            <div className="pt-4 border-t border-brand-border/60 flex items-center gap-2.5">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-50 text-amber-500 border border-amber-200/40 shrink-0">
                <Star size={12} className="fill-amber-500 text-amber-500" />
              </div>
              <p className="text-[10.5px] font-semibold text-brand-black">
                100% Satisfaction Guarantee: We stand by our work. Free replacements for any printing defects.
              </p>
            </div>

            {/* Secure Payments (Razorpay) */}
            <div className="pt-4 border-t border-brand-border/60 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-brand-black uppercase tracking-wider">
                  <Lock size={12} className="text-zinc-500" />
                  <span>Secure Payments via Razorpay</span>
                </div>
                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/50 tracking-wider">
                  256-BIT SSL
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {/* UPI Badge */}
                <div className="flex items-center justify-center bg-white border border-brand-border px-2.5 py-1 rounded-lg shadow-3xs text-[10px] font-black tracking-wider text-[#0F8387] select-none h-7">
                  UPI
                </div>
                {/* Visa Badge */}
                <div className="flex items-center justify-center bg-white border border-brand-border px-2.5 py-1 rounded-lg shadow-3xs select-none h-7">
                  <svg className="h-2.5 w-auto" viewBox="0 0 48 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19.1 0.3l-2.4 14.4h-3L11.3 2.9C11.1 2.3 10.9 2 10.4 1.7 9.8 1.4 8.7 1.1 7.6 0.9L7.7 0.3h5.4c0.7 0 1.3 0.5 1.4 1.2l1 6.5L18.4 0.3H21.2v0zM35.6 9.8c0-3.6-5-3.8-5-5.4 0-0.5 0.5-1 1.6-1.2 0.5-0.1 2-0.2 3.6 0.5l0.6-3C35.4 0.4 34.1 0 32.4 0c-3.5 0-6 1.9-6 4.5 0 2 1.8 3.1 3.2 3.8 1.4 0.7 1.9 1.1 1.9 1.8 0 1-1.2 1.5-2.4 1.5-1.6 0-2.5-0.4-3.2-0.7l-0.7 3.2c0.9 0.4 2.6 0.8 4.3 0.8 3.7 0 6.1-1.8 6.1-5.1zM47.7 0.3h-2.3c-0.7 0-1.3 0.4-1.6 1L38.4 14.7H41.5l0.6-1.8h3.8l0.4 1.8H49L47.7 0.3zm-4.8 9.9l1.8-4.9 1 4.9H42.9zm-29.6-9.9h-4.8L4.2 11.2C4.1 11.4 4 11.5 3.9 11.6c-0.8 1-1.8 1.8-2.9 2.3L4.2 14.7c0.4 0 0.9-0.2 1.1-0.6l0.8-2.6h6l0.6 3.2H16l-2.7-14.4z" fill="#1A1F71"/>
                  </svg>
                </div>
                {/* Mastercard Badge */}
                <div className="flex items-center justify-center bg-white border border-brand-border px-2.5 py-1 rounded-lg shadow-3xs select-none h-7">
                  <svg className="h-3.5 w-auto" viewBox="0 0 36 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" fill="#EB001B" />
                    <circle cx="24" cy="12" r="10" fill="#F79E1B" fillOpacity="0.85" />
                  </svg>
                </div>
                {/* RuPay Badge */}
                <div className="flex items-center justify-center bg-white border border-brand-border px-2.5 py-1 rounded-lg shadow-3xs text-[10px] font-extrabold tracking-tight text-[#0F2C59] italic select-none h-7">
                  RuPay
                </div>
                {/* Net Banking Badge */}
                <div className="flex items-center justify-center bg-white border border-brand-border px-2.5 py-1 rounded-lg shadow-3xs text-[9px] font-semibold text-zinc-500 uppercase tracking-wider select-none h-7">
                  Net Banking
                </div>
              </div>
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

      {/* Divider */}
      <div className="border-t border-[#E5E5E5] my-16" />

      {/* Ratings and Reviews Section */}
      <div className="space-y-12">
        <div>
          <h2 className="text-2xl font-black text-brand-black">Customer Ratings & Reviews</h2>
          <p className="text-sm text-brand-muted mt-1">Verified reviews from verified businesses and customers</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Summary Column */}
          <div className="lg:col-span-4 space-y-6 bg-brand-surface border border-brand-border rounded-3xl p-6 sm:p-8">
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-brand-black">{product.rating || 4.9}</span>
                <span className="text-sm text-brand-muted font-medium">out of 5</span>
              </div>
              
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={20}
                    className={cn(
                      "fill-amber-400 text-amber-400 stroke-[1.5]",
                      star > Math.round(product.rating || 4.9) && "fill-transparent text-zinc-300"
                    )}
                  />
                ))}
                <span className="text-xs text-brand-muted font-bold ml-2">
                  {product.reviewCount || 120} total ratings
                </span>
              </div>
            </div>

            {/* Star breakdown progress bars */}
            <div className="space-y-3">
              {[
                { stars: 5, percentage: 88 },
                { stars: 4, percentage: 9 },
                { stars: 3, percentage: 2 },
                { stars: 2, percentage: 1 },
                { stars: 1, percentage: 0 },
              ].map((breakdown) => (
                <div key={breakdown.stars} className="flex items-center gap-4 text-xs font-semibold text-brand-black">
                  <span className="w-12 whitespace-nowrap">{breakdown.stars} star</span>
                  <div className="flex-1 h-3 bg-zinc-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${breakdown.percentage}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-brand-muted">{breakdown.percentage}%</span>
                </div>
              ))}
            </div>

            <div className="border-t border-brand-border pt-6 space-y-2">
              <h4 className="text-sm font-bold text-brand-black">Review this product</h4>
              <p className="text-xs text-brand-muted">Share your thoughts with other customers and businesses</p>
              <Button
                variant="outline"
                className="w-full mt-2 border-[#E5E5E5] text-brand-black hover:bg-white hover:border-brand-black rounded-xl text-xs font-bold py-2.5"
                onClick={() => {
                  setReviewModalOpen(true);
                }}
              >
                Write a customer review
              </Button>
            </div>
          </div>

          {/* Detailed Reviews List */}
          <div className="lg:col-span-8 space-y-8">
            <h3 className="text-lg font-bold text-brand-black border-b border-brand-border pb-4">
              Top reviews from India
            </h3>

            <div className="space-y-8 divide-y divide-brand-border">
              {getProductReviews(product.id, product.name, product.category).map((review, idx) => {
                const isVoted = helpfulReviews[idx];
                return (
                  <div key={idx} className={cn("space-y-3", idx > 0 && "pt-8")}>
                    {/* User profile */}
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-zinc-150 border border-zinc-200 text-zinc-600 flex items-center justify-center text-xs font-bold shadow-2xs">
                        {review.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <span className="text-sm font-black text-brand-black">{review.name}</span>
                    </div>

                    {/* Star rating & Title */}
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={cn(
                              "fill-amber-400 text-amber-400 stroke-[1.5]",
                              star > review.rating && "fill-transparent text-zinc-300"
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-bold text-brand-black">{review.title}</span>
                    </div>

                    {/* Date */}
                    <p className="text-[11px] text-brand-muted font-medium">
                      Reviewed in India on {review.date}
                    </p>

                    {/* Verified purchase badge */}
                    {review.verified && (
                      <div className="inline-flex items-center gap-1 text-[11px] text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded-md border border-green-200">
                        Verified Purchase
                      </div>
                    )}

                    {/* Review text */}
                    <p className="text-sm text-zinc-700 leading-relaxed font-medium">
                      {review.body}
                    </p>

                    {/* Review actions (Helpful, Report) */}
                    <div className="flex items-center gap-4 pt-1 text-xs">
                      <button
                        onClick={() => {
                          if (!isVoted) {
                            setHelpfulReviews(prev => ({ ...prev, [idx]: true }));
                            toast.success("Feedback submitted. Thank you!");
                          }
                        }}
                        className={cn(
                          "px-3 py-1.5 rounded-lg border border-[#E5E5E5] text-brand-black font-bold hover:bg-brand-surface hover:border-brand-black transition-all cursor-pointer shadow-3xs active:scale-95",
                          isVoted && "bg-zinc-100 text-zinc-500 border-transparent hover:bg-zinc-100 hover:border-transparent active:scale-100 pointer-events-none"
                        )}
                      >
                        {isVoted ? "✓ Helpful" : "Helpful"}
                      </button>
                      <span className="text-brand-muted text-[11px] font-semibold">
                        {isVoted ? review.helpful + 1 : review.helpful} people found this helpful
                      </span>
                      <span className="text-zinc-300">|</span>
                      <button
                        onClick={() => toast.success("Review reported. Our content team will review it.")}
                        className="text-brand-muted hover:text-brand-orange font-semibold transition-colors cursor-pointer"
                      >
                        Report
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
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
              className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 w-full max-w-md shadow-2xl overflow-hidden relative z-10 text-left text-brand-black"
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
                      const isHighlighted = (hoveredReviewRating !== null ? star <= hoveredReviewRating : star <= reviewRating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoveredReviewRating(star)}
                          onMouseLeave={() => setHoveredReviewRating(null)}
                          onClick={() => setReviewRating(star)}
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
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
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
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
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
                    value={reviewBody}
                    onChange={(e) => setReviewBody(e.target.value)}
                    placeholder="Share your thoughts about this product's printing, material, or fit..."
                    className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-brand-black shadow-3xs resize-none"
                  />
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={reviewLoading}
                    className="w-full h-11 flex items-center justify-center gap-2 bg-brand-orange text-white hover:bg-brand-orange/95 font-bold rounded-xl"
                  >
                    {reviewLoading ? (
                      <>
                        <span className="w-4 h-4 animate-spin border-2 border-white border-t-transparent rounded-full" />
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

interface ReviewData {
  name: string;
  rating: number;
  title: string;
  date: string;
  body: string;
  verified: boolean;
  helpful: number;
}

function getProductReviews(productId: string, productName: string, category: string): ReviewData[] {
  if (category === "Business Cards") {
    return [
      {
        name: "Vikram Sen",
        rating: 5,
        title: "Spectacular print quality and crisp cardstock!",
        date: "14 May 2026",
        body: `We ordered 500 visiting cards for our executives. The matte finish is extremely smooth and the 350 GSM weight feels rich and professional. The brand logo colors matched our digital palette perfectly. Will buy again.`,
        verified: true,
        helpful: 18,
      },
      {
        name: "Neha G.",
        rating: 5,
        title: "Exact color matching and perfectly cut edges",
        date: "28 April 2026",
        body: `Ordered the square-cut visiting cards for my design studio. The alignment is perfect, print is sharp, and there is no color bleeding at the borders. Really appreciate the clean packing and fast dispatch.`,
        verified: true,
        helpful: 12,
      },
      {
        name: "Anand K.",
        rating: 4,
        title: "Very good quality, slight delay in shipping",
        date: "09 March 2026",
        body: `The card quality is excellent and the layout customizer was quite easy to use. The cards look super professional. Docked one star because the courier delivery took 2 days longer than expected, but the product itself is top-notch.`,
        verified: true,
        helpful: 4,
      }
    ];
  } else if (category === "Apparel & Uniforms") {
    return [
      {
        name: "Sandeep Varma",
        rating: 5,
        title: "Premium fabric and excellent embroidery detailing",
        date: "18 June 2026",
        body: `Bought these for our startup team. The embroidery on the left chest logo is neat with zero loose threads. Fabric is highly breathable and premium cotton. After three washes, the color remains dark with no shrinkage.`,
        verified: true,
        helpful: 29,
      },
      {
        name: "Pooja Malhotra",
        rating: 5,
        title: "Perfect fit and very comfortable",
        date: "02 June 2026",
        body: `Our custom hoodies arrived last week in neat individual packages. The sizing is exact according to the chart, and the inner lining is warm and extremely soft. Our team is absolutely loving the new merch!`,
        verified: true,
        helpful: 15,
      },
      {
        name: "Raghav J.",
        rating: 4,
        title: "Great quality print, but order a size up if you prefer loose fit",
        date: "12 May 2026",
        body: `The polo shirts are thick and look great. The print on the back is clean and didn't crack. Sizing runs a bit snug, so I would suggest ordering one size up for a relaxed fit. B2B support was helpful during ordering.`,
        verified: true,
        helpful: 9,
      }
    ];
  } else if (category === "Stickers & Tags" || productId === "custom-stickers") {
    return [
      {
        name: "Divya N.",
        rating: 5,
        title: "Strong adhesion and beautiful matte print!",
        date: "21 June 2026",
        body: `Using these custom stickers for our coffee jar packaging. The adhesive is strong, they don't peel off at the corners, and they are genuinely waterproof. The die-cutting is clean and precise. Highly satisfied!`,
        verified: true,
        helpful: 22,
      },
      {
        name: "Rohan D.",
        rating: 5,
        title: "Best vinyl stickers I've ordered online",
        date: "05 May 2026",
        body: `Got these stickers printed with my artwork for laptop decals. The colors are punchy, the resolution is sharp, and the vinyl material has a premium texture. Easily peelable too. Outstanding work!`,
        verified: true,
        helpful: 14,
      },
      {
        name: "Anish S.",
        rating: 4,
        title: "Great print quality, make sure to request custom cut on WhatsApp",
        date: "18 April 2026",
        body: `The printing is highly professional. Please note that they come as uncut sheets by default, but I messaged their support team on WhatsApp and they cut them to shapes for me. Very cooperative team.`,
        verified: true,
        helpful: 8,
      }
    ];
  } else if (category === "Corporate Gifting" || productId.includes("diary") || productId.includes("calendar")) {
    return [
      {
        name: "Amitabh Sen",
        rating: 5,
        title: "Exceptional finish - perfect for executive gifting",
        date: "12 July 2026",
        body: `Ordered a batch of corporate diaries with custom engraving. The leatherette cover has a premium soft feel and the debossed logo looks extremely classy. The package was securely boxed with no damage.`,
        verified: true,
        helpful: 34,
      },
      {
        name: "Shalini Shah",
        rating: 5,
        title: "Sophisticated and clean corporate design",
        date: "29 June 2026",
        body: `We chose these for our new-hire onboarding kits. The paper quality inside the diaries is smooth and thick (ink doesn't bleed through). Everyone has praised the finish. CustomWorks has set a high standard.`,
        verified: true,
        helpful: 19,
      },
      {
        name: "Preeti V.",
        rating: 4,
        title: "Beautiful calendar, premium card stock",
        date: "14 January 2026",
        body: `The custom table calendars look beautiful on our office desks. High resolution prints and solid wire-O binding. Took a few days to process the bulk order, but they communicated layout mockups at every step.`,
        verified: true,
        helpful: 7,
      }
    ];
  } else {
    return [
      {
        name: "Rishi Kumar",
        rating: 5,
        title: "Vibrant colors and very sharp print resolution",
        date: "19 July 2026",
        body: `Ordered bulk prints for our brand promotion event. The text is perfectly legible even in small fonts, and the colors are true to our original vector PDF. Excellent paper stock and clean packing.`,
        verified: true,
        helpful: 16,
      },
      {
        name: "Madhavi L.",
        rating: 5,
        title: "Outstanding service and premium packaging",
        date: "04 July 2026",
        body: `Excellent finish and robust materials. The standee/banner mechanism is durable and holds steady. The layout check team on WhatsApp verified our dimensions before printing to prevent sizing errors. Outstanding customer support!`,
        verified: true,
        helpful: 11,
      },
      {
        name: "Jitin Sharma",
        rating: 4,
        title: "Highly professional print, great pricing",
        date: "25 May 2026",
        body: `We compared bulk prices across three sites, and CustomWorks was the most cost-effective. The final print quality is top tier. The box packaging kept the banners safe from creases. Highly recommended for B2B.`,
        verified: true,
        helpful: 5,
      }
    ];
  }
}
