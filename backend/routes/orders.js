const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const customerAuth = require('../middleware/customerAuth');
const store = require('../store');
const cashfreeService = require('../services/cashfreeService');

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
        email: req.user.email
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



    // Create Cashfree session
    const cashfreeSession = await cashfreeService.createPaymentSession(newOrder);

    res.json({
      orderId: newOrder.id,
      paymentSessionId: cashfreeSession.payment_session_id,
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
    if (!order) return res.status(404).json({ error: 'Order not found' });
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
    
    // Update tracking info if provided
    if (trackingNumber !== undefined || trackingUrl !== undefined) {
      await store.pool.query(
        'UPDATE orders SET tracking_number = $1, tracking_url = $2 WHERE id = $3',
        [trackingNumber || null, trackingUrl || null, req.params.id]
      );
    }

    const order = await store.updateOrderStatus(req.params.id, status, note, req.admin ? req.admin.username : undefined);
    if (!order) return res.status(404).json({ error: 'Order not found or invalid transition' });

    // Send WhatsApp notification
    try {
      const whatsappService = require('../services/whatsappService');
      if (status === 'dispatched') {
        await whatsappService.sendNotification(order.id, 'Dispatched', { trackingNumber, trackingUrl }, req.admin?.username || 'Admin');
      } else if (status === 'delivered') {
        await whatsappService.sendNotification(order.id, 'Delivered', {}, req.admin?.username || 'Admin');
      } else if (status === 'approved_for_printing') {
        await whatsappService.sendNotification(order.id, 'Approved for Printing', {}, req.admin?.username || 'Admin');
      }
    } catch (waErr) {
      console.error('WhatsApp notification error:', waErr);
    }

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
    const order = await store.recordOrderPayment(req.params.id, req.admin ? req.admin.username : undefined);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Trigger WhatsApp notification simulation
    try {
      const whatsappService = require('../services/whatsappService');
      await whatsappService.sendNotification(req.params.id, 'Order Received', {}, req.admin?.username || 'Admin');
    } catch (waErr) {
      console.error('WhatsApp notification error:', waErr);
    }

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

    // Call service to fetch details from Cashfree
    let cashfreeDetails;
    try {
      cashfreeDetails = await cashfreeService.verifyPayment(orderId);
    } catch (cfErr) {
      console.error(`Cashfree verification error for order ${orderId}:`, cfErr.message);
      return res.status(400).json({ error: 'Failed to verify payment with Cashfree API' });
    }

    if (cashfreeDetails.payment_status === 'PAID') {
      // Mark order as paid in DB
      const updatedOrder = await store.completeOrderPayment(orderId, cashfreeDetails);
      
      // Trigger WhatsApp notification
      try {
        const whatsappService = require('../services/whatsappService');
        await whatsappService.sendNotification(orderId, 'Order Received', {}, 'System (Cashfree)');
      } catch (waErr) {
        console.error('WhatsApp notification error:', waErr);
      }
      
      return res.json({ success: true, status: 'PAID', order: updatedOrder });
    }

    res.json({
      success: false,
      status: cashfreeDetails.payment_status,
      message: `Payment status is currently ${cashfreeDetails.payment_status}`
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
    const { customerSnapshot, shippingAddress, items, pricing } = req.body;
    
    if (!customerSnapshot || !shippingAddress || !items || !pricing) {
      return res.status(400).json({ error: 'Missing required order details' });
    }

    const updatedOrder = await store.updateOrderDetails(id, {
      customerSnapshot,
      shippingAddress,
      items,
      pricing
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
    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    
    // Replay attack prevention: verify timestamp is within 5 minutes of current server time
    const now = Date.now();
    const webhookTime = parseInt(timestamp);
    if (isNaN(webhookTime) || Math.abs(now - webhookTime) > 5 * 60 * 1000) {
      console.warn("Webhook timestamp validation failed (potential replay attack)");
      return res.status(400).json({ error: 'Webhook timestamp expired or invalid' });
    }

    const rawBody = JSON.stringify(req.body);

    const isValid = cashfreeService.verifyWebhookSignature(signature, rawBody, timestamp);
    if (!isValid) {
      console.warn("Invalid webhook signature received");
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const event = req.body;
    console.log("Cashfree Webhook received:", event);

    if (event.event_time && event.data && event.data.order && event.data.payment) {
      const orderId = event.data.order.order_id;
      const paymentStatus = event.data.payment.payment_status;
      
      if (paymentStatus === 'SUCCESS') {
        const cashfreeDetails = {
          cf_order_id: event.data.order.cf_order_id,
          order_amount: event.data.order.order_amount,
          payment_status: 'PAID',
          payment_method: event.data.payment.payment_group || 'cashfree',
          cf_payment_id: event.data.payment.cf_payment_id,
          payment_time: event.data.payment.payment_completion_time
        };
        await store.completeOrderPayment(orderId, cashfreeDetails);
        console.log(`Order ${orderId} successfully marked as PAID via webhook`);
        
        // Trigger WhatsApp notification
        try {
          const whatsappService = require('../services/whatsappService');
          await whatsappService.sendNotification(orderId, 'Order Received', {}, 'System (Cashfree Webhook)');
        } catch (waErr) {
          console.error('WhatsApp notification error:', waErr);
        }
      }
    }

    res.json({ received: true });
  } catch (err) {
    console.error("Webhook processing failed:", err);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

module.exports = router;
