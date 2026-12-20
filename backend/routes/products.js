const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { requirePermission, requirePermissionIfAdmin } = require('../security/permissions');

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
});

function optionalAdminAuth(req, res, next) {
  const hasAdminCookie = (req.headers.cookie || '').split(';').some(part => part.trim().startsWith('adminToken=') || part.trim().startsWith('__Host-adminToken='));
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.slice(0, 7).toLowerCase() === 'bearer ' ? authHeader.slice(7).trim() || undefined : undefined;
  const decoded = bearer ? jwt.decode(bearer, { complete: true }) : null;
  const looksLikeAdminJwt = decoded?.header?.alg === 'HS256';
  if (!hasAdminCookie && !looksLikeAdminJwt) return next();
  return authMiddleware(req, res, next);
}

// GET /api/products (Publicly available to storefront, full catalog when admin authorized)
router.get('/', optionalAdminAuth, requirePermissionIfAdmin('products:read'), async (req, res) => {
  try {
    const products = await store.getProducts();
    if (req.admin) {
      return res.json({ products });
    }
    // For storefront visitors, return active products (or all if none marked inactive)
    const activeProducts = products.filter(p => p.status !== 'Archived');
    res.json({ products: activeProducts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/products/public (Explicit public endpoint for storefront)
router.get('/public', async (req, res) => {
  try {
    const products = await store.getProducts();
    const activeProducts = products.filter(p => p.status !== 'Archived');
    res.json({ products: activeProducts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/products
router.post('/', authMiddleware, requirePermission('products:write'), async (req, res) => {
  try {
    const {
      name, price, stock, status, variants, images, moq, increment, quantityIncrement, quantity_increment,
      minOrderQuantity, min_order_quantity, description,
      specifications, pricing_rules, upload_requirements, track_stock,
      category, slug, badge, original_price, originalPrice, customizer_type,
      customizerType, price_tiers, priceTiers, options, gst_rate, gstRate
    } = req.body;
    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({ error: 'Name, price, and stock are required' });
    }
    const resolvedMoq = moq ?? minOrderQuantity ?? min_order_quantity;
    const resolvedIncrement = increment ?? quantityIncrement ?? quantity_increment;
    const newProduct = await store.addProduct({
      name, price, stock, status, variants, images, moq: resolvedMoq, increment: resolvedIncrement, description,
      specifications, pricing_rules, upload_requirements, track_stock,
      category, slug, badge, original_price: original_price ?? originalPrice,
      customizer_type: customizer_type ?? customizerType,
      price_tiers: price_tiers ?? priceTiers,
      options,
      gst_rate: gst_rate ?? gstRate
    });
    res.status(201).json(newProduct);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/products/:id
router.put('/:id', authMiddleware, requirePermission('products:write'), async (req, res) => {
  try {
    const productId = decodeURIComponent(req.params.id);
    const {
      name, price, stock, status, variants, images, moq, increment, quantityIncrement, quantity_increment,
      minOrderQuantity, min_order_quantity, description,
      specifications, pricing_rules, upload_requirements, track_stock,
      category, slug, badge, original_price, originalPrice, customizer_type,
      customizerType, price_tiers, priceTiers, options, gst_rate, gstRate
    } = req.body;
    const resolvedMoq = moq ?? minOrderQuantity ?? min_order_quantity;
    const resolvedIncrement = increment ?? quantityIncrement ?? quantity_increment;
    const updated = await store.updateProduct(productId, {
      name, price, stock, status, variants, images, moq: resolvedMoq, increment: resolvedIncrement, description,
      specifications, pricing_rules, upload_requirements, track_stock,
      category, slug, badge, original_price: original_price ?? originalPrice,
      customizer_type: customizer_type ?? customizerType,
      price_tiers: price_tiers ?? priceTiers,
      options,
      gst_rate: gst_rate ?? gstRate
    });
    if (!updated) return res.status(404).json({ error: `Product '${productId}' not found in catalog` });
    res.json(updated);
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

// DELETE /api/products/:id
router.delete('/:id', authMiddleware, requirePermission('products:write'), async (req, res) => {
  try {
    const productId = decodeURIComponent(req.params.id);
    const success = await store.deleteProduct(productId);
    if (!success) return res.status(404).json({ error: `Product '${productId}' not found in catalog` });
    res.json({ message: 'Product successfully removed from registry' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

// GET /api/products/images/:id (Public database-backed image streaming)
router.get(['/images/:id(*)', '/image/:id(*)'], async (req, res) => {
  try {
    const key = req.params.id || req.params[0];
    const image = await store.getProductImage(key);
    if (!image) {
      return res.status(404).json({ error: 'Image not found in database' });
    }
    res.setHeader('Content-Type', image.mime_type || 'image/webp');
    res.setHeader('Content-Length', image.size_bytes || image.data.length);
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.send(image.data);
  } catch (err) {
    console.error('Error serving database image:', err);
    res.status(500).json({ error: 'Failed to retrieve image from database' });
  }
});

// POST /api/products/upload-image (Upload raw image binary directly into Postgres BYTEA)
router.post('/upload-image', authMiddleware, requirePermission('products:write'), (req, res, next) => {
  if (req.is('multipart/form-data')) {
    memoryUpload.single('image')(req, res, next);
  } else {
    next();
  }
}, async (req, res) => {
  try {
    let buffer;
    let filename;
    let mimeType;
    const productId = req.body.productId || req.body.product_id || null;

    if (req.file) {
      buffer = req.file.buffer;
      filename = req.file.originalname;
      mimeType = req.file.mimetype;
    } else if (req.body.data && typeof req.body.data === 'string') {
      const match = req.body.data.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        buffer = Buffer.from(match[2], 'base64');
      } else {
        buffer = Buffer.from(req.body.data, 'base64');
        mimeType = req.body.mimeType || 'image/webp';
      }
      filename = req.body.filename || `product_${Date.now()}.webp`;
    } else {
      return res.status(400).json({ error: 'No image file or base64 data provided' });
    }

    const cleanFilename = (filename || 'image.webp').replace(/[^a-zA-Z0-9._-]/g, '_');
    const id = `img_${Date.now()}_${cleanFilename}`;

    const saved = await store.saveProductImage({
      id,
      productId,
      filename: cleanFilename,
      mimeType,
      buffer,
      sizeBytes: buffer.length
    });

    res.status(201).json({
      success: true,
      id: saved.id,
      url: `/api/products/images/${saved.id}`,
      filename: saved.filename,
      size: saved.size_bytes
    });
  } catch (err) {
    console.error('Failed to save image into database:', err);
    res.status(500).json({ error: 'Database image upload failed: ' + err.message });
  }
});

// DELETE /api/products/images/:id
router.delete('/images/:id(*)', authMiddleware, requirePermission('products:write'), async (req, res) => {
  try {
    const key = req.params.id || req.params[0];
    const success = await store.deleteProductImage(key);
    if (!success) return res.status(404).json({ error: 'Image not found in database' });
    res.json({ success: true, message: 'Image deleted from database' });
  } catch (err) {
    console.error('Failed to delete image from database:', err);
    res.status(500).json({ error: 'Database image deletion failed' });
  }
});

module.exports = router;
