const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');
const jwt = require('jsonwebtoken');
const { requirePermission, requirePermissionIfAdmin } = require('../security/permissions');

function optionalAdminAuth(req, res, next) {
  const hasAdminCookie = (req.headers.cookie || '').split(';').some(part => part.trim().startsWith('adminToken=') || part.trim().startsWith('__Host-adminToken='));
  const bearer = (req.headers.authorization || '').match(/^Bearer\s+(.+)$/i)?.[1];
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
    const { name, price, stock, status, variants, images, moq, description, specifications, pricing_rules, upload_requirements, track_stock } = req.body;
    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({ error: 'Name, price, and stock are required' });
    }
    const newProduct = await store.addProduct({ name, price, stock, status, variants, images, moq, description, specifications, pricing_rules, upload_requirements, track_stock });
    res.status(201).json(newProduct);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/products/:id
router.put('/:id', authMiddleware, requirePermission('products:write'), async (req, res) => {
  try {
    const { name, price, stock, status, variants, images, moq, description, specifications, pricing_rules, upload_requirements, track_stock } = req.body;
    const updated = await store.updateProduct(req.params.id, { name, price, stock, status, variants, images, moq, description, specifications, pricing_rules, upload_requirements, track_stock });
    if (!updated) return res.status(404).json({ error: 'Product not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/products/:id
router.delete('/:id', authMiddleware, requirePermission('products:write'), async (req, res) => {
  try {
    const success = await store.deleteProduct(req.params.id);
    if (!success) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product successfully removed from registry' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
