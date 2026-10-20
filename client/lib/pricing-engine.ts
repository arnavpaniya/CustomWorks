import { ProductCatalogItem, PriceTier } from "./products-catalog";

export interface PricingResult {
  unitPrice: number;
  totalPrice: number;
  isEmailEnquiry: boolean;
  message?: string;
  originalUnitPrice?: number;
  originalTotalPrice?: number;
  breakdown?: {
    baseRate: number;
    adjustments: { name: string; amount: number }[];
    area?: number;
    quantity: number;
  };
}

export function lookupTierPrice(tiers: PriceTier[], qty: number): number {
  if (!tiers || tiers.length === 0) return 0;
  
  // Find the exact matching tier
  const exactTier = tiers.find(t => qty >= t.min && qty <= t.max);
  if (exactTier) return exactTier.price;

  // Fallback: If quantity is below the minimum tier, use the first tier price
  const firstTier = tiers[0];
  if (qty < firstTier.min) return firstTier.price;

  // Fallback: If quantity is above the maximum tier, use the last tier price
  const lastTier = tiers[tiers.length - 1];
  if (qty > lastTier.max) return lastTier.price;

  return 0;
}

export function calculatePricing(
  product: ProductCatalogItem,
  subproductId: string | undefined,
  quantity: number,
  options: Record<string, any> = {}
): PricingResult {
  const result: PricingResult = {
    unitPrice: 0,
    totalPrice: 0,
    isEmailEnquiry: false,
    breakdown: {
      baseRate: 0,
      adjustments: [],
      quantity
    }
  };

  // 1. Email-quote Categories (Custom Apparel & Embroidery)
  if (product.isQuoteOnly || product.customizerType === "email-quote-only" || product.id === "custom-apparel") {
    result.isEmailEnquiry = true;
    result.unitPrice = 0;
    result.totalPrice = 0;
    result.message = "Enquiry via Email";
    return result;
  }

  // 2. Specific Subproduct Email Enquiry triggers
  if (product.id === "bulk-flyers") {
    result.isEmailEnquiry = true;
    result.unitPrice = 0;
    result.totalPrice = 0;
    result.message = "Bulk offset flyer pricing is strictly by email quotation.";
    return result;
  }

  // 3. Business Cards Calculation
  if (product.customizerType === "business-cards") {
    const tiersToUse = product.priceTiers || [];
    if (tiersToUse.length === 0) {
      return result;
    }
    const normalBaseRateFromTiers = lookupTierPrice(tiersToUse, quantity);
    
    // Single side = Price ÷ 2
    const printSides = options.printSides || "double-sided";
    const isSingleSided = printSides === "single-sided";
    
    // Rounded edges = +₹0.95/card
    const corners = options.corners || "sharp";
    const isRounded = corners === "rounded";
    const cornersAdj = isRounded ? 0.95 : 0;

    // GSM adjustment
    const gsm = options.gsm || "300gsm";
    let gsmAdj = 0;
    if (gsm === "350gsm") {
      gsmAdj = 0.75;
    } else if (gsm === "400gsm") {
      gsmAdj = 1.75;
    }

    // Normal calculation (before sale)
    const normalBaseRate = isSingleSided ? normalBaseRateFromTiers / 2 : normalBaseRateFromTiers;
    const normalUnitPrice = normalBaseRate + cornersAdj + gsmAdj;

    // Opening Sale pricing logic
    let baseRateFromTiers = normalBaseRateFromTiers;
    const isStandardConfig = 
      product.id === "visiting-card-300gsm" &&
      gsm === "300gsm" &&
      corners === "sharp" &&
      printSides === "double-sided";

    if (isStandardConfig) {
      baseRateFromTiers = Math.min(normalBaseRateFromTiers, 1.2);
    }
    
    const baseRate = isSingleSided ? baseRateFromTiers / 2 : baseRateFromTiers;
    
    if (result.breakdown) {
      result.breakdown.baseRate = baseRateFromTiers;
      if (isSingleSided) {
        result.breakdown.adjustments.push({
          name: "Single Sided discount (50% off base)",
          amount: -(baseRateFromTiers / 2)
        });
      }
    }

    if (isRounded && result.breakdown) {
      result.breakdown.adjustments.push({
        name: "Rounded Edges premium",
        amount: 0.95
      });
    }

    if (gsmAdj > 0 && result.breakdown) {
      result.breakdown.adjustments.push({
        name: `${gsm.toUpperCase()} Paper premium`,
        amount: gsmAdj
      });
    }

    const unitPrice = baseRate + cornersAdj + gsmAdj;
    result.unitPrice = Number(unitPrice.toFixed(2));
    result.totalPrice = Number((result.unitPrice * quantity).toFixed(2));

    if (isStandardConfig && normalUnitPrice > unitPrice) {
      result.originalUnitPrice = Number(normalUnitPrice.toFixed(2));
      result.originalTotalPrice = Number((normalUnitPrice * quantity).toFixed(2));
    }

    return result;
  }

  // Diaries Calculation
  if (product.id === "corporate-diaries" || product.id === "diaries-a5") {
    const size = options.size || "a5";
    const isA4 = size === "a4";
    const tiersToUse = isA4 
      ? [
          { min: 10, max: 49, price: 450.00 },
          { min: 50, max: 99, price: 430.00 },
          { min: 100, max: 299, price: 410.00 },
          { min: 300, max: 499, price: 390.00 },
          { min: 500, max: 999, price: 370.00 },
          { min: 1000, max: 999999, price: 350.00 }
        ]
      : [
          { min: 10, max: 49, price: 310.00 },
          { min: 50, max: 99, price: 305.00 },
          { min: 100, max: 299, price: 300.00 },
          { min: 300, max: 499, price: 295.00 },
          { min: 500, max: 999, price: 290.00 },
          { min: 1000, max: 999999, price: 275.00 }
        ];

    const unitPrice = lookupTierPrice(tiersToUse, quantity);
    result.unitPrice = unitPrice;
    result.totalPrice = Number((unitPrice * quantity).toFixed(2));
    
    if (result.breakdown) {
      result.breakdown.baseRate = unitPrice;
    }
    return result;
  }

  // 4. Banners Calculation
  if (product.customizerType === "banners" || product.customizerType === "area-tiers") {
    const dimensions = options.bannerDimensions || { width: 6, height: 4 };
    const width = Number(dimensions.width) || 6;
    const height = Number(dimensions.height) || 4;
    const calculatedArea = width * height;
    const area = Math.max(9, calculatedArea);

    const bannerType = options.bannerType || "normal";
    let sqftPrice = 0;
    let typeName = "Normal Flex Banner (Frontlit)";

    // Define tiers for each banner option
    const flexTiers = [
      { min: 1, max: 49, price: 35.00 },
      { min: 50, max: 249, price: 31.00 },
      { min: 250, max: 499, price: 27.00 },
      { min: 500, max: 750, price: 22.00 },
      { min: 751, max: 999999, price: 22.00 }
    ];

    const starflexTiers = [
      { min: 1, max: 49, price: 45.00 },
      { min: 50, max: 249, price: 41.00 },
      { min: 250, max: 499, price: 37.00 },
      { min: 500, max: 750, price: 32.00 },
      { min: 751, max: 999999, price: 32.00 }
    ];

    const starflexWoodTiers = [
      { min: 1, max: 49, price: 55.00 },
      { min: 50, max: 249, price: 52.00 },
      { min: 250, max: 499, price: 50.00 },
      { min: 500, max: 999999, price: 50.00 }
    ];

    const starflexSteelTiers = [
      { min: 1, max: 999999, price: 95.00 }
    ];

    if (bannerType === "starflex") {
      sqftPrice = lookupTierPrice(starflexTiers, area);
      typeName = "Premium Starflex Banner";
    } else if (bannerType === "starflex-wood") {
      sqftPrice = lookupTierPrice(starflexWoodTiers, area);
      typeName = "Starflex Banner (Wooden Frame)";
    } else if (bannerType === "starflex-steel") {
      sqftPrice = lookupTierPrice(starflexSteelTiers, area);
      typeName = "Starflex Banner (Steel Frame)";
    } else {
      sqftPrice = lookupTierPrice(flexTiers, area);
    }

    const bannerUnitPrice = sqftPrice * area;
    result.unitPrice = Number(bannerUnitPrice.toFixed(2));
    result.totalPrice = Number((bannerUnitPrice * quantity).toFixed(2));
    
    if (result.breakdown) {
      result.breakdown.baseRate = lookupTierPrice(flexTiers, area);
      result.breakdown.area = area;
      if (bannerType !== "normal") {
        result.breakdown.adjustments.push({
          name: `${typeName} Upgrade`,
          amount: sqftPrice - lookupTierPrice(flexTiers, area)
        });
      }
      result.breakdown.adjustments.push({
        name: `Banner Area (${width}ft x ${height}ft = ${calculatedArea.toFixed(1)} sqft${calculatedArea < 9 ? " - adjusted to min 9 sqft" : ""})`,
        amount: 0
      });
    }
    return result;
  }

  // 5. Lanyards Special Multi-Column Matrix Calculation
  if (product.customizerType === "lanyards" && product.id === "lanyards-20mm") {
    // Custom matrix logic
    const lanyardHook = options.lanyardHook || "china";
    let unitPrice = 0;

    // Define tiers
    const lanyardTiers = [
      { min: 10, max: 99, prices: { china: 55, overlock: 58, "double-china": 58, "safety-breakaway": 60 } },
      { min: 100, max: 149, prices: { china: 48, overlock: 51, "double-china": 51, "safety-breakaway": 50 } },
      { min: 150, max: 199, prices: { china: 44, overlock: 47, "double-china": 47, "safety-breakaway": 46 } },
      { min: 200, max: 249, prices: { china: 40, overlock: 43, "double-china": 43, "safety-breakaway": 42 } },
      { min: 250, max: 299, prices: { china: 36, overlock: 39, "double-china": 39, "safety-breakaway": 38 } },
      { min: 300, max: 399, prices: { china: 32, overlock: 35, "double-china": 35, "safety-breakaway": 34 } },
      { min: 400, max: 499, prices: { china: 28, overlock: 31, "double-china": 31, "safety-breakaway": 30 } },
      { min: 500, max: 999999, prices: { china: 25, overlock: 28, "double-china": 28, "safety-breakaway": 27 } }
    ];

    // Find the active tier
    let activeTier = lanyardTiers.find(t => quantity >= t.min && quantity <= t.max);
    if (!activeTier) {
      if (quantity < 10) {
        activeTier = lanyardTiers[0];
      } else {
        activeTier = lanyardTiers[lanyardTiers.length - 1];
      }
    }

    const pricesObj = activeTier.prices as Record<string, number>;
    unitPrice = pricesObj[lanyardHook] || pricesObj["china"];

    result.unitPrice = unitPrice;
    result.totalPrice = Number((unitPrice * quantity).toFixed(2));

    if (result.breakdown) {
      result.breakdown.baseRate = pricesObj["china"];
      if (lanyardHook !== "china") {
        result.breakdown.adjustments.push({
          name: `Attachment Hook Upgrade (${lanyardHook})`,
          amount: unitPrice - pricesObj["china"]
        });
      }
    }
    return result;
  }

  // 6. Generic Keychain Lanyards or other Enquiry items with > 500 check
  if (product.customizerType === "lanyards" && product.id === "keychain-lanyards") {
    if (quantity > 500) {
      result.isEmailEnquiry = true;
      result.unitPrice = 0;
      result.totalPrice = 0;
      result.message = "Order quantities above 500 units require a custom email quotation.";
      return result;
    }
  }

  // 7. Standard Tier Lookup (Envelopes, Calendars, Diaries, Brochures, Promotional Cards, etc.)
  const tiersToUse: PriceTier[] = product.priceTiers || [];

  let unitPrice = 0;
  if (tiersToUse.length > 0) {
    unitPrice = lookupTierPrice(tiersToUse, quantity);
  } else {
    // Dynamic volume scaling based on basePrice when product has no explicit tier matrix
    const base = product.basePrice || 0;
    if (quantity >= 100) {
      unitPrice = Math.round(base * 0.75); // 25% bulk volume discount
    } else if (quantity >= 50) {
      unitPrice = Math.round(base * 0.82); // 18% bulk volume discount
    } else if (quantity >= 10) {
      unitPrice = Math.round(base * 0.90); // 10% volume discount
    } else {
      unitPrice = base;
    }
  }

  // Apply generic option adjustments if options exist and have priceAdj
  if (product.options) {
    for (const opt of product.options) {
      const selectedValue = options[opt.key] ?? opt.defaultValue;
      const choice = opt.choices?.find(c => c.value === selectedValue);
      if (choice && typeof choice.priceAdj === "number") {
        unitPrice += choice.priceAdj;
        if (result.breakdown) {
          result.breakdown.adjustments.push({
            name: `${opt.name}: ${choice.label} (+₹${choice.priceAdj})`,
            amount: choice.priceAdj
          });
        }
      }
    }
  }

  result.unitPrice = Number(unitPrice.toFixed(2));
  result.totalPrice = Number((result.unitPrice * quantity).toFixed(2));
  
  if (result.breakdown) {
    result.breakdown.baseRate = lookupTierPrice(tiersToUse, quantity);
  }

  return result;
}
