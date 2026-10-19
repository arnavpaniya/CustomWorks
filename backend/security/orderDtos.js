function pick(source, fields) {
  if (!source || typeof source !== 'object') return {};
  return Object.fromEntries(fields
    .filter((field) => source[field] !== undefined)
    .map((field) => [field, source[field]]));
}

function toCustomerStatusHistory(history) {
  if (!Array.isArray(history)) return [];

  return history.map((entry) => {
    const safeEntry = pick(entry, ['status', 'changedAt']);
    if (typeof entry.note === 'string' && /\binvoice\b/i.test(entry.note)) {
      safeEntry.note = 'Invoice uploaded';
    }
    return safeEntry;
  });
}

function toCustomerOrderDto(order) {
  if (!order) return null;

  return {
    id: order.id,
    date: order.date,
    customerSnapshot: pick(order.customerSnapshot, ['name', 'email', 'phone', 'profilePic']),
    shippingAddress: pick(order.shippingAddress, ['name', 'phone', 'line1', 'line2', 'city', 'state', 'pincode']),
    items: order.items,
    pricing: order.pricing,
    payment: pick(order.payment, ['status', 'amountPaid', 'amountDue', 'method']),
    status: order.status,
    statusHistory: toCustomerStatusHistory(order.statusHistory),
    invoiceUrl: order.invoiceUrl,
    swipeInvoiceId: order.swipeInvoiceId,
    swipeInvoiceUrl: order.swipeInvoiceUrl,
    trackingNumber: order.trackingNumber,
    trackingUrl: order.trackingUrl,
    artworkReview: Array.isArray(order.artworkReview)
      ? order.artworkReview.map((entry) => pick(entry, [
        'itemId',
        'productName',
        'type',
        'notes',
        'revisedArtworkUrl',
        'originalArtworkUrl',
        'whatsappScreenshotUrl',
        'uploadedAt',
        'approvedAt'
      ]))
      : []
  };
}

module.exports = { toCustomerOrderDto };
