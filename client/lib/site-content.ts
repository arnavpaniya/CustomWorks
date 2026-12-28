"use client";

import { useState, useEffect } from "react";
import { Product } from "@/components/product/ProductCard";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";

export interface AnnouncementConfig {
  enabled: boolean;
  badge: string;
  text: string;
  link: string;
}

export interface ContactConfig {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  supportNote: string;
  mapUrl: string;
}

export interface SocialMediaItem {
  id: string;
  platform: string;
  url: string;
  handle?: string;
  active?: boolean;
}

export interface LinksConfig {
  instagram: string;
  whatsapp: string;
  shop: string;
  corporate: string;
  about: string;
  contact: string;
  designerName: string;
  designerUrl: string;
  socials?: SocialMediaItem[];
  [key: string]: any;
}

export interface HeroConfig {
  line1: string;
  line2: string;
  line3: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  taglinePaperNote: string;
  categoryNote: string;
}

export interface FooterConfig {
  tagline: string;
  copyrightText: string;
  newsletterBadge?: string;
  newsletterHeadline?: string;
  newsletterSubtitle?: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  review: string;
  rating: number;
  gender: "man" | "woman" | "neutral";
  avatarUrl?: string;
  active?: boolean;
}

export interface ClientPartnerItem {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl?: string;
  active?: boolean;
}

export interface SpotlightConfig {
  badge: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  originalPrice: number;
  salePrice: number;
  unit: string;
  specs: string;
  link: string;
}

export interface StatsConfig {
  productsSold: string;
  ordersLive: string;
  trustedBrands: string;
  deliverySpeed: string;
  premiumProductsCount?: string;
  premiumProducts?: string;
  qualityCheck?: string;
  experience?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  active: boolean;
}

export interface ShippingMethodItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  freeAbove?: number;
  estimatedDays?: string;
  active: boolean;
}

export interface CouponItem {
  id: string;
  code: string;
  description?: string;
  discountType: "percentage" | "flat";
  discountValue: number;
  minOrder?: number;
  maxDiscount?: number;
  active: boolean;
}

export interface TaxConfig {
  defaultGstPct: number;
  pricesIncludeGst: boolean;
  showTaxBreakdown: boolean;
  originState: string;
  intraStateCgstPct: number;
  intraStateSgstPct: number;
  interStateIgstPct: number;
  hsnCodeDefault?: string;
}

export interface SiteContentData {
  announcement: AnnouncementConfig;
  contact: ContactConfig;
  links: LinksConfig;
  hero: HeroConfig;
  footer: FooterConfig;
  testimonials: TestimonialItem[];
  clients: ClientPartnerItem[];
  spotlight: SpotlightConfig;
  stats: StatsConfig;
  variables: Record<string, string>;
  categories?: CategoryItem[];
  shippingMethods?: ShippingMethodItem[];
  coupons?: CouponItem[];
  taxConfig?: TaxConfig;
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  announcement: {
    enabled: true,
    badge: "OPENING SALE",
    text: "Get custom printed merchandise for your brand. Direct studio support & fast turnaround!",
    link: "/products",
  },
  contact: {
    phone: "+91 96320 22529",
    whatsapp: "919632022529",
    email: "orders@customworks.in",
    address: "Bangalore, Karnataka, India",
    supportNote: "(we reply fast 💬)",
    mapUrl: "https://maps.google.com",
  },
  links: {
    instagram: "https://www.instagram.com/customworks.in?utm_source=ig_web_button_share_sheet&xtok=ZDNlZDc0MzIxNw==",
    whatsapp: "https://wa.me/919632022529",
    shop: "/products",
    corporate: "/corporate",
    about: "/about",
    contact: "/contact",
    designerName: "Arnav Paniya",
    designerUrl: "https://arnavpaniya.netlify.app/",
    socials: [
      {
        id: "soc-1",
        platform: "Instagram",
        url: "https://www.instagram.com/customworks.in?utm_source=ig_web_button_share_sheet&xtok=ZDNlZDc0MzIxNw==",
        handle: "@customworks.in",
        active: true,
      },
      {
        id: "soc-2",
        platform: "WhatsApp",
        url: "https://wa.me/919632022529",
        handle: "+91 96320 22529",
        active: true,
      },
    ],
  },
  hero: {
    line1: "We turn",
    line2: "“CAN YOU MAKE THIS?”",
    line3: "“WHERE DID YOU GET THAT?”",
    subtitle: "Custom printed products for your ideas, your people and your moments.",
    primaryCtaText: "Shop Products",
    primaryCtaLink: "/products",
    secondaryCtaText: "Bulk & Corporate Orders",
    secondaryCtaLink: "/corporate",
    taglinePaperNote: "YOUR IDEA. OUR PRINT. :)",
    categoryNote: "APPAREL, DRINKWARE, STATIONERY & CORPORATE MERCH",
  },
  footer: {
    tagline: "We turn “CAN YOU MAKE THIS?” into “WHERE DID YOU GET THAT?”",
    copyrightText: "CustomWorks. All rights reserved.",
    newsletterBadge: "The CustomWorks Print Club",
    newsletterHeadline: "Get 10% Off Your First Run + Monthly Print Drops",
    newsletterSubtitle: "Join founders, creative directors, and merch makers receiving fresh paper guides, custom finishing spotlights, and exclusive studio discounts.",
  },
  testimonials: [
    {
      id: "client-1",
      name: "IEEE Signal Processing Society",
      role: "Organising Committee",
      review: "The print quality was immaculate and delivery was right on schedule. The CustomWorks team made the entire ordering process seamless for our symposium.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/1.webp",
      active: true,
    },
    {
      id: "client-2",
      name: "BOUNCE",
      role: "Brand & Creative Lead",
      review: "Flawless color reproduction and premium finish. Our brand merchandise came out looking sharp and received great feedback from everyone.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/2.webp",
      active: true,
    },
    {
      id: "client-3",
      name: "Bright Life Educational Trust",
      role: "Trust Coordinator",
      review: "Exceptional attention to detail and reliable service. Everything was neatly packed and delivered within our timeline.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/3.webp",
      active: true,
    },
    {
      id: "client-4",
      name: "MISTA",
      role: "Team Coordinator",
      review: "Top-notch fabric quality and solid screen printing. The prints have held up really well even after multiple washes.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/4.webp",
      active: true,
    },
    {
      id: "client-5",
      name: "IRIS Forum NMIT",
      role: "Core Team Member",
      review: "CustomWorks handled our bulk order with great care. The print clarity exceeded our expectations and made our event stand out.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/5.webp",
      active: true,
    },
    {
      id: "client-6",
      name: "Utsaha Vaibhava (BMSIT&M)",
      role: "Fest Organising Committee",
      review: "CustomWorks handled our college fest merchandise with great care. The print clarity, vibrant colors, and fast delivery made our event coordination completely stress-free.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/6.webp",
      active: true,
    },
    {
      id: "client-7",
      name: "Semiconductors for Optoelectronic Devices",
      role: "Symposium Secretariat",
      review: "Professional print standards and elegant cardstock finish. Truly elevated the look of our conference materials.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/7.webp",
      active: true,
    },
    {
      id: "client-8",
      name: "CRCLE",
      role: "Design Lead",
      review: "Great communication, sharp execution, and premium feel. Exactly what we envisioned for our studio merchandise.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/8.webp",
      active: true,
    },
    {
      id: "client-9",
      name: "Team Arion",
      role: "Motorsports Team Lead",
      review: "Outstanding print durability and comfortable materials. The entire crew loved the finish and detailing.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/9.webp",
      active: true,
    },
    {
      id: "client-10",
      name: "Cuticle Culture",
      role: "Studio Founder",
      review: "Loved the quality and clean finish! The colors turned out vibrant and the customer service was quick and supportive.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/10.webp",
      active: true,
    },
    {
      id: "client-11",
      name: "SE Studio",
      role: "Creative Director",
      review: "Reliable quality and great value. The team accommodated our specific customisation requests without any hassle.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/11.webp",
      active: true,
    },
    {
      id: "client-12",
      name: "JP Fitness",
      role: "Operations Manager",
      review: "Comfortable apparel, breathable fabric, and durable printing. Perfect for our fitness community.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/12.webp",
      active: true,
    },
    {
      id: "client-13",
      name: "MS Fabrications",
      role: "Operations Head",
      review: "Durable, high-grade materials and neat finish. Highly recommend CustomWorks for reliable bulk orders.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/13.webp",
      active: true,
    },
    {
      id: "client-14",
      name: "Prathyaksha Fashion",
      role: "Production Manager",
      review: "Fine print precision, premium stock, and quick turnaround. A pleasure to collaborate with for custom merchandise.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/14.webp",
      active: true,
    },
    {
      id: "client-15",
      name: "Clayflora.co",
      role: "Artisan Studio Lead",
      review: "Beautiful craftsmanship and attention to subtle texture details. Everything arrived safely and beautifully packaged.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/15.webp",
      active: true,
    },
    {
      id: "client-16",
      name: "Brahmagiri Tea & Coffee",
      role: "Retail & Brand Manager",
      review: "Rich colors, accurate branding, and sturdy packaging. CustomWorks delivers consistent quality every single time.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/16.webp",
      active: true,
    },
    {
      id: "client-17",
      name: "TEDx BMSITM",
      role: "Convenor & Organising Team",
      review: "The delegate deliverables were a huge hit! Crisp printing, vibrant colors, and dependable delivery right before our conference.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/17.webp",
      active: true,
    },
    {
      id: "client-18",
      name: "Vriddhi Vasthram",
      role: "Brand Director",
      review: "Superb print quality and excellent fabric touch. They really understand customisation and bulk production standards.",
      rating: 5,
      gender: "neutral",
      avatarUrl: "/customer-list/18.webp",
      active: true,
    },
  ],
  clients: Array.from({ length: 18 }, (_, i) => ({
    id: `client-${i + 1}`,
    name: `Partner Brand ${i + 1}`,
    logoUrl: `/customer-list/${i + 1}.webp`,
    active: true,
  })),
  spotlight: {
    badge: "Signature Series",
    tag: "Signature Product Spotlight",
    title: "Premium Visiting Cards",
    subtitle: "Bespoke Print Standards",
    description:
      "Our most sought-after business card configuration, designed to elevate your professional presence. Crafted from heavy-weight 300 GSM stock with a premium fine-grain matte finish that feels as good as it looks.",
    image: "/products/visiting-cards/visiting-card-1.webp",
    originalPrice: 1.75,
    salePrice: 1.20,
    unit: "/ card",
    specs: "300 GSM • Double-Sided • Sharp",
    link: "/products/visiting-cards",
  },
  stats: {
    productsSold: "18,000+",
    ordersLive: "4,000+",
    trustedBrands: "250+",
    deliverySpeed: "Express",
    premiumProductsCount: "40+",
    premiumProducts: "40+",
    qualityCheck: "100%",
    experience: "4+ Years",
  },
  variables: {
    min_order_free_shipping: "1000",
    standard_delivery_fee: "50",
    support_hours: "Mon - Sat: 9:30 AM - 7:30 PM",
    turnaround_days: "3 to 5 business days",
    gst_percent: "18",
    volume_discount_tier_1_pct: "10",
    volume_discount_tier_2_pct: "18",
    volume_discount_tier_3_pct: "25",
  },
  categories: [
    { id: "business-cards", name: "Business Cards", slug: "business-cards", description: "Visiting cards & card accessories", active: true },
    { id: "apparel", name: "Apparel & Uniforms", slug: "apparel-uniforms", description: "T-Shirts, Hoodies, Polos, and Workwear", active: true },
    { id: "corporate-identity", name: "Corporate Identity", slug: "corporate-identity", description: "Lanyards, ID badges, letterheads, seals", active: true },
    { id: "marketing", name: "Marketing & Promotions", slug: "marketing-promotions", description: "Flyers, brochures, standees, posters", active: true },
    { id: "gifting", name: "Corporate Gifting", slug: "corporate-gifting", description: "Drinkware, bottles, diaries, gift sets", active: true },
    { id: "stickers", name: "Stickers & Tags", slug: "stickers-tags", description: "Vinyl stickers, packaging tags, labels", active: true },
    { id: "stationery", name: "Office & Stationery", slug: "office-stationery", description: "Envelopes, folders, notebooks, pens", active: true },
    { id: "speciality", name: "Speciality Printing", slug: "speciality-printing", description: "Acrylic, wood engraving, banners", active: true },
  ],
  shippingMethods: [
    { id: "standard", name: "Standard Surface Delivery", description: "Reliable surface transport across India", price: 50, freeAbove: 1000, estimatedDays: "3-5 Business Days", active: true },
    { id: "express", name: "Priority Air Express", description: "Fast-tracked air courier for urgent runs", price: 150, freeAbove: 5000, estimatedDays: "1-2 Business Days", active: true },
    { id: "ceo_delivery", name: "Special Delivery by CEO Himself", description: "White-glove priority hand delivery directly by our CEO", price: 25000, freeAbove: 0, estimatedDays: "VIP Hand Delivery", active: true },
  ],
  coupons: [],
  taxConfig: {
    defaultGstPct: 18,
    pricesIncludeGst: true,
    showTaxBreakdown: true,
    originState: "Karnataka",
    intraStateCgstPct: 9,
    intraStateSgstPct: 9,
    interStateIgstPct: 18,
    hsnCodeDefault: "4911",
  },
};

// Global in-memory cache to prevent duplicate fetches across components
let cachedSiteContent: SiteContentData | null = null;
let fetchPromise: Promise<SiteContentData> | null = null;
const listeners = new Set<(data: SiteContentData) => void>();

export function getCachedSiteContent(): SiteContentData {
  return cachedSiteContent || DEFAULT_SITE_CONTENT;
}

function safeParseJson<T>(raw: any, fallback: T): T {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw as T;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function fetchSiteContent(): Promise<SiteContentData> {
  if (cachedSiteContent) return cachedSiteContent;
  if (fetchPromise) return fetchPromise;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";

  fetchPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(`${apiUrl}/settings/public`, {
        signal: controller.signal,
        next: { revalidate: 60 },
      });
      clearTimeout(timeoutId);
      if (!res.ok) {
        throw new Error(`Failed to fetch settings: status ${res.status}`);
      }
      const data = await res.json();
      const s = data.settings || {};

      const content: SiteContentData = {
        announcement: safeParseJson(s.site_announcement, DEFAULT_SITE_CONTENT.announcement),
        contact: safeParseJson(s.site_contact, DEFAULT_SITE_CONTENT.contact),
        links: safeParseJson(s.site_links, DEFAULT_SITE_CONTENT.links),
        hero: safeParseJson(s.site_hero, DEFAULT_SITE_CONTENT.hero),
        footer: safeParseJson(s.site_footer, DEFAULT_SITE_CONTENT.footer),
        testimonials: (() => {
          const parsed = safeParseJson(s.site_testimonials, DEFAULT_SITE_CONTENT.testimonials);
          if (Array.isArray(parsed) && parsed.length > 0 && !parsed.some((t: any) => t.name === "Dr. Sandeep Kumar")) {
            return parsed;
          }
          return DEFAULT_SITE_CONTENT.testimonials;
        })(),
        clients: safeParseJson(s.site_clients, DEFAULT_SITE_CONTENT.clients),
        spotlight: safeParseJson(s.site_spotlight, DEFAULT_SITE_CONTENT.spotlight),
        stats: safeParseJson(s.site_stats, DEFAULT_SITE_CONTENT.stats),
        variables: safeParseJson(s.site_variables, DEFAULT_SITE_CONTENT.variables),
        categories: safeParseJson(s.site_categories, DEFAULT_SITE_CONTENT.categories),
        shippingMethods: safeParseJson(s.site_shipping_methods, DEFAULT_SITE_CONTENT.shippingMethods),
        coupons: safeParseJson(s.site_coupons, DEFAULT_SITE_CONTENT.coupons),
        taxConfig: safeParseJson(s.site_tax_config, DEFAULT_SITE_CONTENT.taxConfig),
      };

      cachedSiteContent = content;
      listeners.forEach((l) => l(content));
      return content;
    } catch {
      cachedSiteContent = DEFAULT_SITE_CONTENT;
      return DEFAULT_SITE_CONTENT;
    } finally {
      fetchPromise = null;
    }
  })();

  return fetchPromise;
}

export function useSiteContent() {
  const [content, setContent] = useState<SiteContentData>(cachedSiteContent || DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState(!cachedSiteContent);

  useEffect(() => {
    let isMounted = true;

    const handleUpdate = (updated: SiteContentData) => {
      if (isMounted) {
        setContent(updated);
        setLoading(false);
      }
    };

    listeners.add(handleUpdate);

    fetchSiteContent().then((data) => {
      if (isMounted) {
        setContent(data);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      listeners.delete(handleUpdate);
    };
  }, []);

  return { content, loading };
}

let activeStoreProducts: Product[] = [...PRODUCTS_CATALOG];

export function getStoreProducts(): Product[] {
  return activeStoreProducts;
}

export function getStoreProduct(idOrSlug: string): Product | undefined {
  if (!idOrSlug) return undefined;
  const norm = String(idOrSlug).toLowerCase().trim();
  return (
    activeStoreProducts.find(
      (p) => String(p.id).toLowerCase() === norm || String(p.slug).toLowerCase() === norm
    ) ||
    PRODUCTS_CATALOG.find(
      (p) => String(p.id).toLowerCase() === norm || String(p.slug).toLowerCase() === norm
    )
  );
}

export function setStoreProducts(products: Product[]) {
  activeStoreProducts = products;
}

// Hook for fetching dynamic products with catalog fallback
export function useDynamicProducts() {
  const [products, setProducts] = useState<Product[]>(activeStoreProducts);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";

    async function loadProducts() {
      try {
        setLoading(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        const res = await fetch(`${apiUrl}/products/public`, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error("Status " + res.status);
        const data = await res.json();
        if (data && Array.isArray(data.products) && data.products.length > 0) {
          // Map backend products to storefront Product structure, enriching with catalog metadata
          const mapped: Product[] = data.products.map((p: any) => {
            const catalogMatch = PRODUCTS_CATALOG.find(
              (cp) =>
                cp.id === p.id ||
                cp.slug === p.slug ||
                cp.name?.toLowerCase().trim() === (p.name || "").toLowerCase().trim()
            );

            // Determine image(s)
            let resolvedImages: string[] = [];
            if (p.images) {
              const rawList = Array.isArray(p.images)
                ? p.images
                : typeof p.images === "string"
                ? p.images.split(/[\n,]+/).map((s: string) => s.trim()).filter(Boolean)
                : [];

              resolvedImages = rawList
                .flatMap((img: string) => {
                  const s = String(img).trim();
                  if (!s) return [];
                  if (s.includes(",")) return s.split(",").map((part) => part.trim()).filter(Boolean);
                  return [s];
                })
                .map((imgStr: string) => {
                  if (imgStr.startsWith("http") || imgStr.startsWith("/") || imgStr.startsWith("data:")) {
                    return imgStr;
                  }
                  return `/products/${imgStr}`;
                });
            }
            if (resolvedImages.length === 0 && catalogMatch?.images) {
              resolvedImages = catalogMatch.images;
            }
            if (resolvedImages.length === 0) {
              resolvedImages = ["/products/custom-tshirts/tshirt.webp"];
            }

            // Determine category: preserve explicit custom categories, otherwise use catalog definition
            const rawCat = p.category?.trim();
            const resolvedCategory =
              (rawCat && rawCat !== "Apparel & Uniforms" ? rawCat : catalogMatch?.category) ||
              rawCat ||
              catalogMatch?.category ||
              "Apparel & Uniforms";

            // Resolve dynamic options / variants if provided by backend or catalog
            let resolvedOptions = p.options || catalogMatch?.options;
            if (!resolvedOptions && p.variants && Array.isArray(p.variants) && p.variants.length > 0) {
              resolvedOptions = [
                {
                  id: "variant",
                  name: "Options",
                  key: "variant",
                  type: "select" as const,
                  choices: p.variants.map((v: any) => ({
                    value: typeof v === "string" ? v : v.name || v.id,
                    label: typeof v === "string" ? v : v.name || v.id,
                    priceDelta: Number(v.priceDelta) || 0,
                  })),
                  defaultValue: typeof p.variants[0] === "string" ? p.variants[0] : p.variants[0].name || p.variants[0].id,
                },
              ];
            }

            // Resolve dynamic price tiers from backend price_tiers or pricing_rules or catalog
            const resolvedTiers = (Array.isArray(p.price_tiers) && p.price_tiers.length > 0 ? p.price_tiers : null) ||
              (Array.isArray(p.priceTiers) && p.priceTiers.length > 0 ? p.priceTiers : null) ||
              (typeof p.pricing_rules === "string" && p.pricing_rules.startsWith("[") ? JSON.parse(p.pricing_rules) : null) ||
              catalogMatch?.priceTiers;

            const backendInc = Number(p.increment ?? p.quantityIncrement ?? p.quantity_increment);
            const catalogInc = Number(catalogMatch?.increment ?? (catalogMatch as any)?.quantityIncrement);
            const resolvedIncrement = (backendInc && backendInc > 1)
              ? backendInc
              : (catalogInc && catalogInc > 1 ? catalogInc : (backendInc || 1));

            const rawMoq = p.moq ?? p.minOrderQuantity ?? p.min_order_quantity;
            const firstTierMin = resolvedTiers && resolvedTiers.length > 0 ? Number(resolvedTiers[0].min) : undefined;
            const resolvedMoq = (rawMoq !== undefined && rawMoq !== null && !isNaN(Number(rawMoq)))
              ? Math.max(1, Number(rawMoq))
              : (firstTierMin !== undefined && Number.isFinite(firstTierMin) && firstTierMin >= 1)
              ? firstTierMin
              : (catalogMatch?.moq || 1);

            return {
              id: String(p.id),
              name: p.name || catalogMatch?.name || "Product",
              category: resolvedCategory,
              slug: p.slug || catalogMatch?.slug || p.id.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
              basePrice: Number(p.price) || catalogMatch?.basePrice || 0,
              images: resolvedImages,
              badge: p.badge || catalogMatch?.badge || (p.status !== "Active" ? p.status : undefined),
              moq: resolvedMoq,
              increment: resolvedIncrement,
              quantityIncrement: resolvedIncrement,
              description: p.description || catalogMatch?.description || "",
              specifications: p.specifications || (catalogMatch as any)?.specifications,
              careInstructions: p.careInstructions || p.care_instructions || (catalogMatch as any)?.careInstructions,
              rating: Number(p.rating) || catalogMatch?.rating || 4.9,
              reviewCount: Number(p.reviewCount) || catalogMatch?.reviewCount || 124,
              isNew: catalogMatch?.isNew,
              isQuoteOnly: catalogMatch?.isQuoteOnly,
              gstRate: Number(p.gst_rate ?? p.gstRate ?? catalogMatch?.gstRate ?? 18),
              originalPrice: Number(p.original_price ?? p.originalPrice ?? catalogMatch?.originalPrice ?? p.price ?? 0),
              customizerType: p.customizer_type || p.customizerType || catalogMatch?.customizerType || "standard-tiers",
              priceTiers: resolvedTiers,
              options: resolvedOptions,
            };
          });

          if (isMounted) {
            // Put backend products first, followed by remaining catalog products
            const existingIds = new Set(mapped.map((p) => p.id));
            const remaining = PRODUCTS_CATALOG.filter((cp) => !existingIds.has(cp.id));
            const combined = [...mapped, ...remaining];
            setStoreProducts(combined);
            setProducts(combined);
            // Trigger cart price & rule recalculation if cart store is initialized
            try {
              const { useCartStore } = await import("@/store/cart.store");
              if (useCartStore?.getState()?.recalculateCartPrices) {
                useCartStore.getState().recalculateCartPrices();
              }
            } catch {}
          }
        }
      } catch (e) {
        // Fall back gracefully to PRODUCTS_CATALOG
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return { products, loading };
}

export function useCategories() {
  const { content } = useSiteContent();
  return content.categories || DEFAULT_SITE_CONTENT.categories || [];
}

export function useShippingMethods() {
  const { content } = useSiteContent();
  return content.shippingMethods || DEFAULT_SITE_CONTENT.shippingMethods || [];
}

export function useCoupons() {
  const { content } = useSiteContent();
  return content.coupons || DEFAULT_SITE_CONTENT.coupons || [];
}

export function useTaxConfig() {
  const { content } = useSiteContent();
  return content.taxConfig || DEFAULT_SITE_CONTENT.taxConfig;
}
