const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');
const { requirePermission } = require('../security/permissions');
const { validatePublicSetting, selectPublicSettings } = require('../security/settingsValidation');

// Default website CMS and variable content fallbacks
const DEFAULT_WEBSITE_CONTENT = {
  site_announcement: JSON.stringify({
    enabled: true,
    badge: "OPENING SALE",
    text: "Get custom printed merchandise for your brand. Direct studio support & fast turnaround!",
    link: "/products"
  }),
  site_contact: JSON.stringify({
    phone: "+91 96320 22529",
    whatsapp: "919632022529",
    email: "orders@customworks.in",
    address: "Bangalore, Karnataka, India",
    supportNote: "(we reply fast 💬)",
    mapUrl: "https://maps.google.com"
  }),
  site_links: JSON.stringify({
    instagram: "https://www.instagram.com/customworks.in",
    whatsapp: "https://wa.me/919632022529",
    shop: "/products",
    corporate: "/corporate",
    about: "/about",
    contact: "/contact",
    designerName: "Arnav Paniya",
    designerUrl: "https://arnavpaniya.netlify.app/"
  }),
  site_hero: JSON.stringify({
    line1: "We turn",
    line2: "“CAN YOU MAKE THIS?”",
    line3: "“WHERE DID YOU GET THAT?”",
    subtitle: "Custom printed products for your ideas, your people and your moments.",
    primaryCtaText: "Shop Products",
    primaryCtaLink: "/products",
    secondaryCtaText: "Bulk & Corporate Orders",
    secondaryCtaLink: "/corporate",
    taglinePaperNote: "YOUR IDEA. OUR PRINT. :)",
    categoryNote: "APPAREL, DRINKWARE, STATIONERY & CORPORATE MERCH"
  }),
  site_footer: JSON.stringify({
    tagline: "We turn “CAN YOU MAKE THIS?” into “WHERE DID YOU GET THAT?”",
    copyrightText: "CustomWorks. All rights reserved."
  }),
  site_testimonials: JSON.stringify([
    {
      id: "test-1",
      name: "Dr. Sandeep Kumar",
      role: "Faculty Coordinator",
      review: "Ordered custom collar tees for our tech symposium. The logo print was sharp and the fabric was really comfortable. Saved us a lot of back-and-forth!",
      rating: 5,
      gender: "man",
      active: true
    },
    {
      id: "test-2",
      name: "Kunal Shah",
      role: "Operations Manager",
      review: "Got our staff t-shirts and promotional mugs printed. The colors matched our branding perfectly and the print doesn't fade after washing. Highly recommend for bulk orders.",
      rating: 5,
      gender: "man",
      active: true
    },
    {
      id: "test-3",
      name: "Ramesh Hegde",
      role: "NGO Trustee",
      review: "Needed customized notebook bundles and pens for a distribution drive. The quality was great and they accommodated our tight budget and timeline.",
      rating: 5,
      gender: "man",
      active: true
    },
    {
      id: "test-4",
      name: "Anjali Sharma",
      role: "Cultural Coordinator",
      review: "Designed custom oversized tees for our club members. The oversized fit is exactly what we wanted and the print quality is solid. Will definitely order again.",
      rating: 5,
      gender: "woman",
      active: true
    },
    {
      id: "test-5",
      name: "Gaurav Gowda",
      role: "Student Union President",
      review: "Our fest hoodies came out amazing! The print is thick, high-quality, and the fleece fabric is super soft. The group discount was a huge help too.",
      rating: 5,
      gender: "man",
      active: true
    }
  ]),
  site_clients: JSON.stringify(
    Array.from({ length: 18 }, (_, i) => ({
      id: `client-${i + 1}`,
      name: `Partner Brand ${i + 1}`,
      logoUrl: `/customer list/${i + 1}.webp`,
      active: true
    }))
  ),
  site_variables: JSON.stringify({
    min_order_free_shipping: "1000",
    standard_delivery_fee: "50",
    support_hours: "Mon - Sat: 9:30 AM - 7:30 PM",
    turnaround_days: "3 to 5 business days",
    gst_percent: "18",
    volume_discount_tier_1_pct: "10",
    volume_discount_tier_2_pct: "18",
    volume_discount_tier_3_pct: "25",
  }),
  site_categories: JSON.stringify([
    { id: "business-cards", name: "Business Cards", slug: "business-cards", description: "Visiting cards & card accessories", active: true },
    { id: "apparel", name: "Apparel & Uniforms", slug: "apparel-uniforms", description: "T-Shirts, Hoodies, Polos, and Workwear", active: true },
    { id: "corporate-identity", name: "Corporate Identity", slug: "corporate-identity", description: "Lanyards, ID badges, letterheads, seals", active: true },
    { id: "marketing", name: "Marketing & Promotions", slug: "marketing-promotions", description: "Flyers, brochures, standees, posters", active: true },
    { id: "gifting", name: "Corporate Gifting", slug: "corporate-gifting", description: "Drinkware, bottles, diaries, gift sets", active: true },
    { id: "stickers", name: "Stickers & Tags", slug: "stickers-tags", description: "Vinyl stickers, packaging tags, labels", active: true },
    { id: "stationery", name: "Office & Stationery", slug: "office-stationery", description: "Envelopes, folders, notebooks, pens", active: true },
    { id: "speciality", name: "Speciality Printing", slug: "speciality-printing", description: "Acrylic, wood engraving, banners", active: true },
  ]),
  site_shipping_methods: JSON.stringify([
    { id: "standard", name: "Standard Surface Delivery", description: "Reliable surface transport across India", price: 50, freeAbove: 1000, estimatedDays: "3-5 Business Days", active: true },
    { id: "express", name: "Priority Air Express", description: "Fast-tracked air courier for urgent runs", price: 150, freeAbove: 5000, estimatedDays: "1-2 Business Days", active: true },
    { id: "same_day", name: "Urgent Same-Day Dispatch (Metro)", description: "Direct studio run with local courier", price: 350, freeAbove: 15000, estimatedDays: "Same Day / 24 Hours", active: false },
  ]),
  site_coupons: JSON.stringify([
    { id: "c1", code: "WELCOME10", description: "10% Welcome Discount for New Clients", discountType: "percentage", discountValue: 10, minOrder: 500, maxDiscount: 500, active: true },
    { id: "c2", code: "BULK500", description: "Flat ₹500 Off for Large Studio Orders", discountType: "flat", discountValue: 500, minOrder: 3000, maxDiscount: 500, active: true },
    { id: "c3", code: "FESTIVE15", description: "15% Seasonal Festive Discount", discountType: "percentage", discountValue: 15, minOrder: 1500, maxDiscount: 1000, active: true },
    { id: "c4", code: "FREESHIP", description: "Free Express Shipping on Orders above ₹500", discountType: "flat", discountValue: 50, minOrder: 500, maxDiscount: 50, active: true },
  ]),
  site_tax_config: JSON.stringify({
    defaultGstPct: 18,
    pricesIncludeGst: true,
    showTaxBreakdown: true,
    originState: "Karnataka",
    intraStateCgstPct: 9,
    intraStateSgstPct: 9,
    interStateIgstPct: 18,
    hsnCodeDefault: "4911",
  })
};

// GET /api/settings/public (Open to Storefront without authentication)
router.get('/public', async (req, res) => {
  try {
    let dbSettings = {};
    try {
      dbSettings = await store.getSettings();
    } catch (e) {
      console.warn("DB settings fetch failed, using defaults:", e.message);
    }
    res.json({ settings: selectPublicSettings(DEFAULT_WEBSITE_CONTENT, dbSettings) });
  } catch (err) {
    console.error("Failed to fetch public settings:", err);
    res.json({ settings: DEFAULT_WEBSITE_CONTENT });
  }
});

// GET /api/settings
router.get('/', authMiddleware, requirePermission('settings:read'), async (req, res) => {
  try {
    let dbSettings = {};
    try {
      dbSettings = await store.getSettings();
    } catch (e) {
      console.warn("DB settings fetch error:", e.message);
    }
    res.json({ settings: selectPublicSettings(DEFAULT_WEBSITE_CONTENT, dbSettings) });
  } catch (err) {
    console.error("Failed to fetch settings:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/settings
router.post('/', authMiddleware, requirePermission('settings:write'), async (req, res) => {
  try {
    const { key, value } = req.body;
    if (!key) return res.status(400).json({ error: 'Setting key is required.' });
    const checked = validatePublicSetting(DEFAULT_WEBSITE_CONTENT, key, value);
    if (!checked.valid) return res.status(400).json({ error: 'Setting key or value is not allowed.' });
    const updated = await store.updateSetting(key, checked.value);
    res.json(updated);
  } catch (err) {
    console.error("Failed to update setting:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/settings/bulk
router.post('/bulk', authMiddleware, requirePermission('settings:write'), async (req, res) => {
  try {
    const { settings } = req.body;
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ error: 'Settings object is required.' });
    }
    const entries = Object.entries(settings);
    if (entries.length < 1 || entries.length > Object.keys(DEFAULT_WEBSITE_CONTENT).length) return res.status(400).json({ error: 'Settings object is invalid.' });
    const checkedEntries = entries.map(([key, value]) => [key, validatePublicSetting(DEFAULT_WEBSITE_CONTENT, key, value)]);
    if (checkedEntries.some(([, result]) => !result.valid)) return res.status(400).json({ error: 'Setting key or value is not allowed.' });
    const results = {};
    for (const [key, checked] of checkedEntries) {
      const updated = await store.updateSetting(key, checked.value);
      results[key] = updated.value;
    }
    res.json({ settings: results });
  } catch (err) {
    console.error("Failed to update settings bulk:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
