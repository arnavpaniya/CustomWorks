const nodemailer = require("nodemailer");
const dns = require("dns");

// Force IPv4-first globally in this module context if possible
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const MAIL_FROM = process.env.MAIL_FROM || "orders@customworks.in";
const MAIL_REPLY_TO = process.env.MAIL_REPLY_TO || MAIL_FROM;
const hasHeaderNewline = (value) => /[\r\n]/.test(String(value || ""));
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function createTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("Verified-domain SMTP is not configured");
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    lookup: (hostname, options, callback) => dns.lookup(hostname, { family: 4 }, callback),
  });
}


// Retrieve settings helper (lazy load pool to avoid circular imports)
async function isEmailEnabled(event) {
  const { pool } = require("../store");
  try {
    const globalRes = await pool.query(
      "SELECT value FROM settings WHERE key = 'email_notifications_enabled'"
    );
    if (globalRes.rows.length > 0 && globalRes.rows[0].value === "false") {
      return false;
    }

    const eventRes = await pool.query(
      "SELECT value FROM settings WHERE key = $1",
      [`email_toggle_${event}`]
    );
    if (eventRes.rows.length > 0 && eventRes.rows[0].value === "false") {
      return false;
    }
    return true;
  } catch (err) {
    console.error("Mailer failed to query settings:", err);
    return true; // fallback to enabled
  }
}

// Generate premium brand HTML envelope template
function getBrandedTemplate(clientFirstName, orderId, title, bodyHtml, ctaText = null, ctaUrl = null) {
  return `
    <div style="background-color: #f9fafb; padding: 40px 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #111827;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e5e7eb;">
        <!-- Header -->
        <div style="background-color: #0A0A0A; padding: 24px; text-align: center; border-bottom: 2px solid #6366f1;">
          <h1 style="color: #ffffff; margin: 0; font-size: 20px; letter-spacing: 2px; font-weight: 800; font-family: monospace;">CUSTOMWORKS</h1>
        </div>
        <!-- Body -->
        <div style="padding: 32px 24px;">
          <h2 style="font-size: 16px; font-weight: 700; margin-top: 0; margin-bottom: 16px; color: #111827;">Hello ${escapeHtml(clientFirstName)},</h2>
          <div style="font-size: 14px; line-height: 1.6; color: #4b5563; margin-bottom: 24px;">
            ${bodyHtml}
          </div>
          ${
            ctaText && ctaUrl
              ? `
            <div style="text-align: center; margin: 32px 0 16px 0;">
              <a href="${escapeHtml(ctaUrl)}" style="background-color: #6366f1; color: #ffffff; padding: 12px 24px; font-size: 13px; font-weight: 600; text-decoration: none; border-radius: 8px; box-shadow: 0 4px 6px rgba(99, 102, 241, 0.2); display: inline-block;">
                ${escapeHtml(ctaText)}
              </a>
            </div>
          `
              : ""
          }
        </div>
        <!-- Footer -->
        <div style="background-color: #f3f4f6; padding: 24px; text-align: center; font-size: 11px; color: #9ca3af; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0 0 8px 0;">Questions? Reply directly to <a href="mailto:${escapeHtml(MAIL_FROM)}" style="color: #6366f1; text-decoration: none; font-weight: 500;">${escapeHtml(MAIL_FROM)}</a></p>
          <p style="margin: 0 0 8px 0;">For your safety, we never ask for your OTP, UPI PIN, or card details over WhatsApp or email.</p>
          <p style="margin: 0;">&copy; 2026 CustomWorks. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
}

// Map event types to subjects and body content templates
const emailTemplates = {
  payment_verified: {
    subject: "✅ Payment Confirmed — Order #{{orderId}}",
    title: "Payment Received",
    body: "We have verified your payment for order <strong>#{{orderId}}</strong>. Your order is now active and has entered our design verification pipeline.",
    ctaText: "View Order Details",
    ctaUrl: "https://customworks.in/dashboard",
  },
  payment_rejected: {
    subject: "⚠️ Payment Issue — Order #{{orderId}}",
    title: "Payment Unverified",
    body: "We encountered an issue verifying the payment for order <strong>#{{orderId}}</strong>. Please check your transaction details or contact support to resolve this.",
    ctaText: "Check Dashboard",
    ctaUrl: "https://customworks.in/dashboard",
  },
  design_submitted: {
    subject: "🎨 Your Design is Ready for Review — Order #{{orderId}}",
    title: "Artwork Review Ready",
    body: "A custom artwork/mockup preview has been prepared for order <strong>#{{orderId}}</strong>. Please review it at your earliest convenience to approve it for printing.",
    ctaText: "Review & Approve Design",
    ctaUrl: "https://customworks.in/dashboard",
  },
  design_approved: {
    subject: "✅ Design Approved — Order #{{orderId}}",
    title: "Design Confirmed",
    body: "Thank you for confirming your design for order <strong>#{{orderId}}</strong>. We have updated your status and started production on your custom products.",
    ctaText: "Track Production",
    ctaUrl: "https://customworks.in/dashboard",
  },
  design_revision: {
    subject: "🔄 Design Revision Requested — Order #{{orderId}}",
    title: "Revision Request Acknowledged",
    body: "We have logged your request for design revisions on order <strong>#{{orderId}}</strong>. Our designer will update the artwork according to your notes and upload the revision shortly.",
    ctaText: "Track Request",
    ctaUrl: "https://customworks.in/dashboard",
  },
  revised_ready: {
    subject: "🎨 Updated Design Ready — Order #{{orderId}}",
    title: "Revised Mockup Prepared",
    body: "An updated custom design preview has been uploaded for order <strong>#{{orderId}}</strong>. Please inspect the revision and approve it so we can proceed.",
    ctaText: "Review Revision",
    ctaUrl: "https://customworks.in/dashboard",
  },
  status_changed: {
    subject: "📦 Order Update — Order #{{orderId}}",
    title: "Production Status Update",
    body: "The status of your order <strong>#{{orderId}}</strong> has changed. Current processing status: <strong>{{status}}</strong>.",
    ctaText: "Track Progress",
    ctaUrl: "https://customworks.in/dashboard",
  },
  completed: {
    subject: "🎉 Your Order is Complete — Order #{{orderId}}",
    title: "Order Delivered!",
    body: "Your order <strong>#{{orderId}}</strong> has been marked as completed/delivered. Thank you for choosing CustomWorks! We hope you love your custom designed products.",
    ctaText: "Leave Feedback",
    ctaUrl: "https://customworks.in/dashboard",
  },
  dispatched: {
    subject: "🚚 Your Order has been Dispatched — Order #{{orderId}}",
    title: "Order Dispatched!",
    body: "Your order <strong>#{{orderId}}</strong> has been dispatched. <br><br><strong>Courier Details:</strong><br>Tracking Number: <strong>{{trackingNumber}}</strong><br>Tracking URL: <a href=\"{{trackingUrl}}\" target=\"_blank\">{{trackingUrl}}</a>",
    ctaText: "Track Shipment",
    ctaUrl: "{{trackingUrl}}",
  },
  invoice_uploaded: {
    subject: "🧾 Tax Invoice Available — Order #{{orderId}}",
    title: "Tax Invoice Uploaded",
    body: "A tax invoice has been compiled and uploaded for order <strong>#{{orderId}}</strong>. You can view, download, or print it directly from your dashboard.",
    ctaText: "View Invoice",
    ctaUrl: "https://customworks.in/dashboard",
  },
};

/**
 * Triggers transactional email notification
 * @param {string} orderId - Target order code (e.g. CW-000080)
 * @param {string} eventKey - template mapping key
 * @param {Object} [meta] - extra fields (e.g. status)
 * @param {string} [adminUser] - which admin triggered this notification
 */
async function triggerEmailNotification(orderId, eventKey, meta = {}, adminUser = 'System') {
  if (hasHeaderNewline(MAIL_FROM) || hasHeaderNewline(MAIL_REPLY_TO)) throw new Error("Invalid mail header configuration");
  const template = emailTemplates[eventKey];
  if (!template) {
    console.warn(`No email template found mapping to event key: ${eventKey}`);
    return;
  }

  const enabled = await isEmailEnabled(eventKey);
  if (!enabled) {
    console.log(`Notification for event '${eventKey}' is currently disabled in settings.`);
    return;
  }

  const { pool } = require("../store");
  try {
    // Retrieve client phone, email, and name details
    const orderRes = await pool.query("SELECT * FROM orders WHERE id = $1", [orderId]);
    const order = orderRes.rows[0];
    if (!order) {
      console.warn(`mailer could not fetch order metadata for order: ${orderId}`);
      return;
    }

    const customer = order.customer_snapshot || {};
    const recipientEmail = customer.email;
    const phone = customer.phone || "Unknown";
    const fullName = customer.name || "Customer";
    const firstName = fullName.split(" ")[0];

    if (!recipientEmail) {
      console.warn(`Order ${orderId} does not have a customer email address. Skipping email.`);
      return;
    }

    // Format strings
    let subject = template.subject.replace(/\{\{orderId\}\}/g, orderId);
    let body = template.body.replace(/\{\{orderId\}\}/g, orderId);
    
    // Replace order fields (e.g. tracking_number, tracking_url)
    const trackingNumber = order.tracking_number || "N/A";
    const trackingUrl = order.tracking_url || "https://customworks.in/dashboard";
    
    const safeTrackingUrl = (() => {
      try {
        const parsed = new URL(trackingUrl);
        return ["https:", "http:"].includes(parsed.protocol) ? parsed.toString() : "https://customworks.in/dashboard";
      } catch { return "https://customworks.in/dashboard"; }
    })();
    body = body.replace(/\{\{trackingNumber\}\}/g, escapeHtml(trackingNumber));
    body = body.replace(/\{\{trackingUrl\}\}/g, escapeHtml(safeTrackingUrl));

    if (meta.status) {
      body = body.replace(/\{\{status\}\}/g, escapeHtml(meta.status.toUpperCase().replace(/_/g, " ")));
    }

    let ctaUrl = template.ctaUrl;
    if (ctaUrl === "{{trackingUrl}}") {
      ctaUrl = safeTrackingUrl;
    }

    const htmlContent = getBrandedTemplate(
      firstName,
      orderId,
      template.title,
      body,
      template.ctaText,
      ctaUrl
    );

    // Send the email message via transporter
    const transport = createTransporter();
    if (hasHeaderNewline(recipientEmail) || hasHeaderNewline(subject)) throw new Error("Invalid email header value");
    await transport.sendMail({
      from: `"CustomWorks Orders" <${MAIL_FROM}>`,
      replyTo: MAIL_REPLY_TO,
      to: recipientEmail,
      subject,
      html: htmlContent,
    });

    console.log(`Successfully dispatched transactional email to ${recipientEmail} for order ${orderId}`);

    // Log this dispatch in whatsapp_notifications so it displays in unified customer chat CRM
    const plainTextBody = `Subject: ${subject}\n\n${body.replace(/<[^>]*>/g, "")}`;
    await pool.query(
      `INSERT INTO whatsapp_notifications (order_id, phone, event, message, admin_user)
       VALUES ($1, $2, $3, $4, $5)`,
      [orderId, phone, `Email: ${eventKey.toUpperCase()}`, plainTextBody, adminUser]
    );

  } catch (err) {
    console.error(`Failed to send email alert for order ${orderId}:`, err);
    // Log the error in DB to maintain integrity
    try {
      await pool.query(
        `INSERT INTO whatsapp_notifications (order_id, phone, event, message, admin_user)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, "Failed", `Email Error: ${eventKey.toUpperCase()}`, `SMTP Error: ${err.message}`, adminUser]
      );
    } catch (dbErr) {
      console.error("Could not write mail error log to db:", dbErr);
    }
  }
}

module.exports = {
  triggerEmailNotification,
};
