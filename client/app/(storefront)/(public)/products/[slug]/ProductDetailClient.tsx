"use client";

import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Share2,
  ChevronRight,
  ChevronDown,
  Info,
  Mail,
  Truck,
  ShieldCheck,
  Award,
  Lock,
  Tag,
  Star,
  ArrowRight,
  Check,
  X,
  MessageCircle,
  Package,
  Layers,
  FileText,
  RotateCcw,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { PRODUCTS_CATALOG, ProductCatalogItem } from "@/lib/products-catalog";
import { useDynamicProducts } from "@/lib/site-content";
import { calculatePricing } from "@/lib/pricing-engine";
import { useDesignStore } from "@/store/design.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { useCartStore } from "@/store/cart.store";
import QuoteSubmissionForm from "@/components/customizer/QuoteSubmissionForm";
import ProductCard from "@/components/product/ProductCard";
import { CONTACT_EMAIL } from "@/config/contact";
import { toast } from "sonner";

interface ProductDetailClientProps {
  slug: string;
}

type TabKey = "details" | "specs" | "pricing" | "shipping";

export default function ProductDetailClient({ slug }: ProductDetailClientProps) {
  // Navigation & UI state
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey>("details");
  const [showWizard, setShowWizard] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Delivery & Pincode state
  const [pincode, setPincode] = useState("560001");
  const [isEditingPincode, setIsEditingPincode] = useState(false);
  const [pincodeInput, setPincodeInput] = useState("560001");
  const [deliverySpeed, setDeliverySpeed] = useState<"standard" | "sameday">("standard");

  // Stores
  const { toggleItem, hasItem } = useWishlistStore();
  const setProduct = useDesignStore((s) => s.setProduct);
  const currentStoreProductId = useDesignStore((s) => s.productId);
  const selectedVariantId = useDesignStore((s) => s.variantId);
  const setVariant = useDesignStore((s) => s.setVariant);
  const quantity = useDesignStore((s) => s.quantity);
  const setQuantity = useDesignStore((s) => s.setQuantity);
  const getPricingResult = useDesignStore((s) => s.getPricingResult);
  const options = useDesignStore((s) => s.options);
  const setOption = useDesignStore((s) => s.setOption);

  // Intersection observer ref for sticky purchase bar
  const purchaseSectionRef = useRef<HTMLDivElement>(null);

  // Load and merge product data from catalog and dynamic CMS
  const { products } = useDynamicProducts();
  const catalogProduct = useMemo(
    () => PRODUCTS_CATALOG.find((p) => p.slug === slug || p.id === slug),
    [slug]
  );
  const dyn = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const product: ProductCatalogItem | undefined = useMemo(() => {
    if (catalogProduct) {
      return {
        ...catalogProduct,
        basePrice:
          dyn && typeof dyn.basePrice === "number" && dyn.basePrice > 0
            ? dyn.basePrice
            : catalogProduct.basePrice,
        description: dyn?.description || catalogProduct.description,
        moq: dyn?.moq || catalogProduct.moq,
        images: dyn?.images
          ? Array.isArray(dyn.images)
            ? dyn.images
            : String(dyn.images)
                .split(",")
                .map((s: string) => s.trim())
                .filter(Boolean)
          : catalogProduct.images,
      };
    }
    if (dyn) {
      return {
        id: dyn.id,
        slug: dyn.slug || dyn.id,
        name: dyn.name,
        category: dyn.category || "Custom Merchandise",
        basePrice: Number(dyn.basePrice) || 0,
        description: dyn.description || "",
        moq: Number(dyn.moq) || 1,
        images: dyn.images
          ? Array.isArray(dyn.images)
            ? dyn.images
            : String(dyn.images)
                .split(",")
                .map((s: string) => s.trim())
                .filter(Boolean)
          : ["/products/custom-tshirts/tshirt.webp"],
        customizerType: "apparel" as const,
        priceTiers: [
          { min: 1, max: 9, price: Number(dyn.basePrice) || 0 },
          { min: 10, max: 49, price: Math.round((Number(dyn.basePrice) || 0) * 0.9) },
          { min: 50, max: 9999, price: Math.round((Number(dyn.basePrice) || 0) * 0.8) },
        ],
        options: [],
      };
    }
    return undefined;
  }, [catalogProduct, dyn]);

  // Wishlist status
  const isFavorite = hasItem(product?.id || "");

  // Initialize store product safely without redundant loops
  useEffect(() => {
    if (product?.id && currentStoreProductId !== product.id) {
      setProduct(product.id);
    }
  }, [product?.id, currentStoreProductId, setProduct]);

  // Sticky purchase bar observer for mobile
  useEffect(() => {
    const el = purchaseSectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar when the main CTA scrolled above the viewport
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [product]);

  // Delivery helpers
  const isSameDaySupported = useCallback((pin: string) => pin.startsWith("560"), []);

  const getCityName = useCallback((pin: string) => {
    if (pin.startsWith("560")) return "Bengaluru";
    if (pin.startsWith("11")) return "Delhi NCR";
    if (pin.startsWith("400")) return "Mumbai";
    if (pin.startsWith("500")) return "Hyderabad";
    if (pin.startsWith("700")) return "Kolkata";
    if (pin.startsWith("600")) return "Chennai";
    return "";
  }, []);

  const getFormattedDate = useCallback((daysOffset: number) => {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }, []);

  const getDeliveryDateText = useCallback(() => {
    if (deliverySpeed === "sameday" && isSameDaySupported(pincode)) {
      return "Today, " + getFormattedDate(0);
    }
    let days = 3;
    if (pincode.startsWith("560")) {
      days = 1;
    } else if (
      ["11", "400", "560", "500", "700", "600"].some((prefix) => pincode.startsWith(prefix))
    ) {
      days = 2;
    }
    return getFormattedDate(days);
  }, [deliverySpeed, isSameDaySupported, pincode, getFormattedDate]);

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincodeInput.length === 6) {
      setPincode(pincodeInput);
      setIsEditingPincode(false);

      const city = getCityName(pincodeInput);
      const isSupported = isSameDaySupported(pincodeInput);

      if (isSupported) {
        toast.success(`Delivery to ${pincodeInput} (${city}). Same Day Delivery available!`);
      } else {
        setDeliverySpeed("standard");
        if (city) {
          toast.success(`Delivery to ${pincodeInput} (${city}).`);
        } else {
          toast.success(`Delivery pincode set to ${pincodeInput}.`);
        }
      }
    } else {
      toast.error("Please enter a valid 6-digit pincode.");
    }
  };

  const handleShare = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: product?.name || "CustomWorks Product",
          url: window.location.href,
        });
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Product link copied to clipboard!");
      }
    } catch {
      // User cancelled share
    }
  };

  // Helper: compute adjusted unit price for a given quantity
  const getAdjustedTierPrice = useCallback(
    (qty: number) => {
      if (!product) return 0;
      const result = calculatePricing(product, selectedVariantId, qty, options);
      return result.unitPrice;
    },
    [product, selectedVariantId, options]
  );

  // Extract structured specifications from product description bullet points
  const specLines = useMemo(() => {
    if (!product?.description) return [];
    return product.description
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.startsWith("•") || line.startsWith("-"))
      .map((line) => {
        const cleaned = line.replace(/^[•\-]\s*/, "");
        const [key, ...vals] = cleaned.split(":");
        return {
          label: key?.trim() || "Feature",
          value: vals.join(":")?.trim() || "",
        };
      })
      .filter((s) => s.value);
  }, [product?.description]);

  // Clean description text without bullet points
  const cleanDescription = useMemo(() => {
    if (!product?.description) return "";
    return product.description
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => !line.startsWith("•") && !line.startsWith("-"))
      .join("\n\n")
      .trim();
  }, [product?.description]);

  // Filter selectable options for product page
  const selectableOptions = useMemo(() => {
    return (product?.options || []).filter(
      (opt) => opt.type === "select" && opt.key !== "bannerDimensions"
    );
  }, [product?.options]);

  // Related products from same category or catalog fallback
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = PRODUCTS_CATALOG.filter(
      (p) => p.category === product.category && p.id !== product.id && p.slug !== product.slug
    );
    if (sameCat.length >= 4) {
      return sameCat.slice(0, 4);
    }
    const otherCat = PRODUCTS_CATALOG.filter(
      (p) => p.category !== product.category && p.id !== product.id && p.slug !== product.slug
    );
    return [...sameCat, ...otherCat].slice(0, 4);
  }, [product]);

  // 404 / Missing product state
  if (!product) {
    return (
      <div className="w-full min-h-[70vh] bg-[#F5F0E6] flex items-center justify-center py-20 px-4">
        <div className="max-w-md w-full bg-[#FBF7EF] border border-[#DED8CC] rounded-3xl p-8 text-center shadow-md">
          <div className="w-16 h-16 rounded-2xl bg-[#ECE4D6] text-[#171715] flex items-center justify-center mx-auto mb-4">
            <Package size={28} />
          </div>
          <h1 className="font-anton uppercase text-3xl text-[#171715] mb-2 tracking-wide">
            Product Not Found
          </h1>
          <p className="font-dm-sans text-sm text-[#4A4843] mb-6 leading-relaxed">
            The merchandise item you requested may have moved or is currently unavailable in the studio catalogue.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center justify-center w-full py-3.5 px-6 rounded-xl bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-sm border border-[#171715]/10 shadow-[0_4px_16px_rgba(201,255,0,0.35)] transition-all cursor-pointer"
          >
            Browse Full Catalogue
          </Link>
        </div>
      </div>
    );
  }

  // Pricing calculations
  const priceResult = getPricingResult();
  const unitPrice = priceResult.unitPrice;
  const totalPrice = priceResult.totalPrice;
  const isEmailEnquiry = priceResult.isEmailEnquiry;

  return (
    <div className="w-full min-h-screen bg-[#F5F0E6] text-[#171715]">
      {/* 1. BREADCRUMBS ROW */}
      <div className="w-full border-b border-[#DED8CC] bg-[#F5F0E6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
          <nav
            className="flex items-center gap-1.5 sm:gap-2 font-dm-sans text-xs sm:text-[13px] text-[#777168] overflow-x-auto scrollbar-none whitespace-nowrap"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="hover:text-[#171715] transition-colors">
              Home
            </Link>
            <ChevronRight size={12} className="shrink-0 text-[#DED8CC]" />
            <Link href="/products" className="hover:text-[#171715] transition-colors">
              Shop
            </Link>
            <ChevronRight size={12} className="shrink-0 text-[#DED8CC]" />
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#171715] transition-colors"
            >
              {product.category}
            </Link>
            <ChevronRight size={12} className="shrink-0 text-[#DED8CC]" />
            <span className="font-bold text-[#171715] truncate max-w-[200px] sm:max-w-none">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* 2. MAIN PRODUCT SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* LEFT: EDITORIAL IMAGE GALLERY (7 cols on desktop) */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row gap-4 lg:gap-5 lg:sticky lg:top-8">
            
            {/* Desktop Vertical Thumbnail Rail / Mobile Horizontal Strip */}
            {product.images.length > 1 && (
              <div className="order-2 sm:order-1 flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-x-visible pb-2 sm:pb-0 scrollbar-none shrink-0">
                {product.images.map((img, i) => {
                  const isSelected = activeImage === i;
                  return (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#EAE4D9] transition-all cursor-pointer border-2 shrink-0 ${
                        isSelected
                          ? "border-[#171715] shadow-sm ring-2 ring-[#C9FF00]"
                          : "border-[#DED8CC] hover:border-[#171715]/40 opacity-80 hover:opacity-100"
                      }`}
                      aria-label={`View product image ${i + 1}`}
                      aria-current={isSelected}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} thumbnail ${i + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover w-full h-full"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Primary Image Surface */}
            <div className="order-1 sm:order-2 flex-1 relative aspect-square w-full rounded-2xl md:rounded-3xl overflow-hidden bg-[#EAE4D9] border border-[#DED8CC] shadow-[0_4px_24px_rgba(23,23,21,0.05)] select-none">
              <Image
                src={product.images[activeImage] ?? "/images/placeholder-product.jpg"}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 60vw, 680px"
                className="object-contain p-4 sm:p-6 transition-all duration-300"
              />

              {/* Status / Discount Badge */}
              {product.badge && (
                <div className="absolute top-4 left-4 z-10">
                  <span className="font-anton uppercase tracking-wider text-xs px-3 py-1.5 rounded-lg bg-[#C9FF00] text-[#171715] border border-[#171715]/10 shadow-xs font-bold">
                    {product.badge}
                  </span>
                </div>
              )}

              {/* Quick Image Navigation Dots on Mobile */}
              {product.images.length > 1 && (
                <div className="sm:hidden absolute bottom-3 inset-x-0 flex justify-center gap-1.5 z-10 pointer-events-none">
                  {product.images.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all duration-200 ${
                        activeImage === idx ? "w-5 bg-[#171715]" : "w-1.5 bg-[#171715]/30"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: PRODUCT INFO & CONFIGURATION PANEL (5 cols on desktop) */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            
            {/* Header: Category & Title */}
            <div>
              <p className="font-dm-sans text-xs sm:text-[13px] font-bold uppercase tracking-widest text-[#777168] mb-1.5">
                {product.category}
              </p>
              <h1 className="font-anton uppercase tracking-tight text-[#171715] leading-[0.98] text-3xl sm:text-4xl xl:text-[44px]">
                {product.name}
              </h1>
            </div>

            {/* Price & Wholesale Rates Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#FBF7EF] border border-[#DED8CC] shadow-[0_2px_12px_rgba(23,23,21,0.03)] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#777168]">
                  Price Breakdown
                </span>
                {product.moq > 1 && (
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-[#ECE4D6] text-[#171715]">
                    MOQ: {product.moq} units
                  </span>
                )}
              </div>

              {isEmailEnquiry ? (
                <div>
                  <p className="font-anton uppercase text-2xl sm:text-3xl text-[#171715] tracking-wide">
                    Quote on Request
                  </p>
                  <p className="font-dm-sans text-xs text-[#4A4843] mt-1">
                    Bespoke dimensions & enterprise project pricing
                  </p>
                </div>
              ) : (
                <div>
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="font-dm-sans text-3xl sm:text-4xl font-black text-[#171715] tracking-tight">
                      {formatPrice(totalPrice)}
                    </span>
                    {priceResult.originalTotalPrice && (
                      <span className="font-dm-sans text-lg text-[#777168] line-through font-medium">
                        {formatPrice(priceResult.originalTotalPrice)}
                      </span>
                    )}
                  </div>
                  <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] mt-1 font-medium">
                    {formatPrice(unitPrice)} per unit &middot; for {quantity} {quantity === 1 ? "unit" : "units"}
                  </p>
                </div>
              )}

              {/* Volume Discount Trigger Button */}
              {product.priceTiers && product.priceTiers.length > 0 && !isEmailEnquiry && (
                <button
                  type="button"
                  onClick={() => setIsPricingModalOpen(true)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-[#FAF5EA] hover:bg-[#F5EFE0] border border-[#DED8CC] transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2 text-xs font-dm-sans font-bold text-[#171715]">
                    <Tag size={14} className="text-[#171715] shrink-0" />
                    <span>Wholesale Volume Discount Rates</span>
                  </div>
                  <div className="flex items-center gap-1 font-dm-sans text-xs font-bold text-[#171715] group-hover:underline">
                    <span>View Rates</span>
                    <ChevronRight size={14} className="stroke-[2.5]" />
                  </div>
                </button>
              )}

              {/* Delivery Pincode Checker */}
              <div className="pt-3 border-t border-[#DED8CC] space-y-2.5">
                <div className="flex items-center justify-between text-xs font-dm-sans">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[#777168]">Delivery to:</span>
                    {isEditingPincode ? (
                      <form onSubmit={handlePincodeSubmit} className="flex items-center gap-1">
                        <input
                          type="text"
                          maxLength={6}
                          value={pincodeInput}
                          onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ""))}
                          className="w-20 px-2 py-0.5 border border-[#171715] rounded-md text-xs font-mono font-bold bg-[#FAF5EA] focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="font-bold text-xs text-[#171715] underline cursor-pointer"
                        >
                          Check
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold font-mono text-[#171715]">{pincode}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingPincode(true);
                            setPincodeInput(pincode);
                          }}
                          className="text-xs text-[#171715] underline font-medium cursor-pointer"
                        >
                          Change
                        </button>
                      </div>
                    )}
                  </div>

                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isSameDaySupported(pincode)
                        ? "bg-[#C9FF00]/25 text-[#171715] border-[#C9FF00]"
                        : "bg-[#ECE4D6] text-[#4A4843] border-[#DED8CC]"
                    }`}
                  >
                    {isSameDaySupported(pincode) ? "Same-Day Delivery" : "Express Delivery"}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-dm-sans text-[#4A4843]">
                  <Truck size={15} className="shrink-0 text-[#171715]" />
                  <span>
                    Estimated dispatch:{" "}
                    <strong className="text-[#171715]">{getDeliveryDateText()}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Product Configuration Controls */}
            {selectableOptions.length > 0 && (
              <div className="p-5 sm:p-6 rounded-2xl bg-[#FBF7EF] border border-[#DED8CC] shadow-[0_2px_12px_rgba(23,23,21,0.03)] space-y-4">
                <p className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#777168]">
                  Product Configuration
                </p>
                {selectableOptions.map((opt) => (
                  <div key={opt.key} className="space-y-1.5">
                    <label
                      htmlFor={`opt-${opt.key}`}
                      className="font-dm-sans text-xs font-bold text-[#171715] block"
                    >
                      {opt.name}
                    </label>
                    <div className="relative">
                      <select
                        id={`opt-${opt.key}`}
                        value={options[opt.key] || opt.defaultValue}
                        onChange={(e) => setOption(opt.key, e.target.value)}
                        className="w-full appearance-none px-4 py-2.5 pr-10 bg-[#FAF5EA] border border-[#DED8CC] hover:border-[#171715]/40 rounded-xl font-dm-sans text-xs sm:text-sm font-semibold text-[#171715] focus:outline-none focus:border-[#171715] focus:ring-1 focus:ring-[#171715] cursor-pointer transition-colors shadow-2xs"
                      >
                        {opt.choices?.map((choice) => (
                          <option key={choice.value} value={choice.value}>
                            {choice.label}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[#777168]">
                        <ChevronDown size={15} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Order Quantity Stepper & MOQ Check */}
            <div
              ref={purchaseSectionRef}
              className="p-5 sm:p-6 rounded-2xl bg-[#FBF7EF] border border-[#DED8CC] shadow-[0_2px_12px_rgba(23,23,21,0.03)] space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#777168]">
                  Order Quantity
                </span>
                {quantity < product.moq && (
                  <span className="font-mono text-xs text-red-600 font-bold flex items-center gap-1">
                    <Info size={13} /> Minimum {product.moq} required
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const newQty = quantity - 1;
                    if (newQty >= product.moq) {
                      setQuantity(newQty);
                    } else {
                      toast.error(`Minimum order quantity for this item is ${product.moq}`);
                    }
                  }}
                  disabled={quantity <= product.moq}
                  className="w-12 h-12 flex items-center justify-center rounded-xl border border-[#DED8CC] bg-[#FAF5EA] text-[#171715] font-black text-lg hover:border-[#171715] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  aria-label="Decrease quantity"
                >
                  &minus;
                </button>

                <input
                  type="number"
                  min={product.moq}
                  value={quantity || ""}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  onBlur={() => {
                    if (quantity < product.moq) {
                      setQuantity(product.moq);
                      toast.error(`Quantity adjusted to minimum order requirement (${product.moq})`);
                    }
                  }}
                  className="w-24 h-12 border border-[#DED8CC] rounded-xl bg-[#FAF5EA] font-mono text-base font-bold text-center text-[#171715] focus:outline-none focus:border-[#171715] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />

                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 flex items-center justify-center rounded-xl border border-[#DED8CC] bg-[#FAF5EA] text-[#171715] font-black text-lg hover:border-[#171715] cursor-pointer transition-colors"
                  aria-label="Increase quantity"
                >
                  &#43;
                </button>

                <div className="ml-auto text-right">
                  <span className="font-dm-sans text-xs text-[#777168] block">Calculated Total</span>
                  <span className="font-dm-sans text-lg font-black text-[#171715]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
              </div>

              {/* Purchase Action Buttons */}
              <div className="pt-2 flex flex-col gap-3">
                <div className="flex gap-2.5">
                  {isEmailEnquiry ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (quantity < product.moq) {
                          toast.error(`Minimum order quantity is ${product.moq}`);
                          setQuantity(product.moq);
                          return;
                        }
                        setShowWizard(true);
                      }}
                      className="flex-1 h-13 sm:h-14 rounded-xl bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-sm sm:text-base border border-[#171715]/10 shadow-[0_4px_16px_rgba(201,255,0,0.35)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                    >
                      <span>Customise & Get Quote</span>
                      <ArrowRight size={16} className="stroke-[2.5]" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (quantity < product.moq) {
                          toast.error(`Minimum order quantity is ${product.moq}`);
                          setQuantity(product.moq);
                          return;
                        }
                        setShowWizard(true);
                      }}
                      className="flex-1 h-13 sm:h-14 rounded-xl bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-sm sm:text-base border border-[#171715]/10 shadow-[0_4px_16px_rgba(201,255,0,0.35)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                    >
                      <span>Customise & Add to Cart</span>
                      <ArrowRight size={16} className="stroke-[2.5]" />
                    </button>
                  )}

                  {/* Wishlist Button */}
                  <button
                    type="button"
                    onClick={() => {
                      toggleItem(product.id);
                      if (!isFavorite) {
                        toast.success(`Saved ${product.name} to wishlist`);
                      } else {
                        toast.success(`Removed from wishlist`);
                      }
                    }}
                    className={`w-13 h-13 sm:w-14 sm:h-14 rounded-xl border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                      isFavorite
                        ? "border-red-400 bg-red-50 text-red-600"
                        : "border-[#DED8CC] bg-[#FAF5EA] hover:border-[#171715] text-[#171715]"
                    }`}
                    aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Heart size={20} className={isFavorite ? "fill-red-500 text-red-500" : ""} />
                  </button>

                  {/* Share Button */}
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl border border-[#DED8CC] bg-[#FAF5EA] hover:border-[#171715] flex items-center justify-center cursor-pointer transition-colors shrink-0 text-[#171715]"
                    aria-label="Share product"
                  >
                    <Share2 size={19} />
                  </button>
                </div>

                {/* Secondary Enquire Action */}
                <div className="flex gap-2">
                  <a
                    href={`https://wa.me/919632022529?text=${encodeURIComponent(
                      `Hi CustomWorks, I want to inquire about "${product.name}" (Quantity: ${quantity}). Please share details.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 h-11 rounded-xl bg-[#FAF5EA] hover:bg-[#F5EFE0] border border-[#DED8CC] text-[#171715] font-dm-sans font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageCircle size={15} className="text-emerald-600" />
                    <span>Quick WhatsApp Enquiry</span>
                  </a>

                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                      `Quote request for ${product.name}`
                    )}&body=${encodeURIComponent(
                      `Hi CustomWorks,\n\nI want to enquire about "${product.name}", Quantity: ${quantity}.\n\nPlease share details.`
                    )}`}
                    className="h-11 px-4 rounded-xl bg-[#FAF5EA] hover:bg-[#F5EFE0] border border-[#DED8CC] text-[#171715] font-dm-sans font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Mail size={15} />
                    <span>Email</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Fulfilment & Trust Strip */}
            <div className="p-5 rounded-2xl bg-[#FBF7EF] border border-[#DED8CC] shadow-[0_2px_12px_rgba(23,23,21,0.03)] space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF5EA] border border-[#DED8CC] flex items-center justify-center shrink-0 text-[#171715]">
                    <ShieldCheck size={16} />
                  </div>
                  <div>
                    <h4 className="font-dm-sans text-xs font-bold text-[#171715]">
                      10+ Quality Checks
                    </h4>
                    <p className="font-dm-sans text-[11px] text-[#777168] leading-tight mt-0.5">
                      Inspected before dispatch
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF5EA] border border-[#DED8CC] flex items-center justify-center shrink-0 text-[#171715]">
                    <Award size={16} />
                  </div>
                  <div>
                    <h4 className="font-dm-sans text-xs font-bold text-[#171715]">
                      Print Guarantee
                    </h4>
                    <p className="font-dm-sans text-[11px] text-[#777168] leading-tight mt-0.5">
                      Free reprint for defects
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF5EA] border border-[#DED8CC] flex items-center justify-center shrink-0 text-[#171715]">
                    <Truck size={16} />
                  </div>
                  <div>
                    <h4 className="font-dm-sans text-xs font-bold text-[#171715]">
                      Express Fulfilment
                    </h4>
                    <p className="font-dm-sans text-[11px] text-[#777168] leading-tight mt-0.5">
                      Same-day BLR &bull; 2-day Metro
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF5EA] border border-[#DED8CC] flex items-center justify-center shrink-0 text-[#171715]">
                    <Lock size={16} />
                  </div>
                  <div>
                    <h4 className="font-dm-sans text-xs font-bold text-[#171715]">
                      Secure Payments
                    </h4>
                    <p className="font-dm-sans text-[11px] text-[#777168] leading-tight mt-0.5">
                      Razorpay UPI, Cards & NetBanking
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* 3. PRODUCT INFORMATION TABS (EDITORIAL SPECIFICATIONS) */}
      <section className="w-full border-t border-[#DED8CC] bg-[#FBF7EF] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Tab Navigation */}
          <div className="flex items-center gap-6 sm:gap-10 border-b border-[#DED8CC] pb-4 mb-8 overflow-x-auto scrollbar-none whitespace-nowrap">
            <button
              onClick={() => setActiveTab("details")}
              className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer ${
                activeTab === "details" ? "text-[#171715]" : "text-[#777168] hover:text-[#171715]"
              }`}
            >
              <span>Product Details</span>
              {activeTab === "details" && (
                <span className="absolute bottom-[-17px] inset-x-0 h-1 bg-[#C9FF00] rounded-full" />
              )}
            </button>

            {specLines.length > 0 && (
              <button
                onClick={() => setActiveTab("specs")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer ${
                  activeTab === "specs" ? "text-[#171715]" : "text-[#777168] hover:text-[#171715]"
                }`}
              >
                <span>Specifications</span>
                {activeTab === "specs" && (
                  <span className="absolute bottom-[-17px] inset-x-0 h-1 bg-[#C9FF00] rounded-full" />
                )}
              </button>
            )}

            {product.priceTiers && product.priceTiers.length > 0 && (
              <button
                onClick={() => setActiveTab("pricing")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer ${
                  activeTab === "pricing" ? "text-[#171715]" : "text-[#777168] hover:text-[#171715]"
                }`}
              >
                <span>Wholesale Rates</span>
                {activeTab === "pricing" && (
                  <span className="absolute bottom-[-17px] inset-x-0 h-1 bg-[#C9FF00] rounded-full" />
                )}
              </button>
            )}

            <button
              onClick={() => setActiveTab("shipping")}
              className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer ${
                activeTab === "shipping" ? "text-[#171715]" : "text-[#777168] hover:text-[#171715]"
              }`}
            >
              <span>Shipping & Returns</span>
              {activeTab === "shipping" && (
                <span className="absolute bottom-[-17px] inset-x-0 h-1 bg-[#C9FF00] rounded-full" />
              )}
            </button>
          </div>

          {/* Tab Content Panel */}
          <div className="max-w-4xl">
            {/* TAB 1: Product Details */}
            {activeTab === "details" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-anton uppercase text-2xl text-[#171715] mb-3 tracking-wide">
                    About {product.name}
                  </h3>
                  <p className="font-dm-sans text-sm sm:text-base text-[#4A4843] leading-relaxed whitespace-pre-line">
                    {cleanDescription || product.description}
                  </p>
                </div>

                {product.moq > 1 && (
                  <div className="p-4 rounded-xl bg-[#FAF5EA] border border-[#DED8CC] flex items-start gap-3">
                    <Info size={16} className="text-[#171715] shrink-0 mt-0.5" />
                    <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-normal">
                      <strong>Bulk Production Standard:</strong> Minimum run is strictly set to{" "}
                      <strong>{product.moq} items</strong> to maintain studio calibration and commercial print standards.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Specifications */}
            {activeTab === "specs" && specLines.length > 0 && (
              <div>
                <h3 className="font-anton uppercase text-2xl text-[#171715] mb-4 tracking-wide">
                  Technical Specifications
                </h3>
                <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                  {specLines.map((s, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 sm:p-4 rounded-xl bg-[#FAF5EA] border border-[#DED8CC] flex justify-between items-center gap-4"
                    >
                      <span className="font-dm-sans text-xs font-bold text-[#777168] uppercase tracking-wider">
                        {s.label}
                      </span>
                      <span className="font-dm-sans text-xs sm:text-sm font-semibold text-[#171715] text-right">
                        {s.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: Wholesale Pricing */}
            {activeTab === "pricing" && product.priceTiers && product.priceTiers.length > 0 && (
              <div>
                <h3 className="font-anton uppercase text-2xl text-[#171715] mb-3 tracking-wide">
                  Tiered Wholesale Pricing
                </h3>
                <p className="font-dm-sans text-xs sm:text-sm text-[#777168] mb-4">
                  Prices adjust dynamically based on chosen quantity and finish configurations.
                </p>

                <div className="rounded-2xl border border-[#DED8CC] overflow-hidden bg-[#FAF5EA]">
                  <div className="grid grid-cols-3 p-3.5 bg-[#ECE4D6] font-dm-sans font-bold text-xs uppercase tracking-wider text-[#171715]">
                    <span>Quantity Bracket</span>
                    <span className="text-right">Unit Rate</span>
                    <span className="text-right">Savings</span>
                  </div>
                  <div className="divide-y divide-[#DED8CC]">
                    {product.priceTiers.map((tier, idx) => {
                      const tierPrice = getAdjustedTierPrice(tier.min);
                      const baseTierPrice = getAdjustedTierPrice(product.priceTiers![0].min);
                      const isCurrent = quantity >= tier.min && quantity <= tier.max;
                      const savings =
                        baseTierPrice > 0
                          ? Math.round(((baseTierPrice - tierPrice) / baseTierPrice) * 100)
                          : 0;

                      return (
                        <div
                          key={idx}
                          className={`grid grid-cols-3 p-3.5 font-dm-sans text-xs sm:text-sm transition-colors ${
                            isCurrent
                              ? "bg-[#C9FF00]/15 font-bold text-[#171715]"
                              : "text-[#4A4843]"
                          }`}
                        >
                          <span>
                            {tier.min.toLocaleString()}
                            {tier.max && tier.max !== Infinity
                              ? ` – ${tier.max.toLocaleString()} pcs`
                              : "+ pcs"}
                          </span>
                          <span className="text-right font-mono font-bold text-[#171715]">
                            {formatPrice(tierPrice)}
                          </span>
                          <span className="text-right">
                            {savings > 0 ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C9FF00] text-[#171715]">
                                Save {savings}%
                              </span>
                            ) : (
                              <span className="text-[#777168]">&ndash;</span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Shipping & Returns */}
            {activeTab === "shipping" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-anton uppercase text-2xl text-[#171715] mb-3 tracking-wide">
                    Fulfilment & Quality Assurance
                  </h3>
                  <div className="space-y-4 font-dm-sans text-sm text-[#4A4843] leading-relaxed">
                    <p>
                      <strong>Turnaround Timelines:</strong> Standard production takes 2 to 4 business days. For Bengaluru addresses, Same-Day delivery is supported for orders placed before 1:00 PM.
                    </p>
                    <p>
                      <strong>Quality Guarantee:</strong> Custom merchandise is manufactured to order. If your product exhibits printing errors, incorrect cuts, or transit damage, we provide a 100% free reprint replacement within 48 hours of verification.
                    </p>
                    <p>
                      <strong>Payment Protection:</strong> All online payments are securely processed via Razorpay with complete end-to-end encryption. UPI, Cards, and NetBanking are accepted.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <Link
                    href="/shipping-policy"
                    className="font-dm-sans text-xs font-bold underline text-[#171715] hover:text-[#777168]"
                  >
                    Read Full Shipping Policy
                  </Link>
                  <span className="text-[#DED8CC]">&bull;</span>
                  <Link
                    href="/refund-policy"
                    className="font-dm-sans text-xs font-bold underline text-[#171715] hover:text-[#777168]"
                  >
                    Read Replacement Policy
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. RELATED PRODUCTS SECTION */}
      {relatedProducts.length > 0 && (
        <section className="w-full border-t border-[#DED8CC] bg-[#F5F0E6] py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
              <div>
                <p className="font-dm-sans text-xs font-bold uppercase tracking-widest text-[#777168] mb-1">
                  More From CustomWorks
                </p>
                <h2 className="font-anton uppercase text-3xl sm:text-4xl text-[#171715] tracking-tight">
                  You May Also Like
                </h2>
              </div>
              <Link
                href={`/products?category=${encodeURIComponent(product.category)}`}
                className="inline-flex items-center gap-1.5 font-dm-sans font-bold text-xs sm:text-sm text-[#171715] hover:underline"
              >
                <span>View More {product.category}</span>
                <ChevronRight size={14} className="stroke-[2.5]" />
              </Link>
            </div>

            {/* 4-Card Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. STICKY MOBILE PURCHASE BAR */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FBF7EF]/95 backdrop-blur-md border-t border-[#DED8CC] p-3 shadow-[0_-8px_24px_rgba(23,23,21,0.08)]"
          >
            <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
              <div className="min-w-0">
                <p className="font-dm-sans text-xs text-[#777168] truncate font-medium">
                  {quantity} &times; {product.name}
                </p>
                <p className="font-dm-sans text-base font-black text-[#171715]">
                  {formatPrice(totalPrice)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (quantity < product.moq) {
                    toast.error(`Minimum order quantity is ${product.moq}`);
                    setQuantity(product.moq);
                    return;
                  }
                  setShowWizard(true);
                }}
                className="h-11 px-5 rounded-xl bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-xs sm:text-sm border border-[#171715]/10 shadow-[0_4px_12px_rgba(201,255,0,0.35)] shrink-0 flex items-center gap-1.5 cursor-pointer active:scale-97"
              >
                <span>{isEmailEnquiry ? "Customise & Quote" : "Add to Cart"}</span>
                <ArrowRight size={14} className="stroke-[2.5]" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. QUOTE & CUSTOMISER WIZARD MODAL */}
      {showWizard && (
        <QuoteSubmissionForm
          productId={product.id}
          productName={product.name}
          onClose={() => setShowWizard(false)}
        />
      )}

      {/* 7. VOLUME PRICING MODAL */}
      {isPricingModalOpen && product.priceTiers && (
        <div
          onClick={() => setIsPricingModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171715]/80 backdrop-blur-sm"
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="bg-[#FBF7EF] text-[#171715] rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] w-full max-w-md overflow-hidden border border-[#DED8CC]"
          >
            {/* Header */}
            <div className="relative p-6 border-b border-[#DED8CC] bg-[#FAF5EA] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#C9FF00] text-[#171715] rounded-2xl border border-[#171715]/10">
                  <Tag className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="font-anton uppercase text-lg text-[#171715] leading-tight">
                    Wholesale Tier Rates
                  </h3>
                  <p className="font-dm-sans text-xs text-[#777168] mt-0.5">
                    Tiered pricing for {product.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPricingModalOpen(false)}
                className="p-2 text-[#777168] hover:text-[#171715] rounded-full hover:bg-[#ECE4D6] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="rounded-2xl border border-[#DED8CC] overflow-hidden bg-[#FAF5EA]">
                <div className="grid grid-cols-3 p-3 bg-[#ECE4D6] font-dm-sans font-bold text-[11px] uppercase tracking-wider text-[#171715]">
                  <span>Quantity</span>
                  <span className="text-right">Rate / Unit</span>
                  <span className="text-right">Savings</span>
                </div>
                <div className="divide-y divide-[#DED8CC] max-h-60 overflow-y-auto">
                  {product.priceTiers.map((tier, idx) => {
                    const tierRate = getAdjustedTierPrice(tier.min);
                    const baseRate = getAdjustedTierPrice(product.priceTiers![0].min);
                    const isSelected = quantity >= tier.min && quantity <= tier.max;
                    const savings =
                      baseRate > 0 ? Math.round(((baseRate - tierRate) / baseRate) * 100) : 0;

                    return (
                      <div
                        key={idx}
                        className={`grid grid-cols-3 p-3 font-dm-sans text-xs transition-colors items-center ${
                          isSelected
                            ? "bg-[#C9FF00]/25 font-bold text-[#171715]"
                            : "text-[#4A4843]"
                        }`}
                      >
                        <span>
                          {tier.min.toLocaleString()}
                          {tier.max && tier.max !== Infinity
                            ? ` – ${tier.max.toLocaleString()} pcs`
                            : "+ pcs"}
                        </span>
                        <span className="text-right font-mono font-bold text-[#171715]">
                          {formatPrice(tierRate)}
                        </span>
                        <div className="text-right">
                          {savings > 0 ? (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#C9FF00] text-[#171715]">
                              Save {savings}%
                            </span>
                          ) : (
                            <span className="text-[#777168]">&ndash;</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-[#DED8CC] bg-[#FAF5EA] flex justify-end">
              <button
                type="button"
                onClick={() => setIsPricingModalOpen(false)}
                className="w-full py-3 rounded-xl bg-[#171715] hover:bg-[#2D2C28] text-[#FBF7EF] font-dm-sans font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
