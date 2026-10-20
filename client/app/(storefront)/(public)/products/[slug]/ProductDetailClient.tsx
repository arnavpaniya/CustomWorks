"use client";

import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ChevronRight,
  ChevronLeft,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Maximize2,
  X,
  Edit3,
  ArrowRight,
  Shirt,
  Feather,
  Check,
  Star,
  Info,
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
import { toast } from "sonner";

interface ProductDetailClientProps {
  slug: string;
}

type TabType = "details" | "shipping" | "care" | "reviews";

// Standard apparel color swatches matching the reference layout
const APPAREL_COLORS = [
  { name: "White", hex: "#FFFFFF", border: "#DED8CC" },
  { name: "Black", hex: "#171715" },
  { name: "Charcoal", hex: "#4A4843" },
  { name: "Beige", hex: "#E8DFC8" },
  { name: "Red", hex: "#DC2626" },
  { name: "Royal Blue", hex: "#2563EB" },
];

const APPAREL_SIZES = ["S", "M", "L", "XL", "XXL"];
const PRINT_TYPES = ["Front", "Back", "Front & Back"];

export default function ProductDetailClient({ slug }: ProductDetailClientProps) {
  // Navigation & UI state
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<TabType>("details");
  const [showWizard, setShowWizard] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isFullscreenImageOpen, setIsFullscreenImageOpen] = useState(false);
  const [relatedIndex, setRelatedIndex] = useState(0);
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Apparel variant selections
  const [selectedColor, setSelectedColor] = useState("White");
  const [selectedSize, setSelectedSize] = useState("L");
  const [selectedPrintType, setSelectedPrintType] = useState("Front");

  // Stores
  const { toggleItem, hasItem } = useWishlistStore();
  const cart = useCartStore();
  const setProduct = useDesignStore((s) => s.setProduct);
  const currentStoreProductId = useDesignStore((s) => s.productId);
  const selectedVariantId = useDesignStore((s) => s.variantId);
  const quantity = useDesignStore((s) => s.quantity);
  const setQuantity = useDesignStore((s) => s.setQuantity);
  const getPricingResult = useDesignStore((s) => s.getPricingResult);
  const options = useDesignStore((s) => s.options);
  const setOption = useDesignStore((s) => s.setOption);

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
        category: dyn.category || "Apparel & Uniforms",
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

  // Safe store initialization to prevent re-render loops
  useEffect(() => {
    if (product?.id && currentStoreProductId !== product.id) {
      setProduct(product.id);
    }
  }, [product?.id, currentStoreProductId, setProduct]);

  // Sticky purchase bar observer for mobile viewports
  useEffect(() => {
    const el = purchaseSectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [product]);

  // Check if current product belongs to apparel category
  const isApparel = useMemo(() => {
    if (!product) return false;
    return (
      product.category === "Apparel & Uniforms" ||
      product.customizerType === "apparel" ||
      product.name.toLowerCase().includes("t-shirt") ||
      product.name.toLowerCase().includes("hoodie") ||
      product.name.toLowerCase().includes("uniform")
    );
  }, [product]);

  // Parse structured specifications from bullet points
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
  }, [product]);

  // Clean description body
  const cleanDescription = useMemo(() => {
    if (!product?.description) return "";
    return product.description
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => !line.startsWith("•") && !line.startsWith("-"))
      .join("\n\n")
      .trim();
  }, [product]);

  // Related products from same or fallback category
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = PRODUCTS_CATALOG.filter(
      (p) => p.category === product.category && p.id !== product.id && p.slug !== product.slug
    );
    if (sameCat.length >= 4) {
      return sameCat;
    }
    const otherCat = PRODUCTS_CATALOG.filter(
      (p) => p.category !== product.category && p.id !== product.id && p.slug !== product.slug
    );
    return [...sameCat, ...otherCat];
  }, [product]);

  // Pricing calculations
  const priceResult = getPricingResult();
  const unitPrice = priceResult.unitPrice;
  const totalPrice = priceResult.totalPrice;
  const isEmailEnquiry = priceResult.isEmailEnquiry;

  // Direct quick Add to Cart handler
  const handleDirectAddToCart = () => {
    if (!product) return;
    if (quantity < product.moq) {
      toast.error(`Minimum order quantity for this item is ${product.moq}`);
      setQuantity(product.moq);
      return;
    }

    let variantSummary = "";
    if (isApparel) {
      variantSummary = `Color: ${selectedColor} \u00B7 Size: ${selectedSize} \u00B7 Print: ${selectedPrintType}`;
    } else if (product.options && product.options.length > 0) {
      variantSummary = Object.entries(options)
        .map(([k, v]) => `${k}: ${v}`)
        .join(" \u00B7 ");
    }

    cart.addItem({
      productId: product.id,
      name: product.name,
      image: product.images[activeImage] || product.images[0],
      price: unitPrice,
      quantity,
      variant: variantSummary || "Standard",
      customSummary: variantSummary || "Standard Studio Run",
      gstExempt: product.gstExempt,
      freeShipping: product.freeShipping,
      moq: product.moq,
    });

    toast.success(`${product.name} (${quantity} units) added to cart!`);
  };

  if (!product) {
    return (
      <div className="w-full min-h-[60vh] bg-[#F5F0E6] flex items-center justify-center py-20 px-4">
        <div className="max-w-md w-full bg-[#FBF7EF] border border-[#DED8CC] rounded-3xl p-8 text-center shadow-md">
          <h1 className="font-anton uppercase text-3xl text-[#171715] mb-2 tracking-wide">
            Product Not Found
          </h1>
          <p className="font-dm-sans text-sm text-[#4A4843] mb-6">
            The merchandise item you requested does not exist or has been relocated.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center justify-center w-full py-3 px-6 rounded-full bg-[#C9FF00] text-[#171715] font-dm-sans font-bold text-sm shadow-sm"
          >
            Explore Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[#F5F0E6] text-[#171715] select-none">
      {/* 1. TOP BREADCRUMBS */}
      <div className="w-full bg-[#F5F0E6]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-3">
          <nav
            className="flex items-center gap-1.5 font-dm-sans text-xs sm:text-[13px] text-[#777168] overflow-x-auto scrollbar-none whitespace-nowrap"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="hover:text-[#171715] transition-colors">
              Home
            </Link>
            <span className="text-[#B5AFA4]">&gt;</span>
            <Link href="/products" className="hover:text-[#171715] transition-colors">
              Shop
            </Link>
            <span className="text-[#B5AFA4]">&gt;</span>
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#171715] transition-colors"
            >
              {product.category}
            </Link>
            <span className="text-[#B5AFA4]">&gt;</span>
            <span className="text-[#171715] font-medium truncate max-w-[220px] sm:max-w-none">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* 2. MAIN 3-COLUMN COMPOSITION (FOLLOWING THE REFERENCE LAYOUT) */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="grid lg:grid-cols-[1.25fr_1.1fr_1fr] xl:grid-cols-[1.3fr_1.15fr_1fr] gap-6 xl:gap-9 items-start">
          
          {/* COLUMN 1: PRODUCT IMAGE GALLERY WITH VERTICAL THUMBNAIL RAIL */}
          <div className="flex flex-col sm:flex-row gap-3.5 sm:gap-4.5 w-full">
            {/* Vertical Thumbnail Column */}
            {product.images.length > 1 && (
              <div className="order-2 sm:order-1 flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-x-visible pb-2 sm:pb-0 scrollbar-none shrink-0">
                {product.images.map((img, i) => {
                  const isSelected = activeImage === i;
                  return (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden bg-[#EAE4D9] transition-all cursor-pointer border-2 shrink-0 ${
                        isSelected
                          ? "border-[#C9FF00] ring-2 ring-[#C9FF00]/40 shadow-xs scale-102"
                          : "border-[#DED8CC] hover:border-[#171715]/40 opacity-75 hover:opacity-100"
                      }`}
                      aria-label={`View thumbnail ${i + 1}`}
                      aria-current={isSelected}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} view ${i + 1}`}
                        width={160}
                        height={160}
                        sizes="80px"
                        className="object-cover w-full h-full"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Stage Image Surface */}
            <div className="order-1 sm:order-2 flex-1 relative aspect-[4/4.5] sm:aspect-square w-full rounded-2xl overflow-hidden bg-[#EAE4D9] border border-[#DED8CC] shadow-[0_4px_24px_rgba(23,23,21,0.04)] group">
              <Image
                src={product.images[activeImage] ?? "/images/placeholder-product.jpg"}
                alt={product.name}
                width={1200}
                height={1200}
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 550px"
                className="object-contain p-4 sm:p-6 transition-all duration-300"
              />

              {/* Hand-Drawn Annotation: "YOUR IDEA HERE" with curved arrow */}
              <div className="absolute top-6 left-6 pointer-events-none select-none z-10 hidden sm:flex items-start gap-1 font-caveat text-xl sm:text-2xl text-[#171715] rotate-[-6deg]">
                <div className="flex flex-col items-center">
                  <span className="font-bold leading-tight drop-shadow-xs">YOUR IDEA HERE</span>
                  <svg
                    viewBox="0 0 42 36"
                    fill="none"
                    className="w-8 h-8 text-[#171715] mt-1 overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M 6 2 C 18 2, 28 10, 24 24 M 16 18 L 24 25 L 30 18"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              {/* Top-Right Heart Wishlist Floating Button */}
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
                className={`absolute top-3.5 right-3.5 w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-sm z-10 ${
                  isFavorite
                    ? "bg-red-50 text-red-500 border border-red-200"
                    : "bg-[#FBF7EF]/90 hover:bg-white text-[#171715] border border-[#DED8CC]"
                }`}
                aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart size={18} className={isFavorite ? "fill-red-500 text-red-500" : ""} />
              </button>

              {/* Bottom-Right Fullscreen / Zoom Button */}
              <button
                type="button"
                onClick={() => setIsFullscreenImageOpen(true)}
                className="absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-[#FBF7EF]/90 hover:bg-white text-[#171715] border border-[#DED8CC] flex items-center justify-center transition-all cursor-pointer shadow-sm z-10"
                aria-label="Expand image view"
              >
                <Maximize2 size={15} />
              </button>
            </div>
          </div>

          {/* COLUMN 2: PRODUCT INFORMATION & FEATURE CHIPS */}
          <div className="flex flex-col space-y-4 lg:pr-2">
            
            {/* Category Eyebrow */}
            <p className="font-dm-sans text-[11px] font-bold uppercase tracking-widest text-[#777168]">
              {product.category}
            </p>

            {/* Bold Oversized Display Title */}
            <h1 className="font-anton uppercase tracking-tight text-[#171715] leading-[0.95] text-3xl sm:text-4xl xl:text-[44px]">
              {product.name}
            </h1>

            {/* Price & Taxes Note */}
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-dm-sans text-3xl sm:text-[34px] font-black text-[#171715] tracking-tight">
                  {formatPrice(unitPrice)}
                </span>
                {product.originalPrice && product.originalPrice > unitPrice && (
                  <span className="font-dm-sans text-base text-[#777168] line-through font-medium">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>
              <p className="font-dm-sans text-xs text-[#777168] mt-0.5">
                Inclusive of all taxes {quantity > 1 && `\u00B7 Total: ${formatPrice(totalPrice)} for ${quantity} pcs`}
              </p>
            </div>

            {/* Rating Stars & Count */}
            <div className="flex items-center gap-1.5 text-xs font-dm-sans">
              <div className="flex text-[#171715] gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} className="fill-[#171715] text-[#171715]" />
                ))}
              </div>
              <span className="font-bold text-[#171715]">4.8</span>
              <span className="text-[#777168]">(124 verified reviews)</span>
            </div>

            {/* Short Editorial Description */}
            <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed max-w-lg">
              {cleanDescription || product.description}
            </p>

            {/* 4 Feature Icon Chips (Matching Reference) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              <div className="p-2.5 rounded-xl bg-[#FAF5EA] border border-[#DED8CC] flex flex-col items-center justify-center text-center">
                <Shirt size={18} className="text-[#171715] mb-1 stroke-[1.8]" />
                <span className="font-dm-sans text-[11px] font-bold text-[#171715] leading-tight">
                  {isApparel ? "100% Cotton" : "350 GSM Card"}
                </span>
                <span className="font-dm-sans text-[9.5px] text-[#777168]">
                  {isApparel ? "Bio-Wash" : "Heavy Stock"}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#FAF5EA] border border-[#DED8CC] flex flex-col items-center justify-center text-center">
                <Sparkles size={18} className="text-[#171715] mb-1 stroke-[1.8]" />
                <span className="font-dm-sans text-[11px] font-bold text-[#171715] leading-tight">
                  High Quality Print
                </span>
                <span className="font-dm-sans text-[9.5px] text-[#777168]">Studio Grade</span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#FAF5EA] border border-[#DED8CC] flex flex-col items-center justify-center text-center">
                <Feather size={18} className="text-[#171715] mb-1 stroke-[1.8]" />
                <span className="font-dm-sans text-[11px] font-bold text-[#171715] leading-tight">
                  Soft &amp; Comfortable
                </span>
                <span className="font-dm-sans text-[9.5px] text-[#777168]">All-Day Wear</span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#FAF5EA] border border-[#DED8CC] flex flex-col items-center justify-center text-center">
                <ShieldCheck size={18} className="text-[#171715] mb-1 stroke-[1.8]" />
                <span className="font-dm-sans text-[11px] font-bold text-[#171715] leading-tight">
                  Durable Finish
                </span>
                <span className="font-dm-sans text-[9.5px] text-[#777168]">Fade Proof</span>
              </div>
            </div>

            {/* Trust Strip (Pan-India, Easy Returns, Secure Payments) */}
            <div className="pt-3 border-t border-[#DED8CC] flex flex-wrap items-center justify-between gap-3 text-xs font-dm-sans">
              <div className="flex items-center gap-1.5">
                <Truck size={15} className="text-[#171715] shrink-0" />
                <div>
                  <p className="font-bold text-[#171715] leading-tight text-[11.5px]">Pan India Delivery</p>
                  <p className="text-[10px] text-[#777168]">3–7 working days</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <RotateCcw size={15} className="text-[#171715] shrink-0" />
                <div>
                  <p className="font-bold text-[#171715] leading-tight text-[11.5px]">Quality Guarantee</p>
                  <p className="text-[10px] text-[#777168]">Free reprint for defects</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-[#171715] shrink-0" />
                <div>
                  <p className="font-bold text-[#171715] leading-tight text-[11.5px]">Secure Payments</p>
                  <p className="text-[10px] text-[#777168]">Razorpay secured</p>
                </div>
              </div>
            </div>

          </div>

          {/* COLUMN 3: STANDALONE CONFIGURATION & PURCHASE PANEL (CARD) */}
          <div
            ref={purchaseSectionRef}
            className="p-5 sm:p-6 rounded-3xl bg-[#FBF7EF] border border-[#DED8CC] shadow-[0_4px_24px_rgba(23,23,21,0.03)] space-y-4.5"
          >
            {/* GROUP 1: COLOUR SELECTION */}
            {isApparel ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between font-dm-sans text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#171715]">COLOUR</span>
                  <span className="text-[#777168] font-medium">{selectedColor}</span>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {APPAREL_COLORS.map((col) => {
                    const isSelected = selectedColor === col.name;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => setSelectedColor(col.name)}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-transform cursor-pointer relative ${
                          isSelected ? "ring-2 ring-[#C9FF00] ring-offset-2 scale-110" : "hover:scale-105"
                        }`}
                        style={{
                          backgroundColor: col.hex,
                          border: col.border ? `1px solid ${col.border}` : "none",
                        }}
                        aria-label={`Select ${col.name} color`}
                      />
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* GROUP 2: SIZE SELECTION */}
            {isApparel ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between font-dm-sans text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#171715]">SIZE</span>
                  <button
                    type="button"
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-[#777168] hover:text-[#171715] underline cursor-pointer text-[11px]"
                  >
                    Size Guide
                  </button>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {APPAREL_SIZES.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`h-9 rounded-xl font-dm-sans text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#171715] text-[#FBF7EF] shadow-2xs"
                            : "bg-[#FAF5EA] hover:bg-[#ECE4D6] text-[#171715] border border-[#DED8CC]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* GROUP 3: PRINT TYPE OR PRODUCT OPTIONS */}
            {isApparel ? (
              <div className="space-y-2">
                <span className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715] block">
                  PRINT TYPE
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {PRINT_TYPES.map((pt) => {
                    const isSelected = selectedPrintType === pt;
                    return (
                      <button
                        key={pt}
                        type="button"
                        onClick={() => setSelectedPrintType(pt)}
                        className={`h-9 rounded-xl font-dm-sans text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#171715] text-[#FBF7EF] shadow-2xs"
                            : "bg-[#FAF5EA] hover:bg-[#ECE4D6] text-[#171715] border border-[#DED8CC]"
                        }`}
                      >
                        {pt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : product.options && product.options.length > 0 ? (
              // Non-Apparel Product Options as segmented controls
              <div className="space-y-3">
                {product.options
                  .filter((o) => o.type === "select" && o.key !== "bannerDimensions")
                  .map((opt) => (
                    <div key={opt.key} className="space-y-1.5">
                      <span className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715] block">
                        {opt.name}
                      </span>
                      <div className="flex gap-2 flex-wrap">
                        {opt.choices?.map((c) => {
                          const isSelected = (options[opt.key] || opt.defaultValue) === c.value;
                          return (
                            <button
                              key={c.value}
                              type="button"
                              onClick={() => setOption(opt.key, c.value)}
                              className={`h-9 px-3 rounded-xl font-dm-sans text-xs font-bold transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-[#171715] text-[#FBF7EF] shadow-2xs"
                                  : "bg-[#FAF5EA] hover:bg-[#ECE4D6] text-[#171715] border border-[#DED8CC]"
                              }`}
                            >
                              {c.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>
            ) : null}

            {/* GROUP 4: QUANTITY STEPPER */}
            <div className="space-y-2">
              <span className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715] block">
                QUANTITY
              </span>
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl bg-[#FAF5EA] border border-[#DED8CC] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      const newQty = quantity - 1;
                      if (newQty >= product.moq) {
                        setQuantity(newQty);
                      } else {
                        toast.error(`Minimum order quantity is ${product.moq}`);
                      }
                    }}
                    disabled={quantity <= product.moq}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#171715] hover:bg-[#ECE4D6] disabled:opacity-30 disabled:cursor-not-allowed font-bold cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    &minus;
                  </button>
                  <span className="w-10 text-center font-mono font-bold text-sm text-[#171715]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#171715] hover:bg-[#ECE4D6] font-bold cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    &#43;
                  </button>
                </div>

                <span className="font-dm-sans text-xs text-[#777168]">
                  {product.moq > 1 ? `MOQ: ${product.moq} pcs` : "In stock"}
                </span>
              </div>
            </div>

            {/* GROUP 5: PRIMARY AND SECONDARY CTA BUTTONS (PILL STYLE) */}
            <div className="space-y-2.5 pt-2">
              {/* Primary Electric Lime Add to Cart Pill Button */}
              <button
                type="button"
                onClick={handleDirectAddToCart}
                className="w-full h-12 sm:h-13 rounded-full bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-sm sm:text-base border border-[#171715]/10 shadow-[0_4px_16px_rgba(201,255,0,0.35)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
              >
                <span>Add to Cart</span>
                <ArrowRight size={16} className="stroke-[2.5]" />
              </button>

              {/* Secondary Customize Design Pill Button */}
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
                className="w-full h-12 rounded-full bg-[#FBF7EF] hover:bg-[#FAF5EA] text-[#171715] font-dm-sans font-bold text-xs sm:text-sm border border-[#DED8CC] hover:border-[#171715] transition-colors cursor-pointer flex items-center justify-center gap-2 active:scale-98"
              >
                <Edit3 size={15} />
                <span>Customize Design</span>
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* 3. LOWER SECTION (TABS & SPLIT EDITORIAL MACRO PHOTO + RELATED PRODUCTS) */}
      <section className="w-full border-t border-[#DED8CC] bg-[#F5F0E6] pt-8 sm:pt-12 pb-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* TAB ROW WITH "MAKE IT YOURS" HANDWRITTEN CALLOUT */}
          <div className="flex items-center justify-between border-b border-[#DED8CC] pb-3 mb-8">
            <div className="flex items-center gap-6 sm:gap-10 overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer ${
                  activeTab === "details" ? "text-[#171715]" : "text-[#777168] hover:text-[#171715]"
                }`}
              >
                <span>Product Details</span>
                {activeTab === "details" && (
                  <span className="absolute bottom-[-13px] inset-x-0 h-1 bg-[#C9FF00] rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("shipping")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer ${
                  activeTab === "shipping" ? "text-[#171715]" : "text-[#777168] hover:text-[#171715]"
                }`}
              >
                <span>Shipping &amp; Returns</span>
                {activeTab === "shipping" && (
                  <span className="absolute bottom-[-13px] inset-x-0 h-1 bg-[#C9FF00] rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("care")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer ${
                  activeTab === "care" ? "text-[#171715]" : "text-[#777168] hover:text-[#171715]"
                }`}
              >
                <span>Care Instructions</span>
                {activeTab === "care" && (
                  <span className="absolute bottom-[-13px] inset-x-0 h-1 bg-[#C9FF00] rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("reviews")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer ${
                  activeTab === "reviews" ? "text-[#171715]" : "text-[#777168] hover:text-[#171715]"
                }`}
              >
                <span>Reviews</span>
                {activeTab === "reviews" && (
                  <span className="absolute bottom-[-13px] inset-x-0 h-1 bg-[#C9FF00] rounded-full" />
                )}
              </button>
            </div>

            {/* Handwritten studio tag on right */}
            <div className="font-caveat text-xl sm:text-2xl text-[#171715] font-bold rotate-[-3deg] hidden sm:flex items-center gap-1 select-none">
              <span>MAKE IT YOURS</span>
              <span className="text-[#C9FF00]">&bull;</span>
              <span className="text-sm">&#9889;</span>
            </div>
          </div>

          {/* LOWER TWO-COLUMN SPLIT: (DETAILS + MACRO PHOTO) ON LEFT, (YOU MAY ALSO LIKE) ON RIGHT */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* LEFT AREA: TAB DETAILS + EDITORIAL MACRO PHOTO (7 COLS) */}
            <div className="lg:col-span-7 space-y-6">
              {activeTab === "details" && (
                <div className="space-y-4">
                  <h3 className="font-anton uppercase text-xl sm:text-2xl text-[#171715]">
                    Product Details
                  </h3>
                  <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed">
                    {cleanDescription || product.description}
                  </p>

                  {/* Bulleted Specs */}
                  <ul className="space-y-2 pt-2 font-dm-sans text-xs sm:text-sm text-[#4A4843]">
                    {specLines.length > 0 ? (
                      specLines.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#171715] mt-1.5 shrink-0" />
                          <span>
                            <strong className="text-[#171715]">{s.label}:</strong> {s.value}
                          </span>
                        </li>
                      ))
                    ) : (
                      <>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#171715] mt-1.5 shrink-0" />
                          <span>
                            <strong className="text-[#171715]">Material:</strong> 100% Bio-Wash Premium Cotton
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#171715] mt-1.5 shrink-0" />
                          <span>
                            <strong className="text-[#171715]">Fit:</strong> Unisex Modern Studio Fit
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#171715] mt-1.5 shrink-0" />
                          <span>
                            <strong className="text-[#171715]">Print:</strong> High-Resolution Long Lasting Screen &amp; Direct-to-Film
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#171715] mt-1.5 shrink-0" />
                          <span>
                            <strong className="text-[#171715]">Available Sizes:</strong> S, M, L, XL, XXL
                          </span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              )}

              {activeTab === "shipping" && (
                <div className="space-y-3 font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed">
                  <h3 className="font-anton uppercase text-xl text-[#171715]">
                    Fulfilment &amp; Delivery
                  </h3>
                  <p>
                    Orders are processed and calibrated in 1 to 2 business days. Express Same-Day delivery is available in Bengaluru for orders placed before 1:00 PM.
                  </p>
                  <p>
                    All shipments are tracked milestone-by-milestone via Blue Dart, DTDC, and India Post.
                  </p>
                </div>
              )}

              {activeTab === "care" && (
                <div className="space-y-3 font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed">
                  <h3 className="font-anton uppercase text-xl text-[#171715]">
                    Care &amp; Handling Instructions
                  </h3>
                  <ul className="list-disc list-inside space-y-1.5">
                    <li>Machine wash cold with similar colors inside out.</li>
                    <li>Do not iron directly over the print or embroidery.</li>
                    <li>Tumble dry low or hang dry in shade for longest fabric life.</li>
                  </ul>
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="space-y-3 font-dm-sans text-xs sm:text-sm text-[#4A4843]">
                  <h3 className="font-anton uppercase text-xl text-[#171715]">
                    Verified Studio Reviews
                  </h3>
                  <p className="text-[#777168]">
                    Rating: 4.8 / 5.0 based on 124 customer reviews across India.
                  </p>
                </div>
              )}

              {/* EDITORIAL MACRO PHOTO WITH TAPE & ARROW (MATCHING REFERENCE) */}
              <div className="relative mt-8 max-w-md rounded-2xl overflow-hidden bg-[#EAE4D9] border border-[#DED8CC] p-3 shadow-md rotate-[-1.5deg]">
                {/* Lime Tape Sticker */}
                <div className="absolute -top-3 left-6 w-16 h-7 bg-[#C9FF00] opacity-90 rotate-[-8deg] shadow-xs pointer-events-none z-10" />

                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#ECE4D6]">
                  <Image
                    src={product.images[1] || product.images[0]}
                    alt={`${product.name} detail`}
                    width={640}
                    height={400}
                    sizes="450px"
                    className="object-cover"
                  />
                </div>

                {/* Handwritten Note with arrow */}
                <div className="absolute bottom-4 right-5 flex items-center gap-1 font-caveat text-lg text-[#171715] font-bold bg-[#FBF7EF]/90 px-3 py-1 rounded-lg border border-[#DED8CC] shadow-xs">
                  <span>&#10555;</span>
                  <span>PREMIUM QUALITY</span>
                </div>
              </div>
            </div>

            {/* RIGHT AREA: "YOU MAY ALSO LIKE" RELATED PRODUCTS (5 COLS) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-anton uppercase text-xl sm:text-2xl text-[#171715]">
                  You May Also Like
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRelatedIndex((prev) => Math.max(0, prev - 1))}
                    disabled={relatedIndex === 0}
                    className="w-7 h-7 rounded-full bg-[#FAF5EA] hover:bg-[#ECE4D6] disabled:opacity-30 disabled:cursor-not-allowed border border-[#DED8CC] flex items-center justify-center text-[#171715] cursor-pointer"
                    aria-label="Previous products"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setRelatedIndex((prev) =>
                        Math.min(relatedProducts.length - 3, prev + 1)
                      )
                    }
                    disabled={relatedIndex >= relatedProducts.length - 3}
                    className="w-7 h-7 rounded-full bg-[#FAF5EA] hover:bg-[#ECE4D6] disabled:opacity-30 disabled:cursor-not-allowed border border-[#DED8CC] flex items-center justify-center text-[#171715] cursor-pointer"
                    aria-label="Next products"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              {/* 3 Related Cards in a Row */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {relatedProducts
                  .slice(relatedIndex, relatedIndex + 3)
                  .map((rel) => {
                    const isRelFav = hasItem(rel.id);
                    return (
                      <Link
                        key={rel.id}
                        href={`/products/${rel.slug || rel.id}`}
                        className="group flex flex-col rounded-2xl bg-[#FBF7EF] border border-[#DED8CC] p-2 hover:border-[#171715]/40 transition-all shadow-2xs"
                      >
                        <div className="relative aspect-square w-full rounded-xl bg-[#EAE4D9] overflow-hidden mb-2">
                          <Image
                            src={rel.images[0] ?? "/images/placeholder-product.jpg"}
                            alt={rel.name}
                            width={640}
                            height={640}
                            sizes="140px"
                            className="object-cover group-hover:scale-104 transition-transform duration-300"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleItem(rel.id);
                            }}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#FBF7EF]/90 flex items-center justify-center text-[#171715] shadow-xs"
                            aria-label="Toggle wishlist"
                          >
                            <Heart
                              size={12}
                              className={isRelFav ? "fill-red-500 text-red-500" : ""}
                            />
                          </button>
                        </div>
                        <h4 className="font-dm-sans text-[11px] font-bold text-[#171715] line-clamp-1 leading-tight">
                          {rel.name}
                        </h4>
                        <p className="font-dm-sans text-xs font-black text-[#171715] mt-0.5">
                          {formatPrice(rel.basePrice)}
                        </p>
                      </Link>
                    );
                  })}
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 4. STICKY MOBILE PURCHASE BAR */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FBF7EF]/95 backdrop-blur-md border-t border-[#DED8CC] p-3 shadow-lg"
          >
            <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
              <div className="min-w-0">
                <p className="font-dm-sans text-xs font-bold text-[#171715] truncate">
                  {quantity} &times; {product.name}
                </p>
                <p className="font-dm-sans text-sm font-black text-[#171715]">
                  {formatPrice(totalPrice)}
                </p>
              </div>

              <button
                type="button"
                onClick={handleDirectAddToCart}
                className="h-10 px-5 rounded-full bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-xs border border-[#171715]/10 shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-97 shrink-0"
              >
                <span>Add to Cart</span>
                <ArrowRight size={13} className="stroke-[2.5]" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. CUSTOMIZE & ARTWORK UPLOAD WIZARD MODAL */}
      {showWizard && (
        <QuoteSubmissionForm
          productId={product.id}
          productName={product.name}
          onClose={() => setShowWizard(false)}
        />
      )}

      {/* 6. SIZE GUIDE MODAL */}
      {isSizeGuideOpen && (
        <div
          onClick={() => setIsSizeGuideOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171715]/75 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FBF7EF] border border-[#DED8CC] rounded-3xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DED8CC] pb-3">
              <h3 className="font-anton uppercase text-xl text-[#171715]">
                Apparel Size Chart (Inches)
              </h3>
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(false)}
                className="w-8 h-8 rounded-full bg-[#ECE4D6] flex items-center justify-center text-[#171715]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="rounded-xl border border-[#DED8CC] overflow-hidden font-dm-sans text-xs">
              <div className="grid grid-cols-4 bg-[#ECE4D6] p-2.5 font-bold text-[#171715]">
                <span>Size</span>
                <span>Chest</span>
                <span>Length</span>
                <span>Sleeve</span>
              </div>
              <div className="divide-y divide-[#DED8CC] text-[#4A4843]">
                <div className="grid grid-cols-4 p-2.5">
                  <span className="font-bold text-[#171715]">S</span>
                  <span>38&quot;</span>
                  <span>26&quot;</span>
                  <span>8&quot;</span>
                </div>
                <div className="grid grid-cols-4 p-2.5">
                  <span className="font-bold text-[#171715]">M</span>
                  <span>40&quot;</span>
                  <span>27&quot;</span>
                  <span>8.5&quot;</span>
                </div>
                <div className="grid grid-cols-4 p-2.5 bg-[#C9FF00]/15 font-bold text-[#171715]">
                  <span>L</span>
                  <span>42&quot;</span>
                  <span>28&quot;</span>
                  <span>9&quot;</span>
                </div>
                <div className="grid grid-cols-4 p-2.5">
                  <span className="font-bold text-[#171715]">XL</span>
                  <span>44&quot;</span>
                  <span>29&quot;</span>
                  <span>9.5&quot;</span>
                </div>
                <div className="grid grid-cols-4 p-2.5">
                  <span className="font-bold text-[#171715]">XXL</span>
                  <span>46&quot;</span>
                  <span>30&quot;</span>
                  <span>10&quot;</span>
                </div>
              </div>
            </div>
            <p className="font-dm-sans text-[11px] text-[#777168]">
              Measurements may vary by &plusmn;0.5 inches due to commercial pre-shrinkage.
            </p>
          </div>
        </div>
      )}

      {/* 7. FULLSCREEN IMAGE VIEWER MODAL */}
      {isFullscreenImageOpen && (
        <div
          onClick={() => setIsFullscreenImageOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171715]/90 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full aspect-square rounded-3xl overflow-hidden bg-[#EAE4D9] p-6 flex items-center justify-center"
          >
            <button
              type="button"
              onClick={() => setIsFullscreenImageOpen(false)}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#171715] text-[#FBF7EF] flex items-center justify-center cursor-pointer shadow-md"
            >
              <X size={18} />
            </button>
            <Image
              src={product.images[activeImage] ?? "/images/placeholder-product.jpg"}
              alt={product.name}
              width={1600}
              height={1600}
              className="object-contain p-8"
            />
          </div>
        </div>
      )}
    </div>
  );
}
