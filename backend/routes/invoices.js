const router = require('express').Router();
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/auth');
const customerAuth = require('../middleware/customerAuth');
const store = require('../store');
const invoiceService = require('../services/invoiceService');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const storageService = require('../services/storageService');
const { requirePermission, getCanonicalRole, ROLE_PERMISSIONS } = require('../security/permissions');
const { validateUploadedFile } = require('../utils/uploadValidation');
const { isAllowedStoredUrl } = require('../security/storedUrl');
const uploadLimiter = require('express-rate-limit')({ windowMs: 10 * 60 * 1000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many uploads. Please try again later.' } });

// Configure multer for custom invoice uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/invoices');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(path.basename(file.originalname)).toLowerCase();
    cb(null, `${require('crypto').randomUUID()}${ext}`);
  }
});

const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 },
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF invoices are allowed'));
    }
  }
});

// Middleware to authenticate either admin or customer
function authenticateCustomerOrAdmin(req, res, next) {
  const secret = process.env.JWT_SECRET;
  const candidates = [];
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    const bearer = req.headers.authorization.slice('Bearer '.length).trim();
    if (bearer) candidates.push(bearer);
  }
  if (req.headers.cookie) {
    const cookies = {};
    req.headers.cookie.split(';').forEach(c => {
      const parts = c.split('=');
      if (parts.length >= 2) {
        cookies[parts[0].trim()] = parts.slice(1).join('=').trim();
      }
    });
    if (cookies['__Host-adminToken']) candidates.push(cookies['__Host-adminToken']);
    if (cookies.adminToken) candidates.push(cookies.adminToken);
  }

  if (secret && candidates.length > 0) {
    for (const token of candidates) {
      try {
        const decoded = jwt.verify(token, secret, { algorithms: ['HS256'], maxAge: '15m' });
        if (decoded && typeof decoded.role === 'string' && decoded.role.trim()) {
          const canonicalRole = getCanonicalRole(decoded.role.trim().toLowerCase());
          if (ROLE_PERMISSIONS[canonicalRole]) {
            req.admin = { ...decoded, role: decoded.role || canonicalRole, canonicalRole };
            return next();
          }
        }
      } catch {
        // Not a valid admin token, keep checking
      }
    }
  }

  if (process.env.NODE_ENV !== 'production' && process.env.DEV_BYPASS_AUTH === 'true') {
    req.admin = { id: 6, username: 'Dev Admin', email: 'dev-admin@example.local', role: 'owner' };
    return next();
  }

  customerAuth(req, res, next);
}

// POST /api/invoices/:orderId (Compile/Auto-generate local invoice)
router.post('/:orderId', authMiddleware, requirePermission('invoices:write'), async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Fetch the order data first
    const order = await store.getOrderById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Generate Custom Local invoice
    const invoiceResult = await invoiceService.createInvoice(order);
    
    let finalInvoiceUrl = '';
    let updatedOrder = null;
    if (invoiceResult) {
      finalInvoiceUrl = invoiceResult.invoiceUrl;
      const localFilePath = path.join(__dirname, '../uploads/invoices', `${orderId}.html`);
      const cloudUrl = await storageService.uploadToCloud(localFilePath, 'invoices', 'raw');
      if (cloudUrl) {
        finalInvoiceUrl = cloudUrl;
      }
      if (!isAllowedStoredUrl(finalInvoiceUrl, { allowInvoicePath: true })) return res.status(400).json({ error: 'Invoice URL host is not allowed' });
      updatedOrder = await store.updateOrderInvoiceUrl(orderId, finalInvoiceUrl);
      await store.updateOrderStatus(orderId, 'artwork_review', 'Invoice compiled. Order moved to Design Review.', req.admin ? req.admin.username : 'Admin');
    } else {
      // Fallback
      finalInvoiceUrl = `/uploads/invoices/${orderId}.html`;
      if (!isAllowedStoredUrl(finalInvoiceUrl, { allowInvoicePath: true })) return res.status(400).json({ error: 'Invoice URL is invalid' });
      updatedOrder = await store.updateOrderInvoiceUrl(orderId, finalInvoiceUrl);
      await store.updateOrderStatus(orderId, 'artwork_review', 'Invoice compiled. Order moved to Design Review.', req.admin ? req.admin.username : 'Admin');
    }
    
    // Trigger Email notification
    try {
      const { triggerEmailNotification } = require('../utils/mailer');
      await triggerEmailNotification(orderId, 'invoice_uploaded', { invoiceUrl: finalInvoiceUrl }, req.admin?.username || 'Admin');
    } catch (mailErr) {
      console.error('Email notification error:', mailErr);
    }
    
    res.json({ orderId, invoiceUrl: finalInvoiceUrl, order: updatedOrder });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/invoices/upload/:orderId (Upload manual invoice)
router.post('/upload/:orderId', authMiddleware, requirePermission('invoices:write'), uploadLimiter, (req, res, next) => {
  upload.single('invoice')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}, validateUploadedFile, async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!req.file) {
      return res.status(400).json({ error: 'No invoice file uploaded' });
    }

    const order = await store.getOrderById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    let invoiceUrl = `/uploads/invoices/${req.file.filename}`;
    const cloudUrl = await storageService.uploadToCloud(req.file.path, 'invoices');
    if (cloudUrl) {
      invoiceUrl = cloudUrl;
    }
    if (!isAllowedStoredUrl(invoiceUrl, { allowInvoicePath: true })) return res.status(400).json({ error: 'Invoice URL host is not allowed' });
    
    // Update DB with info
    const updatedOrder = await store.updateOrderInvoiceUrl(orderId, invoiceUrl);
    await store.updateOrderStatus(orderId, 'artwork_review', 'Invoice uploaded. Order moved to Design Review.', req.admin ? req.admin.username : 'Admin');

    // Trigger Email notification
    try {
      const { triggerEmailNotification } = require('../utils/mailer');
      await triggerEmailNotification(orderId, 'invoice_uploaded', { invoiceUrl }, req.admin?.username || 'Admin');
    } catch (mailErr) {
      console.error('Email notification error:', mailErr);
    }
    
    res.json({ orderId, invoiceUrl, order: updatedOrder });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

// GET /api/invoices/:orderId (Download/view invoice for Customer or Admin)
router.get('/:orderId', authenticateCustomerOrAdmin, async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!orderId || !/^[A-Za-z0-9_-]{1,80}$/.test(orderId)) {
      return res.status(404).send('Invoice not found.');
    }

    const order = await store.getOrderById(orderId);
    if (!order) {
      return res.status(404).send('Invoice not found.');
    }

    // Customer authorization check (Admins are always authorized)
    if (!req.admin) {
      if (req.user) {
        await store.claimLegacyOrdersByVerifiedEmail(req.user.uid, req.user.email);
        const orderEmail = (order.customerSnapshot?.email || order.shippingAddress?.email || '').toLowerCase();
        const userEmail = (req.user.email || '').toLowerCase();
        const isOwner = order.customerUid === req.user.uid || (orderEmail && orderEmail === userEmail);
        if (!isOwner) {
          return res.status(404).send('Invoice not found.');
        }
      } else {
        return res.status(401).send('Authentication required.');
      }
    }

    const targetUrl = order.invoiceUrl || order.swipeInvoiceUrl || null;

    // External Cloudinary or CDN URL
    if (targetUrl && /^https?:\/\//i.test(targetUrl)) {
      if (!isAllowedStoredUrl(targetUrl, { allowInvoicePath: true })) {
        return res.status(404).send('Invoice not found.');
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.redirect(targetUrl);
    }

    // Local file path on disk (if uploaded PDF or saved HTML exists)
    if (targetUrl && /^\/?uploads\/invoices\//i.test(targetUrl)) {
      const filename = path.basename(targetUrl);
      const filePath = path.join(__dirname, '../uploads/invoices', filename);
      if (fs.existsSync(filePath)) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (filename.toLowerCase().endsWith('.pdf')) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `inline; filename="invoice-${orderId}.pdf"`);
          return res.sendFile(filePath);
        }
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.sendFile(filePath);
      }
    }

    // Dynamic generation fallback: generate clean printable HTML directly
    const html = await invoiceService.generateHtml(order);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.send(html);
  } catch (err) {
    console.error('Invoice retrieval error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
