const test = require('node:test');
const assert = require('node:assert/strict');
const { toCustomerOrderDto } = require('../security/orderDtos');

test('customer order DTO excludes administrator and payment-operational fields', () => {
  const dto = toCustomerOrderDto({
    id: 'CW-000001',
    customerSnapshot: { name: 'Customer', email: 'customer@example.com', uid: 'firebase-uid' },
    shippingAddress: { name: 'Customer', line1: 'Street', email: 'internal@example.com' },
    items: [{ productId: 'shirt-1' }],
    pricing: { totalAmount: 100 },
    payment: {
      status: 'paid',
      amountPaid: 100,
      amountDue: 0,
      gatewayId: 'order_secret',
      paymentHistory: [{ razorpayPaymentId: 'payment_secret' }]
    },
    status: 'processing',
    statusHistory: [{ status: 'processing', changedAt: '2026-01-01', changedBy: 'staff', note: 'Order updated' }],
    adminNotes: [{ note: 'Private operational note' }],
    artworkReview: [{ productName: 'Shirt', designerName: 'Staff', approvedAt: '2026-01-01' }]
  });

  assert.equal(dto.customerSnapshot.uid, undefined);
  assert.equal(dto.shippingAddress.email, undefined);
  assert.equal(dto.payment.gatewayId, undefined);
  assert.equal(dto.payment.paymentHistory, undefined);
  assert.equal(dto.statusHistory[0].changedBy, undefined);
  assert.equal(dto.statusHistory[0].note, undefined);
  assert.equal(dto.artworkReview[0].designerName, undefined);
  assert.equal('adminNotes' in dto, false);
});
