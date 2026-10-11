const Razorpay = require("razorpay");
const crypto = require("crypto");

const key_id = process.env.RAZORPAY_KEY_ID || "rzp_live_TmiQAqSo1Kfa3A";
const key_secret = process.env.RAZORPAY_KEY_SECRET || "uaR2eotEl8J1X61kV1fT299O";

// Configure and instantiate Razorpay SDK instance
const razorpay = new Razorpay({
  key_id,
  key_secret,
});

/**
 * Creates a payment order with Razorpay for a given order
 * @param {Object} order - The order object
 * @returns {Promise<Object>} The Razorpay order response
 */
const createOrder = async (order) => {
  try {
    if (!key_id || !key_secret) {
      console.warn("Razorpay credentials not found. Ensure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set in .env");
      throw new Error("Razorpay credentials missing");
    }

    // Razorpay amount is in paise (1 INR = 100 paise)
    const totalAmount = order.pricing?.totalAmount || 0;
    const amountInPaise = Math.round(Number(totalAmount) * 100);

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt: String(order.id),
      notes: {
        orderId: String(order.id),
        customerName: order.customerSnapshot?.name || "Customer",
        customerEmail: order.customerSnapshot?.email || "",
        customerPhone: order.customerSnapshot?.phone || "",
      },
    };

    const razorpayOrder = await razorpay.orders.create(options);
    return razorpayOrder;
  } catch (error) {
    console.error("Error creating Razorpay order:", error?.error?.description || error.message);
    throw error;
  }
};

/**
 * Verifies the payment signature returned by the client checkout modal
 * signature = hmac_sha256(order_id + "|" + payment_id, secret)
 */
const verifyPaymentSignature = ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
  try {
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return false;
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", key_secret)
      .update(body.toString())
      .digest("hex");

    return expectedSignature === razorpay_signature;
  } catch (err) {
    console.error("Payment signature verification failed:", err);
    return false;
  }
};

/**
 * Fetches order details directly from Razorpay
 */
const fetchOrder = async (orderId) => {
  try {
    return await razorpay.orders.fetch(orderId);
  } catch (err) {
    console.error(`Failed to fetch order from Razorpay for ${orderId}:`, err?.error?.description || err.message);
    throw err;
  }
};

/**
 * Fetches payment details directly from Razorpay
 */
const fetchPayment = async (paymentId) => {
  try {
    return await razorpay.payments.fetch(paymentId);
  } catch (err) {
    console.error(`Failed to fetch payment from Razorpay for ${paymentId}:`, err?.error?.description || err.message);
    throw err;
  }
};

/**
 * Fetches payments for a given Razorpay order
 */
const fetchOrderPayments = async (orderId) => {
  try {
    return await razorpay.orders.fetchPayments(orderId);
  } catch (err) {
    console.error(`Failed to fetch payments for order ${orderId}:`, err?.error?.description || err.message);
    throw err;
  }
};

/**
 * Verifies Razorpay webhook signature
 */
const verifyWebhookSignature = (rawBody, signature, webhookSecret) => {
  try {
    const secret = webhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET || key_secret;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    return expectedSignature === signature;
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return false;
  }
};

module.exports = {
  createOrder,
  verifyPaymentSignature,
  fetchOrder,
  fetchPayment,
  fetchOrderPayments,
  verifyWebhookSignature,
  getKeyId: () => key_id,
};
