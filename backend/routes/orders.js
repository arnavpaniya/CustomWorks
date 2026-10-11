const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const customerAuth = require('../middleware/customerAuth');
const store = require('../store');
const razorpayService = require('../services/razorpayService');

// GET /api/orders
router.get('/', authMiddleware, async (req, res) => {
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
    const { items, address, subtotal, gst, shipping, total, paymentMethod } = req.body;
    
    // Basic validation
    if (!items || !items.length || !address) {
      return res.status(400).json({ error: 'Invalid checkout data' });
    }

    const orderData = {
      customerSnapshot: {
        name: address.name,
        phone: address.phone,
        email: req.user.email,
        profilePic: req.user.picture || ''
      },
      shippingAddress: {
        name: address.name,
        phone: address.phone,
        line1: address.line1,
        line2: address.line2 || '',
        city: address.city,
        state: address.state,
        pincode: address.pincode
      },
      items: items,
      pricing: {
        subtotal,
        gst,
        shippingCharge: shipping,
        totalAmount: total
      },
      paymentMethod: paymentMethod || "ONLINE"
    };

    const newOrder = await store.createOrder(orderData);
    if (!newOrder) {
      throw new Error("Failed to create order in database");
    }

    // Create Razorpay order
    const razorpayOrder = await razorpayService.createOrder(newOrder);

    res.json({
      orderId: newOrder.id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: razorpayService.getKeyId(),
      paymentMethod: "ONLINE"
    });
  } catch (err) {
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
    if (cookies['adminToken']) {
      return adminAuth(req, res, next);
    }
    if (cookies['customerToken']) {
      return customerAuth(req, res, next);
    }
  }

  // 2. Check Authorization Header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.decode(token, { complete: true });
      if (decoded && decoded.header && decoded.header.kid) {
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
router.get('/customer/:email', verifyCustomerOrAdmin, async (req, res) => {
  try {
    const email = req.params.email;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // IDOR ownership check
    if (req.user && req.user.email.toLowerCase() !== email.toLowerCase()) {
      return res.status(403).json({ error: 'Access Denied: Cannot access resource belonging to another customer' });
    }

    const orders = await store.getOrdersByCustomerEmail(email);
    res.json({ orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/orders/public/:id
router.get('/public/:id', verifyCustomerOrAdmin, async (req, res) => {
  try {
    const order = await store.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // IDOR ownership check
    if (req.user) {
      const customerEmail = order.customerSnapshot?.email || '';
      if (customerEmail.toLowerCase() !== req.user.email.toLowerCase()) {
        return res.status(403).json({ error: 'Access Denied: Cannot access resource belonging to another customer' });
      }
    }

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/orders/notifications (Admin only)
router.get('/notifications', authMiddleware, async (req, res) => {
  try {
    const logs = await store.getWhatsappNotifications();
    res.json({ logs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/orders/:id
router.get('/:id', authMiddleware, async (req, res) => {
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
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status, note, trackingNumber, trackingUrl } = req.body;
    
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

    const order = await store.updateOrderStatus(req.params.id, status, note, req.admin ? req.admin.username : undefined);
    if (!order) return res.status(404).json({ error: 'Order not found or invalid transition' });

    // Note: Email notification for status advancement is handled automatically by store.updateOrderStatus()

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/orders/:id/notes
router.post('/:id/notes', authMiddleware, async (req, res) => {
  try {
    const { note } = req.body;
    if (!note || !note.trim()) return res.status(400).json({ error: 'Note text is required' });

    const existingOrder = await store.getOrderById(req.params.id);
    if (!existingOrder || existingOrder.payment.status === 'pending') {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = await store.addOrderNote(req.params.id, note.trim(), req.admin ? req.admin.username : undefined);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/orders/:id/payments
router.post('/:id/payments', authMiddleware, async (req, res) => {
  try {
    const existingOrder = await store.getOrderById(req.params.id);
    if (!existingOrder || existingOrder.payment.status === 'pending') {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = await store.recordOrderPayment(req.params.id, req.admin ? req.admin.username : undefined);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Note: Email notification for payment verification is handled inside store.js

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/orders/:id/verify-payment
router.get('/:id/verify-payment', verifyCustomerOrAdmin, async (req, res) => {
  try {
    const orderId = req.params.id;
    const order = await store.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // IDOR ownership check
    if (req.user) {
      const customerEmail = order.customerSnapshot?.email || '';
      if (customerEmail.toLowerCase() !== req.user.email.toLowerCase()) {
        return res.status(403).json({ error: 'Access Denied: Cannot access resource belonging to another customer' });
      }
    }

    // If order is already paid, return success directly
    if (order.payment.status === 'paid') {
      return res.json({ success: true, status: 'PAID', order });
    }

    // Check if client supplied Razorpay verification params
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.query;

    let paymentDetails = null;

    if (razorpay_signature && razorpay_payment_id && razorpay_order_id) {
      const isValid = razorpayService.verifyPaymentSignature({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      });

      if (!isValid) {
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

      paymentDetails = {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        order_amount: paymentEntity ? (paymentEntity.amount / 100) : order.pricing.totalAmount,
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
          const capturedPayment = paymentsRes.items?.find(p => p.status === 'captured');
          if (capturedPayment) {
            paymentDetails = {
              razorpay_order_id: razorpayOrderId,
              razorpay_payment_id: capturedPayment.id,
              order_amount: (capturedPayment.amount / 100),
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
      return res.json({ success: true, status: 'PAID', order: updatedOrder });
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
router.put('/:id', authMiddleware, async (req, res) => {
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
    const rawBody = typeof req.rawBody !== 'undefined' ? req.rawBody : JSON.stringify(req.body);

    if (signature) {
      const isValid = razorpayService.verifyWebhookSignature(rawBody, signature);
      if (!isValid) {
        console.warn("Invalid Razorpay webhook signature received");
        return res.status(400).json({ error: 'Invalid signature' });
      }
    }

    const event = req.body;
    console.log("Razorpay Webhook received event:", event?.event);

    if (event?.event === 'order.paid' || event?.event === 'payment.captured') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderEntity = event.payload?.order?.entity;
      
      const orderId = paymentEntity?.notes?.orderId || orderEntity?.receipt || paymentEntity?.notes?.order_id;
      
      if (orderId && paymentEntity) {
        const paymentDetails = {
          razorpay_order_id: paymentEntity.order_id,
          razorpay_payment_id: paymentEntity.id,
          order_amount: (paymentEntity.amount / 100),
          payment_status: 'PAID',
          payment_method: paymentEntity.method || 'razorpay',
          payment_time: new Date(paymentEntity.created_at * 1000).toISOString()
        };
        await store.completeOrderPayment(orderId, paymentDetails);
        console.log(`Order ${orderId} successfully marked as PAID via Razorpay webhook`);
      }
    }

    res.json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook processing failed:", err);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

module.exports = router;
