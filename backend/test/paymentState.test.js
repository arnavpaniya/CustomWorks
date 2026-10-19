const test = require('node:test');
const assert = require('node:assert/strict');
const { applyPaymentEvent, validatePaymentEvent } = require('../services/paymentState');

const base = () => ({ status: 'pending_payment', payment: { status: 'pending', paymentHistory: [] }, statusHistory: [], pricing: { totalPaisa: 10000 } });
const event = (name, field, entity) => ({ event: name, payload: { [field]: { entity } } });

test('captured and failed payment webhooks update state without overwriting a paid order', () => {
  const paid = applyPaymentEvent(base(), event('payment.captured', 'payment', { amount: 10000, order_id: 'order_abc', method: 'upi' }), 'now');
  assert.equal(paid.payment.status, 'paid');
  assert.equal(paid.payment.amountDue, 0);
  assert.equal(paid.statusHistory.length, 1);
  const failed = applyPaymentEvent(base(), event('payment.failed', 'payment', { id: 'pay_abc' }), 'now');
  assert.equal(failed.payment.status, 'failed');
  const replay = applyPaymentEvent({ ...base(), payment: paid.payment }, event('payment.failed', 'payment', { id: 'pay_abc' }), 'now');
  assert.equal(replay.changed, false);
});

test('refunds deduplicate by refund ID and disputes are recorded as payment metadata', () => {
  const paidOrder = { ...base(), payment: { status: 'paid', amountPaid: 100, paymentHistory: [] } };
  const created = applyPaymentEvent(paidOrder, event('refund.created', 'refund', { id: 'rf_1', payment_id: 'pay_1', amount: 2500 }));
  const processed = applyPaymentEvent({ ...paidOrder, payment: created.payment }, event('refund.processed', 'refund', { id: 'rf_1', payment_id: 'pay_1', amount: 2500 }));
  const replay = applyPaymentEvent({ ...paidOrder, payment: processed.payment }, event('refund.processed', 'refund', { id: 'rf_1', payment_id: 'pay_1', amount: 2500 }));
  assert.equal(processed.payment.refundedAmountPaisa, 2500);
  assert.equal(processed.payment.status, 'partially_refunded');
  assert.equal(replay.payment.refundedAmountPaisa, 2500);
  const dispute = applyPaymentEvent(paidOrder, event('payment.dispute.created', 'dispute', { id: 'disp_1', payment_id: 'pay_1' }));
  assert.equal(dispute.payment.disputeStatus, 'created');
});

test('unknown payment events are ignored', () => {
  assert.deepEqual(applyPaymentEvent(base(), { event: 'payment.authorized' }), { changed: false });
});

test('webhook event validation requires provider identifiers, statuses, currency, and integer amounts', () => {
  assert.equal(validatePaymentEvent(event('payment.captured', 'payment', { id: 'pay_1', order_id: 'order_1', status: 'captured', currency: 'INR', amount: 100 })), true);
  assert.equal(validatePaymentEvent(event('payment.captured', 'payment', { id: 'pay_1', order_id: 'order_1', status: 'captured', currency: 'USD', amount: 100 })), false);
  assert.equal(validatePaymentEvent(event('refund.processed', 'refund', { id: 'rfnd_1', payment_id: 'pay_1', amount: 100 })), true);
  assert.equal(validatePaymentEvent(event('payment.dispute.created', 'dispute', { id: 'disp_1', payment_id: 'pay_1' })), true);
});
