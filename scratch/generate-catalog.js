const fs = require('fs');

const catalogPath = '/Users/arnavpaniya/customworks/client/lib/products-catalog.ts';

const tsCode = `export interface PriceTier {
  min: number;
  max: number;
  price: number;
}

export interface ProductCatalogItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  basePrice: number;
  description: string;
  moq: number;
  images: string[];
  rating: number;
  reviewCount: number;
  badge?: string;
  isNew?: boolean;
  isQuoteOnly?: boolean;
  gstExempt?: boolean;
  freeShipping?: boolean;
  gstRate?: number;
  
  // Custom metadata for our pricing engine & UI options
  customizerType: "apparel" | "business-cards" | "envelopes" | "banners" | "lanyards" | "standard-tiers" | "area-tiers" | "email-quote-only" | "upload-only";
  priceTiers?: PriceTier[]; 
  options?: {
    name: string;
    key: string;
    type: "select" | "toggle" | "range" | "text" | "dimensions";
    choices?: { label: string; value: string; priceAdj?: number }[];
    defaultValue?: any;
  }[];
}

export const PRODUCTS_CATALOG: ProductCatalogItem[] = [
  {
    id: "visiting-card-300gsm",
    gstRate: 12,
    slug: "visiting-card-300gsm",
    name: "Premium Visiting Cards",
    category: "Business Cards",
    basePrice: 1.75,
    description: "Premium-quality business cards printed on durable card stock, designed to leave a lasting professional impression. Customise your visiting cards with your logo, brand colours, contact details, and unique design elements to reflect your identity. Choose standard 300 GSM, thicker 350 GSM, or heavy-duty 400 GSM cardstock.\\n\\n• Material: Premium Card Stock (300 / 350 / 400 GSM)\\n• Finish: Smooth Matte Finish\\n• Printing Technology: High-Quality Digital Printing\\n• Card Size: Standard Visiting Card Size",
    moq: 200,
    images: [
      "/products/visiting-cards/visiting-card-1.png",
      "/products/visiting-cards/visiting-card-2.png",
      "/products/visiting-cards/visiting-card-3.png",
      "/products/visiting-cards/visiting-card-4.png",
      "/products/visiting-cards/visiting-card-guide.png"
    ],
    rating: 4.9,
    reviewCount: 154,
    customizerType: "business-cards",
    priceTiers: [
      { min: 200, max: 299, price: 1.75 },
      { min: 300, max: 399, price: 1.72 },
      { min: 400, max: 499, price: 1.69 },
      { min: 500, max: 599, price: 1.66 },
      { min: 600, max: 699, price: 1.63 },
      { min: 700, max: 799, price: 1.60 },
      { min: 800, max: 899, price: 1.57 },
      { min: 900, max: 999, price: 1.54 },
      { min: 1000, max: 1499, price: 1.50 },
      { min: 1500, max: 1999, price: 1.45 },
      { min: 2000, max: 2999, price: 1.40 },
      { min: 3000, max: 4999, price: 1.30 },
      { min: 5000, max: 7499, price: 1.25 },
      { min: 7500, max: 9999, price: 1.15 },
      { min: 10000, max: 19999, price: 1.00 },
      { min: 20000, max: 999999, price: 0.95 }
    ],
    options: [
      {
        name: "Paper GSM",
        key: "gsm",
        type: "select",
        choices: [
          { label: "300 GSM (Standard)", value: "300gsm" },
          { label: "350 GSM (+₹0.75/card)", value: "350gsm", priceAdj: 0.75 },
          { label: "400 GSM (+₹1.75/card)", value: "400gsm", priceAdj: 1.75 }
        ],
        defaultValue: "300gsm"
      },
      {
        name: "Print Sides",
        key: "printSides",
        type: "select",
        choices: [
          { label: "Double Sided", value: "double-sided" },
          { label: "Single Sided (50% off base rate)", value: "single-sided" }
        ],
        defaultValue: "double-sided"
      },
      {
        name: "Corners Finish",
        key: "corners",
        type: "select",
        choices: [
          { label: "Sharp Standard Edges", value: "sharp" },
          { label: "Rounded Edges (+₹0.95/card)", value: "rounded", priceAdj: 0.95 }
        ],
        defaultValue: "sharp"
      }
    ]
  },
  {
    id: "textured-visiting-cards",
    gstRate: 12,
    slug: "textured-visiting-cards",
    name: "Textured Visiting Cards",
    category: "Business Cards",
    basePrice: 3.50,
    description: "Premium textured visiting cards crafted to deliver a distinctive and sophisticated impression.\\n\\n• Material: Premium Textured Card Stock\\n• Finish: Elegant Surface Texture",
    moq: 500,
    images: [
      "/products/textured-visiting-cards/ChatGPT Image Jun 15, 2026, 07_35_02 PM.png",
      "/products/textured-visiting-cards/ChatGPT Image Jun 15, 2026, 07_36_23 PM.png",
      "/products/textured-visiting-cards/visiting-card-guide.png"
    ],
    rating: 4.8,
    reviewCount: 65,
    customizerType: "business-cards",
    priceTiers: [
      { min: 500, max: 599, price: 3.50 },
      { min: 600, max: 699, price: 3.45 },
      { min: 700, max: 799, price: 3.40 },
      { min: 800, max: 899, price: 3.35 },
      { min: 900, max: 999, price: 3.30 },
      { min: 1000, max: 1499, price: 3.25 },
      { min: 1500, max: 1999, price: 3.15 },
      { min: 2000, max: 2999, price: 3.05 },
      { min: 3000, max: 4999, price: 2.95 },
      { min: 5000, max: 7499, price: 2.85 },
      { min: 7500, max: 9999, price: 2.75 },
      { min: 10000, max: 19999, price: 2.65 },
      { min: 20000, max: 29999, price: 2.40 },
      { min: 30000, max: 999999, price: 2.25 }
    ],
    options: [
      {
        name: "Texture Variant",
        key: "texture",
        type: "select",
        choices: [
          { label: "White Texture", value: "white" },
          { label: "Cream Texture", value: "cream" },
          { label: "Ivory Paper", value: "ivory" },
          { label: "Criss Cross Texture", value: "criss-cross" },
          { label: "Needle Point Texture", value: "needle-point" }
        ],
        defaultValue: "white"
      },
      {
        name: "Corners Finish",
        key: "corners",
        type: "select",
        choices: [
          { label: "Sharp Standard Edges", value: "sharp" },
          { label: "Rounded Edges (+₹0.95/card)", value: "rounded", priceAdj: 0.95 }
        ],
        defaultValue: "sharp"
      }
    ]
  },
  {
    id: "metallic-visiting-cards",
    gstRate: 12,
    slug: "metallic-visiting-cards",
    name: "Metallic Finishing Visiting Card",
    category: "Business Cards",
    basePrice: 5.50,
    description: "Metallic finishing visiting cards designed to create a striking and premium visual impact. Featuring elegant metallic highlights.\\n\\n• Finish: Metallic Highlight Finish\\n• Printing: High-Resolution Digital Printing with Metallic Foil Effect",
    moq: 500,
    images: [
      "/products/metallic-visiting-cards/ChatGPT Image Jun 15, 2026, 07_42_40 PM.png",
      "/products/metallic-visiting-cards/ChatGPT Image Jun 15, 2026, 07_42_55 PM.png",
      "/products/metallic-visiting-cards/visiting-card-guide.png"
    ],
    rating: 4.9,
    reviewCount: 38,
    customizerType: "business-cards",
    priceTiers: [
      { min: 500, max: 599, price: 5.50 },
      { min: 600, max: 699, price: 5.35 },
      { min: 700, max: 799, price: 5.20 },
      { min: 800, max: 899, price: 5.05 },
      { min: 900, max: 999, price: 4.90 },
      { min: 1000, max: 1499, price: 4.75 },
      { min: 1500, max: 1999, price: 4.55 },
      { min: 2000, max: 2999, price: 4.35 },
      { min: 3000, max: 4999, price: 4.05 },
      { min: 5000, max: 7499, price: 3.75 },
      { min: 7500, max: 9999, price: 3.45 },
      { min: 10000, max: 19999, price: 3.15 },
      { min: 20000, max: 29999, price: 2.50 },
      { min: 30000, max: 999999, price: 2.25 }
    ],
    options: [
      {
        name: "Metallic Finish",
        key: "foil",
        type: "select",
        choices: [
          { label: "Gold Foil Highlight", value: "gold" },
          { label: "Silver Foil Highlight", value: "silver" }
        ],
        defaultValue: "gold"
      },
      {
        name: "Corners Finish",
        key: "corners",
        type: "select",
        choices: [
          { label: "Sharp Standard Edges", value: "sharp" },
          { label: "Rounded Edges (+₹0.95/card)", value: "rounded", priceAdj: 0.95 }
        ],
        defaultValue: "sharp"
      }
    ]
  },
  {
    id: "square-cut-visiting-card",
    gstRate: 12,
    slug: "square-cut-visiting-card",
    name: "Square Cut Visiting Card",
    category: "Business Cards",
    basePrice: 2.00,
    description: "Modern square cut visiting cards designed to offer a unique and contemporary alternative to traditional rectangular cards.\\n\\n• Material: Premium 300 GSM Card Stock\\n• Card Shape: Square Cut Format",
    moq: 400,
    images: [
      "/products/square-cut-visiting-card/ChatGPT Image Jun 12, 2026, 11_16_37 PM.png",
      "/products/square-cut-visiting-card/ChatGPT Image Jun 12, 2026, 11_18_44 PM.png",
      "/products/square-cut-visiting-card/ChatGPT Image Jun 12, 2026, 11_18_52 PM.png"
    ],
    rating: 4.7,
    reviewCount: 42,
    customizerType: "business-cards",
    priceTiers: [
      { min: 400, max: 499, price: 2.00 },
      { min: 500, max: 599, price: 1.95 },
      { min: 600, max: 699, price: 1.90 },
      { min: 700, max: 799, price: 1.85 },
      { min: 800, max: 899, price: 1.80 },
      { min: 900, max: 999, price: 1.75 },
      { min: 1000, max: 1499, price: 1.70 },
      { min: 1500, max: 1999, price: 1.60 },
      { min: 2000, max: 2999, price: 1.50 },
      { min: 3000, max: 4999, price: 1.40 },
      { min: 5000, max: 7499, price: 1.30 },
      { min: 7500, max: 9999, price: 1.15 },
      { min: 10000, max: 19999, price: 1.00 },
      { min: 20000, max: 29999, price: 0.90 },
      { min: 30000, max: 999999, price: 0.85 }
    ],
    options: [
      {
        name: "Print Sides",
        key: "printSides",
        type: "select",
        choices: [
          { label: "Double Sided", value: "double-sided" },
          { label: "Single Sided (50% off base rate)", value: "single-sided" }
        ],
        defaultValue: "double-sided"
      },
      {
        name: "Corners Finish",
        key: "corners",
        type: "select",
        choices: [
          { label: "Sharp Standard Edges", value: "sharp" },
          { label: "Rounded Edges (+₹0.95/card)", value: "rounded", priceAdj: 0.95 }
        ],
        defaultValue: "sharp"
      }
    ]
  },
  {
    id: "mini-business-card",
    gstRate: 12,
    slug: "mini-business-card",
    name: "Mini Business Card",
    category: "Business Cards",
    basePrice: 1.85,
    description: "Compact and stylish mini business cards designed for a modern and minimal presentation.\\n\\n• Material: Premium 300 GSM Card Stock\\n• Card Size: Mini Business Card Format",
    moq: 300,
    images: [
      "/products/mini-business-card/ChatGPT Image Jun 14, 2026, 11_49_56 AM.png",
      "/products/mini-business-card/ChatGPT Image Jun 14, 2026, 11_50_01 AM.png",
      "/products/mini-business-card/ChatGPT Image Jun 14, 2026, 11_50_05 AM.png"
    ],
    rating: 4.8,
    reviewCount: 31,
    customizerType: "business-cards",
    priceTiers: [
      { min: 300, max: 399, price: 1.85 },
      { min: 400, max: 499, price: 1.80 },
      { min: 500, max: 599, price: 1.75 },
      { min: 600, max: 699, price: 1.70 },
      { min: 700, max: 799, price: 1.65 },
      { min: 800, max: 899, price: 1.60 },
      { min: 900, max: 999, price: 1.55 },
      { min: 1000, max: 1499, price: 1.50 },
      { min: 1500, max: 1999, price: 1.45 },
      { min: 2000, max: 2999, price: 1.40 },
      { min: 3000, max: 4999, price: 1.30 },
      { min: 5000, max: 7499, price: 1.25 },
      { min: 7500, max: 9999, price: 1.15 },
      { min: 10000, max: 19999, price: 1.05 },
      { min: 20000, max: 29999, price: 1.00 },
      { min: 30000, max: 999999, price: 0.95 }
    ],
    options: [
      {
        name: "Print Sides",
        key: "printSides",
        type: "select",
        choices: [
          { label: "Double Sided", value: "double-sided" },
          { label: "Single Sided (50% off base rate)", value: "single-sided" }
        ],
        defaultValue: "double-sided"
      },
      {
        name: "Corners Finish",
        key: "corners",
        type: "select",
        choices: [
          { label: "Sharp Standard Edges", value: "sharp" },
          { label: "Rounded Edges (+₹0.95/card)", value: "rounded", priceAdj: 0.95 }
        ],
        defaultValue: "sharp"
      }
    ]
  },
  {
    id: "envelopes-dl",
    gstRate: 12,
    slug: "envelopes-dl",
    name: "DL Printed Envelopes",
    category: "Corporate Identity",
    basePrice: 20.00,
    description: "Professionally printed DL size envelopes designed to enhance brand presentation and maintain a polished corporate identity.\\n\\n• Material: High-Quality Envelope Paper\\n• Size: DL Size Envelope\\n• Print: Single-Sided Printing",
    moq: 10,
    images: ["/products/envelopes-dl/dl.png", "/products/envelopes-dl/dl-1.png", "/products/envelopes-dl/dl-2.png"],
    rating: 4.8,
    reviewCount: 45,
    customizerType: "envelopes",
    priceTiers: [
      { min: 10, max: 24, price: 20.00 },
      { min: 25, max: 49, price: 19.00 },
      { min: 50, max: 99, price: 18.00 },
      { min: 100, max: 199, price: 17.00 },
      { min: 200, max: 299, price: 16.00 },
      { min: 300, max: 399, price: 15.50 },
      { min: 400, max: 499, price: 15.00 },
      { min: 500, max: 999, price: 14.50 },
      { min: 1000, max: 1499, price: 13.50 },
      { min: 1500, max: 1999, price: 12.50 },
      { min: 2000, max: 2499, price: 11.50 },
      { min: 2500, max: 4999, price: 10.75 },
      { min: 5000, max: 7499, price: 9.00 },
      { min: 7500, max: 9999, price: 7.50 },
      { min: 10000, max: 999999, price: 6.00 }
    ]
  },
  {
    id: "envelopes-c5",
    gstRate: 12,
    slug: "envelopes-c5",
    name: "C5 Printed Envelopes",
    category: "Corporate Identity",
    basePrice: 23.00,
    description: "Professionally printed C5 size envelopes designed to enhance brand presentation and maintain a polished corporate identity.\\n\\n• Material: High-Quality Envelope Paper\\n• Size: C5 Size Envelope\\n• Print: Single-Sided Printing",
    moq: 10,
    images: [
      "/products/envelopes-c5/c5_front.png",
      "/products/envelopes-c5/c5_back.png",
      "/products/envelopes-c5/c5_stack.png",
      "/products/envelopes-c5/c5_size.png"
    ],
    rating: 4.8,
    reviewCount: 30,
    customizerType: "envelopes",
    priceTiers: [
      { min: 10, max: 24, price: 23.00 },
      { min: 25, max: 49, price: 22.00 },
      { min: 50, max: 99, price: 21.00 },
      { min: 100, max: 199, price: 20.00 },
      { min: 200, max: 299, price: 19.00 },
      { min: 300, max: 399, price: 18.50 },
      { min: 400, max: 499, price: 18.00 },
      { min: 500, max: 999, price: 17.50 },
      { min: 1000, max: 1499, price: 16.50 },
      { min: 1500, max: 1999, price: 15.50 },
      { min: 2000, max: 2499, price: 14.50 },
      { min: 2500, max: 4999, price: 14.00 },
      { min: 5000, max: 7499, price: 12.50 },
      { min: 7500, max: 9999, price: 11.25 },
      { min: 10000, max: 999999, price: 10.00 }
    ]
  },
  {
    id: "envelopes-c4",
    gstRate: 12,
    slug: "envelopes-c4",
    name: "C4 Printed Envelopes",
    category: "Corporate Identity",
    basePrice: 30.00,
    description: "Professionally printed C4 size envelopes designed to enhance brand presentation and maintain a polished corporate identity.\\n\\n• Material: High-Quality Envelope Paper\\n• Size: C4 Size Envelope\\n• Print: Single-Sided Printing",
    moq: 10,
    images: [
      "/products/envelopes-c4/ChatGPT Image Jun 15, 2026, 08_08_50 PM.png",
      "/products/envelopes-c4/ChatGPT Image Jun 15, 2026, 08_00_01 PM.png",
      "/products/envelopes-c4/cl-1.png"
    ],
    rating: 4.9,
    reviewCount: 22,
    customizerType: "envelopes",
    priceTiers: [
      { min: 10, max: 24, price: 30.00 },
      { min: 25, max: 49, price: 28.50 },
      { min: 50, max: 99, price: 27.00 },
      { min: 100, max: 199, price: 25.50 },
      { min: 200, max: 299, price: 24.00 },
      { min: 300, max: 399, price: 23.00 },
      { min: 400, max: 499, price: 22.00 },
      { min: 500, max: 999, price: 21.00 },
      { min: 1000, max: 1499, price: 19.50 },
      { min: 1500, max: 1999, price: 18.50 },
      { min: 2000, max: 2499, price: 17.50 },
      { min: 2500, max: 4999, price: 17.00 },
      { min: 5000, max: 7499, price: 15.50 },
      { min: 7500, max: 9999, price: 14.75 },
      { min: 10000, max: 999999, price: 14.00 }
    ]
  },
  {
    id: "bulk-flyers",
    gstRate: 5,
    slug: "bulk-flyers",
    name: "Bulk Double-Sided Flyers",
    category: "Marketing & Promotions",
    basePrice: 0,
    isQuoteOnly: true,
    description: "Professionally printed marketing materials designed to enhance brand visibility. Double-Sided (4+4 CMYK) printing on premium paper. Ideal for mass promotions, retail offers, corporate brochures, and product launches.",
    moq: 2000,
    images: [
      "/products/flyers-a5-90gsm/flyer_a5_front.png",
      "/products/flyers-a5-90gsm/flyer_a5_back.png",
      "/products/flyers-a5-90gsm/flyer_a5_stack.png",
      "/products/flyers-a5-90gsm/flyer_a5_size.png"
    ],
    rating: 4.8,
    reviewCount: 55,
    customizerType: "email-quote-only",
    options: [
      {
        name: "Paper Size",
        key: "paperSize",
        type: "select",
        choices: [
          { label: "A5 Size", value: "a5" },
          { label: "A4 Size", value: "a4" }
        ],
        defaultValue: "a5"
      },
      {
        name: "Paper Thickness (GSM)",
        key: "gsm",
        type: "select",
        choices: [
          { label: "90 GSM (Standard Maplitho / Art Paper)", value: "90gsm" },
          { label: "130 GSM (Premium Art Paper)", value: "130gsm" }
        ],
        defaultValue: "90gsm"
      }
    ]
  },
  {
    id: "brochures-premium-multipage",
    gstRate: 5,
    slug: "brochures-premium-multipage",
    name: "Premium Multi-Page Brochures / Catalogs",
    category: "Marketing & Promotions",
    basePrice: 0,
    isQuoteOnly: true,
    description: "High-end multi-page saddle-stitched or perfect bound brochures. Ideal for extensive product catalogs, company profiles, and premium marketing collateral. Various paper thicknesses and premium finishes available.",
    moq: 100,
    images: [
      "/products/brochures-premium-multipage/ChatGPT Image Jun 15, 2026, 11_18_05 PM.png",
      "/products/brochures-premium-multipage/ChatGPT Image Jun 15, 2026, 11_19_27 PM.png",
      "/products/brochures-premium-multipage/ChatGPT Image Jun 15, 2026, 11_21_32 PM.png"
    ],
    rating: 5.0,
    reviewCount: 28,
    customizerType: "email-quote-only"
  },
  {
    id: "custom-letterheads",
    gstRate: 12,
    slug: "custom-letterheads",
    name: "Custom Letterheads",
    category: "Corporate Identity",
    basePrice: 20.00,
    description: "Professionally printed letterheads designed to maintain brand identity and ensure formal communication consistency.\\n• Material: 80–100 GSM Bond Paper / Executive Bond\\n• Print: Single-Sided (1+0 or 4+0 CMYK)\\n• Sizes: A5 or A4",
    moq: 50,
    images: [
      "/products/custom-letterheads/ChatGPT Image Jun 13, 2026, 12_11_04 AM.png",
      "/products/custom-letterheads/ChatGPT Image Jun 13, 2026, 12_15_45 AM.png"
    ],
    rating: 4.9,
    reviewCount: 56,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 50, max: 99, price: 20.00 },
      { min: 100, max: 249, price: 19.00 },
      { min: 250, max: 499, price: 18.00 },
      { min: 500, max: 749, price: 17.00 },
      { min: 750, max: 999, price: 16.00 },
      { min: 1000, max: 999999, price: 15.00 }
    ],
    options: [
      {
        name: "Size",
        key: "size",
        type: "select",
        choices: [
          { label: "A4 Size", value: "a4" },
          { label: "A5 Size", value: "a5" }
        ],
        defaultValue: "a4"
      }
    ]
  },
  {
    id: "flex-banners",
    gstRate: 18,
    slug: "flex-banners",
    name: "Normal Flex Banners (Frontlit)",
    category: "Marketing & Promotions",
    basePrice: 35.00,
    description: "High-quality flex banners designed for indoor and outdoor promotional visibility.\\n• Material: 280–300 GSM Frontlit Flex\\n• Finishing Options: Eyelets, Folding, Hemming",
    moq: 1,
    images: ["/images/placeholder-product.jpg"],
    rating: 4.7,
    reviewCount: 89,
    customizerType: "area-tiers",
    priceTiers: [
      { min: 1, max: 49, price: 35.00 },
      { min: 50, max: 249, price: 31.00 },
      { min: 250, max: 499, price: 27.00 },
      { min: 500, max: 750, price: 22.00 },
      { min: 751, max: 999999, price: 22.00 }
    ]
  },
  {
    id: "starflex-banners",
    gstRate: 18,
    slug: "starflex-banners",
    name: "Premium Starflex Banners",
    category: "Marketing & Promotions",
    basePrice: 45.00,
    description: "Premium Glossy Starflex banners designed for enhanced brightness, superior surface smoothness, and sharper image clarity.\\n• Material: 300–340 GSM Premium Starflex (Glossy Finish)",
    moq: 1,
    images: [
      "/products/starflex-banners/ChatGPT Image Jun 15, 2026, 11_46_51 PM.png",
      "/products/starflex-banners/ChatGPT Image Jun 15, 2026, 11_47_42 PM.png",
      "/products/starflex-banners/ChatGPT Image Jun 15, 2026, 11_51_33 PM.png"
    ],
    rating: 4.9,
    reviewCount: 65,
    customizerType: "area-tiers",
    priceTiers: [
      { min: 1, max: 49, price: 45.00 },
      { min: 50, max: 249, price: 41.00 },
      { min: 250, max: 499, price: 37.00 },
      { min: 500, max: 750, price: 32.00 },
      { min: 751, max: 999999, price: 32.00 }
    ]
  },
  {
    id: "starflex-wood-frame",
    gstRate: 18,
    slug: "starflex-wood-frame",
    name: "Starflex Banners (Wooden Frame)",
    category: "Marketing & Promotions",
    basePrice: 55.00,
    description: "Premium Starflex banners mounted on basic wooden support frames for stable and easy display. Suitable for temporary installations.\\n• Material: 300–340 GSM Starflex\\n• Frame Type: Basic Wooden Support Frame",
    moq: 1,
    images: [
      "/products/starflex-wood-frame/ChatGPT Image Jun 15, 2026, 11_54_11 PM.png"
    ],
    rating: 4.8,
    reviewCount: 22,
    customizerType: "area-tiers",
    priceTiers: [
      { min: 1, max: 49, price: 55.00 },
      { min: 50, max: 249, price: 52.00 },
      { min: 250, max: 499, price: 50.00 },
      { min: 500, max: 999999, price: 50.00 }
    ]
  },
  {
    id: "starflex-steel-frame",
    gstRate: 18,
    slug: "starflex-steel-frame",
    name: "Starflex Banners (Steel Frame)",
    category: "Marketing & Promotions",
    basePrice: 95.00,
    description: "Heavy-duty Starflex banners mounted on welded mild steel frame structures designed for long-term outdoor installations and permanent branding displays.\\n• Material: Premium Starflex\\n• Frame Type: Welded Mild Steel Structure",
    moq: 1,
    images: ["/images/placeholder-product.jpg"],
    rating: 5.0,
    reviewCount: 15,
    customizerType: "area-tiers",
    priceTiers: [
      { min: 1, max: 999999, price: 95.00 }
    ]
  },
  {
    id: "lanyards-20mm",
    gstRate: 18,
    slug: "lanyards-20mm",
    name: "20mm Polyester Lanyards",
    category: "Corporate Identity",
    basePrice: 55.00,
    description: "Professionally printed ID lanyards with high-quality polyester material and vibrant sublimation printing. Choose from various hook attachments.",
    moq: 39,
    images: ["/images/placeholder-product.jpg"],
    rating: 4.8,
    reviewCount: 154,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 39, max: 99, price: 55.00 },
      { min: 100, max: 149, price: 48.00 },
      { min: 150, max: 199, price: 44.00 },
      { min: 200, max: 249, price: 40.00 },
      { min: 250, max: 299, price: 36.00 },
      { min: 300, max: 399, price: 32.00 },
      { min: 400, max: 499, price: 28.00 },
      { min: 500, max: 999999, price: 25.00 }
    ],
    options: [
      {
        name: "Lanyard Hook Type",
        key: "lanyardHook",
        type: "select",
        choices: [
          { label: "Standard Metal China Hook", value: "china" },
          { label: "Overlock Hook (Stronger reinforced) (+₹3/unit)", value: "overlock", priceAdj: 3.00 },
          { label: "Double China Hook (For multi-card) (+₹3/unit)", value: "double-china", priceAdj: 3.00 },
          { label: "Safety Breakaway Clip (+₹5/unit)", value: "safety-breakaway", priceAdj: 5.00 }
        ],
        defaultValue: "china"
      }
    ]
  },
  {
    id: "keychain-lanyards",
    gstRate: 18,
    slug: "keychain-lanyards",
    name: "Printed Keychain Lanyards",
    category: "Corporate Identity",
    basePrice: 45.00,
    description: "Compact and durable lanyard keychains designed for branding and promotional giveaways. Made from high-quality polyester.",
    moq: 39,
    images: ["/images/placeholder-product.jpg"],
    rating: 4.8,
    reviewCount: 65,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 39, max: 99, price: 45.00 },
      { min: 100, max: 149, price: 37.00 },
      { min: 150, max: 199, price: 33.00 },
      { min: 200, max: 249, price: 30.00 },
      { min: 250, max: 299, price: 27.00 },
      { min: 300, max: 399, price: 25.00 },
      { min: 400, max: 499, price: 22.00 },
      { min: 500, max: 999999, price: 19.00 }
    ]
  },
  {
    id: "id-card-xxl",
    gstRate: 18,
    slug: "id-card-xxl",
    name: "XXL PVC ID Cards",
    category: "Corporate Identity",
    basePrice: 100.00,
    description: "Premium-quality large-format PVC ID cards designed for enhanced visibility and durability.",
    moq: 10,
    images: ["/images/placeholder-product.jpg"],
    rating: 4.9,
    reviewCount: 20,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 19, price: 100.00 },
      { min: 20, max: 39, price: 85.00 },
      { min: 40, max: 59, price: 80.00 },
      { min: 60, max: 99, price: 75.00 },
      { min: 100, max: 149, price: 65.00 },
      { min: 150, max: 999999, price: 60.00 }
    ]
  },
  {
    id: "id-card-standard-pvc",
    gstRate: 18,
    slug: "id-card-standard-pvc",
    name: "Standard PVC ID Card (With Cover)",
    category: "Corporate Identity",
    basePrice: 40.00,
    description: "Durable PVC ID cards printed using high-resolution digital card printing technology and supplied with a protective transparent plastic card cover.",
    moq: 10,
    images: ["/images/placeholder-product.jpg"],
    rating: 4.8,
    reviewCount: 150,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 19, price: 40.00 },
      { min: 20, max: 39, price: 35.00 },
      { min: 40, max: 59, price: 30.00 },
      { min: 60, max: 99, price: 27.00 },
      { min: 100, max: 149, price: 25.00 },
      { min: 150, max: 999999, price: 25.00 }
    ]
  },
  {
    id: "id-card-paper",
    gstRate: 12,
    slug: "id-card-paper",
    name: "Paper ID Card (With Cover)",
    category: "Corporate Identity",
    basePrice: 25.00,
    description: "Cost-effective identification cards printed on high-quality art paper and inserted into protective transparent covers. Ideal for short-term events.",
    moq: 10,
    images: ["/images/placeholder-product.jpg"],
    rating: 4.6,
    reviewCount: 42,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 19, price: 25.00 },
      { min: 20, max: 39, price: 22.00 },
      { min: 40, max: 59, price: 22.00 },
      { min: 60, max: 99, price: 20.00 },
      { min: 100, max: 149, price: 18.00 },
      { min: 150, max: 999999, price: 15.00 }
    ]
  },
  {
    id: "table-calendar-rectangle",
    gstRate: 12,
    slug: "table-calendar-rectangle",
    name: "Table Calendar (Rectangle)",
    category: "Corporate Gifting",
    basePrice: 240.00,
    description: "Premium-quality customised table calendars (Rectangular Layout) designed to provide year-round brand visibility and professional desk presentation.",
    moq: 10,
    images: ["/products/table-calendar-rectangle/ChatGPT Image Jun 15, 2026, 12_45_20 AM.png"],
    rating: 4.9,
    reviewCount: 38,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 19, price: 240.00 },
      { min: 20, max: 29, price: 235.00 },
      { min: 30, max: 39, price: 225.00 },
      { min: 40, max: 49, price: 215.00 },
      { min: 50, max: 99, price: 200.00 },
      { min: 100, max: 199, price: 150.00 },
      { min: 200, max: 499, price: 145.00 },
      { min: 500, max: 999999, price: 135.00 }
    ]
  },
  {
    id: "table-calendar-square",
    gstRate: 12,
    slug: "table-calendar-square",
    name: "Table Calendar (Square)",
    category: "Corporate Gifting",
    basePrice: 280.00,
    description: "Premium-quality customised table calendars (Square Layout) designed to provide year-round brand visibility and professional desk presentation.",
    moq: 10,
    images: ["/products/table-calendar-square/ChatGPT Image Jun 15, 2026, 12_45_15 AM.png"],
    rating: 4.9,
    reviewCount: 25,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 19, price: 280.00 },
      { min: 20, max: 29, price: 265.00 },
      { min: 30, max: 39, price: 245.00 },
      { min: 40, max: 49, price: 225.00 },
      { min: 50, max: 99, price: 210.00 },
      { min: 100, max: 199, price: 180.00 },
      { min: 200, max: 499, price: 165.00 },
      { min: 500, max: 999999, price: 140.00 }
    ]
  },
  {
    id: "custom-tshirts",
    slug: "custom-tshirts",
    name: "Custom Printed T-Shirts (Round Neck / Polo)",
    category: "Apparel & Uniforms",
    basePrice: 0,
    isQuoteOnly: true,
    description: "High-quality custom printed T-Shirts available in round neck and polo styles. Ideal for corporate events, promotional giveaways, and team building. Multiple fabric and printing options available.",
    moq: 10,
    images: ["/products/custom-tshirts/tshirt.png"],
    rating: 4.8,
    reviewCount: 95,
    customizerType: "email-quote-only"
  },
  {
    id: "corporate-uniforms",
    slug: "corporate-uniforms",
    name: "Corporate Uniforms",
    category: "Apparel & Uniforms",
    basePrice: 0,
    isQuoteOnly: true,
    description: "Premium corporate uniforms, formal shirts, workwear, and promotional apparel customized with your brand logo. Available with high-quality embroidery or premium printing for a professional look.",
    moq: 10,
    images: ["/products/corporate-uniforms/corporate-uni.png"],
    rating: 4.9,
    reviewCount: 67,
    customizerType: "email-quote-only"
  },
  {
    id: "custom-hoodies",
    slug: "custom-hoodies",
    name: "Custom Hoodies & Jackets",
    category: "Apparel & Uniforms",
    basePrice: 0,
    isQuoteOnly: true,
    description: "Premium custom hoodies, jackets, and sweatshirts designed to keep your team warm and stylish. Fully customizable with your logo in high-quality print or embroidery.",
    moq: 10,
    images: ["/products/corporate-uniforms/jackets.png"],
    rating: 4.9,
    reviewCount: 52,
    customizerType: "email-quote-only"
  },
  {
    id: "custom-embroidery",
    slug: "custom-embroidery",
    name: "Custom Embroidery & Personalisation",
    category: "Apparel & Uniforms",
    basePrice: 0,
    isQuoteOnly: true,
    description: "Professional embroidery and personalisation services designed to add premium detailing and durability to apparel, uniforms, and accessories.",
    moq: 10,
    images: ["/products/custom-embroidery/custom-apperal.png"],
    rating: 4.9,
    reviewCount: 45,
    customizerType: "email-quote-only"
  },
  {
    id: "brochures-bifold",
    gstRate: 5,
    slug: "brochures-bifold",
    name: "Bifold Brochures",
    category: "Marketing & Promotions",
    basePrice: 20.00,
    description: "Professionally printed brochures (Single Fold - 2 Panels). Printed on high-quality art paper with precision folding.",
    moq: 10,
    images: [
      "/products/brochures-bifold/ChatGPT Image Jun 14, 2026, 12_08_56 PM.png",
      "/products/brochures-bifold/ChatGPT Image Jun 14, 2026, 12_09_06 PM.png",
      "/products/brochures-bifold/ChatGPT Image Jun 14, 2026, 12_09_13 PM.png",
      "/products/brochures-bifold/ChatGPT Image Jun 14, 2026, 12_09_17 PM.png"
    ],
    rating: 4.7,
    reviewCount: 65,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 20.00 },
      { min: 50, max: 99, price: 18.00 },
      { min: 100, max: 499, price: 18.00 },
      { min: 500, max: 999, price: 17.50 },
      { min: 1000, max: 2999, price: 16.00 },
      { min: 3000, max: 4999, price: 15.00 },
      { min: 5000, max: 999999, price: 15.00 }
    ],
    options: [
      {
        name: "Finish",
        key: "finish",
        type: "select",
        choices: [
          { label: "Matte", value: "matte" },
          { label: "Glossy", value: "glossy" }
        ],
        defaultValue: "matte"
      }
    ]
  },
  {
    id: "brochures-trifold",
    gstRate: 5,
    slug: "brochures-trifold",
    name: "Trifold Brochures",
    category: "Marketing & Promotions",
    basePrice: 25.00,
    description: "Professionally printed brochures (3 Panels - Letter Fold). Ideal for restaurant menus, event details, and corporate services.",
    moq: 10,
    images: [
      "/products/brochures-trifold/ChatGPT Image Jun 14, 2026, 12_02_44 PM.png",
      "/products/brochures-trifold/ChatGPT Image Jun 14, 2026, 12_02_49 PM.png",
      "/products/brochures-trifold/ChatGPT Image Jun 14, 2026, 12_02_54 PM.png"
    ],
    rating: 4.8,
    reviewCount: 88,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 25.00 },
      { min: 50, max: 99, price: 23.00 },
      { min: 100, max: 499, price: 23.00 },
      { min: 500, max: 999, price: 22.50 },
      { min: 1000, max: 2999, price: 21.00 },
      { min: 3000, max: 4999, price: 20.00 },
      { min: 5000, max: 999999, price: 20.00 }
    ]
  },
  {
    id: "brochures-zfold",
    gstRate: 5,
    slug: "brochures-zfold",
    name: "Z-Fold Brochures",
    category: "Marketing & Promotions",
    basePrice: 25.00,
    description: "Professionally printed brochures (Z-Fold Accordion Style). Ideal for product catalogues and technical information.",
    moq: 10,
    images: [
      "/products/brochures-zfold/ChatGPT Image Jun 14, 2026, 12_03_33 PM.png",
      "/products/brochures-zfold/ChatGPT Image Jun 14, 2026, 12_03_42 PM.png",
      "/products/brochures-zfold/ChatGPT Image Jun 14, 2026, 12_03_51 PM.png",
      "/products/brochures-zfold/ChatGPT Image Jun 14, 2026, 12_03_55 PM.png"
    ],
    rating: 4.7,
    reviewCount: 42,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 25.00 },
      { min: 50, max: 99, price: 23.00 },
      { min: 100, max: 499, price: 23.00 },
      { min: 500, max: 999, price: 22.50 },
      { min: 1000, max: 2999, price: 21.00 },
      { min: 3000, max: 4999, price: 20.00 },
      { min: 5000, max: 999999, price: 20.00 }
    ]
  },
  {
    id: "corporate-diaries",
    gstRate: 12,
    slug: "corporate-diaries",
    name: "Custom Corporate Diaries",
    category: "Corporate Gifting",
    basePrice: 310.00,
    description: "Premium-quality customised corporate diaries designed for professional use and brand visibility. PU Leather, Hardbound, or Soft Cover options available. Choose A5 or A4 size.",
    moq: 10,
    images: [
      "/products/diaries-a5/ChatGPT Image Jun 15, 2026, 07_56_39 PM.png",
      "/products/diaries-a5/ChatGPT Image Jun 15, 2026, 07_56_11 PM.png",
      "/products/diaries-a5/ChatGPT Image Jun 15, 2026, 07_52_21 PM.png"
    ],
    rating: 4.9,
    reviewCount: 193,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 310.00 },
      { min: 50, max: 99, price: 305.00 },
      { min: 100, max: 299, price: 300.00 },
      { min: 300, max: 499, price: 295.00 },
      { min: 500, max: 999, price: 290.00 },
      { min: 1000, max: 999999, price: 275.00 }
    ],
    options: [
      {
        name: "Size",
        key: "size",
        type: "select",
        choices: [
          { label: "A5 Size", value: "a5" },
          { label: "A4 Size", value: "a4" }
        ],
        defaultValue: "a5"
      },
      {
        name: "Cover Type",
        key: "cover",
        type: "select",
        choices: [
          { label: "Hardbound", value: "hardbound" },
          { label: "PU Leather", value: "pu-leather" },
          { label: "Soft Cover (A5 only)", value: "softcover" }
        ],
        defaultValue: "hardbound"
      }
    ]
  },
  {
    id: "bookmarks",
    gstRate: 12,
    slug: "bookmarks",
    name: "Custom Printed Bookmarks",
    category: "Marketing & Promotions",
    basePrice: 20.00,
    description: "Custom printed bookmarks designed for branding, promotions, educational use, and event giveaways. Premium Card Stock.",
    moq: 10,
    images: [
      "/products/bookmarks/ChatGPT Image Jun 15, 2026, 12_30_39 AM.png",
      "/products/bookmarks/ChatGPT Image Jun 15, 2026, 12_30_50 AM.png",
      "/products/bookmarks/ChatGPT Image Jun 15, 2026, 12_38_18 AM.png"
    ],
    rating: 4.6,
    reviewCount: 32,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 20.00 },
      { min: 50, max: 99, price: 18.00 },
      { min: 100, max: 299, price: 16.00 },
      { min: 300, max: 499, price: 12.00 },
      { min: 500, max: 999, price: 10.00 },
      { min: 1000, max: 2999, price: 8.00 },
      { min: 3000, max: 4999, price: 6.00 },
      { min: 5000, max: 999999, price: 5.00 }
    ]
  },
  {
    id: "table-tent-cards",
    gstRate: 12,
    slug: "table-tent-cards",
    name: "Table Top Tent Cards",
    category: "Marketing & Promotions",
    basePrice: 20.00,
    description: "Professionally printed table top tent cards designed for promotional displays, menu presentations, and event branding.",
    moq: 10,
    images: [
      "/products/table-tent-cards/ChatGPT Image Jun 14, 2026, 12_29_10 PM.png",
      "/products/table-tent-cards/ChatGPT Image Jun 14, 2026, 12_29_16 PM.png",
      "/products/table-tent-cards/ChatGPT Image Jun 14, 2026, 12_29_20 PM.png"
    ],
    rating: 4.8,
    reviewCount: 54,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 20.00 },
      { min: 50, max: 99, price: 18.00 },
      { min: 100, max: 299, price: 15.00 },
      { min: 300, max: 499, price: 12.00 },
      { min: 500, max: 999, price: 11.00 },
      { min: 1000, max: 2999, price: 10.00 },
      { min: 3000, max: 4999, price: 8.00 },
      { min: 5000, max: 999999, price: 6.00 }
    ]
  },
  {
    id: "custom-stickers",
    gstRate: 12,
    slug: "custom-stickers",
    name: "Custom Stickers",
    category: "Stickers & Tags",
    basePrice: 25.00,
    description: "High-quality custom stickers designed for branding, promotional campaigns, packaging, and personalisation.",
    moq: 10,
    images: [
      "/products/custom-stickers/ChatGPT Image Jun 15, 2026, 07_46_08 PM.png",
      "/products/custom-stickers/ChatGPT Image Jun 15, 2026, 07_46_51 PM.png",
      "/products/custom-stickers/ChatGPT Image Jun 15, 2026, 07_47_20 PM.png",
      "/products/custom-stickers/ChatGPT Image Jun 15, 2026, 07_50_09 PM.png"
    ],
    rating: 4.9,
    reviewCount: 231,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 25.00 },
      { min: 50, max: 99, price: 22.00 },
      { min: 100, max: 299, price: 20.00 },
      { min: 300, max: 499, price: 20.00 },
      { min: 500, max: 999, price: 18.00 },
      { min: 1000, max: 2999, price: 15.00 },
      { min: 3000, max: 4999, price: 8.00 },
      { min: 5000, max: 999999, price: 17.00 }
    ],
    options: [
      {
        name: "Finish",
        key: "finish",
        type: "select",
        choices: [
          { label: "Matte", value: "matte" },
          { label: "Glossy", value: "glossy" },
          { label: "Laminated", value: "laminated" }
        ],
        defaultValue: "matte"
      }
    ]
  },
  {
    id: "hang-tags",
    gstRate: 12,
    slug: "hang-tags",
    name: "Hang Tags / Clothing Tags",
    category: "Stickers & Tags",
    basePrice: 12.00,
    description: "Premium hang tags designed to enhance clothing and product presentation while strengthening brand identity.",
    moq: 10,
    images: [
      "/products/hang-tags/hangtag.png",
      "/products/hang-tags/hangtag-1.png",
      "/products/hang-tags/hangtag-2.png",
      "/products/hang-tags/hangtag-3.png"
    ],
    rating: 4.8,
    reviewCount: 95,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 12.00 },
      { min: 50, max: 99, price: 11.00 },
      { min: 100, max: 299, price: 10.00 },
      { min: 300, max: 499, price: 8.00 },
      { min: 500, max: 999, price: 7.00 },
      { min: 1000, max: 2999, price: 6.50 },
      { min: 3000, max: 4999, price: 5.00 },
      { min: 5000, max: 999999, price: 4.50 }
    ]
  },
  {
    id: "custom-mugs",
    gstRate: 18,
    slug: "custom-mugs",
    name: "Custom Ceramic Mugs",
    category: "Corporate Gifting",
    basePrice: 200.00,
    description: "Custom printed ceramic mugs designed for gifting, corporate branding, promotional merchandise, and personal use.",
    moq: 10,
    images: [
      "/products/custom-mugs/ChatGPT Image Jun 15, 2026, 12_07_23 AM.png",
      "/products/custom-mugs/ChatGPT Image Jun 15, 2026, 12_07_27 AM.png",
      "/products/custom-mugs/ChatGPT Image Jun 15, 2026, 12_07_30 AM.png"
    ],
    rating: 4.9,
    reviewCount: 165,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 200.00 },
      { min: 50, max: 99, price: 180.00 },
      { min: 100, max: 299, price: 165.00 },
      { min: 300, max: 499, price: 150.00 },
      { min: 500, max: 999, price: 140.00 },
      { min: 1000, max: 2999, price: 130.00 },
      { min: 3000, max: 4999, price: 120.00 },
      { min: 5000, max: 999999, price: 110.00 }
    ]
  },
  {
    id: "standees",
    gstRate: 18,
    slug: "standees",
    name: "Promotional Standees",
    category: "Marketing & Promotions",
    basePrice: 1800.00,
    description: "High-impact promotional standees designed for exhibitions, retail promotions, corporate displays, and marketing campaigns.",
    moq: 1,
    images: [
      "/products/standees/standee1.png",
      "/products/standees/standee2.png",
      "/products/standees/standee3.png",
      "/products/standees/standee4.png"
    ],
    rating: 4.8,
    reviewCount: 45,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 1, max: 1, price: 1800.00 },
      { min: 2, max: 2, price: 1750.00 },
      { min: 3, max: 3, price: 1700.00 },
      { min: 4, max: 4, price: 1650.00 },
      { min: 5, max: 5, price: 1600.00 },
      { min: 6, max: 6, price: 1550.00 },
      { min: 7, max: 999999, price: 1500.00 }
    ]
  },
  {
    id: "custom-badges",
    gstRate: 18,
    slug: "custom-badges",
    name: "Custom Printed Badges",
    category: "Marketing & Promotions",
    basePrice: 33.00,
    description: "Custom printed badges designed for identification, event participation, promotional branding, and employee recognition.",
    moq: 25,
    images: [
      "/products/custom-badges/ChatGPT Image Jun 14, 2026, 11_59_20 PM.png",
      "/products/custom-badges/ChatGPT Image Jun 14, 2026, 11_59_24 PM.png",
      "/products/custom-badges/ChatGPT Image Jun 14, 2026, 11_59_28 PM.png"
    ],
    rating: 4.7,
    reviewCount: 74,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 25, max: 49, price: 33.00 },
      { min: 50, max: 74, price: 31.00 },
      { min: 75, max: 99, price: 29.00 },
      { min: 100, max: 149, price: 27.00 },
      { min: 150, max: 299, price: 25.00 },
      { min: 300, max: 499, price: 22.00 },
      { min: 500, max: 999999, price: 20.00 }
    ]
  },
  {
    id: "ceiling-danglers",
    gstRate: 12,
    slug: "ceiling-danglers",
    name: "Ceiling Danglers",
    category: "Marketing & Promotions",
    basePrice: 20.00,
    description: "Attractive ceiling danglers designed for retail advertising, store branding, and promotional campaigns. Premium Display Card.",
    moq: 10,
    images: [
      "/products/ceiling-danglers/ChatGPT Image Jun 14, 2026, 11_53_18 PM.png",
      "/products/ceiling-danglers/ChatGPT Image Jun 14, 2026, 11_55_22 PM.png",
      "/products/ceiling-danglers/ChatGPT Image Jun 14, 2026, 11_55_27 PM.png"
    ],
    rating: 4.8,
    reviewCount: 22,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 24, price: 20.00 },
      { min: 25, max: 49, price: 19.50 },
      { min: 50, max: 74, price: 19.00 },
      { min: 75, max: 99, price: 18.50 },
      { min: 100, max: 149, price: 18.00 },
      { min: 150, max: 299, price: 17.00 },
      { min: 300, max: 499, price: 16.00 },
      { min: 500, max: 999999, price: 15.00 }
    ]
  },
  {
    id: "invoice-books",
    gstRate: 12,
    slug: "invoice-books",
    name: "Invoice Books (A5, 50 Sets)",
    category: "Office & Speciality Printing",
    basePrice: 185.00,
    description: "Professionally designed A5 invoice books created for structured billing and organised transaction recording. Each book contains 50 duplicate sets.",
    moq: 10,
    images: [
      "/products/invoice-books/ChatGPT Image Jun 14, 2026, 11_43_30 PM.png",
      "/products/invoice-books/ChatGPT Image Jun 14, 2026, 11_43_36 PM.png"
    ],
    rating: 4.9,
    reviewCount: 110,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 185.00 },
      { min: 50, max: 99, price: 165.00 },
      { min: 100, max: 299, price: 150.00 },
      { min: 300, max: 499, price: 130.00 },
      { min: 500, max: 999, price: 120.00 },
      { min: 1000, max: 2999, price: 110.00 },
      { min: 3000, max: 4999, price: 100.00 },
      { min: 5000, max: 999999, price: 90.00 }
    ]
  },
  {
    id: "receipt-books",
    gstRate: 12,
    slug: "receipt-books",
    name: "Receipt Books (Duplicate)",
    category: "Office & Speciality Printing",
    basePrice: 155.00,
    description: "High-quality duplicate receipt books designed for accurate payment acknowledgement and financial tracking.",
    moq: 10,
    images: [
      "/products/receipt-books/ChatGPT Image Jun 14, 2026, 11_33_39 PM.png",
      "/products/receipt-books/ChatGPT Image Jun 14, 2026, 11_38_02 PM.png"
    ],
    rating: 4.8,
    reviewCount: 82,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 155.00 },
      { min: 50, max: 99, price: 135.00 },
      { min: 100, max: 299, price: 120.00 },
      { min: 300, max: 499, price: 105.00 },
      { min: 500, max: 999, price: 95.00 },
      { min: 1000, max: 2999, price: 85.00 },
      { min: 3000, max: 4999, price: 75.00 },
      { min: 5000, max: 999999, price: 65.00 }
    ]
  },
  {
    id: "register-books",
    gstRate: 12,
    slug: "register-books",
    name: "Register Books (Hardbound / Premium)",
    category: "Office & Speciality Printing",
    basePrice: 285.00,
    description: "High-quality hardbound register books designed for records, logs, attendance, and general ledger tracking. Standard Ruled pages.",
    moq: 10,
    images: [
      "/products/register-books/ChatGPT Image Jun 14, 2026, 11_29_40 PM.png",
      "/products/register-books/ChatGPT Image Jun 14, 2026, 11_29_46 PM.png",
      "/products/register-books/ChatGPT Image Jun 14, 2026, 11_29_51 PM.png"
    ],
    rating: 4.9,
    reviewCount: 95,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 285.00 },
      { min: 50, max: 99, price: 255.00 },
      { min: 100, max: 299, price: 235.00 },
      { min: 300, max: 499, price: 215.00 },
      { min: 500, max: 999, price: 200.00 },
      { min: 1000, max: 2999, price: 185.00 },
      { min: 3000, max: 4999, price: 170.00 },
      { min: 5000, max: 999999, price: 155.00 }
    ],
    options: [
      {
        name: "Page Layout",
        key: "layout",
        type: "select",
        choices: [
          { label: "Ruled", value: "ruled" },
          { label: "Plain", value: "plain" },
          { label: "Grid", value: "grid" }
        ],
        defaultValue: "ruled"
      }
    ]
  },
  {
    id: "certificates",
    gstRate: 12,
    slug: "certificates",
    name: "Certificates (A4, 300 GSM)",
    category: "Office & Speciality Printing",
    basePrice: 25.00,
    description: "Premium A4 certificates printed on thick 300 GSM card stock to provide a prestigious and professional presentation.",
    moq: 10,
    images: ["/products/certificates/certificate-1.png", "/products/certificates/certificate-2.png", "/products/certificates/certificate_size.png"],
    rating: 4.9,
    reviewCount: 77,
    customizerType: "standard-tiers",
    priceTiers: [
      { min: 10, max: 49, price: 25.00 },
      { min: 50, max: 74, price: 23.00 },
      { min: 75, max: 99, price: 21.00 },
      { min: 100, max: 149, price: 19.00 },
      { min: 150, max: 199, price: 17.00 },
      { min: 200, max: 249, price: 16.00 },
      { min: 250, max: 299, price: 15.00 },
      { min: 300, max: 499, price: 14.00 },
      { min: 500, max: 999999, price: 12.00 }
    ]
  },
];`;

fs.writeFileSync(catalogPath, tsCode, 'utf8');
console.log('Successfully generated products-catalog.ts');
