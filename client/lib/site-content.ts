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

export interface LinksConfig {
  instagram: string;
  whatsapp: string;
  shop: string;
  corporate: string;
  about: string;
  contact: string;
  designerName: string;
  designerUrl: string;
  [key: string]: string;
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
  },
  testimonials: [
    {
      id: "test-1",
      name: "Dr. Sandeep Kumar",
      role: "Faculty Coordinator",
      review: "Ordered custom collar tees for our tech symposium. The logo print was sharp and the fabric was really comfortable. Saved us a lot of back-and-forth!",
      rating: 5,
      gender: "man",
      active: true,
    },
    {
      id: "test-2",
      name: "Kunal Shah",
      role: "Operations Manager",
      review: "Got our staff t-shirts and promotional mugs printed. The colors matched our branding perfectly and the print doesn't fade after washing. Highly recommend for bulk orders.",
      rating: 5,
      gender: "man",
      active: true,
    },
    {
      id: "test-3",
      name: "Ramesh Hegde",
      role: "NGO Trustee",
      review: "Needed customized notebook bundles and pens for a distribution drive. The quality was great and they accommodated our tight budget and timeline.",
      rating: 5,
      gender: "man",
      active: true,
    },
    {
      id: "test-4",
      name: "Anjali Sharma",
      role: "Cultural Coordinator",
      review: "Designed custom oversized tees for our club members. The oversized fit is exactly what we wanted and the print quality is solid. Will definitely order again.",
      rating: 5,
      gender: "woman",
      active: true,
    },
    {
      id: "test-5",
      name: "Gaurav Gowda",
      role: "Student Union President",
      review: "Our fest hoodies came out amazing! The print is thick, high-quality, and the fleece fabric is super soft. The group discount was a huge help too.",
      rating: 5,
      gender: "man",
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

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";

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
        testimonials: safeParseJson(s.site_testimonials, DEFAULT_SITE_CONTENT.testimonials),
        clients: safeParseJson(s.site_clients, DEFAULT_SITE_CONTENT.clients),
        spotlight: safeParseJson(s.site_spotlight, DEFAULT_SITE_CONTENT.spotlight),
        stats: safeParseJson(s.site_stats, DEFAULT_SITE_CONTENT.stats),
        variables: safeParseJson(s.site_variables, DEFAULT_SITE_CONTENT.variables),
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

// Hook for fetching dynamic products with catalog fallback
export function useDynamicProducts() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS_CATALOG);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";

    async function loadProducts() {
      try {
        setLoading(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500);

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
              if (Array.isArray(p.images) && p.images.length > 0) {
                resolvedImages = p.images;
              } else if (typeof p.images === "string" && p.images.trim()) {
                const imgStr = p.images.trim();
                resolvedImages = [
                  imgStr.startsWith("http") || imgStr.startsWith("/") ? imgStr : `/products/${imgStr}`,
                ];
              }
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

            // Resolve dynamic price tiers from backend pricing_rules or priceTiers
            const resolvedTiers = p.priceTiers || p.pricing_rules || catalogMatch?.priceTiers;

            return {
              id: String(p.id),
              name: p.name || catalogMatch?.name || "Product",
              category: resolvedCategory,
              slug: p.slug || catalogMatch?.slug || p.id.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
              basePrice: Number(p.price) || catalogMatch?.basePrice || 0,
              images: resolvedImages,
              badge: p.status === "Active" ? catalogMatch?.badge : (p.status || catalogMatch?.badge),
              moq: Number(p.moq) || catalogMatch?.moq || 1,
              description: p.description || catalogMatch?.description || "",
              specifications: p.specifications || (catalogMatch as any)?.specifications,
              careInstructions: p.careInstructions || p.care_instructions || (catalogMatch as any)?.careInstructions,
              rating: Number(p.rating) || catalogMatch?.rating,
              reviewCount: Number(p.reviewCount) || catalogMatch?.reviewCount,
              isNew: catalogMatch?.isNew,
              isQuoteOnly: catalogMatch?.isQuoteOnly,
              gstRate: catalogMatch?.gstRate,
              originalPrice: catalogMatch?.originalPrice,
              customizerType: catalogMatch?.customizerType,
              priceTiers: resolvedTiers,
              options: resolvedOptions,
            };
          });

          if (isMounted) {
            // Put backend products first, followed by remaining catalog products
            const existingIds = new Set(mapped.map((p) => p.id));
            const remaining = PRODUCTS_CATALOG.filter((cp) => !existingIds.has(cp.id));
            setProducts([...mapped, ...remaining]);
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
