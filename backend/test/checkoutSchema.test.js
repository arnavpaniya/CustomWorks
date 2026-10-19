const test = require('node:test');
const assert = require('node:assert/strict');
const { checkoutSchema } = require('../schemas/checkout');

const valid = {
  items: [{ productId: 'cards', quantity: 200, options: { finish: 'matte' }, customizationRefs: [] }],
  address: { name: 'A Customer', phone: '1234567890', line1: '1 Main Road', line2: '', city: 'Delhi', state: 'Delhi', pincode: '110001' },
  paymentMethod: 'ONLINE'
};

test('checkout accepts canonical identity, options, quantity, and address fields only', () => {
  assert.equal(checkoutSchema.safeParse(valid).success, true);
  assert.equal(checkoutSchema.safeParse({ ...valid, total: 1 }).success, false);
  assert.equal(checkoutSchema.safeParse({ ...valid, items: [{ ...valid.items[0], price: 1 }] }).success, false);
});

test('checkout rejects nonpositive, fractional, and excessive quantities and malformed addresses', () => {
  for (const quantity of [0, -1, 1.5, 1000000000]) {
    assert.equal(checkoutSchema.safeParse({ ...valid, items: [{ ...valid.items[0], quantity }] }).success, false);
  }
  assert.equal(checkoutSchema.safeParse({ ...valid, address: { ...valid.address, pincode: 'bad' } }).success, false);
});
