const test = require('node:test');
const assert = require('node:assert/strict');
const { paymentVerificationSchema } = require('../schemas/paymentVerification');

test('payment verification accepts empty reconciliation request or complete callback body', () => {
  assert.equal(paymentVerificationSchema.safeParse({}).success, true);
  assert.equal(paymentVerificationSchema.safeParse({
    razorpay_payment_id: 'pay_123abc',
    razorpay_order_id: 'order_456def',
    razorpay_signature: 'a'.repeat(64)
  }).success, true);
});

test('payment verification rejects partial callback fields and query-only/extra values', () => {
  assert.equal(paymentVerificationSchema.safeParse({ razorpay_payment_id: 'pay_123abc' }).success, false);
  assert.equal(paymentVerificationSchema.safeParse({ razorpay_payment_id: 'pay_123abc', razorpay_order_id: 'order_456def', razorpay_signature: 'not-a-signature' }).success, false);
  assert.equal(paymentVerificationSchema.safeParse({ razorpay_signature: 'a'.repeat(64), signature: 'secret' }).success, false);
});
