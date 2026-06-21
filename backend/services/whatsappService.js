const store = require('../store');

const WHATSAPP_TEMPLATES = {
  'Order Received': (name, orderId) => 
    `Hi ${name || 'Customer'}, your order ${orderId} has been received and payment is successful. We are now preparing your order! Thank you for printing with CustomWorks.`,
  
  'Invoice Uploaded': (name, orderId, details) => 
    `Hi ${name || 'Customer'}, the invoice for your order ${orderId} is now available. You can view or download it here: ${details.invoiceUrl || ''}`,
  
  'Artwork Uploaded': (name, orderId, details) => 
    `Hi ${name || 'Customer'}, a revised artwork layout has been uploaded for your order ${orderId} by our designer. Please review it on your dashboard or via WhatsApp and reply with your approval. Details: ${details.notes || ''}`,
  
  'Approved for Printing': (name, orderId) => 
    `Hi ${name || 'Customer'}, your design for order ${orderId} has been approved for printing! We have scheduled it for production.`,
  
  'Dispatched': (name, orderId, details) => 
    `Hi ${name || 'Customer'}, your order ${orderId} has been dispatched! Tracking Number: ${details.trackingNumber || 'N/A'}. Track it here: ${details.trackingUrl || 'N/A'}`,
  
  'Delivered': (name, orderId) => 
    `Hi ${name || 'Customer'}, your order ${orderId} has been successfully delivered. We hope you love your prints! Thank you for choosing CustomWorks.`
};

const sendNotification = async (orderId, event, details = {}, adminUser = 'System') => {
  try {
    const order = await store.getOrderById(orderId);
    if (!order) {
      console.error(`WhatsApp notification failed: Order ${orderId} not found.`);
      return null;
    }

    const customerName = order.customerSnapshot?.name || 'Customer';
    const customerPhone = order.customerSnapshot?.phone || order.shippingAddress?.phone || 'N/A';

    const templateFn = WHATSAPP_TEMPLATES[event];
    if (!templateFn) {
      console.error(`WhatsApp notification failed: Event template ${event} not found.`);
      return null;
    }

    const message = templateFn(customerName, orderId, { ...details, ...order });
    
    // Log to console (simulated dispatch)
    console.log(`\n--- [WhatsApp API Simulation] ---`);
    console.log(`To: ${customerPhone} (${customerName})`);
    console.log(`Event: ${event}`);
    console.log(`Triggered By: ${adminUser}`);
    console.log(`Message: ${message}`);
    console.log(`---------------------------------\n`);

    // Persist in the database for auditing
    const logged = await store.logWhatsappNotification(orderId, customerPhone, event, message, adminUser);
    return logged;
  } catch (err) {
    console.error('Failed to send WhatsApp notification:', err);
    return null;
  }
};

module.exports = {
  sendNotification
};
