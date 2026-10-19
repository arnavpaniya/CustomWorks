process.env.RAZORPAY_KEY_ID = 'rzp_test_unit';
process.env.RAZORPAY_KEY_SECRET = 'unit-test-secret';
process.env.RAZORPAY_WEBHOOK_SECRET = 'unit-webhook-secret';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { verifyPaymentSignature, verifyWebhookSignature } = require('../services/razorpayService');

test('accepts a valid payment HMAC and rejects a forged signature', () => {
  const params = { razorpay_order_id: 'order_test', razorpay_payment_id: 'pay_test' };
  const input = `${params.razorpay_order_id}|${params.razorpay_payment_id}`;
  const signature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(input).digest('hex');
  assert.equal(verifyPaymentSignature({ ...params, razorpay_signature: signature }), true);
  assert.equal(verifyPaymentSignature({ ...params, razorpay_signature: '0'.repeat(64) }), false);
});

test('validates webhooks against the raw body and dedicated secret', () => {
  const rawBody = Buffer.from('{"event":"payment.captured"}');
  const signature = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest('hex');
  assert.equal(verifyWebhookSignature(rawBody, signature), true);
  assert.equal(verifyWebhookSignature(rawBody, 'f'.repeat(64)), false);
  assert.equal(verifyWebhookSignature(rawBody, signature, 'wrong-secret'), false);
});
