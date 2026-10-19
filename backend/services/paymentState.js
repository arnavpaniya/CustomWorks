const eventNames = new Set([
  'order.paid', 'payment.captured', 'payment.failed', 'refund.created', 'refund.processed', 'refund.failed',
  'payment.dispute.created', 'payment.dispute.won', 'payment.dispute.lost', 'payment.dispute.closed'
]);

function paymentEntityFor(event) {
  if (event.event.startsWith('refund.')) return event.payload?.refund?.entity;
  if (event.event.startsWith('payment.dispute.')) return event.payload?.dispute?.entity;
  return event.payload?.payment?.entity;
}

function validatePaymentEvent(event) {
  if (!eventNames.has(event?.event)) return true;
  const entity = paymentEntityFor(event);
  if (!entity || typeof entity.id !== 'string') return false;
  if (event.event === 'order.paid' || event.event === 'payment.captured') {
    return entity.id.startsWith('pay_') && typeof entity.order_id === 'string' && entity.status === 'captured' && entity.currency === 'INR' && Number.isSafeInteger(entity.amount) && entity.amount > 0;
  }
  if (event.event === 'payment.failed') return entity.id.startsWith('pay_') && typeof entity.order_id === 'string' && entity.status === 'failed';
  if (event.event.startsWith('refund.')) return entity.id.startsWith('rfnd_') && typeof entity.payment_id === 'string' && Number.isSafeInteger(entity.amount) && entity.amount > 0;
  return entity.id.startsWith('disp_') && typeof entity.payment_id === 'string';
}

function applyPaymentEvent(order, event, now = new Date().toISOString()) {
  if (!eventNames.has(event?.event)) return { changed: false };
  const entity = paymentEntityFor(event);
  const payment = { ...(order.payment || {}), paymentHistory: [...(order.payment?.paymentHistory || [])] };
  const statusHistory = [...(order.statusHistory || [])];
  const from = payment.status || 'pending';
  let orderStatus = order.status;
  let note = null;

  if (event.event === 'order.paid' || event.event === 'payment.captured') {
    if (payment.status !== 'paid') {
      payment.status = 'paid';
      payment.amountPaid = Number(entity.amount) / 100;
      payment.amountDue = 0;
      payment.gatewayId = entity.order_id || payment.gatewayId;
      payment.paymentHistory.push({ amount: Number(entity.amount) / 100, method: entity.method || 'razorpay', paidAt: now, note: 'Payment captured and verified by Razorpay webhook.' });
      if (orderStatus === 'pending_payment' || orderStatus === 'cancelled') orderStatus = 'order_received';
      note = 'Razorpay payment captured.';
    }
  } else if (event.event === 'payment.failed') {
    if (payment.status !== 'paid') {
      payment.status = 'failed';
      note = 'Razorpay payment failed.';
    }
  } else if (event.event.startsWith('refund.')) {
    const refundId = entity.id;
    if (!refundId) return { changed: false };
    const refunds = [...(payment.refunds || [])];
    const existingIndex = refunds.findIndex(refund => refund.id === refundId);
    const refund = { ...(existingIndex >= 0 ? refunds[existingIndex] : {}), id: refundId, amountPaisa: Number(entity.amount) || 0, status: event.event.slice('refund.'.length) };
    if (existingIndex >= 0) refunds[existingIndex] = refund; else refunds.push(refund);
    payment.refunds = refunds;
    const refundedPaisa = refunds.filter(value => value.status === 'processed').reduce((sum, value) => sum + value.amountPaisa, 0);
    payment.refundedAmountPaisa = refundedPaisa;
    if (event.event === 'refund.processed') {
      const paidAmountPaisa = Math.round(Number(payment.amountPaid || order.pricing?.totalAmount || 0) * 100);
      payment.status = refundedPaisa >= paidAmountPaisa ? 'refunded' : 'partially_refunded';
    }
    note = `Razorpay refund ${event.event.slice('refund.'.length)}.`;
  } else {
    payment.disputeStatus = event.event.slice('payment.dispute.'.length);
    note = `Razorpay payment dispute ${payment.disputeStatus}.`;
  }

  if (!note) return { changed: false };
  if (from !== payment.status || event.event.startsWith('refund.') || event.event.startsWith('payment.dispute.') || event.event === 'payment.captured' || event.event === 'order.paid') {
    statusHistory.push({ status: orderStatus, changedAt: now, changedBy: 'Razorpay Webhook', note });
  }
  return { changed: true, entity, payment, status: orderStatus, statusHistory, note };
}

module.exports = { applyPaymentEvent, eventNames, paymentEntityFor, validatePaymentEvent };
