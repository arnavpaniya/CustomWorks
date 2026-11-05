const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

let cachedLogoDataUrl = null;
function getLogoDataUrl() {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  const candidatePaths = [
    path.join(__dirname, '../../client/public/images/logo-light-v2.png'),
    path.join(__dirname, '../../admin/public/images/logo-light.png'),
    path.join(__dirname, '../public/images/logo-light.png')
  ];
  for (const p of candidatePaths) {
    if (fs.existsSync(p)) {
      try {
        const data = fs.readFileSync(p).toString('base64');
        cachedLogoDataUrl = `data:image/png;base64,${data}`;
        return cachedLogoDataUrl;
      } catch (e) {}
    }
  }
  return '';
}

class InvoiceService {
  /**
   * Generates a local, printable HTML invoice for an order
   * @param {Object} order - The order object from database
   */
  async createInvoice(order) {
    try {
      const orderId = String(order.id ?? '');
      if (!/^[A-Za-z0-9_-]{1,80}$/.test(orderId)) throw new Error('Invalid invoice order ID');

      const htmlContent = await this.generateHtml(order);

      // Save to uploads/invoices directory if accessible
      const uploadsDir = path.join(__dirname, '../uploads/invoices');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const filePath = path.join(uploadsDir, `${orderId}.html`);
      fs.writeFileSync(filePath, htmlContent, 'utf8');

      return {
        invoiceId: `CW-INV-${orderId}`,
        invoiceUrl: `/uploads/invoices/${orderId}.html`,
        html: htmlContent
      };
    } catch (error) {
      console.error('Failed to create local invoice:', error.message);
      return null;
    }
  }

  async generateHtml(order) {
    const orderId = String(order.id ?? '');
    const formattedDate = new Date(order.date || Date.now()).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

      // Format items table rows
      const itemsHtml = order.items.map(item => {
        const description = item.customSummary || item.variant || '';
        const unitPrice = Number(item.price || 0).toFixed(2);
        const totalItemPrice = Number((item.price || 0) * (item.quantity || 1)).toFixed(2);
        const quantity = Number.isSafeInteger(Number(item.quantity)) && Number(item.quantity) > 0 ? Number(item.quantity) : 1;
        return `
          <tr>
            <td>
              <div class="item-name">${escapeHtml(item.name || 'Custom Product')}</div>
              ${description ? `<div class="item-desc">${escapeHtml(description)}</div>` : ''}
            </td>
            <td class="item-qty" style="text-align: right;">${quantity}</td>
            <td class="item-price" style="text-align: right;">₹${unitPrice}</td>
            <td class="item-total" style="text-align: right;">₹${totalItemPrice}</td>
          </tr>
        `;
      }).join('');

      const subtotal = Number(order.pricing?.subtotal || 0).toFixed(2);
      const gst = Number(order.pricing?.gst || 0).toFixed(2);
      const shippingCharge = order.pricing?.shippingCharge || 0;
      const shipping = shippingCharge === 0 ? 'FREE' : `₹${Number(shippingCharge).toFixed(2)}`;
      const total = Number(order.pricing?.totalAmount || 0).toFixed(2);

      // Deduce discount if any (from coupon code)
      const calculatedSubtotal = Number(subtotal) + Number(gst) + Number(shippingCharge);
      const discount = calculatedSubtotal - Number(total);
      const discountRowHtml = discount > 0.01 ? `
        <tr>
          <td>Discount</td>
          <td class="amount" style="color: #22C55E;">-₹${discount.toFixed(2)}</td>
        </tr>
      ` : '';

      const paymentStatus = order.payment?.status === 'paid' ? 'PAID' : 'PENDING PAYMENT';
      const paymentStatusBorder = order.payment?.status === 'paid' ? '1.5px solid #000' : '1px dashed #71717A';

      const logoDataUrl = getLogoDataUrl();

      let qrCodeDataUrl = '';
      try {
        const upiPayload = `upi://pay?pa=9606802529@ybl&pn=CustomWorks&am=${total}&cu=INR&tn=${encodeURIComponent(`Invoice ${orderId}`)}`;
        qrCodeDataUrl = await QRCode.toDataURL(upiPayload, { width: 160, margin: 1 });
      } catch (qrErr) {
        console.warn('QR Code generation notice:', qrErr.message);
      }

      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice - ${escapeHtml(orderId)}</title>
  <style>
    body {
      font-family: 'Inter', sans-serif;
      margin: 0;
      padding: 30px;
      color: #000000;
      background-color: #FFFFFF;
    }
    .invoice-container {
      max-width: 820px;
      margin: 0 auto;
      border: 1px solid #000000;
      padding: 35px;
      background-color: #FFFFFF;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #000000;
      padding-bottom: 25px;
      margin-bottom: 25px;
    }
    .company-logo {
      max-height: 48px;
      width: auto;
      display: block;
      filter: grayscale(100%);
    }
    .company-info {
      font-size: 11px;
      line-height: 1.5;
      color: #000000;
      margin-top: 8px;
    }
    .invoice-info {
      text-align: right;
    }
    .invoice-title {
      font-size: 28px;
      font-weight: 800;
      margin: 0 0 10px 0;
      color: #000000;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .info-row {
      font-size: 12px;
      color: #000000;
      margin-bottom: 4px;
    }
    .info-row strong {
      font-weight: 700;
    }
    .status-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 0px;
      font-size: 11px;
      font-weight: 800;
      margin-top: 5px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .addresses {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-bottom: 30px;
    }
    .section-title {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #000000;
      font-weight: 800;
      margin-bottom: 10px;
      border-bottom: 1px solid #000000;
      padding-bottom: 4px;
    }
    .address-box {
      font-size: 12px;
      line-height: 1.5;
      color: #000000;
    }
    .address-name {
      font-weight: 700;
      font-size: 13px;
      margin-bottom: 4px;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 25px;
    }
    .table th {
      text-align: left;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #FFFFFF;
      background-color: #000000;
      padding: 10px 14px;
      border: 1px solid #000000;
    }
    .table td {
      padding: 12px 14px;
      border: 1px solid #000000;
      font-size: 12px;
      vertical-align: top;
    }
    .item-name {
      font-weight: 700;
      color: #000000;
      margin-bottom: 4px;
    }
    .item-desc {
      font-size: 10px;
      color: #555555;
      line-height: 1.4;
    }
    .item-qty {
      font-weight: 600;
    }
    .item-price, .item-total {
      font-family: monospace;
      font-size: 12px;
    }
    .bottom-section {
      display: grid;
      grid-template-columns: 1.25fr 1fr;
      gap: 30px;
      margin-bottom: 30px;
      align-items: start;
    }
    .payment-box {
      border: 1px solid #000000;
      padding: 15px;
      font-size: 11px;
      line-height: 1.5;
      color: #000000;
    }
    .payment-title {
      font-weight: 800;
      text-transform: uppercase;
      font-size: 10px;
      margin-bottom: 8px;
      letter-spacing: 0.5px;
      border-bottom: 1px solid #000000;
      padding-bottom: 3px;
    }
    .qr-container {
      display: flex;
      gap: 15px;
      align-items: center;
      margin-top: 10px;
    }
    .qr-code {
      width: 75px;
      height: 75px;
      border: 1px solid #000000;
      display: block;
      filter: grayscale(100%);
    }
    .totals-table {
      width: 100%;
      border-collapse: collapse;
    }
    .totals-table td {
      padding: 6px 12px;
      font-size: 12px;
      color: #000000;
      border: 1px solid #000000;
    }
    .totals-table td.amount {
      text-align: right;
      font-family: monospace;
      font-weight: 600;
    }
    .totals-table tr.grand-total td {
      font-size: 14px;
      font-weight: 800;
      background-color: #F3F4F6;
    }
    .totals-table tr.grand-total td.amount {
      font-size: 16px;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 30px;
      align-items: end;
      border-top: 2px solid #000000;
      padding-top: 20px;
    }
    .terms-box {
      font-size: 8.5px;
      line-height: 1.45;
      color: #000000;
    }
    .terms-title {
      font-weight: 800;
      text-transform: uppercase;
      font-size: 9px;
      margin-bottom: 6px;
      letter-spacing: 0.5px;
      border-bottom: 1px solid #000000;
      padding-bottom: 2px;
    }
    .terms-list {
      margin: 0;
      padding-left: 12px;
      list-style-type: decimal;
    }
    .thank-you-footer {
      text-align: center;
      margin-top: 25px;
      padding-top: 15px;
      border-top: 1px dashed #000000;
      font-size: 10px;
      line-height: 1.5;
      color: #000000;
    }
    .signature-box {
      text-align: right;
    }
    .signature-image {
      max-height: 38px;
      width: auto;
      display: block;
      margin-left: auto;
      filter: grayscale(100%);
    }
    .btn-group {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      max-width: 820px;
      margin: 0 auto 20px auto;
    }
    .print-btn, .download-btn {
      background-color: #000000;
      color: #FFFFFF;
      border: 1px solid #000000;
      padding: 8px 16px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.15s ease;
    }
    .print-btn:hover, .download-btn:hover {
      background-color: #FFFFFF;
      color: #000000;
    }
    @media print {
      body {
        padding: 0;
      }
      .invoice-container {
        border: 1px solid #000000;
        padding: 30px;
        box-shadow: none;
      }
      .btn-group {
        display: none;
      }
    }
  </style>
</head>
<body>
  <div class="btn-group">
    <button class="download-btn" onclick="window.print()">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
      Print / Save as PDF
    </button>
    <button class="print-btn" onclick="window.print()">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
      Print Invoice
    </button>
  </div>
  <div class="invoice-container">
    <div class="header">
      <div>
        ${logoDataUrl ? `<img src="${logoDataUrl}" class="company-logo" alt="CustomWorks" />` : `<h2 style="margin: 0; font-size: 24px; font-weight: 900; letter-spacing: -0.5px;">CustomWorks</h2>`}
        <div class="company-info">
          <strong>CustomWorks</strong><br>
          357, ANKITHA Jaraganahalli Main Road,<br>
          Bengaluru, KARNATAKA, 560078<br>
          GSTIN: 29FLRPA0420H1Z8<br>
          Email: orders@customworks.in | WhatsApp: +91 96320 22529
        </div>
      </div>
      <div class="invoice-info">
        <h1 class="invoice-title">Tax Invoice</h1>
        <div class="info-row"><strong>Invoice No:</strong> ${escapeHtml(orderId)}</div>
        <div class="info-row"><strong>Date:</strong> ${formattedDate}</div>
        <div>
          <span class="status-badge" style="border: ${paymentStatusBorder};">${paymentStatus}</span>
        </div>
      </div>
    </div>
    
    <div class="addresses">
      <div>
        <div class="section-title">Billing To</div>
        <div class="address-box">
          <div class="address-name">${escapeHtml(order.customerSnapshot?.companyName || order.customerSnapshot?.name || 'Customer')}</div>
          ${order.customerSnapshot?.companyName && order.customerSnapshot?.name ? `<div style="font-size: 11px; color: #4b5563;">Attn: ${escapeHtml(order.customerSnapshot.name)}</div>` : ''}
          ${(order.customerSnapshot?.gstin || order.shippingAddress?.gstin) ? `<div style="font-weight: 700; color: #111827; margin: 2px 0;">GSTIN: ${escapeHtml(order.customerSnapshot?.gstin || order.shippingAddress?.gstin)}</div>` : ''}
          <div>Phone: ${escapeHtml(order.customerSnapshot?.phone || 'N/A')}</div>
          <div>Email: ${escapeHtml(order.customerSnapshot?.email || 'N/A')}</div>
        </div>
      </div>
      <div>
        <div class="section-title">Shipping Address</div>
        <div class="address-box">
          <div class="address-name">${escapeHtml(order.shippingAddress?.name || '')}</div>
          <div>${escapeHtml(order.shippingAddress?.line1 || '')}</div>
          ${order.shippingAddress?.line2 ? `<div>${escapeHtml(order.shippingAddress.line2)}</div>` : ''}
          <div>${escapeHtml(order.shippingAddress?.city || '')}, ${escapeHtml(order.shippingAddress?.state || '')} - ${escapeHtml(order.shippingAddress?.pincode || '')}</div>
          <div>Phone: ${escapeHtml(order.shippingAddress?.phone || 'N/A')}</div>
        </div>
      </div>
    </div>
    
    <table class="table">
      <thead>
        <tr>
          <th>Item Description</th>
          <th style="text-align: right; width: 60px;">Qty</th>
          <th style="text-align: right; width: 110px;">Unit Price</th>
          <th style="text-align: right; width: 110px;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>
    
    <div class="bottom-section">
      <div class="payment-box">
        <div class="payment-title">Payment Information</div>
        <div style="font-weight: 700; color: #000000; margin-bottom: 2px;">Pay Using UPI / Bank Details:</div>
        <div>Bank: State Bank of India</div>
        <div>Account #: 43279732551</div>
        <div>IFSC Code: SBIN0014951</div>
        <div>Branch: HULIMAVU, BANGALORE</div>
        <div class="qr-container">
          ${qrCodeDataUrl ? `<img src="${qrCodeDataUrl}" class="qr-code" alt="UPI QR Code" />` : ''}
          <div style="font-size: 9px; line-height: 1.4;">
            <strong>Quick Payment Options:</strong><br>
            Scan the QR code using any UPI App (GPay, PhonePe, Paytm, BHIM) to make an instant payment.
          </div>
        </div>
      </div>
      
      <div>
        <table class="totals-table">
          <tr>
            <td>Subtotal</td>
            <td class="amount">₹${subtotal}</td>
          </tr>
          <tr>
            <td>GST (18%)</td>
            <td class="amount">₹${gst}</td>
          </tr>
          <tr>
            <td>Shipping Charge</td>
            <td class="amount">${shipping}</td>
          </tr>
          ${discountRowHtml}
          <tr class="grand-total">
            <td><strong>Grand Total</strong></td>
            <td class="amount"><strong>₹${total}</strong></td>
          </tr>
        </table>
      </div>
    </div>
    
    <div class="footer-grid">
      <div class="terms-box">
        <div class="terms-title">Terms & Conditions</div>
        <ol class="terms-list">
          <li>Goods once sold will not be taken back or exchanged.</li>
          <li>All disputes are subject to Bangalore jurisdiction only.</li>
          <li>Transportation charges are extra.</li>
          <li>50% advance is required to confirm the order. Full payment must be made before delivery.</li>
          <li>Prices may change without prior notice due to material or market fluctuations.</li>
          <li>The company is not responsible for delays caused by external factors (supplier issues, power failures, client-side delays, incorrect files, etc.).</li>
          <li>The company is not liable for loss, damage, or delay caused during third-party transport or courier delivery.</li>
          <li>Clients must verify all artwork, spellings, sizes, and specifications before approval. The company is not responsible for any errors—whether existing in the client-provided files or overlooked by the client—after approval.</li>
          <li>Invoices must be cleared within the specified time. Late payments may attract additional charges.</li>
          <li>Once production has started, advance payments are non-refundable.</li>
        </ol>
      </div>
      
      <div class="signature-box">
        <div style="font-size: 10px; font-weight: 700; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px; color: #111827;">For CustomWorks</div>
        <div style="height: 38px; display: flex; justify-content: flex-end; align-items: center; margin-bottom: 4px;">
          <span style="font-family: 'Brush Script MT', 'Dancing Script', cursive, sans-serif; font-size: 26px; font-weight: 700; color: #1d4ed8; transform: rotate(-3deg); padding-right: 10px; display: inline-block;">
            Mohith
          </span>
        </div>
        <div style="font-size: 10px; font-weight: 800; border-top: 1.5px solid #000000; display: inline-block; padding-top: 4px; min-width: 140px; text-transform: uppercase; letter-spacing: 0.5px;">Authorized Signatory</div>
      </div>
    </div>
    
    <div class="thank-you-footer">
      <strong>Thank you for shopping! Visit us again.</strong><br>
      Website: <span style="font-family: monospace; font-weight: 600;">https://www.customworks.in</span> | Instagram: <span style="font-family: monospace; font-weight: 600;">@customworks.in</span>
    </div>
  </div>

</body>
</html>`;

    return htmlContent;
  }
}

module.exports = new InvoiceService();
module.exports.escapeHtml = escapeHtml;
