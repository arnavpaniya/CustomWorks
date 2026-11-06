const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');
const { requirePermission } = require('../security/permissions');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const storageService = require('../services/storageService');
const { validateUploadedFile } = require('../utils/uploadValidation');
const uploadLimiter = require('express-rate-limit')({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many uploads. Please try again later.' },
});

// Configure multer for revised artwork and screenshots
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/artwork_reviews');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(path.basename(file.originalname)).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Enforce 10MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(path.basename(file.originalname)).toLowerCase();
    if (['.png', '.jpg', '.jpeg', '.pdf'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Format not supported. Only PNG, JPG, JPEG, and PDF files are allowed.'));
    }
  }
});

// Configure multer for guest temporary quote file uploads
const tempStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/temp_designs');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(path.basename(file.originalname)).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  }
});

const uploadTemp = multer({
  storage: tempStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Enforce 10MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(path.basename(file.originalname)).toLowerCase();
    const allowed = ['.png', '.jpg', '.jpeg', '.pdf'];
    if (process.env.ALLOW_ARCHIVE_UPLOADS === 'true') allowed.push('.psd', '.zip');
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(process.env.ALLOW_ARCHIVE_UPLOADS === 'true'
        ? 'Format not supported. Allowed formats: PNG, JPG, JPEG, PDF, PSD, ZIP'
        : 'Format not supported. ZIP and PSD uploads are disabled.'));
    }
  }
});


// GET /api/designs/pending
router.get('/pending', authMiddleware, requirePermission('designs:read'), async (req, res) => {
  try {
    const pending = await store.getPendingDesigns();
    res.json({ pending });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PATCH /api/designs/:orderId/:itemId/approve
router.patch('/:orderId/:itemId/approve', authMiddleware, requirePermission('designs:review'), async (req, res) => {
  try {
    const { orderId, itemId } = req.params;
    const existingOrder = await store.getOrderById(orderId);
    if (!existingOrder || existingOrder.payment.status === 'pending') {
      return res.status(404).json({ error: 'Order not found' });
    }
    const order = await store.approveDesignItem(orderId, itemId, req.admin ? req.admin.username : 'Mohith (Admin)');
    if (!order) return res.status(404).json({ error: 'Order or item not found' });
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PATCH /api/designs/:orderId/:itemId/reject
router.patch('/:orderId/:itemId/reject', authMiddleware, requirePermission('designs:review'), async (req, res) => {
  try {
    const { orderId, itemId } = req.params;
    const { reason } = req.body;
    if (!reason || !reason.trim()) return res.status(400).json({ error: 'Rejection reason is required' });
    const existingOrder = await store.getOrderById(orderId);
    if (!existingOrder || existingOrder.payment.status === 'pending') {
      return res.status(404).json({ error: 'Order not found' });
    }
    const order = await store.rejectDesignItem(orderId, itemId, reason.trim(), req.admin ? req.admin.username : 'Mohith (Admin)');
    if (!order) return res.status(404).json({ error: 'Order or item not found' });
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/designs/:orderId/:itemId/print-ready (Option A: Mark as print ready)
router.post('/:orderId/:itemId/print-ready', authMiddleware, requirePermission('designs:review'), async (req, res) => {
  try {
    const { orderId, itemId } = req.params;
    const { designerName } = req.body;
    if (!designerName) return res.status(400).json({ error: 'Designer name is required.' });

    const order = await store.getOrderById(orderId);
    if (!order || order.payment.status === 'pending') return res.status(404).json({ error: 'Order not found.' });

    const item = order.items.find((i, idx) => 
      String(i.id) === String(itemId) || 
      String(i.productId) === String(itemId) || 
      String(idx) === String(itemId)
    );
    if (!item) return res.status(404).json({ error: 'Item not found in order.' });

    // Mark item design status as approved
    item.designStatus = 'approved';

    // Update artwork review details in order
    const reviewDetails = order.artworkReview || [];
    const existingIndex = reviewDetails.findIndex(r => r.itemId === itemId);
    const reviewEntry = {
      itemId,
      productName: item.productName || item.name,
      type: 'print_ready',
      designerName,
      approvedAt: new Date().toISOString(),
      originalArtworkUrl: item.customization?.uploadedImageUrl || item.customization?.designPreviewUrl || null
    };

    if (existingIndex !== -1) {
      reviewDetails[existingIndex] = reviewEntry;
    } else {
      reviewDetails.push(reviewEntry);
    }

    // Save changes to DB
    await store.pool.query(
      'UPDATE orders SET items = $1, artwork_review = $2 WHERE id = $3',
      [JSON.stringify(order.items), JSON.stringify(reviewDetails), orderId]
    );

    // Update order status to approved_for_printing once all custom items are approved
    const allItemsApproved = order.items.every(i => i.designStatus === 'approved' || i.designStatus === 'not_required');
    let updatedOrder = order;
    if (allItemsApproved) {
      updatedOrder = await store.updateOrderStatus(orderId, 'approved_for_printing', `Marked as Print Ready by ${designerName}.`, designerName);
    }

    // Trigger Email notification
    try {
      const { triggerEmailNotification } = require('../utils/mailer');
      await triggerEmailNotification(orderId, 'design_approved', {}, designerName);
    } catch (mailErr) {
      console.error('Email notification error:', mailErr);
    }

    res.json(updatedOrder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/designs/:orderId/:itemId/submit-revision (Option B: Upload revised artwork)
router.post('/:orderId/:itemId/submit-revision', authMiddleware, requirePermission('designs:review'), uploadLimiter, upload.single('revisedArtwork'), validateUploadedFile, async (req, res) => {
  try {
    const { orderId, itemId } = req.params;
    const { designerName, notes } = req.body;

    if (!req.file) return res.status(400).json({ error: 'No revised artwork file uploaded.' });
    if (!designerName) return res.status(400).json({ error: 'Designer name is required.' });

    const order = await store.getOrderById(orderId);
    if (!order || order.payment.status === 'pending') return res.status(404).json({ error: 'Order not found.' });

    const item = order.items.find((i, idx) => 
      String(i.id) === String(itemId) || 
      String(i.productId) === String(itemId) || 
      String(idx) === String(itemId)
    );
    if (!item) return res.status(404).json({ error: 'Item not found in order.' });

    // Mark item design status as change_requested (or revised)
    item.designStatus = 'change_requested';

    let revisedArtworkUrl = `/uploads/artwork_reviews/${req.file.filename}`;
    const cloudUrl = await storageService.uploadToCloud(req.file.path, 'artwork_reviews');
    if (cloudUrl) {
      revisedArtworkUrl = cloudUrl;
    }

    // Update artwork review details in order
    const reviewDetails = order.artworkReview || [];
    const existingIndex = reviewDetails.findIndex(r => r.itemId === itemId);
    const reviewEntry = {
      itemId,
      productName: item.productName || item.name,
      type: 'designer_revised',
      designerName,
      notes: notes || '',
      revisedArtworkUrl,
      uploadedAt: new Date().toISOString(),
      originalArtworkUrl: item.customization?.uploadedImageUrl || item.customization?.designPreviewUrl || null
    };

    if (existingIndex !== -1) {
      // Merge properties
      reviewDetails[existingIndex] = { ...reviewDetails[existingIndex], ...reviewEntry };
    } else {
      reviewDetails.push(reviewEntry);
    }

    // Save changes to DB
    await store.pool.query(
      'UPDATE orders SET items = $1, artwork_review = $2 WHERE id = $3',
      [JSON.stringify(order.items), JSON.stringify(reviewDetails), orderId]
    );

    // Update order status to artwork_review
    const updatedOrder = await store.updateOrderStatus(orderId, 'artwork_review', `Revised artwork uploaded by ${designerName}.`, designerName);

    // Note: Email notification 'revised_ready' is automatically sent by store.updateOrderStatus() above

    res.json(updatedOrder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/designs/:orderId/:itemId/submit-whatsapp-approval (Option B: Upload WhatsApp approval screenshot)
router.post('/:orderId/:itemId/submit-whatsapp-approval', authMiddleware, requirePermission('designs:review'), uploadLimiter, upload.single('whatsappScreenshot'), validateUploadedFile, async (req, res) => {
  try {
    const { orderId, itemId } = req.params;
    const { designerName } = req.body;

    if (!req.file) return res.status(400).json({ error: 'No WhatsApp screenshot file uploaded.' });
    if (!designerName) return res.status(400).json({ error: 'Designer name is required.' });

    const order = await store.getOrderById(orderId);
    if (!order || order.payment.status === 'pending') return res.status(404).json({ error: 'Order not found.' });

    const item = order.items.find((i, idx) => 
      String(i.id) === String(itemId) || 
      String(i.productId) === String(itemId) || 
      String(idx) === String(itemId)
    );
    if (!item) return res.status(404).json({ error: 'Item not found in order.' });

    // Mark item design status as approved
    item.designStatus = 'approved';

    let whatsappScreenshotUrl = `/uploads/artwork_reviews/${req.file.filename}`;
    const cloudUrl = await storageService.uploadToCloud(req.file.path, 'artwork_reviews');
    if (cloudUrl) {
      whatsappScreenshotUrl = cloudUrl;
    }

    // Update artwork review details in order
    const reviewDetails = order.artworkReview || [];
    const existingIndex = reviewDetails.findIndex(r => r.itemId === itemId);
    const reviewEntry = {
      itemId,
      productName: item.productName || item.name,
      designerName,
      whatsappScreenshotUrl,
      approvedAt: new Date().toISOString()
    };

    if (existingIndex !== -1) {
      // Merge properties
      reviewDetails[existingIndex] = { ...reviewDetails[existingIndex], ...reviewEntry };
    } else {
      reviewDetails.push(reviewEntry);
    }

    // Save changes to DB
    await store.pool.query(
      'UPDATE orders SET items = $1, artwork_review = $2 WHERE id = $3',
      [JSON.stringify(order.items), JSON.stringify(reviewDetails), orderId]
    );

    // Update order status to approved_for_printing
    const updatedOrder = await store.updateOrderStatus(orderId, 'approved_for_printing', `WhatsApp approval screenshot uploaded by ${designerName}.`, designerName);

    // Trigger Email notification
    try {
      const { triggerEmailNotification } = require('../utils/mailer');
      await triggerEmailNotification(orderId, 'design_approved', {}, designerName);
    } catch (mailErr) {
      console.error('Email notification error:', mailErr);
    }

    res.json(updatedOrder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/designs/upload-temp
router.post('/upload-temp', uploadLimiter, uploadTemp.single('designFile'), validateUploadedFile, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }
    let cloudUrl = null;
    try {
      cloudUrl = await storageService.uploadToCloud(req.file.path, 'temp_designs');
    } finally {
      // Guest uploads must never accumulate in the backend's local filesystem.
      await fs.promises.unlink(req.file.path).catch(() => {});
    }
    if (!cloudUrl) return res.status(503).json({ error: 'Artwork upload is temporarily unavailable.' });
    res.json({ fileUrl: cloudUrl });
  } catch (err) {
    console.error('Temp file upload error:', err);
    res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

module.exports = router;
