const store = require('../store');
const razorpayService = require('../services/razorpayService');

const INTERVAL_MS = 5 * 60 * 1000;
const MAX_ORDER_AGE_MS = 24 * 60 * 60 * 1000;

async function reconcilePendingPayments() {
  return store.withPaymentReconciliationLock(async orders => {
    for (const order of orders) {
      try {
        const gatewayId = order.payment?.gatewayId;
        if (!gatewayId) continue;
        const payments = await razorpayService.fetchOrderPayments(gatewayId);
        const expectedPaisa = Number.isSafeInteger(order.pricing?.totalPaisa)
          ? order.pricing.totalPaisa
          : Math.round(Number(order.pricing?.totalAmount || 0) * 100);
        const captured = payments.items?.find(payment => payment.status === 'captured' && payment.order_id === gatewayId && payment.currency === 'INR' && payment.amount === expectedPaisa);
        if (captured) {
          await store.completeOrderPayment(order.id, {
            razorpay_order_id: gatewayId,
            razorpay_payment_id: captured.id,
            order_amount: captured.amount / 100,
            payment_status: 'PAID',
            payment_method: captured.method || 'razorpay',
            payment_time: new Date(captured.created_at * 1000).toISOString()
          });
          continue;
        }
        const attempts = payments.items || [];
        if (attempts.length > 0 && attempts.every(payment => payment.status === 'failed')) {
          await store.markOrderPaymentFailed(order.id);
        }
        if (Date.now() - new Date(order.date).getTime() >= MAX_ORDER_AGE_MS) {
          await store.expirePendingOrder(order.id);
        }
      } catch {
        // Provider timeouts leave the order pending for a later reconciliation pass.
      }
    }
  });
}

function startPaymentReconciliationJob() {
  const timer = setInterval(() => { void reconcilePendingPayments(); }, INTERVAL_MS);
  timer.unref?.();
  return timer;
}

module.exports = { reconcilePendingPayments, startPaymentReconciliationJob, INTERVAL_MS, MAX_ORDER_AGE_MS };
