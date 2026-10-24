const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateOrderPricing, shippingPaisa, toPaisa } = require('../services/pricingService');

const product = {
  id: 'cards', name: 'Verified cards', price: '1.25', status: 'Active', moq: 200,
  pricing_rules: JSON.stringify({ version: 1, gstRateBps: 1200, variants: { standard: { pricePaisa: 125 } }, options: { finish: { values: [{ value: 'matte', adjustmentPaisa: 0 }, { value: 'gloss', adjustmentPaisa: 25 }] } } })
};
const address = { city: 'Delhi', pincode: '110001' };

test('uses database price and configured options with integer paise math', () => {
  const result = calculateOrderPricing({ items: [{ productId: 'cards', quantity: 200, variant: 'standard', options: { finish: 'gloss' } }], address, products: new Map([['cards', product]]) });
  assert.equal(result.items[0].unitPricePaisa, 150);
  assert.equal(result.pricing.subtotalPaisa, 30000);
  assert.equal(result.pricing.gstPaisa, 3600);
  assert.equal(result.pricing.shippingChargePaisa, 5000);
  assert.equal(result.pricing.totalPaisa, 38600);
});

test('rejects unknown products, variants, options, quantities, and missing server rules', () => {
  const products = new Map([['cards', product]]);
  const price = input => calculateOrderPricing({ items: [input], address, products });
  assert.throws(() => price({ productId: 'missing', quantity: 200 }), /unavailable/);
  assert.throws(() => price({ productId: 'cards', quantity: 0 }), /quantity/);
  assert.throws(() => price({ productId: 'cards', quantity: 1000000000 }), /quantity/);
  assert.throws(() => price({ productId: 'cards', quantity: 200, variant: 'forged' }), /variant/);
  assert.throws(() => price({ productId: 'cards', quantity: 200, options: { price: 0 } }), /option/);
  assert.throws(() => calculateOrderPricing({ items: [{ productId: 'legacy', quantity: 1 }], address, products: new Map([['legacy', { ...product, id: 'legacy', moq: 1, pricing_rules: '' }]]) }), /not configured/);
});

test('enforces MOQ and batch increment rules', () => {
  const steppedProduct = { ...product, id: 'cards-stepped', moq: 200, increment: 50 };
  const altKeyProduct = { ...product, id: 'cards-alt', moq: 200, quantityIncrement: 50 };
  const standardProduct = { ...product, id: 'tee', moq: 1, increment: 1 };
  const products = new Map([
    ['cards-stepped', steppedProduct],
    ['cards-alt', altKeyProduct],
    ['tee', standardProduct]
  ]);
  const price = (id, qty) => calculateOrderPricing({ items: [{ productId: id, quantity: qty, variant: 'standard' }], address, products });

  // Valid quantities at MOQ and multiples of increment
  assert.equal(price('cards-stepped', 200).items[0].quantity, 200);
  assert.equal(price('cards-stepped', 250).items[0].quantity, 250);
  assert.equal(price('cards-stepped', 300).items[0].quantity, 300);

  // Works with quantityIncrement alias
  assert.equal(price('cards-alt', 200).items[0].quantity, 200);
  assert.equal(price('cards-alt', 250).items[0].quantity, 250);

  // Preserves existing single piece behavior for products without rules
  assert.equal(price('tee', 1).items[0].quantity, 1);
  assert.equal(price('tee', 2).items[0].quantity, 2);
  assert.equal(price('tee', 3).items[0].quantity, 3);

  // Invalid: below MOQ
  assert.throws(() => price('cards-stepped', 150), /minimum is 200/);
  // Invalid: not aligned with increment 50
  assert.throws(() => price('cards-stepped', 210), /required increment of 50/);
  assert.throws(() => price('cards-stepped', 225), /required increment of 50/);
  assert.throws(() => price('cards-alt', 215), /required increment of 50/);
});

test('accurately calculates inclusive and exclusive tax with dynamic volume tiers', () => {
  const bookmarksProduct = {
    id: 'bookmarks',
    name: 'Custom Printed Bookmarks',
    price: '20.00',
    status: 'Active',
    moq: 10,
    increment: 1,
    gst_rate: 12,
    price_tiers: [
      { min: 10, max: 49, price: 20.00 },
      { min: 50, max: 99, price: 18.00 },
      { min: 100, max: 299, price: 16.00 }
    ]
  };
  const products = new Map([['bookmarks', bookmarksProduct]]);

  // 1. Inclusive tax (10 bookmarks @ ₹20 each = ₹200, ₹50 shipping)
  // Expected: Subtotal ₹200, Shipping ₹50, Total exactly ₹250 (NOT ₹274!)
  const incResult = calculateOrderPricing({
    items: [{ productId: 'bookmarks', quantity: 10 }],
    address,
    products,
    taxConfig: { pricesIncludeGst: true }
  });
  assert.equal(incResult.pricing.subtotal, 200);
  assert.equal(incResult.pricing.shippingCharge, 50);
  assert.equal(incResult.pricing.totalAmount, 250);
  assert.equal(incResult.pricing.gst, 21.43); // Embedded 12% GST
  assert.equal(incResult.pricing.taxableAmount, 178.57);

  // 2. Exclusive tax (10 bookmarks @ ₹20 each = ₹200, 12% GST added = ₹24, ₹50 shipping)
  // Expected: Total ₹274 (tax applied once on top)
  const excResult = calculateOrderPricing({
    items: [{ productId: 'bookmarks', quantity: 10 }],
    address,
    products,
    taxConfig: { pricesIncludeGst: false }
  });
  assert.equal(excResult.pricing.subtotal, 200);
  assert.equal(excResult.pricing.gst, 24);
  assert.equal(excResult.pricing.shippingCharge, 50);
  assert.equal(excResult.pricing.totalAmount, 274);

  // 3. Updated tier in database: 10-49 tier updated to ₹21
  const updatedBookmarks = {
    ...bookmarksProduct,
    price_tiers: [
      { min: 10, max: 49, price: 21.00 },
      { min: 50, max: 99, price: 18.00 },
      { min: 100, max: 299, price: 16.00 }
    ]
  };
  const updatedProducts = new Map([['bookmarks', updatedBookmarks]]);
  const updatedResult = calculateOrderPricing({
    items: [{ productId: 'bookmarks', quantity: 10 }],
    address,
    products: updatedProducts,
    taxConfig: { pricesIncludeGst: true }
  });
  assert.equal(updatedResult.pricing.subtotal, 210); // 10 * ₹21
  assert.equal(updatedResult.pricing.totalAmount, 260); // ₹210 + ₹50 shipping

  // 4. Quantity tier progression: 50 bookmarks (hits 50-99 tier @ ₹18 each)
  const bulkResult = calculateOrderPricing({
    items: [{ productId: 'bookmarks', quantity: 50 }],
    address,
    products,
    taxConfig: { pricesIncludeGst: true }
  });
  assert.equal(bulkResult.pricing.subtotal, 900); // 50 * ₹18
  assert.equal(bulkResult.pricing.shippingCharge, 50);
  assert.equal(bulkResult.pricing.totalAmount, 950);

  // 5. Free shipping threshold: 100 bookmarks (hits 100-299 tier @ ₹16 each = ₹1600 >= ₹1000)
  const freeShipResult = calculateOrderPricing({
    items: [{ productId: 'bookmarks', quantity: 100 }],
    address,
    products,
    taxConfig: { pricesIncludeGst: true }
  });
  assert.equal(freeShipResult.pricing.subtotal, 1600);
  assert.equal(freeShipResult.pricing.shippingCharge, 0); // FREE delivery
  assert.equal(freeShipResult.pricing.totalAmount, 1600);
});

test('converts configured decimal product prices to paise without floating point', () => {
  assert.equal(toPaisa('123.40'), 12340);
  assert.throws(() => toPaisa('1.009'));
});

test('server shipping ports the storefront national and mapped Bengaluru rules', () => {
  assert.equal(shippingPaisa(50000, 'Delhi', '110001'), 5000);
  assert.equal(shippingPaisa(100000, 'Delhi', '110001'), 0);
  assert.equal(shippingPaisa(50000, 'Bengaluru', '560001'), 4000);
  assert.equal(shippingPaisa(50000, 'Bengaluru', '560003'), 5600);
});
