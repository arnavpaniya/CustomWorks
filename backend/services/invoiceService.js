const fs = require('fs');
const path = require('path');

class InvoiceService {
  /**
   * Generates a local, printable HTML invoice for an order
   * @param {Object} order - The order object from database
   */
  async createInvoice(order) {
    try {
      // Create uploads/invoices directory if it doesn't exist
      const uploadsDir = path.join(__dirname, '../uploads/invoices');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const formattedDate = new Date(order.date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });

      // Format items table rows
      const itemsHtml = order.items.map(item => {
        const description = item.customSummary || item.variant || '';
        const unitPrice = Number(item.price || 0).toFixed(2);
        const totalItemPrice = Number((item.price || 0) * (item.quantity || 1)).toFixed(2);
        return `
          <tr>
            <td>
              <div class="item-name">${item.name || 'Custom Product'}</div>
              ${description ? `<div class="item-desc">${description}</div>` : ''}
            </td>
            <td class="item-qty" style="text-align: right;">${item.quantity || 1}</td>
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
      const paymentStatusColor = order.payment?.status === 'paid' ? '#22C55E' : '#EAB308';

      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice - ${order.id}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
  <style>
    body {
      font-family: 'Inter', sans-serif;
      margin: 0;
      padding: 40px;
      color: #0A0A0A;
      background-color: #F9FAFB;
    }
    .invoice-container {
      max-width: 800px;
      margin: 0 auto;
      border: 1px solid #E5E7EB;
      border-radius: 16px;
      padding: 40px;
      background-color: #FFFFFF;
      box-shadow: 0 4px 25px rgba(0, 0, 0, 0.04);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #F3F4F6;
      padding-bottom: 30px;
      margin-bottom: 30px;
    }
    .logo {
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.75px;
      color: #0A0A0A;
    }
    .logo span {
      font-weight: 400;
      color: #6B7280;
    }
    .invoice-info {
      text-align: right;
    }
    .invoice-title {
      font-size: 32px;
      font-weight: 800;
      margin: 0 0 10px 0;
      color: #0A0A0A;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .info-row {
      font-size: 13px;
      color: #4B5563;
      margin-bottom: 4px;
    }
    .info-row strong {
      color: #0A0A0A;
    }
    .addresses {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-bottom: 40px;
    }
    .section-title {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #9CA3AF;
      font-weight: 700;
      margin-bottom: 12px;
      border-bottom: 1px solid #E5E7EB;
      padding-bottom: 6px;
    }
    .address-box {
      font-size: 13px;
      line-height: 1.6;
      color: #374151;
    }
    .address-name {
      font-weight: 700;
      color: #0A0A0A;
      font-size: 14px;
      margin-bottom: 4px;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 30px;
    }
    .table th {
      text-align: left;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #4B5563;
      padding: 12px 16px;
      border-bottom: 2px solid #E5E7EB;
      background-color: #F9FAFB;
    }
    .table td {
      padding: 16px;
      border-bottom: 1px solid #F3F4F6;
      font-size: 13px;
      vertical-align: top;
    }
    .item-name {
      font-weight: 600;
      color: #0A0A0A;
      margin-bottom: 4px;
    }
    .item-desc {
      font-size: 11px;
      color: #6B7280;
      line-height: 1.4;
    }
    .item-qty {
      font-weight: 500;
    }
    .item-price, .item-total {
      font-family: monospace;
      font-size: 13px;
    }
    .totals-section {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 40px;
    }
    .totals-table {
      width: 320px;
      border-collapse: collapse;
    }
    .totals-table td {
      padding: 8px 16px;
      font-size: 13px;
      color: #4B5563;
    }
    .totals-table tr.grand-total td {
      font-size: 16px;
      font-weight: 700;
      color: #0A0A0A;
      border-top: 2px solid #0A0A0A;
      padding-top: 12px;
    }
    .totals-table td.amount {
      text-align: right;
      font-family: monospace;
      font-weight: 600;
      color: #0A0A0A;
    }
    .totals-table tr.grand-total td.amount {
      font-size: 20px;
    }
    .footer {
      border-top: 1px solid #F3F4F6;
      padding-top: 30px;
      text-align: center;
      font-size: 12px;
      color: #9CA3AF;
      line-height: 1.6;
    }
    .btn-group {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      max-width: 800px;
      margin: 0 auto 20px auto;
    }
    .print-btn {
      background-color: #0A0A0A;
      color: #FFFFFF;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: background-color 0.2s;
    }
    .print-btn:hover {
      background-color: #262626;
    }
    .download-btn {
      background-color: #2563EB;
      color: #FFFFFF;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: background-color 0.2s;
    }
    .download-btn:hover {
      background-color: #1D4ED8;
    }
    @media print {
      body {
        padding: 0;
        background-color: #FFFFFF;
      }
      .invoice-container {
        border: none;
        padding: 0;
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
    <button class="download-btn" onclick="downloadPDF()">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
      Download PDF
    </button>
    <button class="print-btn" onclick="window.print()">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
      Print Invoice
    </button>
  </div>
  <div class="invoice-container">
    <div class="header">
      <div>
        <div class="logo">Custom<span>Works</span></div>
        <div style="font-size: 12px; color: #6B7280; margin-top: 4px;">Premium Custom Printing Services</div>
      </div>
      <div class="invoice-info">
        <h1 class="invoice-title">Invoice</h1>
        <div class="info-row"><strong>Invoice No:</strong> ${order.id}</div>
        <div class="info-row"><strong>Date:</strong> ${formattedDate}</div>
        <div class="info-row"><strong>Payment Status:</strong> <span style="color: ${paymentStatusColor}; font-weight: 700;">${paymentStatus}</span></div>
      </div>
    </div>
    
    <div class="addresses">
      <div>
        <div class="section-title">Billing To</div>
        <div class="address-box">
          <div class="address-name">${order.customerSnapshot.name}</div>
          <div>Phone: ${order.customerSnapshot.phone || 'N/A'}</div>
          <div>Email: ${order.customerSnapshot.email || 'N/A'}</div>
        </div>
      </div>
      <div>
        <div class="section-title">Shipping Address</div>
        <div class="address-box">
          <div class="address-name">${order.shippingAddress.name}</div>
          <div>${order.shippingAddress.line1}</div>
          ${order.shippingAddress.line2 ? `<div>${order.shippingAddress.line2}</div>` : ''}
          <div>${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}</div>
          <div>Phone: ${order.shippingAddress.phone || 'N/A'}</div>
        </div>
      </div>
    </div>
    
    <table class="table">
      <thead>
        <tr>
          <th>Item Description</th>
          <th style="text-align: right; width: 80px;">Qty</th>
          <th style="text-align: right; width: 120px;">Unit Price</th>
          <th style="text-align: right; width: 120px;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>
    
    <div class="totals-section">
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
          <td>Grand Total</td>
          <td class="amount">₹${total}</td>
        </tr>
      </table>
    </div>
    
    <div class="footer">
      <p style="margin-bottom: 8px; font-weight: 600; color: #4B5563;">Thank you for your order!</p>
      <p>If you have any questions about this invoice, please contact us at support@customworks.in</p>
    </div>
  </div>

  <script>
    function downloadPDF() {
      // Hide buttons temporarily to prevent layout shift artifacts
      const container = document.querySelector('.invoice-container');
      const opt = {
        margin:       10,
        filename:     'Invoice-${order.id}.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      // Generate and save
      html2pdf().from(container).set(opt).save();
    }
  </script>
</body>
</html>`;

      const filePath = path.join(uploadsDir, `${order.id}.html`);
      fs.writeFileSync(filePath, htmlContent, 'utf8');

      return {
        invoiceId: `CW-INV-${order.id}`,
        invoiceUrl: `/uploads/invoices/${order.id}.html`
      };
    } catch (error) {
      console.error('Failed to create local invoice:', error.message);
      return null;
    }
  }
}

module.exports = new InvoiceService();
