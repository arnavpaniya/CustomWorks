const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const invoiceService = require('../services/invoiceService');
const { isAllowedStoredUrl } = require('../security/storedUrl');

test('invoice HTML escapes item, description, customer, address, and order fields', async () => {
  const id = `xss-test-${process.pid}`;
  const file = path.join(__dirname, '../uploads/invoices', `${id}.html`);
  const attack = '<img src=x onerror=alert(1)>';
  try {
    await invoiceService.createInvoice({
      id, date: new Date('2026-01-01T00:00:00Z'),
      items: [{ name: attack, customSummary: attack, quantity: 1, price: 10 }],
      customerSnapshot: { name: attack, phone: attack, email: attack },
      shippingAddress: { name: attack, line1: attack, line2: attack, city: attack, state: attack, pincode: attack, phone: attack },
      pricing: { subtotal: 10, gst: 0, shippingCharge: 0, totalAmount: 10 },
      payment: { status: 'paid' }
    });
    const html = await fs.readFile(file, 'utf8');
    assert.equal(html.includes(attack), false);
    assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
    assert.doesNotMatch(html, /html2pdf\.js|fonts\.googleapis\.com|cdnjs\.cloudflare\.com/);
  } finally {
    await fs.rm(file, { force: true });
  }
});

test('stored tracking and invoice URLs reject script/data schemes and unapproved hosts', () => {
  const env = { ALLOWED_FILE_URL_HOSTS: 'files.example.test,cdn.example.test' };
  assert.equal(isAllowedStoredUrl('https://files.example.test/invoices/a.pdf', { env }), true);
  assert.equal(isAllowedStoredUrl('javascript:alert(1)', { env }), false);
  assert.equal(isAllowedStoredUrl('data:text/html,<script>', { env }), false);
  assert.equal(isAllowedStoredUrl('https://evil.example/a.pdf', { env }), false);
  assert.equal(isAllowedStoredUrl('/uploads/invoices/123.html', { allowInvoicePath: true, env }), true);
  assert.equal(isAllowedStoredUrl('//evil.example/a.pdf', { allowInvoicePath: true, env }), false);
});

test('admin invoice QR generation is local and invoice source has no remote PDF/font scripts', async () => {
  const adminPage = await fs.readFile(path.join(__dirname, '../../admin/app/invoice-generator/page.tsx'), 'utf8');
  assert.match(adminPage, /QRCode\.toDataURL/);
  assert.doesNotMatch(adminPage, /api\.qrserver\.com|fonts\.googleapis\.com/);
});
