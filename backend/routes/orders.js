const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const customerAuth = require('../middleware/customerAuth');
const store = require('../store');
const razorpayService = require('../services/razorpayService');
const crypto = require('node:crypto');
const { checkoutSchema } = require('../schemas/checkout');
const { paymentVerificationSchema } = require('../schemas/paymentVerification');
const { requirePermission, requirePermissionIfAdmin, getCanonicalRole } = require('../security/permissions');
const { isAllowedStoredUrl } = require('../security/storedUrl');
const { toCustomerOrderDto } = require('../security/orderDtos');

function isOwnerRole(role) {
  return getCanonicalRole(role) === 'owner' || ['owner', 'admin', 'superadmin', 'website handler', 'website_handler'].includes(role);
}

// GET /api/orders
router.get('/', authMiddleware, requirePermission('orders:read'), async (req, res) => {
  try {
    const orders = await store.getOrders();
    res.json({ orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/orders/checkout (Authenticated route for storefront)
router.post('/checkout', customerAuth, async (req, res) => {
  try {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid checkout data', code: 'INVALID_CHECKOUT' });
    const { items, address, paymentMethod, shippingMethod } = parsed.data;
    const headerKey = req.get('Idempotency-Key');
    if (!headerKey || !/^[A-Za-z0-9._:-]{8,200}$/.test(headerKey)) {
      return res.status(400).json({ error: 'A valid Idempotency-Key header is required', code: 'IDEMPOTENCY_KEY_REQUIRED' });
    }
    const idempotencyKey = crypto.createHash('sha256').update(`${req.user.email.toLowerCase()}:${headerKey}`).digest('hex');
    const orderData = {
      customerSnapshot: {
        name: address.name,
        phone: address.phone,
        email: req.user.email,
        uid: req.user.uid,
        signInProvider: req.user.signInProvider,
        profilePic: req.user.picture || '',
        companyName: address.companyName || '',
        gstin: address.gstin ? address.gstin.trim().toUpperCase() : ''
      },
      customerUid: req.user.uid,
      shippingAddress: {
        name: address.name,
        phone: address.phone,
        line1: address.line1,
        line2: address.line2 || '',
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        companyName: address.companyName || '',
        gstin: address.gstin ? address.gstin.trim().toUpperCase() : ''
      },
      items,
      checkoutAddress: address,
      shippingMethod,
      paymentMethod,
      idempotencyKey
    };

    const newOrder = await store.createOrder(orderData);
    if (!newOrder) {
      throw new Error("Failed to create order in database");
    }

    if (newOrder.payment?.gatewayId) {
      return res.json({
        orderId: newOrder.id,
        razorpayOrderId: newOrder.payment.gatewayId,
        amount: newOrder.pricing.totalPaisa,
        pricing: newOrder.pricing,
        currency: 'INR',
        keyId: razorpayService.getKeyId(),
        paymentMethod: 'ONLINE'
      });
    }

    // Create Razorpay order
    const razorpayOrder = await razorpayService.createOrder(newOrder);
    await store.setOrderGatewayId(newOrder.id, razorpayOrder.id);

    res.json({
      orderId: newOrder.id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      pricing: newOrder.pricing,
      currency: razorpayOrder.currency,
      keyId: razorpayService.getKeyId(),
      paymentMethod: "ONLINE"
    });
  } catch (err) {
    if (err.message === 'Product pricing is not configured for secure checkout') {
      return res.status(503).json({ error: err.message, code: 'PRICING_UNAVAILABLE' });
    }
    if (err.code === 'OUT_OF_STOCK') return res.status(409).json({ error: 'Insufficient stock', code: 'OUT_OF_STOCK' });
    if (/unavailable|quantity|option|variant|configured product price|too large|checkout items/i.test(err.message)) {
      return res.status(400).json({ error: err.message, code: 'INVALID_CHECKOUT' });
    }
    console.error("Checkout error:", err);
    res.status(500).json({ error: 'Failed to initiate checkout' });
  }
});

// Middleware to authenticate either admin or verified customer
async function verifyCustomerOrAdmin(req, res, next) {
  const adminAuth = require('../middleware/auth');
  const customerAuth = require('../middleware/customerAuth');

  let token = null;
  let isGoogleToken = false;

  // 1. Check cookies
  if (req.headers.cookie) {
    const cookies = {};
    req.headers.cookie.split(';').forEach(c => {
      const parts = c.split('=');
      if (parts.length === 2) {
        cookies[parts[0].trim()] = parts[1].trim();
      }
    });
    if (cookies['__Host-adminToken'] || cookies.adminToken) {
      return adminAuth(req, res, next);
    }
  }

  // 2. Check Authorization Header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.decode(token, { complete: true });
      if (decoded && decoded.header && decoded.header.alg === 'RS256') {
        isGoogleToken = true;
      }
    } catch (e) {
      // Decode failed
    }
  }

  if (token) {
    if (isGoogleToken) {
      return customerAuth(req, res, next);
    } else {
      return adminAuth(req, res, next);
    }
  }

  // No token found, default to customerAuth to send standard 401
  return customerAuth(req, res, next);
}

// GET /api/orders/customer/:email
router.get('/customer/:email', verifyCustomerOrAdmin, requirePermissionIfAdmin('orders:read'), async (req, res) => {
  try {
    const email = req.params.email;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // IDOR ownership check
    if (req.user && req.user.email.toLowerCase() !== email.toLowerCase()) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const orders = req.user
      ? await store.getOrdersByCustomerIdentity(req.user.uid, email)
      : await store.getOrdersByCustomerEmail(email);
    res.json({ orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/orders/public/:id
router.get('/public/:id', verifyCustomerOrAdmin, requirePermissionIfAdmin('orders:read'), async (req, res) => {
  try {
    if (req.user) await store.claimLegacyOrdersByVerifiedEmail(req.user.uid, req.user.email);
    const order = await store.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // IDOR ownership check
    if (req.user) {
      const ownsByUid = order.customerUid && order.customerUid === req.user.uid;
      const ownsLegacyByEmail = !order.customerUid && String(order.customerSnapshot?.email || '').toLowerCase() === req.user.email.toLowerCase();
      if (!ownsByUid && !ownsLegacyByEmail) {
        return res.status(404).json({ error: 'Order not found' });
      }
    }

    res.json(req.admin ? order : toCustomerOrderDto(order));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/orders/notifications (Admin only)
router.get('/notifications', authMiddleware, requirePermission('orders:read'), async (req, res) => {
  try {
    const { status } = req.query;
    const logs = await store.getWhatsappNotifications(status ? { status } : {});
    res.json({ logs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/orders/notifications/:id/send (Admin: Send pending email)
router.post('/notifications/:id/send', authMiddleware, requirePermission('orders:write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { subject, message, recipientEmail } = req.body || {};
    const { sendQueuedEmail } = require('../utils/mailer');
    const updated = await sendQueuedEmail(id, { subject, message, recipientEmail }, req.admin?.username || 'Admin');
    res.json({ success: true, notification: updated });
  } catch (err) {
    console.error('Failed to send pending email:', err);
    res.status(500).json({ error: err.message || 'Failed to dispatch email' });
  }
});

// POST /api/orders/notifications/:id/discard (Admin: Do not send / Discard pending email)
router.post('/notifications/:id/discard', authMiddleware, requirePermission('orders:write'), async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await store.updateWhatsappNotification(id, {
      status: 'discarded',
      adminUser: req.admin?.username || 'Admin'
    });
    if (!updated) return res.status(404).json({ error: 'Notification not found' });
    res.json({ success: true, notification: updated });
  } catch (err) {
    console.error('Failed to discard notification:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/orders/notifications/:id (Admin: Edit draft without sending)
router.put('/notifications/:id', authMiddleware, requirePermission('orders:write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { subject, message, recipientEmail } = req.body || {};
    const updated = await store.updateWhatsappNotification(id, {
      subject,
      message,
      recipientEmail,
      adminUser: req.admin?.username || 'Admin'
    });
    if (!updated) return res.status(404).json({ error: 'Notification not found' });
    res.json({ success: true, notification: updated });
  } catch (err) {
    console.error('Failed to update notification:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/orders/notifications/compose (Admin: Compose direct email)
router.post('/notifications/compose', authMiddleware, requirePermission('orders:write'), async (req, res) => {
  try {
    const { to, subject, message, orderId, phone } = req.body || {};
    if (!to || !subject || !message) {
      return res.status(400).json({ error: 'Recipient email, subject, and message are required.' });
    }
    const { composeAndSendEmail } = require('../utils/mailer');
    const created = await composeAndSendEmail({
      to,
      subject,
      message,
      orderId: orderId || null,
      phone: phone || 'Customer',
      adminUser: req.admin?.username || 'Admin'
    });
    res.json({ success: true, notification: created });
  } catch (err) {
    console.error('Failed to compose and send email:', err);
    res.status(500).json({ error: err.message || 'Failed to dispatch email' });
  }
});

// GET /api/orders/:id
router.get('/:id', authMiddleware, requirePermission('orders:read'), async (req, res) => {
  try {
    const order = await store.getOrderById(req.params.id);
    if (!order || order.payment.status === 'pending') return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PATCH /api/orders/:id/status
router.patch('/:id/status', authMiddleware, requirePermission('orders:write'), async (req, res) => {
  try {
    const { status, note, trackingNumber, trackingUrl, changedBy, operatorName } = req.body;
    if (trackingUrl !== undefined && !isAllowedStoredUrl(trackingUrl)) return res.status(400).json({ error: 'Tracking URL must use an approved HTTPS host' });
    
    const existingOrder = await store.getOrderById(req.params.id);
    if (!existingOrder || existingOrder.payment.status === 'pending') {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Update tracking info if provided
    if (trackingNumber !== undefined || trackingUrl !== undefined) {
      await store.pool.query(
        'UPDATE orders SET tracking_number = $1, tracking_url = $2 WHERE id = $3',
        [trackingNumber || null, trackingUrl || null, req.params.id]
      );
    }

    const operator = (req.admin && req.admin.username) || changedBy || operatorName || 'Admin';
    const finalNote = note || `Status updated to ${status.toUpperCase()} by ${operator}.`;
    const order = await store.updateOrderStatus(req.params.id, status, finalNote, operator);
    if (!order) return res.status(404).json({ error: 'Order not found or invalid transition' });

    // Note: Email notification for status advancement is handled automatically by store.updateOrderStatus()

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/orders/:id/notes
router.post('/:id/notes', authMiddleware, requirePermission('orders:write'), async (req, res) => {
  try {
    const { note, addedBy, operatorName } = req.body;
    if (!note || !note.trim()) return res.status(400).json({ error: 'Note text is required' });

    const existingOrder = await store.getOrderById(req.params.id);
    if (!existingOrder || existingOrder.payment.status === 'pending') {
      return res.status(404).json({ error: 'Order not found' });
    }

    const operator = (req.admin && req.admin.username) || addedBy || operatorName || 'Admin';
    const order = await store.addOrderNote(req.params.id, note.trim(), operator);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/orders/:id/payments
router.post('/:id/payments', authMiddleware, requirePermission('orders:payment'), async (req, res) => {
  try {
    if (!isOwnerRole(req.admin?.role)) return res.status(403).json({ error: 'Owner permission required' });
    const { amountPaisa, reason } = req.body || {};
    if (!Number.isSafeInteger(amountPaisa) || amountPaisa <= 0 || typeof reason !== 'string' || reason.trim().length < 8 || reason.length > 500) {
      return res.status(400).json({ error: 'A positive amount and a reason of at least 8 characters are required' });
    }
    const existingOrder = await store.getOrderById(req.params.id);
    if (!existingOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = await store.recordOrderPayment(req.params.id, { amountPaisa, reason: reason.trim(), user: req.admin.username });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Note: Email notification for payment verification is handled inside store.js

    res.json(order);
  } catch (err) {
    if (err.code === 'AMOUNT_EXCEEDS_BALANCE') return res.status(400).json({ error: 'Manual payment exceeds the outstanding balance' });
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.post('/:id/refunds', authMiddleware, requirePermission('orders:refund'), async (req, res) => {
  try {
    if (!isOwnerRole(req.admin?.role)) return res.status(403).json({ error: 'Owner permission required' });
    const { amountPaisa, reason } = req.body || {};
    if (!Number.isSafeInteger(amountPaisa) || amountPaisa <= 0 || typeof reason !== 'string' || reason.trim().length < 8 || reason.length > 500) {
      return res.status(400).json({ error: 'A positive amount and a reason of at least 8 characters are required' });
    }
    const order = await store.getOrderById(req.params.id);
    if (!order || !['paid', 'partially_refunded'].includes(order.payment.status)) return res.status(404).json({ error: 'Refundable order not found' });
    const availablePaisa = Math.round(Number(order.payment.amountPaid || 0) * 100) - Number(order.payment.refundedAmountPaisa || 0);
    if (amountPaisa > availablePaisa) return res.status(400).json({ error: 'Refund exceeds the remaining paid balance' });
    const paymentId = await store.getLatestSuccessfulPaymentId(order.id);
    if (!paymentId) return res.status(409).json({ error: 'No captured Razorpay payment is available to refund' });
    const refund = await razorpayService.refundPayment({ paymentId, amountPaisa, reason: reason.trim(), orderId: order.id });
    await store.recordRefundRequest({ orderId: order.id, user: req.admin.username, reason: reason.trim(), amountPaisa, refundId: refund.id });
    return res.status(202).json({ refundId: refund.id, status: refund.status, amount: refund.amount });
  } catch (err) {
    console.error('Refund request failed:', err.message);
    return res.status(502).json({ error: 'Refund could not be submitted' });
  }
});

// Customer-safe status endpoint. It intentionally returns no order details.
router.get('/:id/status', verifyCustomerOrAdmin, requirePermissionIfAdmin('orders:read'), async (req, res) => {
  try {
    if (req.user) await store.claimLegacyOrdersByVerifiedEmail(req.user.uid, req.user.email);
    const order = await store.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (req.user) {
      const owns = order.customerUid === req.user.uid || (!order.customerUid && String(order.customerSnapshot?.email || '').toLowerCase() === req.user.email.toLowerCase());
      if (!owns) return res.status(404).json({ error: 'Order not found' });
    }
    return res.json({ 
      paymentStatus: order.payment?.status || 'unknown', 
      orderStatus: order.status,
      amount: Number(order.payment?.amountPaid || order.pricing?.totalAmount || 0)
    });
  } catch {
    return res.status(500).json({ error: 'Unable to retrieve payment status' });
  }
});

// Atomically reserve a single browser dispatch for an already-paid order.
router.post('/:id/purchase-tracking/claim', verifyCustomerOrAdmin, requirePermissionIfAdmin('orders:read'), async (req, res) => {
  try {
    if (req.user) await store.claimLegacyOrdersByVerifiedEmail(req.user.uid, req.user.email);
    const order = await store.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (req.user) {
      const owns = order.customerUid === req.user.uid || (!order.customerUid && String(order.customerSnapshot?.email || '').toLowerCase() === req.user.email.toLowerCase());
      if (!owns) return res.status(404).json({ error: 'Order not found' });
    }
    const claim = await store.claimPurchaseTracking(order.id);
    if (claim.status === 'not_found') return res.status(404).json({ error: 'Order not found' });
    if (claim.status === 'not_paid') return res.status(409).json({ status: 'not_paid' });
    if (claim.status === 'invalid_amount') return res.status(422).json({ status: 'invalid_amount' });
    if (claim.status !== 'claimed') return res.json({ status: claim.status });
    return res.json({ status: 'claimed', claimToken: claim.claimToken, transactionId: order.id, value: claim.amount, currency: 'INR' });
  } catch (error) {
    console.error('Purchase tracking claim failed:', error.message);
    return res.status(500).json({ error: 'Unable to reserve purchase tracking' });
  }
});

router.post('/:id/purchase-tracking/complete', verifyCustomerOrAdmin, requirePermissionIfAdmin('orders:read'), async (req, res) => {
  try {
    if (req.user) await store.claimLegacyOrdersByVerifiedEmail(req.user.uid, req.user.email);
    const order = await store.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (req.user) {
      const owns = order.customerUid === req.user.uid || (!order.customerUid && String(order.customerSnapshot?.email || '').toLowerCase() === req.user.email.toLowerCase());
      if (!owns) return res.status(404).json({ error: 'Order not found' });
    }
    const claimToken = req.body?.claimToken;
    if (typeof claimToken !== 'string' || !/^[0-9a-f-]{36}$/i.test(claimToken)) return res.status(400).json({ error: 'Invalid tracking claim' });
    const completed = await store.completePurchaseTracking(order.id, claimToken);
    return res.json({ completed });
  } catch (error) {
    console.error('Purchase tracking completion failed:', error.message);
    return res.status(500).json({ error: 'Unable to complete purchase tracking' });
  }
});

// POST /api/orders/:id/verify-payment
router.post('/:id/verify-payment', verifyCustomerOrAdmin, requirePermissionIfAdmin('orders:read'), async (req, res) => {
  try {
    const parsedVerification = paymentVerificationSchema.safeParse(req.body || {});
    if (!parsedVerification.success) return res.status(400).json({ error: 'Invalid payment verification data' });
    const orderId = req.params.id;
    if (req.user) await store.claimLegacyOrdersByVerifiedEmail(req.user.uid, req.user.email);
    const order = await store.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // IDOR ownership check
    if (req.user) {
      const ownsByUid = order.customerUid && order.customerUid === req.user.uid;
      const ownsLegacyByEmail = !order.customerUid && String(order.customerSnapshot?.email || '').toLowerCase() === req.user.email.toLowerCase();
      if (!ownsByUid && !ownsLegacyByEmail) {
        return res.status(403).json({ error: 'Access Denied: Cannot access resource belonging to another customer' });
      }
    }

    // If order is already paid, return success directly
    if (order.payment.status === 'paid') {
      return res.json({ success: true, status: 'PAID', amount: Number(order.payment.amountPaid || 0), order });
    }

    // Check if client supplied Razorpay verification params
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = parsedVerification.data;

    let paymentDetails = null;

    if (razorpay_signature && razorpay_payment_id && razorpay_order_id) {
      const isValid = razorpayService.verifyPaymentSignature({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      });

      if (!isValid || razorpay_order_id !== order.payment.gatewayId) {
        console.warn(`Invalid Razorpay signature for order ${orderId}`);
        return res.status(400).json({ error: 'Invalid payment signature' });
      }

      // Fetch payment details from Razorpay to confirm capture
      let paymentEntity = null;
      try {
        paymentEntity = await razorpayService.fetchPayment(razorpay_payment_id);
      } catch (e) {
        console.warn(`Could not fetch payment ${razorpay_payment_id} from Razorpay:`, e.message);
      }

      const expectedAmount = Number.isSafeInteger(order.pricing.totalPaisa) ? order.pricing.totalPaisa : Math.round(Number(order.pricing.totalAmount) * 100);
      if (!paymentEntity || paymentEntity.status !== 'captured' || paymentEntity.order_id !== order.payment.gatewayId || paymentEntity.currency !== 'INR' || paymentEntity.amount !== expectedAmount) {
        return res.status(400).json({ error: 'Payment details did not match the order' });
      }
      paymentDetails = {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        order_amount: paymentEntity.amount / 100,
        payment_status: 'PAID',
        payment_method: paymentEntity?.method || 'razorpay',
        payment_time: paymentEntity ? new Date(paymentEntity.created_at * 1000).toISOString() : new Date().toISOString()
      };
    } else {
      // Fallback: If verifying by order ID alone, check order payments via Razorpay API
      try {
        const razorpayOrderId = order.payment.gatewayId;
        if (razorpayOrderId && razorpayOrderId.startsWith('order_')) {
          const paymentsRes = await razorpayService.fetchOrderPayments(razorpayOrderId);
          const capturedPayment = paymentsRes.items?.find(p =>
            p.status === 'captured' &&
            p.order_id === razorpayOrderId &&
            p.currency === 'INR' &&
            p.amount === (Number.isSafeInteger(order.pricing.totalPaisa) ? order.pricing.totalPaisa : Math.round(Number(order.pricing.totalAmount) * 100))
          );
          if (capturedPayment) {
            paymentDetails = {
              razorpay_order_id: razorpayOrderId,
              razorpay_payment_id: capturedPayment.id,
              order_amount: capturedPayment.amount / 100,
              payment_status: 'PAID',
              payment_method: capturedPayment.method || 'razorpay',
              payment_time: new Date(capturedPayment.created_at * 1000).toISOString()
            };
          }
        }
      } catch (fetchErr) {
        console.error(`Razorpay verification check error for order ${orderId}:`, fetchErr.message);
      }
    }

    if (paymentDetails && paymentDetails.payment_status === 'PAID') {
      // Mark order as paid in DB
      const updatedOrder = await store.completeOrderPayment(orderId, paymentDetails);
      return res.json({ 
        success: true, 
        status: 'PAID', 
        amount: Number(updatedOrder?.payment?.amountPaid || 0),
        order: updatedOrder 
      });
    }

    res.json({
      success: false,
      status: order.payment.status,
      message: 'Payment verification pending. If money was deducted, order will be marked automatically once confirmed.'
    });
  } catch (err) {
    console.error("Order verification error:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/orders/:id (Update order details, admin only)
router.put('/:id', authMiddleware, requirePermission('orders:write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      customerSnapshot, 
      shippingAddress, 
      items, 
      pricing,
      status,
      trackingNumber,
      trackingUrl,
      invoiceUrl,
      swipeInvoiceId,
      swipeInvoiceUrl
    } = req.body;

    if ((trackingUrl !== undefined && !isAllowedStoredUrl(trackingUrl)) ||
        (invoiceUrl !== undefined && !isAllowedStoredUrl(invoiceUrl, { allowInvoicePath: true })) ||
        (swipeInvoiceUrl !== undefined && !isAllowedStoredUrl(swipeInvoiceUrl, { allowInvoicePath: true }))) {
      return res.status(400).json({ error: 'Tracking or invoice URL is invalid or uses an unapproved host' });
    }
    
    if (!customerSnapshot || !shippingAddress || !items || !pricing || !status) {
      return res.status(400).json({ error: 'Missing required order details (customerSnapshot, shippingAddress, items, pricing, status)' });
    }

    const existingOrder = await store.getOrderById(id);
    if (!existingOrder || existingOrder.payment.status === 'pending') {
      return res.status(404).json({ error: 'Order not found' });
    }

    const updatedOrder = await store.updateOrderDetails(id, {
      customerSnapshot,
      shippingAddress,
      items,
      pricing,
      status,
      trackingNumber,
      trackingUrl,
      invoiceUrl,
      swipeInvoiceId,
      swipeInvoiceUrl
    });

    if (!updatedOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(updatedOrder);
  } catch (err) {
    console.error("Failed to update order details:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/orders/webhook
router.post('/webhook', async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody;
    if (!Buffer.isBuffer(rawBody) || !razorpayService.verifyWebhookSignature(rawBody, signature)) {
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const event = req.body;
    const headerEventId = String(req.headers['x-razorpay-event-id'] || '');
    const eventId = headerEventId.length > 0 && headerEventId.length <= 255
      ? headerEventId
      : crypto.createHash('sha256').update(rawBody).digest('hex');
    const result = await store.applyRazorpayWebhookEvent(eventId, event);
    res.json(result);
  } catch (err) {
    console.error("Razorpay webhook processing failed:", err);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

module.exports = router;
