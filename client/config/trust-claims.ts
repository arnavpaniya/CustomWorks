// TODO: confirm with owner before any of these claims are shown publicly.
// The site currently contradicts itself: "Estd 2026" versus "4+ Years Experience".
export const TRUST_CLAIMS = {
  ownerConfirmed: false,
  claims: [
    { id: "established", value: "Estd 2026", location: "MarqueeDivider" },
    { id: "experience", value: "4+ Years Experience", location: "WhyUs stats" },
    { id: "products_sold", value: "18,000+ Products Sold", location: "WhyUs stats" },
    { id: "orders_live", value: "4,000+ Orders Live", location: "WhyUs stats" },
    { id: "trusted_brands", value: "250+ Trusted Brands", location: "WhyUs stats" },
    { id: "premium_products", value: "40+ Premium Products", location: "WhyUs stats" },
    { id: "quality_checks", value: "100% Quality Checks", location: "WhyUs stats" },
    { id: "encryption", value: "256-bit encryption / 256-bit SSL", location: "WhyUs, product detail" },
    { id: "ratings", value: "Catalog ratings and review counts", location: "Product catalog and product pages" },
    { id: "testimonials", value: "Customer testimonials and named reviews", location: "Home and product pages" },
  ],
  displayValues: {
    productsSold: "18,000+",
    ordersLive: "4,000+",
    trustedBrands: "250+",
    deliverySpeed: "Express",
    premiumProducts: "40+",
    qualityCheck: "100%",
    experience: "4+ Years",
  },
} as const;
