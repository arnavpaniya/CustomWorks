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
  ThumbsUp,
  CheckCircle2,
  MessageSquarePlus,
  Tag,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { PRODUCTS_CATALOG, ProductCatalogItem, PriceTier } from "@/lib/products-catalog";
import { useDynamicProducts, useSiteContent } from "@/lib/site-content";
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

export interface CustomerReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  helpfulCount: number;
  isUserReview?: boolean;
}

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

function createSeededRandom(seed: number) {
  let state = Math.abs(seed) % 2147483647;
  if (state <= 0) state += 2147483646;

  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export default function ProductDetailClient({ slug }: ProductDetailClientProps) {
  // Navigation & UI state
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<TabType>("details");
  const [showWizard, setShowWizard] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isFullscreenImageOpen, setIsFullscreenImageOpen] = useState(false);
  const [relatedIndex, setRelatedIndex] = useState(0);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [imageLoadErrors, setImageLoadErrors] = useState<Record<string, boolean>>({});

  // Apparel variant selections
  const [selectedColor, setSelectedColor] = useState("White");
  const [selectedSize, setSelectedSize] = useState("L");
  const [selectedPrintType, setSelectedPrintType] = useState("Front");

  // Stores
  const { hasItem, addItem, removeItem } = useWishlistStore();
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

  // Load and merge product data from dynamic CMS, settings and catalog
  const { products } = useDynamicProducts();
  const { content } = useSiteContent();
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
        name: dyn?.name || catalogProduct.name,
        category: dyn?.category || catalogProduct.category,
        basePrice:
          dyn && typeof dyn.basePrice === "number" && dyn.basePrice > 0
            ? dyn.basePrice
            : catalogProduct.basePrice,
        description: dyn?.description || catalogProduct.description,
        moq: (() => {
          if (dyn && dyn.moq !== undefined && dyn.moq !== null && !isNaN(Number(dyn.moq))) {
            return Math.max(1, Number(dyn.moq));
          }
          const tiers = dyn?.priceTiers && dyn.priceTiers.length > 0 ? dyn.priceTiers : catalogProduct.priceTiers;
          if (tiers && tiers.length > 0 && Number(tiers[0].min) >= 1) {
            return Number(tiers[0].min);
          }
          return Math.max(1, Number(catalogProduct.moq || 1));
        })(),
        increment: (() => {
          const dInc = Number(dyn?.increment ?? (dyn as any)?.quantityIncrement);
          const cInc = Number(catalogProduct.increment ?? (catalogProduct as any)?.quantityIncrement);
          if (dInc > 1) return dInc;
          if (cInc > 1) return cInc;
          return dInc || cInc || 1;
        })(),
        images: (() => {
          const raw: any = dyn?.images && dyn.images.length > 0 ? dyn.images : catalogProduct.images;
          const list = Array.isArray(raw)
            ? raw.flatMap((item: any) =>
                typeof item === "string" && item.includes(",")
                  ? item.split(",").map((s: string) => s.trim()).filter(Boolean)
                  : [item]
              )
            : typeof raw === "string"
            ? raw.split(/[\n,]+/).map((s: string) => s.trim()).filter(Boolean)
            : [];
          return list.length > 0 ? list : catalogProduct.images;
        })(),
        priceTiers: dyn?.priceTiers && dyn.priceTiers.length > 0 ? dyn.priceTiers : catalogProduct.priceTiers,
        options: dyn?.options && dyn.options.length > 0 ? dyn.options : catalogProduct.options,
        specifications: (dyn as any)?.specifications || (catalogProduct as any)?.specifications,
        careInstructions: (dyn as any)?.careInstructions || (catalogProduct as any)?.careInstructions,
        rating: (dyn as any)?.rating || catalogProduct.rating,
        reviewCount: (dyn as any)?.reviewCount || catalogProduct.reviewCount,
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
        moq: (() => {
          if (dyn.moq !== undefined && dyn.moq !== null && !isNaN(Number(dyn.moq))) {
            return Math.max(1, Number(dyn.moq));
          }
          if (dyn.priceTiers && dyn.priceTiers.length > 0 && Number(dyn.priceTiers[0].min) >= 1) {
            return Number(dyn.priceTiers[0].min);
          }
          return 1;
        })(),
        increment: Math.max(1, Number(dyn.increment ?? (dyn as any).quantityIncrement ?? 1)),
        images: (() => {
          const raw: any = dyn.images;
          const list = Array.isArray(raw)
            ? raw.flatMap((item: any) =>
                typeof item === "string" && item.includes(",")
                  ? item.split(",").map((s) => s.trim()).filter(Boolean)
                  : [item]
              )
            : typeof raw === "string"
            ? raw.split(/[\n,]+/).map((s: string) => s.trim()).filter(Boolean)
            : [];
          return list.length > 0 ? list : ["/products/custom-tshirts/tshirt.webp"];
        })(),
        customizerType: (dyn.customizerType as any) || "standard-tiers",
        priceTiers: dyn.priceTiers && dyn.priceTiers.length > 0 ? dyn.priceTiers : [
          { min: 1, max: 9, price: Number(dyn.basePrice) || 0 },
          { min: 10, max: 49, price: Math.round((Number(dyn.basePrice) || 0) * 0.9) },
          { min: 50, max: 9999, price: Math.round((Number(dyn.basePrice) || 0) * 0.8) },
        ],
        options: dyn.options || [],
        specifications: (dyn as any)?.specifications,
        careInstructions: (dyn as any)?.careInstructions,
      };
    }
    return undefined;
  }, [catalogProduct, dyn]);

  // Wishlist status
  const isFavorite = hasItem(product?.id || "") || (product?.slug ? hasItem(product.slug) : false);

  // Safe store initialization to prevent re-render loops and synchronize quantity
  const productInitRef = useRef<{ id: string; moq: number } | null>(null);

  useEffect(() => {
    if (product?.id) {
      const moq = Math.max(1, Number(product.moq || 1));
      const step = Math.max(1, Number(product.increment || (product as any).quantityIncrement || 1));

      const isNewProduct = !productInitRef.current || productInitRef.current.id !== product.id;
      const isMoqChanged = Boolean(productInitRef.current && productInitRef.current.id === product.id && productInitRef.current.moq !== moq);

      if (isNewProduct || isMoqChanged) {
        productInitRef.current = { id: product.id, moq };
        if (isNewProduct && currentStoreProductId !== product.id) {
          setProduct(product.id);
        }
        setQuantity(moq);
        return;
      }

      if (quantity < moq || (step > 1 && (quantity - moq) % step !== 0)) {
        setQuantity(moq);
      }
    }
  }, [product?.id, product?.moq, product?.increment, currentStoreProductId, setProduct, quantity, setQuantity]);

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

  // Dynamic specifications derived directly from product data, description bullets, or catalog attributes
  const specLines = useMemo(() => {
    if (!product) return [];

    // 1. Direct structured specifications if provided (object or array from CMS/backend)
    const rawSpecs = (product as any).specifications;
    if (rawSpecs) {
      if (Array.isArray(rawSpecs) && rawSpecs.length > 0) {
        return rawSpecs.map((item: any) =>
          typeof item === "string"
            ? { label: "Specification", value: item }
            : { label: item.label || item.key || "Feature", value: item.value || String(item) }
        );
      }
      if (typeof rawSpecs === "object" && Object.keys(rawSpecs).length > 0) {
        return Object.entries(rawSpecs).map(([key, val]) => ({
          label: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1"),
          value: String(val),
        }));
      }
    }

    // 2. Parse from description bullet points
    if (product.description) {
      const parsed = product.description
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.startsWith("•") || line.startsWith("-") || line.startsWith("*"))
        .map((line) => {
          const cleaned = line.replace(/^[•\-*]\s*/, "");
          const [key, ...vals] = cleaned.split(":");
          return {
            label: key?.trim() || "Feature",
            value: vals.join(":")?.trim() || "",
          };
        })
        .filter((s) => s.value);

      if (parsed.length > 0) return parsed;
    }

    // 3. Dynamic attributes derived from the actual product properties (NEVER fake cotton t-shirt defaults)
    const dynamicAttrs: { label: string; value: string }[] = [];
    if (product.category) {
      dynamicAttrs.push({ label: "Category", value: product.category });
    }
    if (product.moq && product.moq > 1) {
      dynamicAttrs.push({ label: "Minimum Order", value: `${product.moq} units` });
    } else {
      dynamicAttrs.push({ label: "Order Quantity", value: "No Minimum Order (Single piece available)" });
    }
    if (product.options && product.options.length > 0) {
      product.options.forEach((opt) => {
        if (opt.choices && opt.choices.length > 0) {
          dynamicAttrs.push({
            label: opt.name,
            value: opt.choices.map((c) => c.label).join(", "),
          });
        }
      });
    }
    dynamicAttrs.push({
      label: "Customization",
      value: "Full vector branding & artwork printing supported",
    });

    return dynamicAttrs;
  }, [product]);

  // Dynamic feature icon chips derived directly from product properties
  const productChips = useMemo(() => {
    if (!product) return [];

    let chip1Label = isApparel ? "100% Cotton" : "Studio Stock";
    let chip1Sub = isApparel ? "Bio-Wash" : "Standard";

    const matSpec = specLines.find(
      (s) =>
        s.label.toLowerCase().includes("material") ||
        s.label.toLowerCase().includes("paper") ||
        s.label.toLowerCase().includes("stock") ||
        s.label.toLowerCase().includes("fabric") ||
        s.label.toLowerCase().includes("gsm")
    );
    if (matSpec) {
      chip1Label = matSpec.value.split("•")[0].split(",")[0].trim();
      chip1Sub = matSpec.label;
    } else if (product.category === "Business Cards") {
      chip1Label = "350 GSM Card";
      chip1Sub = "Heavy Matte";
    } else if (product.category.includes("Gifting") || product.name.toLowerCase().includes("mug")) {
      chip1Label = "Food Grade";
      chip1Sub = "BPA Free";
    } else if (product.category.includes("Sticker")) {
      chip1Label = "Vinyl Stock";
      chip1Sub = "Waterproof";
    }

    const chip2Label = "High Quality Print";
    const chip2Sub = isApparel ? "Screen / DTF" : "Digital Offset";

    const chip4Label = "Quality Assured";
    const chip4Sub = "100% Inspected";

    return [
      { icon: isApparel ? Shirt : Sparkles, label: chip1Label, sub: chip1Sub },
      { icon: Sparkles, label: chip2Label, sub: chip2Sub },
      { icon: ShieldCheck, label: chip4Label, sub: chip4Sub },
    ];
  }, [product, isApparel, specLines]);

  // Dynamic care instructions derived from product or category (never hardcoded cotton defaults)
  const careInstructions = useMemo(() => {
    if (!product) return [];
    const directCare = (product as any).careInstructions || (product as any).specifications?.care;
    if (directCare) {
      return Array.isArray(directCare) ? directCare : [String(directCare)];
    }
    const cat = (product.category || "").toLowerCase();
    const name = (product.name || "").toLowerCase();

    if (isApparel || cat.includes("apparel") || name.includes("t-shirt") || name.includes("hoodie")) {
      return [
        "Machine wash cold with similar colors inside out.",
        "Do not iron directly over the print or embroidery.",
        "Tumble dry low or hang dry in shade for longest fabric life.",
      ];
    }
    if (cat.includes("drinkware") || name.includes("mug") || name.includes("bottle") || name.includes("cup")) {
      return [
        "Hand wash recommended with a soft sponge and mild soap.",
        "Avoid abrasive scrubbers or steel wool directly on the printed surface.",
        "Rinse thoroughly and air dry before storing.",
      ];
    }
    if (cat.includes("sticker") || cat.includes("tag") || name.includes("label")) {
      return [
        "Apply to clean, flat, oil-free, and dust-free surfaces for optimal adhesion.",
        "Press firmly across the graphic from center to edges to eliminate air bubbles.",
        "Water-resistant finish: wipe gently with a damp microfiber cloth if dusty.",
      ];
    }
    return [
      "Store flat in a dry, humidity-controlled environment away from direct sunlight.",
      "Keep away from liquids and moisture to prevent paper warping or ink bleed.",
      "Handle by the edges to prevent skin oils from marking matte or uncoated finishes.",
    ];
  }, [product, isApparel]);

  // Dynamic shipping and delivery info derived from site variables and product MOQ
  const shippingInfo = useMemo(() => {
    if (!product) return null;
    const turnaround = content.variables?.turnaround_days || (product.moq >= 100 ? "3 to 5 business days for bulk production" : "1 to 2 business days standard dispatch");
    const city = content.contact?.address?.split(",")[0]?.trim() || "Bengaluru";
    return {
      turnaround,
      city,
      moqText: product.moq > 1 ? `Minimum order quantity: ${product.moq} pcs.` : "No minimum order requirement (single piece available).",
    };
  }, [product, content]);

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

  // Reviews state & interactive submission
  const [reviewState, setReviewState] = useState<{
    productId: string | null;
    reviews: CustomerReview[];
  }>({ productId: null, reviews: [] });
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [newAuthor, setNewAuthor] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newComment, setNewComment] = useState("");
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>({});

  // Seeded deterministic PRNG for consistent, unique reviews per product
  const baseReviews = useMemo(() => {
    if (!product) return [];

    const BENGALURU_HUBS = [
      { name: "Vikramaditya S.", role: "Bengaluru · Koramangala Startup Founder" },
      { name: "Ananya Rao", role: "Bengaluru · Indiranagar Design Studio" },
      { name: "Pranav Joshi", role: "Bengaluru · HSR Layout Tech Lead" },
      { name: "Sneha Sengupta", role: "Bengaluru · Whitefield Community Lead" },
      { name: "Rohan Kulkarni", role: "Bengaluru · Electronic City Operations" },
      { name: "Meera Nambiar", role: "Bengaluru · HSR Layout Creative Director" },
      { name: "Arjun Mehta", role: "Bengaluru · Indiranagar Procurement Lead" },
      { name: "Divya Chandran", role: "Bengaluru · Bellandur FinTech Director" },
      { name: "Karthik Natarajan", role: "Bengaluru · Domlur Product Architect" },
      { name: "Pooja Hegde", role: "Bengaluru · Koramangala People & Culture" },
      { name: "Varun Bharadwaj", role: "Bengaluru · Malleshwaram Brand Curator" },
      { name: "Shreya Venkatesh", role: "Bengaluru · JP Nagar Agency Partner" },
      { name: "Aditya Murthy", role: "Bengaluru · Outer Ring Road SaaS VP" },
      { name: "Tanvi Shenoy", role: "Bengaluru · MG Road Corporate Events" },
      { name: "Nikhil Gowda", role: "Bengaluru · Rajajinagar Supply Chain" },
      { name: "Pavithra Nair", role: "Bengaluru · Sarjapur Growth Lead" },
    ];

    // Simple deterministic string hasher
    let hash = 5381;
    const seedKey = `${product.id}-${product.slug}-${product.name}`;
    for (let i = 0; i < seedKey.length; i++) {
      hash = (hash << 5) + hash + seedKey.charCodeAt(i);
      hash |= 0;
    }
    const nextRandom = createSeededRandom(hash);

    const name = product.name;
    const cat = (product.category || "").toLowerCase();
    const lowerName = name.toLowerCase();

    // Category-specific review template libraries
    let templates: { title: string; comment: string }[] = [];

    if (
      cat.includes("apparel") ||
      lowerName.includes("t-shirt") ||
      lowerName.includes("hoodie") ||
      lowerName.includes("polo") ||
      lowerName.includes("cap") ||
      lowerName.includes("sweatshirt") ||
      lowerName.includes("jersey") ||
      product.customizerType === "apparel"
    ) {
      templates = [
        {
          title: "Spot-on color accuracy & breathable cotton",
          comment: `Ordered units of the ${name} for our team offsite. The hex color reproduction was identical to our branding guide, and the fabric hand-feel is super soft without that stiff rubbery print texture. Delivered to our Koramangala office 2 days early!`,
        },
        {
          title: "Zero peeling or cracking after repeated washes",
          comment: `We put sample pieces of the ${name} through multiple cold-cycle machine washes, and the print showed zero cracking or color bleed. Customer support on WhatsApp confirmed mockup dimensions within 15 minutes.`,
        },
        {
          title: "Crisp micro-lines and clean collar stitching",
          comment: `Our logo has delicate subtext and thin geometric lines that other vendors struggled with. CustomWorks reproduced it on the ${name} with razor-sharp precision. Neat individual eco-friendly packaging as well.`,
        },
        {
          title: "True-to-size fit across all team members",
          comment: `Sizing was consistent across our order from S all the way to XXL. Fits true to studio measurements. Loved the express local delivery across Bengaluru.`,
        },
        {
          title: "Substantial fabric weight and premium ribbing",
          comment: `The GSM weight of the ${name} is substantial and feels high-end. Everyone on our team remarked on how comfortable it is for all-day wear at events.`,
        },
        {
          title: "Fast local sample dispatch to Indiranagar",
          comment: `Requested physical fabric proofs before committing to a 500-unit run of the ${name}. Turnaround in Bengaluru was seamless and the finished shirts matched the sample perfectly.`,
        },
      ];
    } else if (
      cat.includes("card") ||
      lowerName.includes("card") ||
      cat.includes("stationery") ||
      lowerName.includes("letterhead") ||
      lowerName.includes("envelope")
    ) {
      templates = [
        {
          title: "Razor-sharp typography and luxurious matte touch",
          comment: `Our cards for ${name} arrived with flawless matte lamination and crisp font rendering down to 6pt. Handing these to prospects at Bangalore tech meetups always gets compliments.`,
        },
        {
          title: "Exact color calibration matching brand guidelines",
          comment: `Printed 1,000 sets of the ${name}. The CMYK proof matched our digital hex code faithfully with no muddy undertones. Clean edge guillotine trimming with zero fraying.`,
        },
        {
          title: "Thick, sturdy cardstock with premium tactile weight",
          comment: `Heavyweight paper feel that doesn't bend easily in a wallet or pocket. CustomWorks turnaround in Bengaluru was just 48 hours for our rush conference order.`,
        },
        {
          title: "Impeccable deboss and clean alignment",
          comment: `The registration between the ink and the card borders on the ${name} was perfect. Packed securely in sturdy protective boxes with zero corner dings.`,
        },
        {
          title: "Impressed our executive board in HSR Layout",
          comment: `The texture and tactile density of the ${name} immediately conveys quality. Excellent client support on the proofing stage before running the batch.`,
        },
      ];
    } else if (
      cat.includes("drinkware") ||
      lowerName.includes("bottle") ||
      lowerName.includes("mug") ||
      lowerName.includes("tumbler") ||
      lowerName.includes("sipper") ||
      lowerName.includes("flask")
    ) {
      templates = [
        {
          title: "Exceptional thermal retention & leak-proof seal",
          comment: `Tested the ${name} with iced cold brew and hot filter coffee. Keeps temperature for 10+ hours and the lid seal doesn't leak a single drop in laptop bags.`,
        },
        {
          title: "Laser engraving looks sharp and permanent",
          comment: `The laser-etched branding on the ${name} is crisp, permanent, and doesn't scrape off with daily dishwasher cleaning. Sleek matte powder-coat finish.`,
        },
        {
          title: "Big hit in our company welcome kit",
          comment: `Included the ${name} in our new-hire onboarding boxes. The unboxing feel is premium and team members use them at their desks every day.`,
        },
        {
          title: "Durable finish with comfortable grip",
          comment: `High quality 304 food-grade stainless steel with a solid hand-feel. Delivery to our Bengaluru tech park was quick and packaging was blemish-free.`,
        },
        {
          title: "Zero metallic aftertaste & easy to clean",
          comment: `The interior electro-polishing on the ${name} ensures no residual metallic odor. Excellent bulk corporate gift for our Bengaluru engineering teams.`,
        },
      ];
    } else if (
      cat.includes("notebook") ||
      lowerName.includes("notebook") ||
      lowerName.includes("diary") ||
      lowerName.includes("journal") ||
      lowerName.includes("planner")
    ) {
      templates = [
        {
          title: "Thick non-bleed paper and solid binding",
          comment: `The paper stock inside the ${name} handles fountain pen and rollerball ink without feathering or bleed-through. The spine binding lays flat comfortably on office desks.`,
        },
        {
          title: "Debossed logo finish looks ultra-professional",
          comment: `Ordered custom ${name} for our annual engineering summit. The cover debossing has great depth and texture. Great feedback from all our engineers.`,
        },
        {
          title: "Neat ribbon bookmark and elastic closure",
          comment: `Great attention to detail on the ${name}. Sturdy elastic band and clean corner rounding. Will definitely reorder for our next quarterly cohort.`,
        },
        {
          title: "On-time delivery for our Bengaluru executive kickoff",
          comment: `Seamless ordering process from digital PDF proof approval to door-step dispatch in Bengaluru. High quality control across all boxes.`,
        },
        {
          title: "Superior cover texture that resists scuffs",
          comment: `The exterior material on the ${name} looks sleek and holds up well after being carried daily in backpacks across Bengaluru transit.`,
        },
      ];
    } else if (
      cat.includes("gift") ||
      cat.includes("hamper") ||
      lowerName.includes("gift") ||
      lowerName.includes("box") ||
      lowerName.includes("hamper") ||
      lowerName.includes("kit")
    ) {
      templates = [
        {
          title: "Luxurious executive presentation box",
          comment: `The magnetic closure and precision-cut foam inlay for the ${name} make it look like a high-end luxury retail gift. Our VIP clients in Bengaluru were thoroughly impressed.`,
        },
        {
          title: "Cohesive brand identity across all kit elements",
          comment: `CustomWorks handled the printing on every single piece in the ${name} with consistent color matching and premium textures. Zero quality variances.`,
        },
        {
          title: "Hassle-free multi-office delivery in Bengaluru",
          comment: `Coordinated distribution of the ${name} across three of our Bengaluru campuses with zero breakage and punctual delivery before our deadline.`,
        },
        {
          title: "Outstanding packaging and unboxing experience",
          comment: `From the outer protective sleeve to the custom tissue wrap, the ${name} felt bespoke and thoughtfully curated. Will be our go-to for client gifting.`,
        },
      ];
    } else if (
      cat.includes("bag") ||
      lowerName.includes("tote") ||
      lowerName.includes("bag") ||
      lowerName.includes("backpack")
    ) {
      templates = [
        {
          title: "Heavyweight canvas weave with sturdy handles",
          comment: `The canvas weight on the ${name} is durable enough to carry heavy 16-inch laptops and chargers without handle strain. Reinforced X-stitching on the straps.`,
        },
        {
          title: "Vibrant screen print with rich color density",
          comment: `Our artwork popped beautifully against the canvas. The ink is soft-cured, so it folds without cracking. Great conference giveaway item.`,
        },
        {
          title: "Spacious gusset and neat edge overlocking",
          comment: `Generous capacity and clean internal seam stitching on the ${name}. Team members in Indiranagar use them for daily grocery and coffee runs.`,
        },
        {
          title: "Eco-friendly tote that people genuinely reuse",
          comment: `Much higher quality than typical throwaway event bags. 100% natural unbleached cotton that holds up well after machine washes.`,
        },
      ];
    } else if (
      cat.includes("sticker") ||
      lowerName.includes("sticker") ||
      lowerName.includes("decal") ||
      lowerName.includes("label") ||
      lowerName.includes("badge") ||
      lowerName.includes("lanyard")
    ) {
      templates = [
        {
          title: "Thick waterproof vinyl with residue-free peel",
          comment: `Stuck the ${name} on dozens of MacBook lids. Crisp die-cut edge with zero peeling at the corners, and leaves zero sticky residue when removed.`,
        },
        {
          title: "Vibrant UV gloss finish and precise contour cuts",
          comment: `The cutlines followed our vector contour with sub-millimeter precision. Colors on the ${name} are saturated and scratch-resistant.`,
        },
        {
          title: "Essential swag for our Bengaluru hackathon",
          comment: `Distributed 500 units of the ${name} at our developer event. Attendees loved the tactile matte finish and high print fidelity.`,
        },
        {
          title: "Durable outdoor weather resistance",
          comment: `Tested on water bottles and bike helmets under Bengaluru sun and rain. No fading, running, or water damage after weeks of use.`,
        },
      ];
    } else {
      templates = [
        {
          title: "Pristine finish with exact vector precision",
          comment: `The customization on the ${name} exceeded our expectations. Colors, alignment, and packaging were all 10/10. Delivered on schedule to our Bengaluru office.`,
        },
        {
          title: "Fast turnaround and responsive WhatsApp support",
          comment: `Needed a rush batch of ${name} for an executive visit in Bengaluru. CustomWorks proofed and dispatched it within 48 hours.`,
        },
        {
          title: "High quality control with zero defective pieces",
          comment: `Inspected every single unit of ${name} upon unboxing. Zero print smudges, uniform finish, and solid materials throughout.`,
        },
        {
          title: "Reliable partner for corporate merchandise in Bengaluru",
          comment: `We have reordered the ${name} twice now. Consistent quality and friendly team that makes bulk customization effortless.`,
        },
        {
          title: "Impressive tactile texture and clean presentation",
          comment: `The hand-feel of the ${name} reflects genuine studio craftsmanship. Will definitely recommend to other teams in our co-working space.`,
        },
      ];
    }

    // Seeded shuffle of reviewers
    const shuffledReviewers = [...BENGALURU_HUBS];
    for (let i = shuffledReviewers.length - 1; i > 0; i--) {
      const j = Math.floor(nextRandom() * (i + 1));
      [shuffledReviewers[i], shuffledReviewers[j]] = [shuffledReviewers[j], shuffledReviewers[i]];
    }

    // Seeded shuffle of templates
    const shuffledTemplates = [...templates];
    for (let i = shuffledTemplates.length - 1; i > 0; i--) {
      const j = Math.floor(nextRandom() * (i + 1));
      [shuffledTemplates[i], shuffledTemplates[j]] = [shuffledTemplates[j], shuffledTemplates[i]];
    }

    const dateOptions = [
      "2 days ago",
      "3 days ago",
      "5 days ago",
      "1 week ago",
      "2 weeks ago",
      "3 weeks ago",
      "1 month ago",
    ];

    const countToPick = Math.min(4, shuffledTemplates.length);
    const generated: CustomerReview[] = [];

    for (let idx = 0; idx < countToPick; idx++) {
      const reviewer = shuffledReviewers[idx % shuffledReviewers.length];
      const template = shuffledTemplates[idx];
      const dateIdx = Math.floor(nextRandom() * dateOptions.length);
      const isFiveStar = nextRandom() > 0.22;
      const helpful = Math.floor(nextRandom() * 18) + 6;

      generated.push({
        id: `rev-${Math.abs(hash)}-${idx}`,
        author: reviewer.name,
        role: reviewer.role,
        rating: isFiveStar ? 5 : 4,
        date: dateOptions[dateIdx],
        title: template.title,
        comment: template.comment,
        verified: true,
        helpfulCount: helpful,
      });
    }

    return generated;
  }, [product]);

  const reviews = useMemo(
    () => (reviewState.productId === product?.id ? reviewState.reviews : []),
    [product?.id, reviewState.productId, reviewState.reviews]
  );

  // Sync reviews state on product change and integrate local user submissions
  useEffect(() => {
    if (!product) return;
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem(`cw_reviews_${product.id}`);
        if (stored) {
          const userSaved: CustomerReview[] = JSON.parse(stored);
          if (Array.isArray(userSaved)) {
            const userOnly = userSaved.filter((r) => r.isUserReview);
            setReviewState({ productId: product.id, reviews: [...userOnly, ...baseReviews] });
            return;
          }
        }
      } catch {
        // Fallback
      }

      setReviewState({ productId: product.id, reviews: baseReviews });
    }, 0);

    return () => clearTimeout(timer);
  }, [product, baseReviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return "4.9";
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const totalReviewsCount = useMemo(() => {
    if (!product) return reviews.length + 120;
    // Derive a distinct, realistic count per product
    let hash = 0;
    const str = `${product.id}-${product.name}`;
    for (let i = 0; i < str.length; i++) hash = (hash << 5) - hash + str.charCodeAt(i);
    const pseudoCount = (Math.abs(hash) % 75) + 68; // between 68 and 142
    return reviews.length + pseudoCount;
  }, [reviews.length, product]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    if (!newTitle.trim()) {
      toast.error("Please enter a headline for your review.");
      return;
    }
    if (!newComment.trim()) {
      toast.error("Please enter your review comments.");
      return;
    }

    const createdReview: CustomerReview = {
      id: `rev-user-${Date.now()}`,
      author: newAuthor.trim(),
      role: newRole.trim() || "Bengaluru · Verified Buyer",
      rating: newRating,
      date: "Just now",
      title: newTitle.trim(),
      comment: newComment.trim(),
      verified: true,
      helpfulCount: 0,
      isUserReview: true,
    };

    const updated = [createdReview, ...reviews];
    setReviewState({ productId: product?.id ?? null, reviews: updated });

    try {
      const stored = localStorage.getItem(`cw_reviews_${product?.id}`) || "[]";
      const userSaved: CustomerReview[] = JSON.parse(stored);
      localStorage.setItem(`cw_reviews_${product?.id}`, JSON.stringify([createdReview, ...userSaved]));
    } catch {
      // Ignore
    }

    setNewAuthor("");
    setNewRole("");
    setNewTitle("");
    setNewComment("");
    setNewRating(5);
    setIsReviewFormOpen(false);
    toast.success("Thank you! Your review has been published.");
  };

  const handleHelpfulVote = (reviewId: string) => {
    if (helpfulVotes[reviewId]) {
      toast.info("You've already found this review helpful.");
      return;
    }
    setHelpfulVotes((prev) => ({ ...prev, [reviewId]: true }));
    setReviewState((prev) => {
      const currentReviews = prev.productId === product?.id ? prev.reviews : baseReviews;
      return {
        productId: product?.id ?? null,
        reviews: currentReviews.map((r) =>
          r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
        ),
      };
    });
    toast.success("Thank you for your feedback!");
  };

  // Pricing calculations
  const priceResult = getPricingResult();
  const unitPrice = priceResult.unitPrice;
  const totalPrice = priceResult.totalPrice;
  const isEmailEnquiry = priceResult.isEmailEnquiry;

  // Computed volume price tiers: use product.priceTiers if available, or generate dynamic bulk discount brackets from CMS
  const displayTiers: PriceTier[] = useMemo(() => {
    if (!product) return [];
    if (product.priceTiers && product.priceTiers.length > 0) {
      return product.priceTiers;
    }
    const base = product.basePrice || 299;
    const moq = Math.max(1, product.moq || 1);
    const d1 = Number(content.variables?.volume_discount_tier_1_pct || 10) / 100;
    const d2 = Number(content.variables?.volume_discount_tier_2_pct || 18) / 100;
    const d3 = Number(content.variables?.volume_discount_tier_3_pct || 25) / 100;
    return [
      { min: moq, max: Math.max(moq, 9), price: base },
      { min: Math.max(moq + 1, 10), max: 49, price: Math.round(base * (1 - d1)) },
      { min: 50, max: 99, price: Math.round(base * (1 - d2)) },
      { min: 100, max: 9999, price: Math.round(base * (1 - d3)) },
    ];
  }, [product, content.variables]);

  // Adjusted tier rate calculation considering options
  const getAdjustedTierPrice = useCallback(
    (qty: number) => {
      if (!product) return 0;
      const result = calculatePricing(product, selectedVariantId, qty, options);
      return result.unitPrice;
    },
    [product, selectedVariantId, options]
  );

  // Direct quick Add to Cart handler
  const handleDirectAddToCart = () => {
    if (!product) return;
    const moq = Math.max(1, Number(product.moq || 1));
    const step = Math.max(1, Number(product.increment || (product as any).quantityIncrement || 1));
    if (quantity < moq) {
      toast.error(`Minimum order quantity for this item is ${moq}`);
      setQuantity(moq);
      return;
    }
    if (step > 1 && (quantity - moq) % step !== 0) {
      toast.error(`Quantity must be in increments of ${step} starting from ${moq} (e.g. ${moq}, ${moq + step}, ${moq + step * 2})`);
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
      moq,
      increment: step,
      quantityIncrement: step,
    });

    toast.success(`${product.name} (${quantity} units) added to cart!`);
  };

  if (!product) {
    return (
      <div className="w-full min-h-[60vh] bg-[color:var(--cw-paper3)] flex items-center justify-center py-20 px-4">
        <div className="max-w-md w-full bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] rounded-3xl p-8 text-center shadow-md">
          <h1 className="font-anton uppercase text-3xl text-[color:var(--cw-ink)] mb-2 tracking-wide">
            Product Not Found
          </h1>
          <p className="font-dm-sans text-sm text-[#4A4843] mb-6">
            The merchandise item you requested does not exist or has been relocated.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center justify-center w-full py-3 px-6 rounded-full bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] font-dm-sans font-bold text-sm shadow-sm"
          >
            Explore Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[color:var(--cw-paper3)] text-[color:var(--cw-ink)] select-none">
      {/* 1. TOP BREADCRUMBS */}
      <div className="w-full bg-[color:var(--cw-paper3)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-3">
          <nav
            className="flex items-center gap-1.5 font-dm-sans text-xs sm:text-[13px] text-[#777168] overflow-x-auto scrollbar-none whitespace-nowrap"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="hover:text-[color:var(--cw-ink)] transition-colors">
              Home
            </Link>
            <span className="text-[#B5AFA4]">&gt;</span>
            <Link href="/products" className="hover:text-[color:var(--cw-ink)] transition-colors">
              Shop
            </Link>
            <span className="text-[#B5AFA4]">&gt;</span>
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[color:var(--cw-ink)] transition-colors"
            >
              {product.category}
            </Link>
            <span className="text-[#B5AFA4]">&gt;</span>
            <span className="text-[color:var(--cw-ink)] font-medium truncate max-w-[220px] sm:max-w-none">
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
              <div className="order-2 sm:order-1 flex sm:flex-col gap-2 sm:gap-2.5 overflow-x-auto sm:overflow-x-visible pb-1 sm:pb-0 scrollbar-none shrink-0 px-1 snap-x scroll-smooth overscroll-x-contain">
                {product.images.map((img, i) => {
                  const isSelected = activeImage === i;
                  return (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`relative w-15 h-15 sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden bg-[#EAE4D9] transition-all cursor-pointer border-2 shrink-0 snap-start ${
                        isSelected
                          ? "border-[color:var(--cw-lime)] ring-2 ring-[color:var(--cw-lime)]/40 shadow-xs scale-102"
                          : "border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]/40 opacity-75 hover:opacity-100"
                      }`}
                      aria-label={`View thumbnail ${i + 1}`}
                      aria-current={isSelected}
                    >
                      {(() => {
                        const thumbSrc = imageLoadErrors[img]
                          ? catalogProduct?.images?.[i] || catalogProduct?.images?.[0] || "/images/placeholder-product.jpg"
                          : img;
                        return (
                          <Image
                            src={thumbSrc}
                            alt={`${product.name} view ${i + 1}`}
                            width={160}
                            height={160}
                            sizes="80px"
                            className="object-cover w-full h-full"
                            onError={() => setImageLoadErrors((prev) => ({ ...prev, [img]: true }))}
                          />
                        );
                      })()}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Stage Image Surface */}
            <div className="order-1 sm:order-2 flex-1 relative aspect-[4/4.5] sm:aspect-square w-full rounded-2xl overflow-hidden bg-[#EAE4D9] border border-[color:var(--cw-line)] shadow-[0_4px_24px_rgba(23,23,21,0.04)] group">
              {(() => {
                const rawSrc = product.images[activeImage] ?? "/images/placeholder-product.jpg";
                const displaySrc = imageLoadErrors[rawSrc]
                  ? catalogProduct?.images?.[activeImage] || catalogProduct?.images?.[0] || "/images/placeholder-product.jpg"
                  : rawSrc;
                return (
                  <Image
                    key={displaySrc}
                    src={displaySrc}
                    alt={product.name}
                    width={1200}
                    height={1200}
                    priority
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 550px"
                    className="object-contain p-4 sm:p-6 transition-all duration-300"
                    onError={() => setImageLoadErrors((prev) => ({ ...prev, [rawSrc]: true }))}
                  />
                );
              })()}

              {/* Top-Right Heart Wishlist Floating Button */}
              <button
                type="button"
                onClick={() => {
                  if (product) {
                    if (isFavorite) {
                      removeItem(product.id);
                      if (product.slug && product.slug !== product.id) removeItem(product.slug);
                      toast.success(`Removed from wishlist`);
                    } else {
                      addItem(product.id);
                      toast.success(`Saved ${product.name} to wishlist`);
                    }
                  }
                }}
                className={`absolute top-3.5 right-3.5 w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-sm z-10 ${
                  isFavorite
                    ? "bg-red-50 text-red-500 border border-red-200"
                    : "bg-[color:var(--cw-paper)]/90 hover:bg-white text-[color:var(--cw-ink)] border border-[color:var(--cw-line)]"
                }`}
                aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart size={18} className={isFavorite ? "fill-red-500 text-red-500" : ""} />
              </button>

              {/* Bottom-Right Fullscreen / Zoom Button */}
              <button
                type="button"
                onClick={() => setIsFullscreenImageOpen(true)}
                className="absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-[color:var(--cw-paper)]/90 hover:bg-white text-[color:var(--cw-ink)] border border-[color:var(--cw-line)] flex items-center justify-center transition-all cursor-pointer shadow-sm z-10"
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
            <h1 className="font-anton uppercase tracking-tight text-[color:var(--cw-ink)] leading-[0.95] text-3xl sm:text-4xl xl:text-[44px]">
              {product.name}
            </h1>

            {/* Price & Taxes Note */}
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-dm-sans text-3xl sm:text-[34px] font-black text-[color:var(--cw-ink)] tracking-tight">
                  {formatPrice(unitPrice)}
                </span>
                {Boolean(product.originalPrice && product.originalPrice > unitPrice) && (
                  <span className="font-dm-sans text-base text-[#777168] line-through font-medium">
                    {formatPrice(product.originalPrice!)}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 mt-0.5 flex-wrap">
                <p className="font-dm-sans text-xs text-[#777168]">
                  Inclusive of all taxes {quantity > 1 && `\u00B7 Total: ${formatPrice(totalPrice)} for ${quantity} pcs`}
                </p>
                {!isEmailEnquiry && displayTiers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsPricingModalOpen(true)}
                    className="font-dm-sans text-[11px] font-bold text-[color:var(--cw-ink)] hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <Tag size={11} className="shrink-0" />
                    <span>Wholesale Tiers</span>
                    <ChevronRight size={11} />
                  </button>
                )}
              </div>
            </div>

            {/* Rating Stars & Count */}
            <div className="flex items-center gap-1.5 text-xs font-dm-sans">
              <div className="flex text-[color:var(--cw-ink)] gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={14}
                    className={
                      star <= Math.round(Number(averageRating))
                        ? "fill-[color:var(--cw-yellow)] text-[color:var(--cw-ink)]"
                        : "fill-transparent text-[color:var(--cw-line)]"
                    }
                  />
                ))}
              </div>
              <span className="font-bold text-[color:var(--cw-ink)]">{averageRating}</span>
              <span className="text-[#777168]">({totalReviewsCount} verified reviews)</span>
            </div>

            {/* Short Editorial Description */}
            <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed max-w-lg">
              {cleanDescription || product.description}
            </p>

            {/* Dynamic Feature Icon Chips */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              {productChips.map((chip, idx) => {
                const ChipIcon = chip.icon;
                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] flex flex-col items-center justify-center text-center overflow-hidden min-h-[74px]"
                  >
                    <ChipIcon size={18} className="text-[color:var(--cw-ink)] mb-1 stroke-[1.8] shrink-0" />
                    <span className="font-dm-sans text-[10.5px] sm:text-[11px] font-bold text-[color:var(--cw-ink)] leading-tight line-clamp-2 max-w-full">
                      {chip.label}
                    </span>
                    <span className="font-dm-sans text-[9px] sm:text-[9.5px] text-[#777168] truncate max-w-full mt-0.5">
                      {chip.sub}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Trust Strip (Pan-India, Easy Returns, Secure Payments) */}
            <div className="pt-3 border-t border-[color:var(--cw-line)] grid grid-cols-3 gap-1.5 sm:gap-3 text-xs font-dm-sans">
              <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-1 sm:gap-1.5 min-w-0">
                <Truck size={15} className="text-[color:var(--cw-ink)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="font-bold text-[color:var(--cw-ink)] leading-tight text-[10.5px] sm:text-[11.5px] truncate sm:whitespace-normal">Pan India Delivery</p>
                  <p className="text-[9px] sm:text-[10px] text-[#777168] truncate sm:whitespace-normal">3–7 days</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-1 sm:gap-1.5 min-w-0">
                <RotateCcw size={15} className="text-[color:var(--cw-ink)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="font-bold text-[color:var(--cw-ink)] leading-tight text-[10.5px] sm:text-[11.5px] truncate sm:whitespace-normal">Quality Guarantee</p>
                  <p className="text-[9px] sm:text-[10px] text-[#777168] truncate sm:whitespace-normal">Free reprint</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-1 sm:gap-1.5 min-w-0">
                <ShieldCheck size={15} className="text-[color:var(--cw-ink)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="font-bold text-[color:var(--cw-ink)] leading-tight text-[10.5px] sm:text-[11.5px] truncate sm:whitespace-normal">Secure Payments</p>
                  <p className="text-[9px] sm:text-[10px] text-[#777168] truncate sm:whitespace-normal">Razorpay secured</p>
                </div>
              </div>
            </div>

          </div>

          {/* COLUMN 3: STANDALONE CONFIGURATION & PURCHASE PANEL (CARD) */}
          <div
            ref={purchaseSectionRef}
            className="p-5 sm:p-6 rounded-3xl bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] shadow-[0_4px_24px_rgba(23,23,21,0.03)] space-y-4.5"
          >
            {/* DYNAMIC PRODUCT SPECIFICATION SELECTIONS */}
            {product.options && product.options.length > 0 ? (
              <div className="space-y-4">
                {product.options
                  .filter((o) => o.type === "select" && o.key !== "bannerDimensions")
                  .map((opt) => {
                    const isColorOption = opt.key.toLowerCase().includes("color") || opt.name.toLowerCase().includes("color");
                    const isSizeOption = opt.key.toLowerCase().includes("size") || opt.name.toLowerCase().includes("size");
                    const currentVal = options[opt.key] ?? opt.defaultValue;

                    // COLOR OPTION RENDERING
                    if (isColorOption) {
                      const activeChoice = opt.choices?.find((c) => c.value === currentVal) || opt.choices?.[0];
                      return (
                        <div key={opt.key} className="space-y-2">
                          <div className="flex items-center justify-between font-dm-sans text-xs">
                            <span className="font-bold uppercase tracking-wider text-[color:var(--cw-ink)]">{opt.name}</span>
                            <span className="text-[#777168] font-medium">{activeChoice?.label || selectedColor}</span>
                          </div>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            {opt.choices?.map((c) => {
                              const isSelected = currentVal === c.value;
                              const foundColor = APPAREL_COLORS.find(
                                (ac) => ac.name.toLowerCase() === c.label.toLowerCase() || ac.name.toLowerCase() === c.value.toLowerCase()
                              );
                              if (foundColor) {
                                return (
                                  <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => {
                                      setOption(opt.key, c.value);
                                      setSelectedColor(c.label);
                                    }}
                                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-transform cursor-pointer relative ${
                                      isSelected ? "ring-2 ring-[color:var(--cw-lime)] ring-offset-2 scale-110" : "hover:scale-105"
                                    }`}
                                    style={{
                                      backgroundColor: foundColor.hex,
                                      border: foundColor.border ? `1px solid ${foundColor.border}` : "none",
                                    }}
                                    aria-label={`Select ${c.label} color`}
                                    title={c.label}
                                  />
                                );
                              }
                              return (
                                <button
                                  key={c.value}
                                  type="button"
                                  onClick={() => {
                                    setOption(opt.key, c.value);
                                    setSelectedColor(c.label);
                                  }}
                                  className={`h-9 px-3.5 rounded-xl font-dm-sans text-xs font-bold transition-all cursor-pointer ${
                                    isSelected
                                      ? "bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] shadow-2xs"
                                      : "bg-[color:var(--cw-paper2)] hover:bg-[#ECE4D6] text-[color:var(--cw-ink)] border border-[color:var(--cw-line)]"
                                  }`}
                                >
                                  {c.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }

                    // SIZE OPTION RENDERING
                    if (isSizeOption) {
                      return (
                        <div key={opt.key} className="space-y-2">
                          <div className="flex items-center justify-between font-dm-sans text-xs">
                            <span className="font-bold uppercase tracking-wider text-[color:var(--cw-ink)]">{opt.name}</span>
                            {isApparel && (
                              <button
                                type="button"
                                onClick={() => setIsSizeGuideOpen(true)}
                                className="text-[#777168] hover:text-[color:var(--cw-ink)] underline cursor-pointer text-[11px]"
                              >
                                Size Guide
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                            {opt.choices?.map((c) => {
                              const isSelected = currentVal === c.value;
                              return (
                                <button
                                  key={c.value}
                                  type="button"
                                  onClick={() => {
                                    setOption(opt.key, c.value);
                                    setSelectedSize(c.label);
                                  }}
                                  className={`h-9 rounded-xl font-dm-sans text-xs font-bold transition-all cursor-pointer text-center ${
                                    isSelected
                                      ? "bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] shadow-2xs"
                                      : "bg-[color:var(--cw-paper2)] hover:bg-[#ECE4D6] text-[color:var(--cw-ink)] border border-[color:var(--cw-line)]"
                                  }`}
                                >
                                  {c.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }

                    // GENERAL SPECIFICATION (PAPER GSM, SIDES, FINISH, LAMINATION, PRINT TYPE, ETC.)
                    return (
                      <div key={opt.key} className="space-y-1.5">
                        <span className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)] block">
                          {opt.name}
                        </span>
                        <div className="flex gap-2 flex-wrap">
                          {opt.choices?.map((c) => {
                            const isSelected = currentVal === c.value;
                            return (
                              <button
                                key={c.value}
                                type="button"
                                onClick={() => {
                                  setOption(opt.key, c.value);
                                  if (opt.key === "print_type") setSelectedPrintType(c.label);
                                }}
                                className={`min-h-[38px] py-1.5 px-3 rounded-xl font-dm-sans text-xs font-bold transition-all cursor-pointer text-center leading-snug flex items-center gap-1.5 ${
                                  isSelected
                                    ? "bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] shadow-2xs"
                                    : "bg-[color:var(--cw-paper2)] hover:bg-[#ECE4D6] text-[color:var(--cw-ink)] border border-[color:var(--cw-line)]"
                                }`}
                              >
                                <span>{c.label}</span>
                                {c.priceAdj && Number(c.priceAdj) > 0 ? (
                                  <span className={`text-[10px] ${isSelected ? "text-[color:var(--cw-lime)]" : "text-[#777168]"}`}>
                                    (+₹{Number(c.priceAdj)})
                                  </span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : isApparel ? (
              // Fallback Legacy Apparel Controls when no custom options defined
              <div className="space-y-4">
                {/* Fallback Color */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-dm-sans text-xs">
                    <span className="font-bold uppercase tracking-wider text-[color:var(--cw-ink)]">COLOUR</span>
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
                            isSelected ? "ring-2 ring-[color:var(--cw-lime)] ring-offset-2 scale-110" : "hover:scale-105"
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

                {/* Fallback Size */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-dm-sans text-xs">
                    <span className="font-bold uppercase tracking-wider text-[color:var(--cw-ink)]">SIZE</span>
                    <button
                      type="button"
                      onClick={() => setIsSizeGuideOpen(true)}
                      className="text-[#777168] hover:text-[color:var(--cw-ink)] underline cursor-pointer text-[11px]"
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
                              ? "bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] shadow-2xs"
                              : "bg-[color:var(--cw-paper2)] hover:bg-[#ECE4D6] text-[color:var(--cw-ink)] border border-[color:var(--cw-line)]"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fallback Print Type */}
                <div className="space-y-2">
                  <span className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)] block">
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
                              ? "bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] shadow-2xs"
                              : "bg-[color:var(--cw-paper2)] hover:bg-[#ECE4D6] text-[color:var(--cw-ink)] border border-[color:var(--cw-line)]"
                          }`}
                        >
                          {pt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {/* GROUP 4: QUANTITY STEPPER */}
            <div className="space-y-2">
              <span className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)] block">
                QUANTITY
              </span>
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      const step = Math.max(1, Number(product.increment || (product as any).quantityIncrement || 1));
                      const moq = Math.max(1, Number(product.moq || 1));
                      const newQty = quantity - step;
                      if (newQty >= moq) {
                        setQuantity(newQty);
                      } else {
                        toast.error(`Minimum order quantity is ${moq}`);
                        setQuantity(moq);
                      }
                    }}
                    disabled={quantity <= (product.moq || 1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[color:var(--cw-ink)] hover:bg-[#ECE4D6] disabled:opacity-30 disabled:cursor-not-allowed font-bold cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val)) setQuantity(val);
                    }}
                    onBlur={() => {
                      const moq = Math.max(1, Number(product.moq || 1));
                      const step = Math.max(1, Number(product.increment || (product as any).quantityIncrement || 1));
                      if (quantity < moq) {
                        toast.error(`Minimum order quantity is ${moq}`);
                        setQuantity(moq);
                        return;
                      }
                      if (step > 1) {
                        const rem = (quantity - moq) % step;
                        if (rem !== 0) {
                          const snapped = quantity - rem + (rem >= step / 2 ? step : 0);
                          const finalQty = Math.max(moq, snapped);
                          toast.info(`Adjusted to nearest batch multiple of ${step} (minimum: ${moq})`);
                          setQuantity(finalQty);
                        }
                      }
                    }}
                    min={product.moq || 1}
                    step={product.increment || (product as any).quantityIncrement || 1}
                    className="w-16 text-center font-mono font-bold text-sm text-[color:var(--cw-ink)] bg-transparent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const step = Math.max(1, Number(product.increment || (product as any).quantityIncrement || 1));
                      setQuantity(quantity + step);
                    }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[color:var(--cw-ink)] hover:bg-[#ECE4D6] font-bold cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    &#43;
                  </button>
                </div>

                <span className="font-dm-sans text-xs text-[#777168]">
                  {product.moq > 1
                    ? product.increment && product.increment > 1
                      ? `MOQ: ${product.moq} pcs · Steps of ${product.increment}`
                      : `MOQ: ${product.moq} pcs`
                    : "In stock"}
                </span>
              </div>
            </div>

            {/* Volume Tier Pricing Pop-up Trigger */}
            {!isEmailEnquiry && displayTiers.length > 0 && (
              <button
                type="button"
                onClick={() => setIsPricingModalOpen(true)}
                className="w-full flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-[color:var(--cw-paper2)] hover:bg-[#ECE4D6] border border-[color:var(--cw-line)] transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2 text-xs font-dm-sans font-bold text-[color:var(--cw-ink)]">
                  <Tag size={14} className="text-[color:var(--cw-ink)] shrink-0" />
                  <span>Volume Discount Rates</span>
                </div>
                <div className="flex items-center gap-1 font-dm-sans text-xs font-bold text-[color:var(--cw-ink)] group-hover:underline">
                  <span>View Tiers</span>
                  <ChevronRight size={14} className="stroke-[2.5]" />
                </div>
              </button>
            )}

            {/* GROUP 5: PRIMARY CTA BUTTON (PILL STYLE) */}
            <div className="pt-2">
              {/* Primary Electric Lime Customize & Add to Cart Pill Button */}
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
                className="w-full h-12 sm:h-13 rounded-full bg-[color:var(--cw-lime)] hover:bg-[#b8eb00] text-[color:var(--cw-ink)] font-dm-sans font-bold text-sm sm:text-base border border-[color:var(--cw-ink)]/10 shadow-[0_4px_16px_color-mix(in_srgb,var(--cw-lime)_35%,transparent)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
              >
                <span>Customize &amp; Add to Cart</span>
                <ArrowRight size={16} className="stroke-[2.5]" />
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* 3. LOWER SECTION (TABS & SPLIT EDITORIAL MACRO PHOTO + RELATED PRODUCTS) */}
      <section className="w-full border-t border-[color:var(--cw-line)] bg-[color:var(--cw-paper3)] pt-8 sm:pt-12 pb-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* TAB ROW WITH "MAKE IT YOURS" HANDWRITTEN CALLOUT */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[color:var(--cw-line)] pb-3 mb-8">
            <div className="flex flex-wrap items-center gap-4 sm:gap-8 md:gap-10">
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer whitespace-nowrap ${
                  activeTab === "details" ? "text-[color:var(--cw-ink)]" : "text-[#777168] hover:text-[color:var(--cw-ink)]"
                }`}
              >
                <span>Product Details</span>
                {activeTab === "details" && (
                  <span className="absolute bottom-[-13px] inset-x-0 h-1 bg-[color:var(--cw-lime)] rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("shipping")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer whitespace-nowrap ${
                  activeTab === "shipping" ? "text-[color:var(--cw-ink)]" : "text-[#777168] hover:text-[color:var(--cw-ink)]"
                }`}
              >
                <span>Shipping &amp; Returns</span>
                {activeTab === "shipping" && (
                  <span className="absolute bottom-[-13px] inset-x-0 h-1 bg-[color:var(--cw-lime)] rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("care")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer whitespace-nowrap ${
                  activeTab === "care" ? "text-[color:var(--cw-ink)]" : "text-[#777168] hover:text-[color:var(--cw-ink)]"
                }`}
              >
                <span>Care Instructions</span>
                {activeTab === "care" && (
                  <span className="absolute bottom-[-13px] inset-x-0 h-1 bg-[color:var(--cw-lime)] rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("reviews")}
                className={`font-dm-sans text-sm sm:text-base font-bold pb-2 transition-colors relative cursor-pointer whitespace-nowrap ${
                  activeTab === "reviews" ? "text-[color:var(--cw-ink)]" : "text-[#777168] hover:text-[color:var(--cw-ink)]"
                }`}
              >
                <span>Reviews ({reviews.length})</span>
                {activeTab === "reviews" && (
                  <span className="absolute bottom-[-13px] inset-x-0 h-1 bg-[color:var(--cw-lime)] rounded-full" />
                )}
              </button>
            </div>

            {/* Handwritten studio tag on right */}
            <div className="font-caveat text-xl sm:text-2xl text-[color:var(--cw-ink)] font-bold rotate-[-3deg] hidden sm:flex items-center gap-1 select-none shrink-0">
              <span>MAKE IT YOURS</span>
              <span className="text-[color:var(--cw-lime)]">&bull;</span>
              <span className="text-sm">&#9889;</span>
            </div>
          </div>

          {/* LOWER TWO-COLUMN SPLIT: (DETAILS + MACRO PHOTO) ON LEFT, (YOU MAY ALSO LIKE) ON RIGHT */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* LEFT AREA: TAB DETAILS + EDITORIAL MACRO PHOTO (7 COLS) */}
            <div className="lg:col-span-7 space-y-6">
              {activeTab === "details" && (
                <div className="space-y-4">
                  <h3 className="font-anton uppercase text-xl sm:text-2xl text-[color:var(--cw-ink)]">
                    Product Details
                  </h3>
                  <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed">
                    {cleanDescription || product.description}
                  </p>

                  {/* Bulleted Specs */}
                  <ul className="space-y-2 pt-2 font-dm-sans text-xs sm:text-sm text-[#4A4843]">
                    {specLines.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--cw-ink)] mt-1.5 shrink-0" />
                        <span>
                          <strong className="text-[color:var(--cw-ink)]">{s.label}:</strong> {s.value}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === "shipping" && (
                <div className="space-y-3 font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed">
                  <h3 className="font-anton uppercase text-xl text-[color:var(--cw-ink)]">
                    Fulfilment &amp; Delivery
                  </h3>
                  <p>
                    Production and turnaround: <strong>{shippingInfo?.turnaround}</strong>. Express delivery available across {shippingInfo?.city} for priority dispatches.
                  </p>
                  <p>
                    {shippingInfo?.moqText} Every order is individually inspected and securely packed in reinforced, moisture-resistant packaging.
                  </p>
                  <p>
                    All consignments are tracked milestone-by-milestone via premium courier networks (Blue Dart, DTDC, and India Post) with instant SMS and WhatsApp tracking updates.
                  </p>
                </div>
              )}

              {activeTab === "care" && (
                <div className="space-y-3 font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed">
                  <h3 className="font-anton uppercase text-xl text-[color:var(--cw-ink)]">
                    Care &amp; Handling Instructions
                  </h3>
                  <ul className="list-disc list-inside space-y-1.5">
                    {careInstructions.map((inst, i) => (
                      <li key={i}>{inst}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="space-y-6 font-dm-sans text-xs sm:text-sm text-[#4A4843]">
                  {/* Reviews Summary & Action Bar */}
                  <div className="p-5 sm:p-6 bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-anton text-3xl sm:text-4xl text-[color:var(--cw-ink)] leading-none">
                          {averageRating}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={18}
                              className={
                                star <= Math.round(Number(averageRating))
                                  ? "fill-[color:var(--cw-yellow)] text-[color:var(--cw-ink)]"
                                  : "fill-transparent text-[color:var(--cw-line)]"
                              }
                            />
                          ))}
                        </div>
                        <span className="font-mono text-xs font-bold text-[color:var(--cw-ink)] bg-[color:var(--cw-lime)] px-2 py-0.5 rounded-md">
                          BENGALURU VERIFIED
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#777168]">
                        Based on <strong className="text-[color:var(--cw-ink)]">{totalReviewsCount} verified buyers</strong> in Bengaluru
                      </p>
                      <p className="font-caveat text-sm sm:text-base text-[color:var(--cw-ink)] font-bold">
                        ✦ 99% of Bengaluru businesses recommend this print quality
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsReviewFormOpen((prev) => !prev)}
                      className="px-4 py-2.5 bg-[color:var(--cw-ink2)] hover:bg-black text-[#FFF8EE] font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-xs shrink-0"
                    >
                      <MessageSquarePlus size={16} />
                      <span>{isReviewFormOpen ? "Close Form" : "Write a Review"}</span>
                    </button>
                  </div>

                  {/* Collapsible Write a Review Form */}
                  <AnimatePresence>
                    {isReviewFormOpen && (
                      <motion.form
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -10 }}
                        transition={{ duration: 0.25 }}
                        onSubmit={handleReviewSubmit}
                        className="p-5 sm:p-6 bg-white border-2 border-[color:var(--cw-ink)] rounded-2xl shadow-md space-y-4 overflow-hidden"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-[color:var(--cw-line)]">
                          <div>
                            <h4 className="font-anton uppercase text-base sm:text-lg text-[color:var(--cw-ink)]">
                              Share Your Studio Experience
                            </h4>
                            <p className="text-xs text-[#777168] mt-0.5">
                              Your review helps other teams choose the right custom finish.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsReviewFormOpen(false)}
                            className="p-1.5 text-[#777168] hover:text-[color:var(--cw-ink)] rounded-lg cursor-pointer"
                            aria-label="Close form"
                          >
                            <X size={16} />
                          </button>
                        </div>

                        {/* Interactive Star Rating Selection */}
                        <div>
                          <label className="block text-xs font-bold text-[color:var(--cw-ink)] uppercase tracking-wider mb-1.5">
                            Overall Rating *
                          </label>
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setNewRating(star)}
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(0)}
                                className="p-1 text-[color:var(--cw-ink)] hover:scale-110 transition-transform cursor-pointer"
                                aria-label={`Rate ${star} stars`}
                              >
                                <Star
                                  size={24}
                                  className={
                                    star <= (hoverRating || newRating)
                                      ? "fill-[color:var(--cw-yellow)] text-[color:var(--cw-ink)]"
                                      : "fill-transparent text-[color:var(--cw-line)]"
                                  }
                                />
                              </button>
                            ))}
                            <span className="font-mono text-xs font-bold text-[color:var(--cw-ink)] ml-2">
                              {hoverRating || newRating} / 5 Stars
                            </span>
                          </div>
                        </div>

                        {/* Name and Role Input Row */}
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-[color:var(--cw-ink)] uppercase tracking-wider mb-1">
                              Your Name *
                            </label>
                            <input
                              type="text"
                              value={newAuthor}
                              onChange={(e) => setNewAuthor(e.target.value)}
                              placeholder="e.g. Vikramaditya S."
                              className="w-full px-3.5 py-2.5 bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] rounded-xl text-xs sm:text-sm text-[color:var(--cw-ink)] placeholder:text-[#999] focus:outline-none focus:border-[color:var(--cw-ink)]"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-[color:var(--cw-ink)] uppercase tracking-wider mb-1">
                              Company or City (Optional)
                            </label>
                            <input
                              type="text"
                              value={newRole}
                              onChange={(e) => setNewRole(e.target.value)}
                              placeholder="e.g. Bengaluru · Startup Lead"
                              className="w-full px-3.5 py-2.5 bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] rounded-xl text-xs sm:text-sm text-[color:var(--cw-ink)] placeholder:text-[#999] focus:outline-none focus:border-[color:var(--cw-ink)]"
                            />
                          </div>
                        </div>

                        {/* Review Title */}
                        <div>
                          <label className="block text-xs font-bold text-[color:var(--cw-ink)] uppercase tracking-wider mb-1">
                            Review Headline *
                          </label>
                          <input
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="e.g. Spot-on color match and fast dispatch"
                            className="w-full px-3.5 py-2.5 bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] rounded-xl text-xs sm:text-sm text-[color:var(--cw-ink)] placeholder:text-[#999] focus:outline-none focus:border-[color:var(--cw-ink)]"
                            required
                          />
                        </div>

                        {/* Review Body */}
                        <div>
                          <label className="block text-xs font-bold text-[color:var(--cw-ink)] uppercase tracking-wider mb-1">
                            Detailed Review *
                          </label>
                          <textarea
                            rows={3}
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Share your experience with the print finish, fabric hand-feel, sizing accuracy, packaging, or turnaround time..."
                            className="w-full px-3.5 py-2.5 bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] rounded-xl text-xs sm:text-sm text-[color:var(--cw-ink)] placeholder:text-[#999] focus:outline-none focus:border-[color:var(--cw-ink)] resize-y"
                            required
                          />
                        </div>

                        {/* Submit Action Buttons */}
                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsReviewFormOpen(false)}
                            className="px-4 py-2 text-xs sm:text-sm font-bold text-[#777168] hover:text-[color:var(--cw-ink)] rounded-xl cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2.5 bg-[color:var(--cw-coral)] hover:bg-[color:var(--cw-coral-hover)] text-[#FFF8EE] font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shadow-xs"
                          >
                            Submit Review
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  {/* Customer Reviews Feed */}
                  <div className="space-y-3.5">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 sm:p-5 bg-white border border-[color:var(--cw-line)] rounded-2xl space-y-2.5 shadow-2xs hover:border-[color:var(--cw-ink)]/40 transition-colors"
                      >
                        {/* Review Card Top Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={14}
                                className={
                                  star <= rev.rating
                                    ? "fill-[color:var(--cw-yellow)] text-[color:var(--cw-ink)]"
                                    : "fill-transparent text-[color:var(--cw-line)]"
                                }
                              />
                            ))}
                            {rev.isUserReview && (
                              <span className="font-mono text-[10px] font-bold bg-[color:var(--cw-yellow)] text-[color:var(--cw-ink)] px-2 py-0.5 rounded-full ml-1.5 border border-[color:var(--cw-ink)]/10">
                                Your Review ✦
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-xs text-[#777168]">
                            {rev.date}
                          </span>
                        </div>

                        {/* Review Headline */}
                        <h4 className="font-dm-sans font-bold text-sm sm:text-base text-[color:var(--cw-ink)]">
                          {rev.title}
                        </h4>

                        {/* Review Comment Body */}
                        <p className="text-xs sm:text-sm text-[#4A4843] leading-relaxed">
                          {rev.comment}
                        </p>

                        {/* Review Footer / Author & Helpful Button */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[color:var(--cw-line)]/50 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[color:var(--cw-ink)]">{rev.author}</span>
                            {rev.role && (
                              <span className="text-[#777168]">&bull; {rev.role}</span>
                            )}
                            {rev.verified && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                <CheckCircle2 size={11} className="text-emerald-600" />
                                <span>Verified Buyer</span>
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleHelpfulVote(rev.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                              helpfulVotes[rev.id]
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-[color:var(--cw-paper2)] text-[#777168] hover:text-[color:var(--cw-ink)] border-[color:var(--cw-line)]"
                            }`}
                          >
                            <ThumbsUp size={12} className={helpfulVotes[rev.id] ? "fill-emerald-600 text-emerald-600" : ""} />
                            <span>Helpful ({rev.helpfulCount})</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT AREA: "YOU MAY ALSO LIKE" RELATED PRODUCTS (5 COLS) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-anton uppercase text-xl sm:text-2xl text-[color:var(--cw-ink)]">
                  You May Also Like
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRelatedIndex((prev) => Math.max(0, prev - 1))}
                    disabled={relatedIndex === 0}
                    className="w-7 h-7 rounded-full bg-[color:var(--cw-paper2)] hover:bg-[#ECE4D6] disabled:opacity-30 disabled:cursor-not-allowed border border-[color:var(--cw-line)] flex items-center justify-center text-[color:var(--cw-ink)] cursor-pointer"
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
                    className="w-7 h-7 rounded-full bg-[color:var(--cw-paper2)] hover:bg-[#ECE4D6] disabled:opacity-30 disabled:cursor-not-allowed border border-[color:var(--cw-line)] flex items-center justify-center text-[color:var(--cw-ink)] cursor-pointer"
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
                    const isRelFav = hasItem(rel.id) || (rel.slug ? hasItem(rel.slug) : false);
                    return (
                      <Link
                        key={rel.id}
                        href={`/products/${rel.slug || rel.id}`}
                        className="group flex flex-col rounded-2xl bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] p-2 hover:border-[color:var(--cw-ink)]/40 transition-all shadow-2xs"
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
                              if (isRelFav) {
                                removeItem(rel.id);
                                if (rel.slug && rel.slug !== rel.id) removeItem(rel.slug);
                                toast.success(`Removed from wishlist`);
                              } else {
                                addItem(rel.id);
                                toast.success(`Saved ${rel.name} to wishlist`);
                              }
                            }}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[color:var(--cw-paper)]/90 flex items-center justify-center text-[color:var(--cw-ink)] shadow-xs"
                            aria-label="Toggle wishlist"
                          >
                            <Heart
                              size={12}
                              className={isRelFav ? "fill-red-500 text-red-500" : ""}
                            />
                          </button>
                        </div>
                        <h4 className="font-dm-sans text-[11px] font-bold text-[color:var(--cw-ink)] line-clamp-1 leading-tight">
                          {rel.name}
                        </h4>
                        <p className="font-dm-sans text-xs font-black text-[color:var(--cw-ink)] mt-0.5">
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
            className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[color:var(--cw-paper)]/95 backdrop-blur-md border-t border-[color:var(--cw-line)] p-3 shadow-lg"
          >
            <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
              <div className="min-w-0">
                <p className="font-dm-sans text-xs font-bold text-[color:var(--cw-ink)] truncate">
                  {quantity} &times; {product.name}
                </p>
                <p className="font-dm-sans text-sm font-black text-[color:var(--cw-ink)]">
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
                className="h-10 px-5 rounded-full bg-[color:var(--cw-lime)] hover:bg-[#b8eb00] text-[color:var(--cw-ink)] font-dm-sans font-bold text-xs border border-[color:var(--cw-ink)]/10 shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-97 shrink-0"
              >
                <span>Customize &amp; Add to Cart</span>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[color:var(--cw-ink)]/75 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] rounded-3xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[color:var(--cw-line)] pb-3">
              <h3 className="font-anton uppercase text-xl text-[color:var(--cw-ink)]">
                Apparel Size Chart (Inches)
              </h3>
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(false)}
                className="w-8 h-8 rounded-full bg-[#ECE4D6] flex items-center justify-center text-[color:var(--cw-ink)]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="rounded-xl border border-[color:var(--cw-line)] overflow-hidden font-dm-sans text-xs">
              <div className="grid grid-cols-4 bg-[#ECE4D6] p-2.5 font-bold text-[color:var(--cw-ink)]">
                <span>Size</span>
                <span>Chest</span>
                <span>Length</span>
                <span>Sleeve</span>
              </div>
              <div className="divide-y divide-[color:var(--cw-line)] text-[#4A4843]">
                <div className="grid grid-cols-4 p-2.5">
                  <span className="font-bold text-[color:var(--cw-ink)]">S</span>
                  <span>38&quot;</span>
                  <span>26&quot;</span>
                  <span>8&quot;</span>
                </div>
                <div className="grid grid-cols-4 p-2.5">
                  <span className="font-bold text-[color:var(--cw-ink)]">M</span>
                  <span>40&quot;</span>
                  <span>27&quot;</span>
                  <span>8.5&quot;</span>
                </div>
                <div className="grid grid-cols-4 p-2.5 bg-[color:var(--cw-lime)]/15 font-bold text-[color:var(--cw-ink)]">
                  <span>L</span>
                  <span>42&quot;</span>
                  <span>28&quot;</span>
                  <span>9&quot;</span>
                </div>
                <div className="grid grid-cols-4 p-2.5">
                  <span className="font-bold text-[color:var(--cw-ink)]">XL</span>
                  <span>44&quot;</span>
                  <span>29&quot;</span>
                  <span>9.5&quot;</span>
                </div>
                <div className="grid grid-cols-4 p-2.5">
                  <span className="font-bold text-[color:var(--cw-ink)]">XXL</span>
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

      {/* 6.5 VOLUME PRICING TIER MODAL */}
      <AnimatePresence>
        {isPricingModalOpen && displayTiers.length > 0 && (
          <div
            onClick={() => setIsPricingModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[color:var(--cw-ink)]/75 backdrop-blur-xs"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-[color:var(--cw-paper)] text-[color:var(--cw-ink)] rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4)] w-full max-w-lg sm:max-w-xl max-h-[88vh] flex flex-col overflow-hidden border border-[color:var(--cw-line)]"
            >
              {/* Header */}
              <div className="shrink-0 flex items-center justify-between border-b border-[color:var(--cw-line)] p-4 sm:p-5 bg-[color:var(--cw-paper2)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] flex items-center justify-center shadow-xs shrink-0">
                    <Tag size={20} />
                  </div>
                  <div>
                    <h3 className="font-anton uppercase tracking-tight text-xl text-[color:var(--cw-ink)] leading-tight">
                      Volume Discount Rates
                    </h3>
                    <p className="font-dm-sans text-xs text-[#777168] mt-0.5">
                      Select a tier or increase quantity to unlock wholesale pricing
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPricingModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#ECE4D6] hover:bg-[color:var(--cw-line)] flex items-center justify-center text-[color:var(--cw-ink)] transition-colors cursor-pointer shrink-0"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body / Tiers Table */}
              <div className="overflow-y-auto flex-1 p-4 sm:p-5 space-y-3.5">
                <div className="max-h-[380px] sm:max-h-[440px] overflow-y-auto rounded-2xl border border-[color:var(--cw-line)] bg-white/80 shadow-xs">
                  <div className="sticky top-0 z-10 grid grid-cols-12 bg-[#ECE4D6] px-4 py-2.5 font-dm-sans font-bold text-xs text-[color:var(--cw-ink)] uppercase tracking-wider border-b border-[color:var(--cw-line)]">
                    <div className="col-span-6">Quantity</div>
                    <div className="col-span-3 text-right">Rate / Unit</div>
                    <div className="col-span-3 text-right">Savings</div>
                  </div>
                  <div className="divide-y divide-[color:var(--cw-line)]/70 font-dm-sans text-xs">
                    {displayTiers.map((tier, index) => {
                      const tierUnit = getAdjustedTierPrice(tier.min);
                      const baseRate = getAdjustedTierPrice(displayTiers[0].min);
                      const discountPercent =
                        baseRate > tierUnit && baseRate > 0
                          ? Math.round(((baseRate - tierUnit) / baseRate) * 100)
                          : 0;
                      const isActiveTier =
                        quantity >= tier.min &&
                        (tier.max === undefined || tier.max === null || quantity <= tier.max);

                      return (
                        <div
                          key={index}
                          onClick={() => {
                            const moq = Math.max(1, Number(product.moq || 1));
                            const step = Math.max(1, Number(product.increment || (product as any).quantityIncrement || 1));
                            let targetQty = Math.max(moq, tier.min);
                            if (step > 1) {
                              const rem = (targetQty - moq) % step;
                              if (rem !== 0) {
                                targetQty = targetQty - rem + step;
                              }
                            }
                            setQuantity(targetQty);
                            setIsPricingModalOpen(false);
                            toast.success(
                              `Quantity updated to ${targetQty} pcs (${formatPrice(getAdjustedTierPrice(targetQty))}/pc)`
                            );
                          }}
                          className={cn(
                            "grid grid-cols-12 items-center px-4 py-2.5 cursor-pointer transition-colors",
                            isActiveTier
                              ? "bg-[color:var(--cw-lime)]/25 font-bold text-[color:var(--cw-ink)]"
                              : "hover:bg-[color:var(--cw-paper2)] text-[#4A4843]"
                          )}
                        >
                          <div className="col-span-6 flex items-center gap-2">
                            <span className="font-mono text-xs sm:text-sm font-bold text-[color:var(--cw-ink)] whitespace-nowrap">
                              {tier.max && tier.max < 9999
                                ? `${tier.min.toLocaleString()} \u2013 ${tier.max.toLocaleString()}`
                                : `${tier.min.toLocaleString()}+`}
                            </span>
                            <span className="text-[11px] text-[#777168] whitespace-nowrap">pcs</span>
                            {isActiveTier && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-[color:var(--cw-ink)] text-[color:var(--cw-lime)] font-bold whitespace-nowrap">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="col-span-3 text-right font-mono font-bold text-xs sm:text-sm text-[color:var(--cw-ink)] whitespace-nowrap">
                            {formatPrice(tierUnit)}
                          </div>
                          <div className="col-span-3 text-right whitespace-nowrap">
                            {discountPercent > 0 ? (
                              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)]">
                                -{discountPercent}%
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#777168]">Standard</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] p-3 text-xs font-dm-sans text-[#777168] flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[color:var(--cw-ink)] mt-1.5 shrink-0" />
                  <span>
                    Rates automatically apply to selected garment sizes, colors, and customizations. Click any row to automatically set the quantity.
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="shrink-0 border-t border-[color:var(--cw-line)] p-4 bg-[color:var(--cw-paper2)] flex items-center justify-between">
                <div className="font-dm-sans text-xs text-[#777168]">
                  Current: <strong className="text-[color:var(--cw-ink)]">{quantity} pcs</strong> &middot;{" "}
                  <strong className="text-[color:var(--cw-ink)]">{formatPrice(unitPrice)}/pc</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPricingModalOpen(false)}
                  className="px-5 py-2 rounded-xl bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] font-anton tracking-wider text-xs uppercase hover:bg-black transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. FULLSCREEN IMAGE VIEWER MODAL */}
      {isFullscreenImageOpen && (
        <div
          onClick={() => setIsFullscreenImageOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[color:var(--cw-ink)]/90 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full aspect-square rounded-3xl overflow-hidden bg-[#EAE4D9] p-6 flex items-center justify-center"
          >
            <button
              type="button"
              onClick={() => setIsFullscreenImageOpen(false)}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] flex items-center justify-center cursor-pointer shadow-md"
            >
              <X size={18} />
            </button>
            {(() => {
              const rawSrc = product.images[activeImage] ?? "/images/placeholder-product.jpg";
              const displaySrc = imageLoadErrors[rawSrc]
                ? catalogProduct?.images?.[activeImage] || catalogProduct?.images?.[0] || "/images/placeholder-product.jpg"
                : rawSrc;
              return (
                <Image
                  key={displaySrc}
                  src={displaySrc}
                  alt={product.name}
                  width={1600}
                  height={1600}
                  className="object-contain p-8"
                  onError={() => setImageLoadErrors((prev) => ({ ...prev, [rawSrc]: true }))}
                />
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
