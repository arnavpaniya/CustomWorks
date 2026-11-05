const MAX_QUANTITY = 100000;
const BANGALORE_PINCODES = {
  '560001': 0.5, '560002': 3.5, '560003': 5, '560004': 6.2, '560005': 3.8, '560006': 5.5,
  '560007': 2.2, '560008': 3, '560009': 4.2, '560010': 6.5, '560011': 6, '560012': 8,
  '560013': 11.5, '560014': 12, '560015': 13.5, '560016': 9.8, '560017': 7.5, '560018': 5.2,
  '560019': 6, '560020': 3.2, '560021': 4.8, '560022': 8.5, '560023': 7.2, '560024': 7.8,
  '560025': 1.8, '560026': 7, '560027': 2.8, '560029': 6.8, '560030': 4.5, '560032': 5.8,
  '560033': 8.2, '560034': 5.8, '560035': 12.5, '560036': 11.8, '560037': 12.2, '560038': 4.5,
  '560040': 8.2, '560041': 6.8, '560042': 1, '560043': 7.2, '560045': 6, '560047': 3.2,
  '560048': 10.5, '560049': 11.2, '560050': 8, '560051': 1.8, '560052': 2.8, '560053': 4,
  '560054': 8.2, '560055': 5.8, '560056': 13.8, '560061': 12.2, '560064': 16.5, '560066': 15.8,
  '560067': 18.2, '560068': 8.8, '560070': 9.8, '560072': 11.2, '560075': 7.8, '560076': 8.5,
  '560078': 10.2, '560079': 8.2, '560081': 8.5, '560082': 9.2, '560085': 9.8, '560086': 7,
  '560092': 9.2, '560093': 9, '560094': 8, '560095': 6.8, '560096': 9.8, '560097': 14.2,
  '560098': 11.8, '560099': 22.5, '560100': 19.8, '560102': 9.5, '560103': 11.8, '560104': 10.5,
  '560107': 18
};

function toPaisa(value) {
  const valueText = String(value);
  if (!/^-?\d+(?:\.\d{1,2})?$/.test(valueText)) {
    throw new Error('Invalid server product price');
  }
  const [rupees, fraction = ''] = valueText.split('.');
  return Number(rupees) * 100 + Number(fraction.padEnd(2, '0'));
}

function readRules(raw, product = {}) {
  try {
    let rules = typeof raw === 'string' && raw.trim() !== '' ? JSON.parse(raw) : raw;
    if (Array.isArray(rules)) {
      rules = { tiers: rules };
    }
    const gstRate = Number(product.gst_rate ?? product.gstRate ?? 18);
    const gstRateBps = Math.round(gstRate * 100);

    // Extract tiers from product.price_tiers or rules.tiers
    let tiers = null;
    if (rules?.tiers && Array.isArray(rules.tiers) && rules.tiers.length > 0) {
      tiers = rules.tiers.map(t => ({
        min: Number(t.min) || 1,
        max: Number(t.max) || 999999,
        pricePaisa: Number.isSafeInteger(t.pricePaisa) ? t.pricePaisa : toPaisa(t.price)
      }));
    } else if (product.price_tiers || product.priceTiers) {
      const rawTiers = Array.isArray(product.price_tiers)
        ? product.price_tiers
        : Array.isArray(product.priceTiers)
        ? product.priceTiers
        : (typeof product.price_tiers === 'string' && product.price_tiers.trim() !== '' ? JSON.parse(product.price_tiers) : []);
      if (rawTiers.length > 0) {
        tiers = rawTiers.map(t => ({
          min: Number(t.min) || 1,
          max: Number(t.max) || 999999,
          pricePaisa: toPaisa(t.price)
        }));
      }
    }

    if (!rules || typeof rules !== 'object') {
      if (!tiers) {
        throw new Error('Product pricing is not configured for secure checkout');
      }
      return {
        version: 1,
        gstRateBps,
        tiers
      };
    }

    if (rules.version !== 1) rules.version = 1;
    if (!Number.isInteger(rules.gstRateBps)) rules.gstRateBps = gstRateBps;
    if (tiers) rules.tiers = tiers;

    if (rules.options && (typeof rules.options !== 'object' || Array.isArray(rules.options) || Object.values(rules.options).some(option => !option || !Array.isArray(option.values) || option.values.some(candidate => !candidate || !Object.hasOwn(candidate, 'value') || (candidate.adjustmentPaisa !== undefined && !Number.isSafeInteger(candidate.adjustmentPaisa)))))) throw new Error();
    if (rules.requiredOptions && (!Array.isArray(rules.requiredOptions) || rules.requiredOptions.some(key => typeof key !== 'string'))) throw new Error();
    if (rules.variants && (typeof rules.variants !== 'object' || Array.isArray(rules.variants) || Object.values(rules.variants).some(variant => !variant || (variant.pricePaisa !== undefined && !Number.isSafeInteger(variant.pricePaisa))))) throw new Error();
    if (rules.tiers && (!Array.isArray(rules.tiers) || rules.tiers.some(tier => !Number.isInteger(tier.min) || !Number.isInteger(tier.max) || tier.min < 1 || tier.max < tier.min || !Number.isSafeInteger(tier.pricePaisa) || tier.pricePaisa < 0))) throw new Error();
    return rules;
  } catch {
    throw new Error('Product pricing is not configured for secure checkout');
  }
}

function isBengaluru(city, pincode) {
  const normalizedCity = String(city || '').trim().toLowerCase();
  const pin = String(pincode || '').trim();
  return ['bangalore', 'bengaluru'].some(name => normalizedCity.includes(name)) || (pin.startsWith('560') && pin.length === 6);
}

function shippingPaisa(subtotalPaisa, city, pincode) {
  const pin = String(pincode || '').trim().replace(/\s+/g, '');
  if (!isBengaluru(city, pin)) return subtotalPaisa >= 100000 ? 0 : 5000;
  let distance = 10;
  if (BANGALORE_PINCODES[pin] !== undefined) distance = BANGALORE_PINCODES[pin];
  else if (pin.startsWith('560') && pin.length === 6) {
    const suffix = Number.parseInt(pin.slice(3), 10) || 0;
    distance = 8 + (suffix % 15);
  }
  return Math.min(25000, 4000 + (distance > 3 ? Math.round((distance - 3) * 8) * 100 : 0));
}

function calculateOrderPricing({ items, address, products, taxConfig = {}, shippingMethods = [], shippingMethodId }) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) throw new Error('Invalid checkout items');
  const canonicalItems = items.map(input => {
    const product = products.get(input.productId);
    if (!product || product.status !== 'Active') throw new Error('Product is unavailable');
    const quantity = input.quantity;
    const moq = Math.max(1, Number(product.moq || product.minOrderQuantity || product.min_order_quantity || 1));
    const increment = Math.max(1, Number(product.increment || product.quantityIncrement || product.quantity_increment || 1));
    if (!Number.isSafeInteger(quantity) || quantity < moq || quantity > MAX_QUANTITY) {
      throw new Error(`Invalid product quantity (minimum is ${moq})`);
    }
    if (increment > 1 && (quantity - moq) % increment !== 0) {
      throw new Error(`Quantity ${quantity} does not align with required increment of ${increment} (minimum: ${moq})`);
    }
    const rules = readRules(product.pricing_rules, product);
    if (rules.quoteOnly === true) throw new Error('Product requires a custom quote');
    const options = input.options || {};
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw new Error('Invalid product options');
    const allowedOptions = rules.options || {};
    for (const required of rules.requiredOptions || []) {
      if (!Object.prototype.hasOwnProperty.call(options, required)) throw new Error('Required product option is missing');
    }
    for (const key of Object.keys(options)) {
      if (!Object.prototype.hasOwnProperty.call(allowedOptions, key)) throw new Error('Unknown product option');
      const option = allowedOptions[key];
      const value = options[key];
      if (!option.values.some(candidate => JSON.stringify(candidate.value) === JSON.stringify(value))) throw new Error('Invalid product option value');
    }
    let unitPaisa = toPaisa(product.price);
    if (rules.tiers?.length) {
      const matched = rules.tiers.find(tier => quantity >= tier.min && quantity <= tier.max);
      const selected = matched || (quantity < rules.tiers[0].min ? rules.tiers[0] : rules.tiers[rules.tiers.length - 1]);
      unitPaisa = selected.pricePaisa;
    }
    if (input.variant !== undefined) {
      const variants = rules.variants || {};
      if (!Object.prototype.hasOwnProperty.call(variants, input.variant)) throw new Error('Invalid product variant');
      if (Number.isSafeInteger(variants[input.variant].pricePaisa)) unitPaisa = variants[input.variant].pricePaisa;
    }
    for (const [key, value] of Object.entries(options)) {
      const selected = allowedOptions[key].values.find(candidate => JSON.stringify(candidate.value) === JSON.stringify(value));
      unitPaisa += Number.isSafeInteger(selected.adjustmentPaisa) ? selected.adjustmentPaisa : 0;
    }
    if (!Number.isSafeInteger(unitPaisa) || unitPaisa < 0 || (unitPaisa === 0 && rules.allowZeroPrice !== true)) throw new Error('Invalid configured product price');
    const linePaisa = unitPaisa * quantity;
    if (!Number.isSafeInteger(linePaisa)) throw new Error('Order total is too large');

    const gstRateBps = rules.gstExempt ? 0 : rules.gstRateBps;
    const pricesIncludeGst = rules.pricesIncludeGst !== undefined
      ? Boolean(rules.pricesIncludeGst)
      : Boolean(taxConfig.pricesIncludeGst);

    let itemGstPaisa = 0;
    let itemTaxablePaisa = linePaisa;
    let payableLinePaisa = linePaisa;

    if (pricesIncludeGst) {
      itemGstPaisa = gstRateBps > 0 ? Math.round((linePaisa * gstRateBps) / (10000 + gstRateBps)) : 0;
      itemTaxablePaisa = linePaisa - itemGstPaisa;
      payableLinePaisa = linePaisa;
    } else {
      itemGstPaisa = gstRateBps > 0 ? Math.round((linePaisa * gstRateBps) / 10000) : 0;
      itemTaxablePaisa = linePaisa;
      payableLinePaisa = linePaisa + itemGstPaisa;
    }

    return {
      productId: product.id,
      name: product.name,
      quantity,
      variant: input.variant || null,
      options,
      customizationRefs: input.customizationRefs || [],
      customSummary: input.customSummary || null,
      designPreviewUrl: input.designPreviewUrl || null,
      gstRateBps,
      freeShipping: rules.freeShipping === true,
      price: unitPaisa / 100,
      unitPrice: unitPaisa / 100,
      unitPricePaisa: unitPaisa,
      totalPrice: linePaisa / 100,
      totalPricePaisa: linePaisa,
      itemGstPaisa,
      itemTaxablePaisa,
      payableLinePaisa,
      pricesIncludeGst
    };
  });

  const subtotalPaisa = canonicalItems.reduce((sum, item) => sum + item.totalPricePaisa, 0);
  if (!Number.isSafeInteger(subtotalPaisa)) throw new Error('Order total is too large');
  const taxableBasePaisa = canonicalItems.reduce((sum, item) => sum + item.itemTaxablePaisa, 0);
  const gstPaisa = canonicalItems.reduce((sum, item) => sum + item.itemGstPaisa, 0);
  const itemsPayablePaisa = canonicalItems.reduce((sum, item) => sum + item.payableLinePaisa, 0);
  let shippingChargePaisa = 0;
  if (!canonicalItems.every(item => item.freeShipping)) {
    if (shippingMethodId && Array.isArray(shippingMethods) && shippingMethods.length > 0) {
      const selectedMethod = shippingMethods.find(method => method.id === shippingMethodId && method.active === true);
      if (!selectedMethod) throw new Error('Selected shipping method is unavailable');
      const freeAbove = Number(selectedMethod.freeAbove) || 0;
      shippingChargePaisa = freeAbove > 0 && subtotalPaisa >= toPaisa(freeAbove)
        ? 0
        : toPaisa(Number(selectedMethod.price) || 0);
    } else {
      shippingChargePaisa = shippingPaisa(subtotalPaisa, address.city, address.pincode);
    }
  }
  const totalPaisa = itemsPayablePaisa + shippingChargePaisa;
  const anyInclusive = canonicalItems.some(i => i.pricesIncludeGst);

  return {
    items: canonicalItems,
    pricing: {
      subtotal: subtotalPaisa / 100,
      taxableAmount: taxableBasePaisa / 100,
      gst: gstPaisa / 100,
      shippingCharge: shippingChargePaisa / 100,
      totalAmount: totalPaisa / 100,
      pricesIncludeGst: anyInclusive,
      subtotalPaisa,
      taxableBasePaisa,
      gstPaisa,
      shippingChargePaisa,
      totalPaisa,
      pricing_version: 'db-rules-v1'
    }
  };
}

module.exports = { calculateOrderPricing, readRules, shippingPaisa, toPaisa, MAX_QUANTITY };
