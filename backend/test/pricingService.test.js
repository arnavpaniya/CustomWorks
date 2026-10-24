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
  const products = new Map([['cards-stepped', steppedProduct]]);
  const price = qty => calculateOrderPricing({ items: [{ productId: 'cards-stepped', quantity: qty, variant: 'standard' }], address, products });

  // Valid quantities at MOQ and multiples of increment
  assert.equal(price(200).items[0].quantity, 200);
  assert.equal(price(250).items[0].quantity, 250);
  assert.equal(price(300).items[0].quantity, 300);

  // Invalid: below MOQ
  assert.throws(() => price(150), /minimum is 200/);
  // Invalid: not aligned with increment 50
  assert.throws(() => price(210), /required increment of 50/);
  assert.throws(() => price(225), /required increment of 50/);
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
