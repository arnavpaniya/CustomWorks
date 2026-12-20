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
    connectionTimeout: 10000, // 10s connection timeout - never hang!
    greetingTimeout: 5000,    // 5s greeting timeout
    socketTimeout: 15000,     // 15s socket timeout
  });
}

/**
 * Universal email dispatcher:
 * 1. Checks if a Resend API key is available (either RESEND_API_KEY or SMTP_PASS starting with 're_').
 *    If so, sends directly via Resend's HTTPS REST API (https://api.resend.com/emails) with an explicit 12s timeout.
 *    This completely bypasses ISP port 587 blocks, TLS handshake stalls, and hanging sockets.
 * 2. Falls back to Nodemailer SMTP with strict connection and socket timeouts.
 */
async function dispatchEmail({ to, subject, html, text, from = MAIL_FROM, replyTo = MAIL_REPLY_TO }) {
  if (hasHeaderNewline(subject)) throw new Error("Invalid email subject header");
  const recipients = Array.isArray(to) ? to : [to];
  for (const r of recipients) {
    if (hasHeaderNewline(r)) throw new Error("Invalid recipient email header");
  }

  const resendApiKey = process.env.RESEND_API_KEY || (
    process.env.SMTP_PASS && process.env.SMTP_PASS.startsWith('re_') ? process.env.SMTP_PASS : null
  );

  // Strategy 1: Resend HTTPS REST API (port 443, reliable, fast)
  if (resendApiKey) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: `"CustomWorks" <${from}>`,
          to: recipients,
          subject,
          html,
          ...(text ? { text } : {}),
          reply_to: replyTo
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `Resend API returned status ${res.status}`);
      }
      return { success: true, messageId: data.id, provider: "resend-api" };
    } catch (apiErr) {
      console.warn(`[Mailer] Resend REST API failed (${apiErr.message}), falling back to SMTP...`);
      if (!process.env.SMTP_HOST) throw apiErr;
    }
  }

  // Strategy 2: Nodemailer SMTP
  const transport = createTransporter();
  return transport.sendMail({
    from: `"CustomWorks" <${from}>`,
    replyTo,
    to: recipients.join(", "),
    subject,
    html,
    ...(text ? { text } : {})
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

    let strippedBody = String(body);
    let prevBody;
    do {
      prevBody = strippedBody;
      strippedBody = strippedBody.replace(/<[^>]*>/g, "");
    } while (strippedBody !== prevBody);
    const plainTextBody = `Subject: ${subject}\n\n${strippedBody}`;

    // Check if email dispatch mode is manual (queue as draft) or auto (send immediately)
    let dispatchMode = 'manual';
    try {
      const modeRes = await pool.query("SELECT value FROM settings WHERE key = 'email_dispatch_mode'");
      if (modeRes.rows.length > 0 && modeRes.rows[0].value) {
        dispatchMode = modeRes.rows[0].value;
      }
    } catch (modeErr) {
      console.warn("Could not query email_dispatch_mode setting:", modeErr.message);
    }

    if (dispatchMode === 'manual') {
      // Queue as pending draft in Communications CRM for admin review & approval!
      await pool.query(
        `INSERT INTO whatsapp_notifications (order_id, phone, event, message, admin_user, status, recipient_email, subject, html_content, created_at)
         VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7, $8, CURRENT_TIMESTAMP)`,
        [orderId, phone, `Email: ${eventKey.toUpperCase()}`, plainTextBody, adminUser, recipientEmail, subject, htmlContent]
      );
      console.log(`[Mailer] Queued pending email for order ${orderId} (${eventKey}) in Communications CRM for admin review.`);
      return;
    }

    // Send the email message via universal dispatcher
    await dispatchEmail({
      from: MAIL_FROM,
      replyTo: MAIL_REPLY_TO,
      to: recipientEmail,
      subject,
      html: htmlContent,
      text: plainTextBody,
    });

    console.log(`Successfully dispatched transactional email to ${recipientEmail} for order ${orderId}`);

    // Log this dispatch in whatsapp_notifications so it displays in unified customer chat CRM
    await pool.query(
      `INSERT INTO whatsapp_notifications (order_id, phone, event, message, admin_user, status, recipient_email, subject, html_content, sent_at)
       VALUES ($1, $2, $3, $4, $5, 'sent', $6, $7, $8, CURRENT_TIMESTAMP)`,
      [orderId, phone, `Email: ${eventKey.toUpperCase()}`, plainTextBody, adminUser, recipientEmail, subject, htmlContent]
    );

  } catch (err) {
    console.error('Failed to send email alert for order:', orderId, err);
    // Log the error in DB to maintain integrity
    try {
      await pool.query(
        `INSERT INTO whatsapp_notifications (order_id, phone, event, message, admin_user, status, recipient_email, subject, created_at)
         VALUES ($1, $2, $3, $4, $5, 'failed', $6, $7, CURRENT_TIMESTAMP)`,
        [orderId, "Failed", `Email Error: ${eventKey.toUpperCase()}`, `SMTP Error: ${err.message}`, adminUser, "", `Error: ${eventKey}`]
      );
    } catch (dbErr) {
      console.error("Could not write mail error log to db:", dbErr);
    }
  }
}

/**
 * Sends a previously queued pending email with optional admin edits
 */
async function sendQueuedEmail(notificationId, overrides = {}, adminUser = 'Admin') {
  const { pool } = require("../store");
  const notificationRes = await pool.query('SELECT * FROM whatsapp_notifications WHERE id = $1', [notificationId]);
  if (notificationRes.rows.length === 0) throw new Error("Queued email notification not found");
  const n = notificationRes.rows[0];

  const recipientEmail = overrides.recipientEmail || n.recipient_email;
  const subject = overrides.subject || n.subject;
  const textMessage = overrides.message || n.message;
  let html = overrides.htmlContent || n.html_content;

  if (!recipientEmail) throw new Error("Recipient email address is required");
  if (!subject) throw new Error("Email subject is required");

  // If user edited text message, generate updated branded template
  if (overrides.message && (!overrides.htmlContent || overrides.htmlContent === n.html_content)) {
    const cleanBodyHtml = textMessage.replace(/\n/g, '<br>');
    html = getBrandedTemplate(
      recipientEmail.split('@')[0],
      n.order_id || '',
      subject,
      cleanBodyHtml
    );
  }

  await dispatchEmail({
    from: MAIL_FROM,
    replyTo: MAIL_REPLY_TO,
    to: recipientEmail,
    subject,
    html: html || `<p>${textMessage.replace(/\n/g, '<br>')}</p>`,
    text: textMessage
  });

  const updateRes = await pool.query(
    `UPDATE whatsapp_notifications
     SET status = 'sent', sent_at = CURRENT_TIMESTAMP, admin_user = $1, message = $2, subject = $3, recipient_email = $4, html_content = $5
     WHERE id = $6 RETURNING *`,
    [adminUser, textMessage, subject, recipientEmail, html, notificationId]
  );

  return updateRes.rows[0];
}

/**
 * Dispatches a direct custom email composed by an admin from Communications CRM
 */
async function composeAndSendEmail({ to, subject, message, orderId = null, phone = 'Customer', adminUser = 'Admin' }) {
  const { pool } = require("../store");
  if (!to) throw new Error("Recipient email is required");
  if (!subject) throw new Error("Subject is required");
  if (!message) throw new Error("Message body is required");

  const htmlContent = getBrandedTemplate(
    to.split('@')[0],
    orderId || 'CustomWorks',
    subject,
    message.replace(/\n/g, '<br>')
  );

  await dispatchEmail({
    from: MAIL_FROM,
    replyTo: MAIL_REPLY_TO,
    to,
    subject,
    html: htmlContent,
    text: message
  });

  const plainTextBody = `Subject: ${subject}\n\n${message}`;
  const res = await pool.query(
    `INSERT INTO whatsapp_notifications (order_id, phone, event, message, admin_user, status, recipient_email, subject, html_content, sent_at)
     VALUES ($1, $2, $3, $4, $5, 'sent', $6, $7, $8, CURRENT_TIMESTAMP)
     RETURNING *`,
    [orderId, phone, 'Email: DIRECT_MESSAGE', plainTextBody, adminUser, to, subject, htmlContent]
  );

  return res.rows[0];
}

// Dispatches a subscriber welcome email with brand perks
async function sendNewsletterWelcomeEmail(recipientEmail, unsubscribeToken) {
  try {
    const siteUrl = process.env.PUBLIC_FRONTEND_URL || "https://customworks.in";
    const unsubscribeUrl = `${siteUrl}/unsubscribe?token=${encodeURIComponent(unsubscribeToken || "")}`;
    const htmlContent = `
      <div style="background-color: #F5F0E6; padding: 40px 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #171715;">
        <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #E5DFD3; box-shadow: 0 4px 16px rgba(0,0,0,0.06);">
          <div style="background-color: #171715; padding: 26px 32px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 22px; letter-spacing: 3px; font-weight: 800; font-family: monospace;">CUSTOMWORKS</h1>
            <p style="color: #C9FF00; margin: 6px 0 0 0; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; font-weight: 700;">Welcome to the Print Club ✦</p>
          </div>
          <div style="padding: 36px 32px;">
            <h2 style="font-size: 20px; font-weight: 800; margin-top: 0; margin-bottom: 12px; color: #171715;">You&apos;re officially in the loop!</h2>
            <p style="font-size: 15px; line-height: 1.6; color: #4A4843; margin-bottom: 20px;">
              Thanks for subscribing to CustomWorks. Each month, we curate fresh product drops, behind-the-scenes print techniques, paper guides, and exclusive subscriber promotions.
            </p>
            <div style="background-color: #FDFBF7; border: 2px dashed #DED8CC; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
              <span style="font-size: 11px; font-weight: 800; letter-spacing: 1px; color: #767C8C; text-transform: uppercase;">Your Welcome Discount</span>
              <div style="font-size: 24px; font-weight: 900; letter-spacing: 2px; color: #171715; margin: 8px 0;">CWFIRST10</div>
              <p style="font-size: 13px; color: #5A606E; margin: 0;">Use at checkout for 10% off your first custom order</p>
            </div>
            <div style="text-align: center; margin-top: 28px;">
              <a href="${siteUrl}/products" style="background-color: #C9FF00; color: #171715; font-weight: 800; text-decoration: none; padding: 14px 28px; border-radius: 9999px; font-size: 14px; display: inline-block; box-shadow: 0 4px 14px rgba(201, 255, 0, 0.4);">
                Explore Products ↗
              </a>
            </div>
          </div>
          <div style="background-color: #F9F7F2; padding: 20px 32px; text-align: center; font-size: 11px; color: #8C8A84; border-top: 1px solid #EBE6DC;">
            <p style="margin: 0 0 6px 0;">CustomWorks &bull; Custom Merch, Apparel &amp; Corporate Identity</p>
            <p style="margin: 0;">Don't want to receive these emails? <a href="${unsubscribeUrl}" style="color: #6355EE; text-decoration: underline;">Unsubscribe</a></p>
          </div>
        </div>
      </div>
    `;

    await dispatchEmail({
      to: recipientEmail,
      subject: "Welcome to CustomWorks! ✦ (Here's your 10% perk)",
      html: htmlContent,
    });
    console.log(`Dispatched newsletter welcome email to ${recipientEmail}`);
  } catch (err) {
    console.warn("Could not send newsletter welcome email:", err.message);
  }
}

// Convert plain text body (with paragraphs or list bullets) into clean styled HTML
function formatNewsletterBody(bodyText) {
  if (!bodyText) return "";
  const lines = String(bodyText).split(/\r?\n/);
  let html = "";
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
      continue;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
      if (!inList) {
        html += '<ul style="margin: 0 0 16px 20px; padding: 0; color: #4A4843; font-size: 15px; line-height: 1.65;">';
        inList = true;
      }
      html += `<li style="margin-bottom: 6px;">${escapeHtml(trimmed.slice(2))}</li>`;
    } else {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
      html += `<p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.65; color: #4A4843;">${escapeHtml(trimmed)}</p>`;
    }
  }

  if (inList) html += "</ul>";
  return html;
}

// Branded CustomWorks Broadcast Envelope Generator
function generateNewsletterHtml({ headline, bodyText, ctaText, ctaUrl, unsubscribeUrl, isTest = false }) {
  const siteUrl = process.env.PUBLIC_FRONTEND_URL || "https://customworks.in";
  const formattedBody = formatNewsletterBody(bodyText);

  return `
    <div style="background-color: #F5F0E6; padding: 36px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171715;">
      <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #E5DFD3; box-shadow: 0 6px 24px rgba(0,0,0,0.06);">
        <!-- Header -->
        <div style="background-color: #171715; padding: 26px 32px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 22px; letter-spacing: 3px; font-weight: 800; font-family: monospace;">CUSTOMWORKS</h1>
          <p style="color: #C9FF00; margin: 6px 0 0 0; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; font-weight: 700;">PRINT CLUB &bull; DISPATCHES &amp; INSPIRATION ✦</p>
        </div>
        <!-- Content Area -->
        <div style="padding: 36px 32px;">
          ${headline ? `<h2 style="font-size: 22px; font-weight: 800; color: #171715; margin: 0 0 18px 0; line-height: 1.35; letter-spacing: -0.02em;">${escapeHtml(headline)}</h2>` : ''}
          <div style="margin-bottom: 24px;">
            ${formattedBody}
          </div>
          ${
            ctaText && ctaUrl
              ? `
            <div style="text-align: center; margin: 32px 0 16px 0;">
              <a href="${escapeHtml(ctaUrl)}" style="background-color: #C9FF00; color: #171715; font-weight: 800; text-decoration: none; padding: 14px 28px; border-radius: 9999px; font-size: 14px; display: inline-block; box-shadow: 0 4px 14px rgba(201, 255, 0, 0.4);">
                ${escapeHtml(ctaText)} &rarr;
              </a>
            </div>
          `
              : ""
          }
        </div>
        <!-- Footer -->
        <div style="background-color: #F9F7F2; padding: 22px 32px; text-align: center; font-size: 11px; color: #8C8A84; border-top: 1px solid #EBE6DC; line-height: 1.6;">
          <p style="margin: 0 0 4px 0; font-weight: 700; color: #5A606E;">CustomWorks &bull; Custom Merch, Apparel &amp; Corporate Identity</p>
          <p style="margin: 0 0 6px 0;">Bengaluru, Karnataka, India &bull; <a href="${siteUrl}" style="color: #6355EE; text-decoration: none;">customworks.in</a></p>
          ${
            isTest
              ? '<p style="color: #E11D48; font-weight: bold; margin: 8px 0 0 0;">[TEST EMAIL PREVIEW - Unsubscribe link is disabled for this test]</p>'
              : `<p style="margin: 8px 0 0 0;">You received this because you subscribed on our store. <a href="${unsubscribeUrl}" style="color: #6355EE; text-decoration: underline;">Unsubscribe anytime</a></p>`
          }
        </div>
      </div>
    </div>
  `;
}

// Dispatches a test email to the admin's personal address
async function sendNewsletterTestEmail({ testEmail, subject, headline, bodyText, ctaText, ctaUrl }) {
  const htmlContent = generateNewsletterHtml({
    headline,
    bodyText,
    ctaText,
    ctaUrl,
    unsubscribeUrl: "#",
    isTest: true
  });

  const testSubject = `[TEST PREVIEW] ${subject}`;

  return dispatchEmail({
    to: testEmail,
    subject: testSubject,
    html: htmlContent
  });
}

// Dispatches a live broadcast email to a subscriber
async function sendNewsletterBroadcastEmail({ recipientEmail, subject, headline, bodyText, ctaText, ctaUrl, unsubscribeToken }) {
  const siteUrl = process.env.PUBLIC_FRONTEND_URL || "https://customworks.in";
  const unsubscribeUrl = `${siteUrl}/api/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken || "")}`;

  const htmlContent = generateNewsletterHtml({
    headline,
    bodyText,
    ctaText,
    ctaUrl,
    unsubscribeUrl,
    isTest: false
  });

  return dispatchEmail({
    to: recipientEmail,
    subject,
    html: htmlContent
  });
}

module.exports = {
  triggerEmailNotification,
  sendQueuedEmail,
  composeAndSendEmail,
  sendNewsletterWelcomeEmail,
  sendNewsletterTestEmail,
  sendNewsletterBroadcastEmail,
  generateNewsletterHtml,
  dispatchEmail,
  getBrandedTemplate,
};
