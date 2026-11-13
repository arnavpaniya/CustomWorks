// Backend Database Store for CustomWorks CRM
// Powered by live Neon Serverless PostgreSQL with optimized pooling and async access.

const fs = require('fs');
const path = require('path');
const crypto = require('node:crypto');
const { Pool } = require('pg');
const { calculateOrderPricing } = require('./services/pricingService');
const { applyPaymentEvent, validatePaymentEvent } = require('./services/paymentState');
const { toCustomerOrderDto } = require('./security/orderDtos');

const isProduction = process.env.NODE_ENV === 'production';
const databaseCa = process.env.DATABASE_CA;
if (process.env.REQUIRE_DATABASE_CA === 'true' && !databaseCa) {
  throw new Error('DATABASE_CA is required when REQUIRE_DATABASE_CA is enabled');
}

const sslConfig = (() => {
  if (process.env.DATABASE_SSL === 'false') return false;
  if (databaseCa) {
    return { rejectUnauthorized: true, ca: databaseCa };
  }
  if (process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'true') {
    return { rejectUnauthorized: true };
  }
  return { rejectUnauthorized: false };
})();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.DB_POOL_MAX || 10),
  idleTimeoutMillis: Number(process.env.DB_IDLE_TIMEOUT_MS || 30000),
  connectionTimeoutMillis: Number(process.env.DB_CONNECTION_TIMEOUT_MS || 10000),
  statement_timeout: Number(process.env.DB_STATEMENT_TIMEOUT_MS || 15000),
  ssl: sslConfig
});

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool] Idle client error:', err.message || err);
});

// Mapper to convert row keys from snake_case database schema into storefront camelCase objects
function mapOrderToClient(row) {
  if (!row) return null;
  return {
    id: row.id,
    date: row.date ? (row.date instanceof Date ? row.date.toISOString() : String(row.date)) : null,
    customerSnapshot: row.customer_snapshot,
    customerUid: row.customer_uid || null,
    shippingAddress: row.shipping_address,
    items: row.items,
    pricing: row.pricing,
    payment: row.payment,
    status: row.status,
    statusHistory: row.status_history,
    invoiceUrl: row.invoice_url,
    swipeInvoiceId: row.swipe_invoice_id,
    swipeInvoiceUrl: row.swipe_invoice_url,
    trackingNumber: row.tracking_number,
    trackingUrl: row.tracking_url,
    adminNotes: row.admin_notes,
    artworkReview: row.artwork_review || []
  };
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.webp') return 'image/webp';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.gif') return 'image/gif';
  return 'application/octet-stream';
}

function getAllFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;
  const files = fs.readdirSync(dirPath);
  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  }
  return arrayOfFiles;
}

async function seedProductImagesToDatabase() {
  const possibleDirs = [
    path.resolve(__dirname, '../client/public/products'),
    path.resolve(__dirname, '../admin/public/products'),
  ];
  let seededCount = 0;

  for (const baseDir of possibleDirs) {
    if (!fs.existsSync(baseDir)) continue;
    const filePaths = getAllFiles(baseDir);
    for (let i = 0; i < filePaths.length; i += 5) {
      const batch = filePaths.slice(i, i + 5);
      await Promise.all(
        batch.map(async (fullPath) => {
          try {
            const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
            const filename = path.basename(fullPath);
            const mimeType = getMimeType(fullPath);
            const buffer = fs.readFileSync(fullPath);
            const parts = relPath.split('/');
            const productId = parts.length > 1 ? parts[0] : null;

            const primaryId = `products/${relPath}`;
            await pool.query(
              `INSERT INTO product_images (id, product_id, filename, mime_type, data, size_bytes)
               VALUES ($1, $2, $3, $4, $5, $6)
               ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, size_bytes = EXCLUDED.size_bytes`,
              [primaryId, productId, filename, mimeType, buffer, buffer.length]
            );
            seededCount++;
          } catch (e) {
            // Ignore individual file error
          }
        })
      );
    }
    if (seededCount > 0) break;
  }
  console.log(`[Database Media] Successfully synced and verified ${seededCount} product images in Neon PostgreSQL!`);
}

// Database creation and seeding script runs in the background on import
async function initDb() {
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    
    // Create products registry table
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
        stock INTEGER NOT NULL DEFAULT 0,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        variants TEXT
      )
    `);

    // Create order ID sequence
    await client.query(`
      CREATE SEQUENCE IF NOT EXISTS order_id_seq START WITH 1;
    `);

    // Create orders table with robust jsonb structures
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(50) PRIMARY KEY,
        date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        customer_snapshot JSONB NOT NULL,
        shipping_address JSONB NOT NULL,
        items JSONB NOT NULL,
        pricing JSONB NOT NULL,
        payment JSONB NOT NULL,
        status VARCHAR(50) NOT NULL,
        status_history JSONB NOT NULL,
        invoice_url VARCHAR(255) DEFAULT NULL,
        swipe_invoice_id VARCHAR(100) DEFAULT NULL,
        swipe_invoice_url TEXT DEFAULT NULL,
        tracking_number VARCHAR(255) DEFAULT NULL,
        tracking_url VARCHAR(255) DEFAULT NULL,
        admin_notes JSONB NOT NULL DEFAULT '[]'::jsonb
      )
    `);
    await client.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(64);');
    await client.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_uid VARCHAR(128);');
    await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS conversion_tracking JSONB NOT NULL DEFAULT '{}'::jsonb;");
    await client.query('CREATE UNIQUE INDEX IF NOT EXISTS orders_idempotency_key_uidx ON orders(idempotency_key) WHERE idempotency_key IS NOT NULL;');

    // Create page_views table for website traffic monitoring
    await client.query(`
      CREATE TABLE IF NOT EXISTS page_views (
        id SERIAL PRIMARY KEY,
        visitor_id VARCHAR(100) NOT NULL,
        page VARCHAR(255) NOT NULL,
        referrer VARCHAR(255) DEFAULT '',
        ip VARCHAR(100),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Migrate products table to support extended fields
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS images TEXT DEFAULT \'\';');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS moq INTEGER DEFAULT 1;');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS increment INTEGER DEFAULT 1;');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS description TEXT DEFAULT \'\';');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS specifications TEXT DEFAULT \'\';');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS pricing_rules TEXT DEFAULT \'\';');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS upload_requirements TEXT DEFAULT \'\';');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS track_stock BOOLEAN NOT NULL DEFAULT FALSE;');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT \'\';');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS slug VARCHAR(255) DEFAULT \'\';');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS badge VARCHAR(100) DEFAULT \'\';');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS original_price NUMERIC(10, 2) DEFAULT 0.00;');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS customizer_type VARCHAR(100) DEFAULT \'standard-tiers\';');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS price_tiers JSONB DEFAULT \'[]\'::jsonb;');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS options JSONB DEFAULT \'[]\'::jsonb;');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS gst_rate NUMERIC(5, 2) DEFAULT 18.00;');

    // Seed / Sync product catalog with rich dynamic defaults if needed
    try {
      const defaultCatalogPath = path.resolve(__dirname, 'data/defaultCatalog.json');
      if (fs.existsSync(defaultCatalogPath)) {
        const catalogItems = JSON.parse(fs.readFileSync(defaultCatalogPath, 'utf8'));
        for (const item of catalogItems) {
          const existing = await client.query('SELECT id, slug, category, price_tiers, images FROM products WHERE id = $1 OR slug = $2', [item.id, item.slug || item.id]);
          const imagesStr = Array.isArray(item.images) ? item.images.join(', ') : (item.images || '');
          const priceTiersJson = JSON.stringify(item.priceTiers || []);
          const optionsJson = JSON.stringify(item.options || []);

          if (existing.rows.length === 0) {
            await client.query(
              `INSERT INTO products (id, name, slug, category, price, original_price, badge, stock, status, variants, images, moq, increment, description, specifications, customizer_type, price_tiers, options, track_stock)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)`,
              [
                item.id,
                item.name,
                item.slug || item.id,
                item.category || 'Apparel & Uniforms',
                Number(item.basePrice || item.price || 0),
                Number(item.originalPrice || item.basePrice || 0),
                item.badge || '',
                100,
                'Active',
                '',
                imagesStr,
                Number(item.moq || 1),
                Number(item.increment || item.quantityIncrement || 1),
                item.description || '',
                '',
                item.customizerType || 'standard-tiers',
                priceTiersJson,
                optionsJson,
                false
              ]
            );
          } else {
            // Backfill missing fields without overwriting administrator custom prices
            const row = existing.rows[0];
            const updates = [];
            const vals = [];
            let pIdx = 1;

            if (!row.slug) { updates.push(`slug = $${pIdx++}`); vals.push(item.slug || item.id); }
            if (!row.category) { updates.push(`category = $${pIdx++}`); vals.push(item.category || 'Apparel & Uniforms'); }
            if (!row.price_tiers || row.price_tiers === '[]' || (Array.isArray(row.price_tiers) && row.price_tiers.length === 0)) {
              updates.push(`price_tiers = $${pIdx++}`); vals.push(priceTiersJson);
            }
            if (!row.images || row.images.trim() === '') {
              updates.push(`images = $${pIdx++}`); vals.push(imagesStr);
            }
            if (!row.options || row.options === '[]' || (Array.isArray(row.options) && row.options.length === 0)) {
              if (item.options && item.options.length > 0) {
                updates.push(`options = $${pIdx++}::jsonb`); vals.push(optionsJson);
              }
            }
            if (item.increment && item.increment > 1 && (row.increment === null || row.increment === undefined)) {
              updates.push(`increment = $${pIdx++}`); vals.push(Number(item.increment));
            }
            if (item.moq && item.moq > 1 && (row.moq === null || row.moq === undefined)) {
              updates.push(`moq = $${pIdx++}`); vals.push(Number(item.moq));
            }
            if (updates.length > 0) {
              vals.push(row.id);
              await client.query(`UPDATE products SET ${updates.join(', ')} WHERE id = $${pIdx}`, vals);
            }
          }
        }
      }
    } catch (catalogErr) {
      console.warn('Note on product catalog sync:', catalogErr.message);
    }

    // Create payments tracking table
    await client.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        order_id VARCHAR(50) NOT NULL REFERENCES orders(id),
        razorpay_order_id VARCHAR(100),
        razorpay_payment_id VARCHAR(100),
        razorpay_signature VARCHAR(255),
        cashfree_order_id VARCHAR(100),
        cf_payment_id VARCHAR(100),
        payment_status VARCHAR(50) NOT NULL,
        payment_method VARCHAR(50),
        amount NUMERIC(10, 2) NOT NULL,
        gateway_response JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await client.query(`CREATE TABLE IF NOT EXISTS razorpay_webhook_events (
      event_id VARCHAR(255) PRIMARY KEY,
      received_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);
    await client.query(`CREATE TABLE IF NOT EXISTS audit_log (
      id BIGSERIAL PRIMARY KEY,
      actor VARCHAR(255) NOT NULL,
      action VARCHAR(100) NOT NULL,
      resource_type VARCHAR(100) NOT NULL,
      resource_id VARCHAR(255),
      reason TEXT,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

    // Ensure Razorpay columns exist if table already exists
    await client.query('ALTER TABLE payments ADD COLUMN IF NOT EXISTS razorpay_order_id VARCHAR(100);');
    await client.query('ALTER TABLE payments ADD COLUMN IF NOT EXISTS razorpay_payment_id VARCHAR(100);');
    await client.query('ALTER TABLE payments ADD COLUMN IF NOT EXISTS razorpay_signature VARCHAR(255);');
    await client.query('CREATE UNIQUE INDEX IF NOT EXISTS payments_order_payment_uidx ON payments(order_id, razorpay_payment_id) WHERE razorpay_payment_id IS NOT NULL;');
    await client.query('ALTER TABLE payments ALTER COLUMN cashfree_order_id DROP NOT NULL;');

    // Alter orders table to add artwork_review column if it doesn't exist
    await client.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS artwork_review JSONB DEFAULT \'[]\'::jsonb;');
    await client.query('CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);');
    await client.query('CREATE INDEX IF NOT EXISTS orders_date_idx ON orders(date DESC);');
    await client.query('CREATE INDEX IF NOT EXISTS orders_customer_uid_idx ON orders(customer_uid);');
    await client.query("CREATE INDEX IF NOT EXISTS orders_customer_email_idx ON orders ((lower(customer_snapshot->>'email')));");
    await client.query('CREATE INDEX IF NOT EXISTS payments_order_id_idx ON payments(order_id);');
    await client.query('CREATE INDEX IF NOT EXISTS page_views_created_at_idx ON page_views(created_at);');

    // Create product_images table for database-backed media storage
    await client.query(`
      CREATE TABLE IF NOT EXISTS product_images (
        id VARCHAR(255) PRIMARY KEY,
        product_id VARCHAR(50),
        filename VARCHAR(255),
        mime_type VARCHAR(100) NOT NULL DEFAULT 'image/webp',
        data BYTEA NOT NULL,
        size_bytes INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await client.query('CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);');
    await client.query('CREATE INDEX IF NOT EXISTS idx_product_images_filename ON product_images(filename);');

    // Create uploaded_files table for database-backed file storage (resilient to container restarts)
    await client.query(`
      CREATE TABLE IF NOT EXISTS uploaded_files (
        id VARCHAR(255) PRIMARY KEY,
        folder VARCHAR(100) NOT NULL,
        filename VARCHAR(255) NOT NULL,
        original_name VARCHAR(255),
        mime_type VARCHAR(100) NOT NULL DEFAULT 'application/octet-stream',
        data BYTEA NOT NULL,
        size_bytes INTEGER NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await client.query('CREATE INDEX IF NOT EXISTS idx_uploaded_files_folder ON uploaded_files(folder);');
    await client.query('CREATE INDEX IF NOT EXISTS idx_uploaded_files_filename ON uploaded_files(filename);');

    // Create admins table
    await client.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        reset_token VARCHAR(255) DEFAULT NULL,
        reset_token_expires TIMESTAMP WITH TIME ZONE DEFAULT NULL,
        is_verified BOOLEAN NOT NULL DEFAULT FALSE,
        verification_token VARCHAR(255) DEFAULT NULL,
        verification_token_expires TIMESTAMP WITH TIME ZONE DEFAULT NULL,
        refresh_token VARCHAR(255) DEFAULT NULL,
        role VARCHAR(50) DEFAULT 'admin',
        profile_pic TEXT DEFAULT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP WITH TIME ZONE DEFAULT NULL
      )
    `);

    // Run table migrations for columns
    await client.query("ALTER TABLE admins ALTER COLUMN reset_token TYPE VARCHAR(255);");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT FALSE;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS verification_token VARCHAR(255) DEFAULT NULL;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS verification_token_expires TIMESTAMP WITH TIME ZONE DEFAULT NULL;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS refresh_token VARCHAR(255) DEFAULT NULL;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'admin';");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS profile_pic TEXT DEFAULT NULL;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE DEFAULT NULL;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS disabled_at TIMESTAMPTZ;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS failed_attempts INTEGER NOT NULL DEFAULT 0;");
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;");



    // Create leads table
    await client.query(`
      CREATE TABLE IF NOT EXISTS leads (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        product_requirement VARCHAR(255) NOT NULL,
        quantity INTEGER NOT NULL,
        additional_notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'New Lead',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create whatsapp_notifications table
    await client.query(`
      CREATE TABLE IF NOT EXISTS whatsapp_notifications (
        id SERIAL PRIMARY KEY,
        order_id VARCHAR(50) NOT NULL REFERENCES orders(id),
        phone VARCHAR(50) NOT NULL,
        event VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        admin_user VARCHAR(100) DEFAULT 'System',
        sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Migrate: add admin_user column if missing
    await client.query("ALTER TABLE whatsapp_notifications ADD COLUMN IF NOT EXISTS admin_user VARCHAR(100) DEFAULT 'System';");
    await client.query("ALTER TABLE whatsapp_notifications ALTER COLUMN order_id DROP NOT NULL;");
    await client.query("ALTER TABLE whatsapp_notifications ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'sent';");
    await client.query("ALTER TABLE whatsapp_notifications ADD COLUMN IF NOT EXISTS recipient_email VARCHAR(255);");
    await client.query("ALTER TABLE whatsapp_notifications ADD COLUMN IF NOT EXISTS subject VARCHAR(500);");
    await client.query("ALTER TABLE whatsapp_notifications ADD COLUMN IF NOT EXISTS html_content TEXT;");
    await client.query("ALTER TABLE whatsapp_notifications ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;");

    // Create settings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS settings (
        key VARCHAR(100) PRIMARY KEY,
        value TEXT NOT NULL
      )
    `);

    // Seed default settings
    await client.query(`
      INSERT INTO settings (key, value) VALUES
      ('email_notifications_enabled', 'true'),
      ('email_toggle_payment_verified', 'true'),
      ('email_toggle_payment_rejected', 'true'),
      ('email_toggle_design_submitted', 'true'),
      ('email_toggle_design_approved', 'true'),
      ('email_toggle_design_revision', 'true'),
      ('email_toggle_revised_ready', 'true'),
      ('email_toggle_status_changed', 'true'),
      ('email_toggle_completed', 'true')
      ON CONFLICT (key) DO NOTHING
    `);

    // Create newsletter_subscribers table
    await client.query(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        source VARCHAR(50) DEFAULT 'footer',
        status VARCHAR(20) DEFAULT 'subscribed',
        unsubscribe_token VARCHAR(64) UNIQUE NOT NULL,
        tags TEXT[] DEFAULT ARRAY['all'],
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        unsubscribed_at TIMESTAMP WITH TIME ZONE
      )
    `);
    await client.query('CREATE INDEX IF NOT EXISTS idx_newsletter_email ON newsletter_subscribers (email);');
    await client.query('CREATE INDEX IF NOT EXISTS idx_newsletter_status ON newsletter_subscribers (status);');

    // Create newsletter_broadcasts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS newsletter_broadcasts (
        id SERIAL PRIMARY KEY,
        subject VARCHAR(255) NOT NULL,
        headline VARCHAR(255),
        body_text TEXT NOT NULL,
        cta_text VARCHAR(100),
        cta_url TEXT,
        recipient_count INTEGER DEFAULT 0,
        sent_by VARCHAR(100) DEFAULT 'Admin',
        sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Database tables verified. Seeding is disabled.
    console.log('Database tables verified.');

    await client.query('COMMIT');
    console.log('Neon Database Schema successfully verified and initialized.');

    // Asynchronously verify / seed product images into Neon Postgres in background
    setTimeout(() => {
      seedProductImagesToDatabase().catch((e) => console.warn('Background image seed error:', e.message));
    }, 150);
  } catch (err) {
    if (client) {
      try { await client.query('ROLLBACK'); } catch (_) {}
    }
    console.error('Failed to initialize or seed Neon Database:', err.message);
  } finally {
    if (client) client.release();
  }
}

// Fire async setup on module inclusion
if (process.env.NODE_ENV !== 'test') {
  initDb().catch((e) => console.error('initDb error:', e.message));
}

module.exports = {
  pool,

  getOrders: async () => {
    const res = await pool.query("SELECT * FROM orders WHERE payment->>'status' != 'pending' ORDER BY date DESC");
    return res.rows.map(mapOrderToClient);
  },

  getOrdersByCustomerEmail: async (email) => {
    const res = await pool.query(
      `SELECT * FROM orders 
       WHERE customer_snapshot->>'email' = $1 
          OR shipping_address->>'email' = $1 
       ORDER BY date DESC`,
      [email]
    );
    return res.rows.map(mapOrderToClient).map(toCustomerOrderDto);
  },

  getOrdersByCustomerIdentity: async (uid, verifiedEmail) => {
    await module.exports.claimLegacyOrdersByVerifiedEmail(uid, verifiedEmail);
    const res = await pool.query(
      `SELECT * FROM orders WHERE customer_uid = $1 OR (customer_uid IS NULL AND lower(customer_snapshot->>'email') = lower($2)) ORDER BY date DESC`,
      [uid, verifiedEmail]
    );
    return res.rows.map(mapOrderToClient).map(toCustomerOrderDto);
  },

  claimLegacyOrdersByVerifiedEmail: async (uid, verifiedEmail) => {
    await pool.query(
      `UPDATE orders SET customer_uid = $1 WHERE customer_uid IS NULL AND lower(customer_snapshot->>'email') = lower($2)`,
      [uid, verifiedEmail]
    );
  },

  createOrder: async (orderData) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const existing = await client.query('SELECT * FROM orders WHERE idempotency_key = $1 FOR UPDATE', [orderData.idempotencyKey]);
      if (existing.rows[0]) {
        await client.query('COMMIT');
        return mapOrderToClient(existing.rows[0]);
      }
      const productIds = [...new Set((orderData.items || []).map(item => item.productId))];
      const productRows = await client.query(
        'SELECT id, name, price, stock, status, moq, increment, price_tiers, pricing_rules, track_stock, gst_rate FROM products WHERE id = ANY($1::varchar[]) FOR UPDATE',
        [productIds]
      );
      const products = new Map(productRows.rows.map(product => [product.id, product]));
      let taxConfig = { pricesIncludeGst: true };
      let shippingMethods = [];
      try {
        const taxRes = await client.query("SELECT value FROM settings WHERE key = 'site_tax_config'");
        if (taxRes.rows[0]) {
          taxConfig = typeof taxRes.rows[0].value === 'string' ? JSON.parse(taxRes.rows[0].value) : taxRes.rows[0].value;
        }
      } catch (taxErr) {
        console.warn('Note on loading tax config for order:', taxErr.message);
      }
      try {
        const shippingRes = await client.query("SELECT value FROM settings WHERE key = 'site_shipping_methods'");
        if (shippingRes.rows[0]) {
          const rawMethods = shippingRes.rows[0].value;
          shippingMethods = typeof rawMethods === 'string' ? JSON.parse(rawMethods) : rawMethods;
          if (!Array.isArray(shippingMethods)) shippingMethods = [];
        }
      } catch (shippingErr) {
        console.warn('Note on loading shipping methods for order:', shippingErr.message);
      }
      const canonical = calculateOrderPricing({
        items: orderData.items,
        address: orderData.checkoutAddress,
        products,
        taxConfig,
        shippingMethods,
        shippingMethodId: orderData.shippingMethod
      });
      orderData.items = canonical.items;
      orderData.pricing = canonical.pricing;
      for (const item of orderData.items || []) {
        const reserved = await client.query(
          "UPDATE products SET stock = stock - $1 WHERE id = $2 AND status = 'Active' AND track_stock = TRUE AND stock >= $1 RETURNING id",
          [item.quantity, item.productId]
        );
        if (reserved.rowCount === 0) {
          const product = await client.query('SELECT track_stock FROM products WHERE id = $1 AND status = $2', [item.productId, 'Active']);
          if (!product.rows[0]) throw Object.assign(new Error('Product is unavailable'), { code: 'PRODUCT_UNAVAILABLE' });
          if (product.rows[0].track_stock) throw Object.assign(new Error('Insufficient stock'), { code: 'OUT_OF_STOCK' });
        }
      }
    const seqRes = await client.query("SELECT nextval('order_id_seq')");
    const nextVal = seqRes.rows[0].nextval;
    const formattedNum = String(nextVal).padStart(5, '0');
    const id = `CW-${formattedNum}`;
    const paymentMethod = "razorpay";
    const status = "pending_payment";
    const statusNote = "Order created. Awaiting payment.";
    
    const dbOrder = {
      id,
      date: new Date().toISOString(),
      customerSnapshot: orderData.customerSnapshot || {},
      shippingAddress: orderData.shippingAddress || {},
      items: (orderData.items || []).map(item => ({
        ...item,
        designStatus: item.designStatus || (item.customSummary || item.customization || item.designPreviewUrl ? 'pending_approval' : 'not_required')
      })),
      pricing: orderData.pricing || {},
      payment: {
        status: "pending",
        amountPaid: 0,
        amountDue: orderData.pricing?.totalAmount || 0,
        method: paymentMethod,
        gatewayId: null,
        paymentHistory: []
      },
      status,
      statusHistory: [
        {
          status,
          changedAt: new Date().toISOString(),
          changedBy: "System Gateway",
          note: statusNote
        }
      ],
      invoiceUrl: null,
      adminNotes: [],
      artworkReview: []
    };

    const res = await client.query(
      `INSERT INTO orders (id, date, customer_uid, customer_snapshot, shipping_address, items, pricing, payment, status, status_history, invoice_url, admin_notes, artwork_review, idempotency_key)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *`,
      [
        dbOrder.id,
        dbOrder.date,
        orderData.customerUid || null,
        JSON.stringify(dbOrder.customerSnapshot),
        JSON.stringify(dbOrder.shippingAddress),
        JSON.stringify(dbOrder.items),
        JSON.stringify(dbOrder.pricing),
        JSON.stringify(dbOrder.payment),
        dbOrder.status,
        JSON.stringify(dbOrder.statusHistory),
        dbOrder.invoiceUrl,
        JSON.stringify(dbOrder.adminNotes),
        JSON.stringify(dbOrder.artworkReview),
        orderData.idempotencyKey
      ]
    );
    await client.query('COMMIT');
    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
    } catch (error) {
      await client.query('ROLLBACK');
      if (error.code === '23505' && orderData.idempotencyKey) {
        const existing = await pool.query('SELECT * FROM orders WHERE idempotency_key = $1', [orderData.idempotencyKey]);
        if (existing.rows[0]) return mapOrderToClient(existing.rows[0]);
      }
      throw error;
    } finally {
      client.release();
    }
  },

  getOrderById: async (id) => {
    const res = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  setOrderGatewayId: async (id, gatewayId) => {
    const res = await pool.query(
      `UPDATE orders SET payment = jsonb_set(payment, '{gatewayId}', to_jsonb($1::text), true) WHERE id = $2 RETURNING *`,
      [gatewayId, id]
    );
    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  getOrderByGatewayId: async (gatewayId) => {
    const res = await pool.query("SELECT * FROM orders WHERE payment->>'gatewayId' = $1", [gatewayId]);
    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  withPaymentReconciliationLock: async (callback) => {
    const client = await pool.connect();
    let acquired = false;
    try {
      const lock = await client.query('SELECT pg_try_advisory_lock($1) AS locked', [731947210]);
      acquired = lock.rows[0]?.locked === true;
      if (!acquired) return false;
      const pending = await client.query(
        `SELECT * FROM orders WHERE payment->>'status' IN ('pending', 'failed') AND status = 'pending_payment'
         AND date < NOW() - INTERVAL '15 minutes' ORDER BY date ASC LIMIT 200`
      );
      await callback(pending.rows.map(mapOrderToClient));
      return true;
    } finally {
      if (acquired) await client.query('SELECT pg_advisory_unlock($1)', [731947210]).catch(() => {});
      client.release();
    }
  },

  expirePendingOrder: async (id) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const selected = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [id]);
      if (!selected.rows[0]) { await client.query('ROLLBACK'); return null; }
      const order = mapOrderToClient(selected.rows[0]);
      if (!['pending', 'failed'].includes(order.payment?.status)) { await client.query('COMMIT'); return order; }
      const now = new Date().toISOString();
      const payment = { ...order.payment, status: 'expired' };
      const statusHistory = [...(order.statusHistory || []), { status: 'cancelled', changedAt: now, changedBy: 'Payment Reconciliation', note: 'Unpaid order expired after 24 hours.' }];
      for (const item of order.items || []) {
        await client.query('UPDATE products SET stock = stock + $1 WHERE id = $2 AND track_stock = TRUE', [item.quantity, item.productId]);
      }
      await client.query('UPDATE orders SET payment = $1, status = $2, status_history = $3 WHERE id = $4', [JSON.stringify(payment), 'cancelled', JSON.stringify(statusHistory), id]);
      await client.query('COMMIT');
      return { ...order, payment, status: 'cancelled', statusHistory };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  markOrderPaymentFailed: async (id) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const selected = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [id]);
      if (!selected.rows[0]) { await client.query('ROLLBACK'); return null; }
      const order = mapOrderToClient(selected.rows[0]);
      if (order.payment?.status !== 'pending') { await client.query('COMMIT'); return order; }
      const payment = { ...order.payment, status: 'failed' };
      const statusHistory = [...(order.statusHistory || []), { status: order.status, changedAt: new Date().toISOString(), changedBy: 'Payment Reconciliation', note: 'All recorded Razorpay payment attempts failed.' }];
      await client.query('UPDATE orders SET payment = $1, status_history = $2 WHERE id = $3', [JSON.stringify(payment), JSON.stringify(statusHistory), id]);
      await client.query('COMMIT');
      return { ...order, payment, statusHistory };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  claimWebhookEvent: async (eventId) => {
    const res = await pool.query(
      'INSERT INTO razorpay_webhook_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING event_id',
      [eventId]
    );
    return res.rowCount === 1;
  },

  updateOrderStatus: async (id, status, note, user = "Admin") => {
    const order = await module.exports.getOrderById(id);
    if (!order) return null;
    
    const oldStatus = order.status;
    order.status = status;
    order.statusHistory.push({
      status,
      changedAt: new Date().toISOString(),
      changedBy: user,
      note: note || `Status updated to ${status.toUpperCase()}.`
    });

    // Ensure items are marked for design review when moving into artwork_review
    if (status === 'artwork_review') {
      let itemsUpdated = false;
      order.items = (order.items || []).map(item => {
        if (!item.designStatus || item.designStatus === 'not_required') {
          itemsUpdated = true;
          return { ...item, designStatus: 'pending_approval' };
        }
        return item;
      });
      if (itemsUpdated) {
        await pool.query('UPDATE orders SET items = $1 WHERE id = $2', [JSON.stringify(order.items), id]);
      }
    }

    const res = await pool.query(
      'UPDATE orders SET status = $1, status_history = $2 WHERE id = $3 RETURNING *',
      [order.status, JSON.stringify(order.statusHistory), id]
    );

    // Trigger transactional email (pass admin user for audit trail)
    try {
      const { triggerEmailNotification } = require("./utils/mailer");
      if (status === 'artwork_review') {
        const hadArtworkReviewBefore = order.statusHistory.slice(0, -1).some(h => h.status === 'artwork_review');
        if (hadArtworkReviewBefore) {
          triggerEmailNotification(id, 'revised_ready', {}, user);
        } else {
          triggerEmailNotification(id, 'design_submitted', {}, user);
        }
      } else if (status === 'completed' || status === 'delivered') {
        triggerEmailNotification(id, 'completed', {}, user);
      } else if (status === 'dispatched') {
        triggerEmailNotification(id, 'dispatched', {}, user);
      } else {
        triggerEmailNotification(id, 'status_changed', { status }, user);
      }
    } catch (mailErr) {
      console.error("Failed to trigger email notification in updateOrderStatus:", mailErr);
    }

    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  addOrderNote: async (id, noteText, user = "Admin") => {
    const order = await module.exports.getOrderById(id);
    if (!order) return null;

    order.adminNotes.unshift({
      note: noteText,
      addedBy: user,
      addedAt: new Date().toISOString()
    });

    const res = await pool.query(
      'UPDATE orders SET admin_notes = $1 WHERE id = $2 RETURNING *',
      [JSON.stringify(order.adminNotes), id]
    );
    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  recordOrderPayment: async (id, { amountPaisa, reason, user }) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const selected = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [id]);
      if (!selected.rows[0]) { await client.query('ROLLBACK'); return null; }
      const order = mapOrderToClient(selected.rows[0]);
      const duePaisa = Math.max(0, Math.round(Number(order.payment.amountDue ?? order.pricing.totalAmount) * 100));
      if (!Number.isSafeInteger(amountPaisa) || amountPaisa < 1 || amountPaisa > duePaisa) throw Object.assign(new Error('Manual payment exceeds the outstanding balance'), { code: 'AMOUNT_EXCEEDS_BALANCE' });
      const paidPaisa = Math.round(Number(order.payment.amountPaid || 0) * 100) + amountPaisa;
      const remainingPaisa = duePaisa - amountPaisa;
      const payment = {
        ...order.payment,
        status: remainingPaisa === 0 ? 'paid' : 'partially_paid',
        amountPaid: paidPaisa / 100,
        amountDue: remainingPaisa / 100,
        paymentHistory: [...(order.payment.paymentHistory || []), { amount: amountPaisa / 100, method: 'manual', paidAt: new Date().toISOString(), reason }]
      };
      let status = order.status;
      if (remainingPaisa === 0 && status === 'pending_payment') status = 'order_received';
      const statusHistory = [...(order.statusHistory || []), { status, changedAt: new Date().toISOString(), changedBy: user, note: `Manual payment recorded: ${reason}` }];
      const updated = await client.query('UPDATE orders SET payment = $1, status = $2, status_history = $3 WHERE id = $4 RETURNING *', [JSON.stringify(payment), status, JSON.stringify(statusHistory), id]);
      await client.query('INSERT INTO audit_log (actor, action, resource_type, resource_id, reason, metadata) VALUES ($1, $2, $3, $4, $5, $6)', [user, 'payment.manual', 'order', id, reason, JSON.stringify({ amountPaisa })]);
      await client.query('COMMIT');
      try {
        const { triggerEmailNotification } = require('./utils/mailer');
        if (payment.status === 'paid') triggerEmailNotification(id, 'payment_verified', {}, user);
      } catch {}
      return updated.rows[0] ? mapOrderToClient(updated.rows[0]) : null;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  getLatestSuccessfulPaymentId: async (orderId) => {
    const result = await pool.query("SELECT razorpay_payment_id FROM payments WHERE order_id = $1 AND payment_status = 'SUCCESS' AND razorpay_payment_id IS NOT NULL ORDER BY created_at DESC LIMIT 1", [orderId]);
    return result.rows[0]?.razorpay_payment_id || null;
  },

  recordRefundRequest: async ({ orderId, user, reason, amountPaisa, refundId }) => {
    await pool.query('INSERT INTO audit_log (actor, action, resource_type, resource_id, reason, metadata) VALUES ($1, $2, $3, $4, $5, $6)', [user, 'payment.refund_requested', 'order', orderId, reason, JSON.stringify({ amountPaisa, refundId })]);
  },

  completeOrderPayment: async (id, paymentDetails) => {
    const client = await pool.connect();
    let order = null;
    let changed = false;
    try {
      await client.query('BEGIN');
      const selected = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [id]);
      if (!selected.rows[0]) { await client.query('ROLLBACK'); return null; }
      order = mapOrderToClient(selected.rows[0]);
      const amountPaid = Number(paymentDetails.order_amount || paymentDetails.amount || order.pricing.totalAmount);
      const method = paymentDetails.payment_method || 'razorpay';
      const paidAt = paymentDetails.payment_time || new Date().toISOString();
      const statusHistory = [...(order.statusHistory || [])];
      if (order.payment.status !== 'paid') {
        order.payment = { ...order.payment, status: 'paid', amountPaid, amountDue: 0, gatewayId: paymentDetails.razorpay_order_id || order.payment.gatewayId };
        order.payment.paymentHistory = [...(order.payment.paymentHistory || []), { amount: amountPaid, method, paidAt, note: 'Payment verified by Razorpay.' }];
        if (order.status === 'pending_payment' || (order.status === 'cancelled' && order.payment.status === 'expired')) {
          order.status = 'order_received';
          statusHistory.push({ status: 'order_received', changedAt: paidAt, changedBy: 'System Gateway', note: 'Payment received. Order transitioned to Invoicing.' });
        }
        changed = true;
      }
      await client.query('UPDATE orders SET payment = $1, status = $2, status_history = $3 WHERE id = $4', [JSON.stringify(order.payment), order.status, JSON.stringify(statusHistory), id]);
      if (paymentDetails.razorpay_payment_id) {
        await client.query(
          `INSERT INTO payments (order_id, razorpay_order_id, razorpay_payment_id, payment_status, payment_method, amount, gateway_response)
           VALUES ($1, $2, $3, 'SUCCESS', $4, $5, $6)
           ON CONFLICT (order_id, razorpay_payment_id) WHERE razorpay_payment_id IS NOT NULL DO UPDATE
           SET payment_status = 'SUCCESS', payment_method = EXCLUDED.payment_method, gateway_response = EXCLUDED.gateway_response`,
          [id, paymentDetails.razorpay_order_id || null, paymentDetails.razorpay_payment_id, method, amountPaid, JSON.stringify({ status: 'captured', method, amountPaisa: Math.round(amountPaid * 100) })]
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    if (changed) {
      try {
        const { triggerEmailNotification } = require('./utils/mailer');
        triggerEmailNotification(id, 'payment_verified', {}, 'System (Razorpay)');
      } catch (mailErr) {
        console.error('Failed to trigger payment notification:', mailErr.message);
      }
    }
    return module.exports.getOrderById(id);
  },

  claimPurchaseTracking: async (id) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const selected = await client.query('SELECT payment, pricing, conversion_tracking FROM orders WHERE id = $1 FOR UPDATE', [id]);
      const row = selected.rows[0];
      if (!row) { await client.query('ROLLBACK'); return { status: 'not_found' }; }
      const amount = Number(row.payment?.amountPaid);
      if (row.payment?.status !== 'paid') { await client.query('ROLLBACK'); return { status: 'not_paid' }; }
      if (!Number.isFinite(amount) || amount <= 0) { await client.query('ROLLBACK'); return { status: 'invalid_amount' }; }
      const tracking = row.conversion_tracking || {};
      if (tracking.status === 'dispatched') { await client.query('COMMIT'); return { status: 'dispatched' }; }
      if (tracking.status === 'claimed' && Date.parse(tracking.leaseUntil) > Date.now()) {
        await client.query('COMMIT'); return { status: 'in_progress' };
      }
      const claimToken = crypto.randomUUID();
      const leaseUntil = new Date(Date.now() + 2 * 60 * 1000).toISOString();
      await client.query('UPDATE orders SET conversion_tracking = $1 WHERE id = $2', [JSON.stringify({ status: 'claimed', claimToken, leaseUntil }), id]);
      await client.query('COMMIT');
      return { status: 'claimed', claimToken, amount };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally { client.release(); }
  },

  completePurchaseTracking: async (id, claimToken) => {
    const result = await pool.query(
      `UPDATE orders SET conversion_tracking = jsonb_build_object('status', 'dispatched', 'dispatchedAt', CURRENT_TIMESTAMP)
       WHERE id = $1 AND payment->>'status' = 'paid' AND conversion_tracking->>'status' = 'claimed' AND conversion_tracking->>'claimToken' = $2 RETURNING id`,
      [id, claimToken]
    );
    return result.rowCount > 0;
  },

  applyRazorpayWebhookEvent: async (eventId, event) => {
    const client = await pool.connect();
    let result = { received: true };
    let notifyOrderId = null;
    try {
      await client.query('BEGIN');
      if (!validatePaymentEvent(event)) throw new Error('Invalid Razorpay payment event payload');
      const claimed = await client.query('INSERT INTO razorpay_webhook_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING event_id', [eventId]);
      if (!claimed.rowCount) {
        await client.query('COMMIT');
        return { received: true, duplicate: true };
      }
      const entity = event?.payload?.payment?.entity || event?.payload?.refund?.entity || event?.payload?.dispute?.entity;
      const lookupId = entity?.order_id || entity?.payment_id;
      if (!lookupId) { await client.query('COMMIT'); return result; }
      const selected = await client.query(
        `SELECT o.* FROM orders o LEFT JOIN payments p ON p.order_id = o.id
         WHERE o.payment->>'gatewayId' = $1 OR p.razorpay_payment_id = $1
         ORDER BY o.date DESC LIMIT 1 FOR UPDATE OF o`, [lookupId]
      );
      if (!selected.rows[0]) { await client.query('COMMIT'); return result; }
      const order = mapOrderToClient(selected.rows[0]);
      if (event.event === 'order.paid' || event.event === 'payment.captured') {
        const amountPaisa = Number(entity.amount);
        const expected = Number.isSafeInteger(order.pricing.totalPaisa) ? order.pricing.totalPaisa : Math.round(Number(order.pricing.totalAmount) * 100);
        if (entity.status !== 'captured' || entity.currency !== 'INR' || amountPaisa !== expected) throw new Error('Razorpay captured amount or currency mismatch');
      }
      const applied = applyPaymentEvent(order, event);
      if (!applied.changed) { await client.query('COMMIT'); return result; }
      await client.query('UPDATE orders SET payment = $1, status = $2, status_history = $3 WHERE id = $4', [JSON.stringify(applied.payment), applied.status, JSON.stringify(applied.statusHistory), order.id]);
      if (event.event === 'payment.captured' || event.event === 'order.paid' || event.event === 'payment.failed') {
        const amount = Number(applied.entity.amount || 0) / 100;
        const status = event.event === 'payment.failed' ? 'FAILED' : 'SUCCESS';
        await client.query(
          `INSERT INTO payments (order_id, razorpay_order_id, razorpay_payment_id, payment_status, payment_method, amount, gateway_response)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (order_id, razorpay_payment_id) WHERE razorpay_payment_id IS NOT NULL DO UPDATE
           SET payment_status = EXCLUDED.payment_status, payment_method = EXCLUDED.payment_method, gateway_response = EXCLUDED.gateway_response`,
          [order.id, applied.entity.order_id || null, applied.entity.id || null, status, applied.entity.method || null, amount,
            JSON.stringify({ event: event.event, status: applied.entity.status || status.toLowerCase(), method: applied.entity.method || null, amountPaisa: Number(applied.entity.amount) || 0 })]
        );
      }
      await client.query('COMMIT');
      if (event.event === 'payment.captured' || event.event === 'order.paid') notifyOrderId = order.id;
      result = { received: true, applied: true };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    if (notifyOrderId) {
      try { require('./utils/mailer').triggerEmailNotification(notifyOrderId, 'payment_verified', {}, 'System (Razorpay)'); } catch {}
    }
    return result;
  },

  updateOrderInvoiceUrl: async (id, path) => {
    const res = await pool.query(
      'UPDATE orders SET invoice_url = $1 WHERE id = $2 RETURNING *',
      [path, id]
    );
    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  updateSwipeInvoice: async (id, swipeInvoiceId, swipeInvoiceUrl) => {
    const res = await pool.query(
      'UPDATE orders SET swipe_invoice_id = $1, swipe_invoice_url = $2 WHERE id = $3 RETURNING *',
      [swipeInvoiceId, swipeInvoiceUrl, id]
    );
    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  updateOrderDetails: async (id, details) => {
    const { 
      customerSnapshot, 
      shippingAddress, 
      items, 
      pricing,
      status,
      trackingNumber,
      trackingUrl,
      invoiceUrl,
      swipeInvoiceId,
      swipeInvoiceUrl
    } = details;
    const res = await pool.query(
      `UPDATE orders 
       SET customer_snapshot = $1, 
           shipping_address = $2, 
           items = $3, 
           pricing = $4,
           status = $5,
           tracking_number = $6,
           tracking_url = $7,
           invoice_url = $8,
           swipe_invoice_id = $9,
           swipe_invoice_url = $10
       WHERE id = $11 RETURNING *`,
      [
        JSON.stringify(customerSnapshot), 
        JSON.stringify(shippingAddress), 
        JSON.stringify(items), 
        JSON.stringify(pricing),
        status,
        trackingNumber || null,
        trackingUrl || null,
        invoiceUrl || null,
        swipeInvoiceId || null,
        swipeInvoiceUrl || null,
        id
      ]
    );
    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  approveDesignItem: async (orderId, itemId, user = "System") => {
    const order = await module.exports.getOrderById(orderId);
    if (!order) return null;

    const item = (order.items || []).find((i, idx) => 
      String(i.id) === String(itemId) || 
      String(i.productId) === String(itemId) || 
      String(idx) === String(itemId)
    );
    if (!item) return null;
    item.designStatus = 'approved';

    const allApproved = order.items.every(i => i.designStatus === 'approved' || i.designStatus === 'not_required');
    let status = order.status;
    let statusHistory = [...order.statusHistory];

    if (allApproved && ['designing', 'artwork_review', 'order_received', 'processing'].includes(order.status)) {
      status = 'approved_for_printing';
      statusHistory.push({
        status: 'approved_for_printing',
        changedAt: new Date().toISOString(),
        changedBy: user,
        note: "All custom designs approved. Order queued for printing."
      });
    }

    const res = await pool.query(
      'UPDATE orders SET items = $1, status = $2, status_history = $3 WHERE id = $4 RETURNING *',
      [JSON.stringify(order.items), status, JSON.stringify(statusHistory), orderId]
    );

    // Trigger transactional email for design approval
    try {
      const { triggerEmailNotification } = require("./utils/mailer");
      triggerEmailNotification(orderId, 'design_approved', {}, user);
    } catch (mailErr) {
      console.error("Failed to trigger email notification in approveDesignItem:", mailErr);
    }

    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  rejectDesignItem: async (orderId, itemId, reason, user = "Mohith (Admin)") => {
    const order = await module.exports.getOrderById(orderId);
    if (!order) return null;

    const item = (order.items || []).find((i, idx) => 
      String(i.id) === String(itemId) || 
      String(i.productId) === String(itemId) || 
      String(idx) === String(itemId)
    );
    if (!item) return null;
    item.designStatus = 'change_requested';

    const productName = item.productName || item.name || 'custom product';
    order.statusHistory.push({
      status: order.status,
      changedAt: new Date().toISOString(),
      changedBy: user,
      note: `Design revision requested for ${productName}. Reason: "${reason}"`
    });

    const res = await pool.query(
      'UPDATE orders SET items = $1, status_history = $2 WHERE id = $3 RETURNING *',
      [JSON.stringify(order.items), JSON.stringify(order.statusHistory), orderId]
    );

    // Trigger transactional email for design revision request
    try {
      const { triggerEmailNotification } = require("./utils/mailer");
      triggerEmailNotification(orderId, 'design_revision', {}, user);
    } catch (mailErr) {
      console.error("Failed to trigger email notification in rejectDesignItem:", mailErr);
    }

    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  getPendingDesigns: async () => {
    const orders = await module.exports.getOrders();
    const list = [];
    orders.forEach(o => {
      (o.items || []).forEach((item, index) => {
        const isPending = item.designStatus === 'pending_approval' || 
                          item.designStatus === 'change_requested' || 
                          (o.status === 'artwork_review' && item.designStatus !== 'approved');
        if (isPending) {
          list.push({
            orderId: o.id,
            date: o.date,
            customerName: o.customerSnapshot?.name || 'Customer',
            customerPhone: o.customerSnapshot?.phone || '',
            customerProfilePic: o.customerSnapshot?.profilePic || '',
            itemId: item.id !== undefined && item.id !== null ? String(item.id) : String(index),
            productId: item.productId || null,
            productName: item.productName || item.name || 'Custom Product',
            variant: item.variant || '',
            quantity: item.quantity || 1,
            options: item.options || {},
            customization: item.customization || null,
            designStatus: item.designStatus || 'pending_approval',
            customSummary: item.customSummary || "",
            designPreviewUrl: item.designPreviewUrl || item.customization?.uploadedImageUrl || "",
            artworkReview: o.artworkReview || []
          });
        }
      });
    });
    return list;
  },

  recordPageView: async (visitorId, page, referrer, ip) => {
    const res = await pool.query(
      'INSERT INTO page_views (visitor_id, page, referrer, ip) VALUES ($1, $2, $3, $4) RETURNING *',
      [visitorId, page, referrer || '', ip || '']
    );
    const row = res.rows[0];
    return row ? {
      id: row.id,
      visitorId: row.visitor_id,
      page: row.page,
      referrer: row.referrer,
      ip: row.ip,
      createdAt: row.created_at
    } : null;
  },

  getProducts: async () => {
    const res = await pool.query('SELECT * FROM products ORDER BY id ASC');
    return res.rows.map(row => {
      let parsedTiers = [];
      try {
        parsedTiers = Array.isArray(row.price_tiers) ? row.price_tiers : (typeof row.price_tiers === 'string' && row.price_tiers ? JSON.parse(row.price_tiers) : []);
      } catch (e) {
        parsedTiers = [];
      }

      let parsedOptions = [];
      try {
        parsedOptions = Array.isArray(row.options) ? row.options : (typeof row.options === 'string' && row.options ? JSON.parse(row.options) : []);
      } catch (e) {
        parsedOptions = [];
      }

      return {
        id: row.id,
        name: row.name,
        slug: row.slug || row.id,
        category: row.category || 'Apparel & Uniforms',
        badge: row.badge || '',
        price: Number(row.price),
        original_price: Number(row.original_price || row.price || 0),
        stock: Number(row.stock),
        variants: row.variants || '',
        status: row.status,
        images: row.images || '',
        moq: Number(row.moq || 1),
        increment: Number(row.increment || 1),
        quantityIncrement: Number(row.increment || 1),
        description: row.description || '',
        specifications: row.specifications || '',
        pricing_rules: row.pricing_rules || '',
        upload_requirements: row.upload_requirements || '',
        customizer_type: row.customizer_type || 'standard-tiers',
        price_tiers: parsedTiers,
        priceTiers: parsedTiers,
        options: parsedOptions,
        track_stock: row.track_stock === true,
        gst_rate: Number(row.gst_rate !== undefined && row.gst_rate !== null ? row.gst_rate : 18)
      };
    });
  },

  addProduct: async (product) => {
    const prods = await module.exports.getProducts();
    const nextNum = prods.length + 1;
    const id = product.id || ("P" + String(nextNum).padStart(3, '0'));
    const priceTiersJson = JSON.stringify(product.price_tiers || product.priceTiers || []);
    const optionsJson = JSON.stringify(product.options || []);
    const parsedTiers = Array.isArray(product.price_tiers) ? product.price_tiers : (Array.isArray(product.priceTiers) ? product.priceTiers : []);

    const numPrice = Number.isFinite(Number(product.price)) ? Number(product.price) : 0;
    const numOrigPrice = Number.isFinite(Number(product.original_price ?? product.originalPrice ?? product.price))
      ? Number(product.original_price ?? product.originalPrice ?? product.price)
      : numPrice;
    const numStock = Number.isFinite(Number(product.stock)) ? Math.round(Number(product.stock)) : 0;
    const rawMoq = product.moq ?? product.minOrderQuantity ?? product.min_order_quantity;
    const numMoq = Number.isFinite(Number(rawMoq)) ? Math.max(1, Math.round(Number(rawMoq))) : 1;
    const rawIncrement = product.increment ?? product.quantityIncrement ?? product.quantity_increment;
    const numIncrement = Number.isFinite(Number(rawIncrement)) ? Math.max(1, Math.round(Number(rawIncrement))) : 1;
    const numGstRate = Number.isFinite(Number(product.gst_rate ?? product.gstRate)) ? Number(product.gst_rate ?? product.gstRate) : 18;

    let pricingRulesJson = product.pricing_rules || '';
    if (!pricingRulesJson || pricingRulesJson.startsWith('[')) {
      pricingRulesJson = JSON.stringify({
        version: 1,
        gstRateBps: Math.round(numGstRate * 100),
        tiers: parsedTiers.map(t => ({ min: Number(t.min) || 1, max: Number(t.max) || 999999, pricePaisa: Math.round(Number(t.price) * 100) }))
      });
    }

    const res = await pool.query(
      `INSERT INTO products (
        id, name, slug, category, badge, price, original_price, stock, status, variants,
        images, moq, increment, description, specifications, pricing_rules, upload_requirements,
        customizer_type, price_tiers, options, track_stock, gst_rate
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19::jsonb, $20::jsonb, $21, $22) RETURNING *`,
      [
        id, 
        product.name,
        product.slug || id,
        product.category || 'Apparel & Uniforms',
        product.badge || '',
        numPrice,
        numOrigPrice,
        numStock,
        product.status || 'Active',
        product.variants || '',
        product.images || '',
        numMoq,
        numIncrement,
        product.description || '',
        product.specifications || '',
        product.pricing_rules || pricingRulesJson,
        product.upload_requirements || '',
        product.customizer_type || product.customizerType || 'standard-tiers',
        priceTiersJson,
        optionsJson,
        product.track_stock === true,
        numGstRate
      ]
    );
    
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      category: row.category,
      badge: row.badge,
      price: Number(row.price),
      original_price: Number(row.original_price),
      stock: Number(row.stock),
      status: row.status,
      variants: row.variants,
      images: row.images,
      moq: Number(row.moq),
      increment: Number(row.increment || 1),
      description: row.description,
      specifications: row.specifications,
      pricing_rules: row.pricing_rules,
      upload_requirements: row.upload_requirements,
      customizer_type: row.customizer_type,
      price_tiers: typeof row.price_tiers === 'string' ? JSON.parse(row.price_tiers || '[]') : (row.price_tiers || []),
      options: typeof row.options === 'string' ? JSON.parse(row.options || '[]') : (row.options || []),
      track_stock: row.track_stock === true
    };
  },

  updateProduct: async (id, updated) => {
    const priceTiersJson = JSON.stringify(updated.price_tiers || updated.priceTiers || []);
    const optionsJson = JSON.stringify(updated.options || []);

    const numPrice = Number.isFinite(Number(updated.price)) ? Number(updated.price) : 0;
    const numOrigPrice = Number.isFinite(Number(updated.original_price ?? updated.originalPrice ?? updated.price))
      ? Number(updated.original_price ?? updated.originalPrice ?? updated.price)
      : numPrice;
    const numStock = Number.isFinite(Number(updated.stock)) ? Math.round(Number(updated.stock)) : 0;
    const rawMoq = updated.moq ?? updated.minOrderQuantity ?? updated.min_order_quantity;
    const numMoq = Number.isFinite(Number(rawMoq)) ? Math.max(1, Math.round(Number(rawMoq))) : 1;
    const rawIncrement = updated.increment ?? updated.quantityIncrement ?? updated.quantity_increment;
    const numIncrement = rawIncrement !== undefined && Number.isFinite(Number(rawIncrement)) ? Math.max(1, Math.round(Number(rawIncrement))) : null;
    const numGstRate = updated.gst_rate !== undefined || updated.gstRate !== undefined
      ? Number(updated.gst_rate ?? updated.gstRate)
      : null;

    const res = await pool.query(
      `UPDATE products SET 
        name = $1, 
        price = $2, 
        stock = $3, 
        status = $4, 
        variants = $5, 
        images = $6, 
        moq = $7, 
        increment = COALESCE($8, increment),
        description = $9, 
        specifications = $10, 
        pricing_rules = $11, 
        upload_requirements = $12, 
        track_stock = COALESCE($13, track_stock),
        category = COALESCE($14, category),
        slug = COALESCE($15, slug),
        badge = COALESCE($16, badge),
        original_price = COALESCE($17, original_price),
        customizer_type = COALESCE($18, customizer_type),
        price_tiers = $19::jsonb,
        options = $20::jsonb,
        gst_rate = COALESCE($21, gst_rate)
      WHERE id = $22 OR slug = $22 RETURNING *`,
      [
        updated.name, 
        numPrice, 
        numStock, 
        updated.status || 'Active', 
        updated.variants || '',
        updated.images || '',
        numMoq,
        numIncrement,
        updated.description || '',
        updated.specifications || '',
        updated.pricing_rules || '',
        updated.upload_requirements || '',
        updated.track_stock === undefined ? null : updated.track_stock === true,
        updated.category || '',
        updated.slug || id,
        updated.badge || '',
        numOrigPrice,
        updated.customizer_type || updated.customizerType || 'standard-tiers',
        priceTiersJson,
        optionsJson,
        numGstRate,
        id
      ]
    );
    
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      category: row.category,
      badge: row.badge,
      price: Number(row.price),
      original_price: Number(row.original_price),
      stock: Number(row.stock),
      status: row.status,
      variants: row.variants,
      images: row.images,
      moq: Number(row.moq),
      description: row.description,
      specifications: row.specifications,
      pricing_rules: row.pricing_rules,
      upload_requirements: row.upload_requirements,
      customizer_type: row.customizer_type,
      price_tiers: typeof row.price_tiers === 'string' ? JSON.parse(row.price_tiers || '[]') : (row.price_tiers || []),
      options: typeof row.options === 'string' ? JSON.parse(row.options || '[]') : (row.options || []),
      track_stock: row.track_stock === true
    };
  },

  deleteProduct: async (id) => {
    const res = await pool.query('DELETE FROM products WHERE id = $1 OR slug = $1', [id]);
    return res.rowCount > 0;
  },

  getAnalyticsSummary: async () => {
    const orders = await module.exports.getOrders();
    
    // Sum only PAID or PARTIAL paid amounts for actual revenue
    const paidOrders = orders.filter(o => o.payment.status === 'paid' || o.payment.status === 'partial');
    const actualRevenue = paidOrders.reduce((sum, o) => sum + Number(o.payment.amountPaid), 0);
    const totalRevenue = actualRevenue;

    const returnRequestsCount = 0;
    const partialPaymentOrders = orders.filter(o => o.payment.status === 'partial').length;
    
    // Active fulfillment stages: everything except dispatched, delivered, returned, cancelled
    const fulfillmentLoad = orders.filter(o => !['dispatched', 'delivered', 'returned', 'cancelled'].includes(o.status)).length;
    const pendingDesignApprovals = orders.reduce((sum, o) => sum + o.items.filter(i => i.designStatus === 'pending_approval').length, 0);

    // Calculate dynamic dates
    const today = new Date().toISOString().split('T')[0];
    const currentMonthStr = new Date().toISOString().slice(0, 7); // "YYYY-MM"
    const currentYearStr = new Date().toISOString().slice(0, 4); // "YYYY"

    // Today metrics
    const ordersToday = orders.filter(o => o.date && o.date.startsWith(today)).length;
    const revenueToday = paidOrders
      .filter(o => o.date && o.date.startsWith(today))
      .reduce((sum, o) => sum + Number(o.payment.amountPaid), 0);

    // This Month metrics
    const ordersThisMonth = orders.filter(o => o.date && o.date.startsWith(currentMonthStr)).length;
    const revenueThisMonth = paidOrders
      .filter(o => o.date && o.date.startsWith(currentMonthStr))
      .reduce((sum, o) => sum + Number(o.payment.amountPaid), 0);

    // This Year metrics
    const revenueThisYear = paidOrders
      .filter(o => o.date && o.date.startsWith(currentYearStr))
      .reduce((sum, o) => sum + Number(o.payment.amountPaid), 0);

    // Average Order Value
    const averageOrderValue = orders.length > 0 ? (totalRevenue / orders.length) : 0;

    // Product/Category Analytics
    const salesMap = {};
    const categoryMap = {};
    for (const o of paidOrders) {
      if (!o.items) continue;
      for (const item of o.items) {
        const name = item.productName || item.name || 'Unknown Product';
        const qty = Number(item.quantity) || 0;
        const rev = (Number(item.price) || item.unitPrice || 0) * qty;
        
        if (!salesMap[name]) {
          salesMap[name] = { product: name, orders: 0, quantity: 0, revenue: 0 };
        }
        salesMap[name].orders += 1;
        salesMap[name].quantity += qty;
        salesMap[name].revenue += rev;

        // Categorize if product category is known
        const category = item.category || "General";
        categoryMap[category] = (categoryMap[category] || 0) + qty;
      }
    }

    const bestsellers = Object.values(salesMap).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
    const bestSellingProduct = bestsellers[0]?.product || "None";

    // Most ordered category
    const sortedCategories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);
    const mostOrderedCategory = sortedCategories[0]?.[0] || "None";

    // Customer Analytics
    const uniqueCustomers = new Set(orders.map(o => o.customerSnapshot?.email).filter(Boolean));
    const customerOrderCounts = {};
    orders.forEach(o => {
      const email = o.customerSnapshot?.email;
      if (email) {
        customerOrderCounts[email] = (customerOrderCounts[email] || 0) + 1;
      }
    });
    const returningEmails = Object.entries(customerOrderCounts).filter(([_, count]) => count > 1);
    const totalUnique = uniqueCustomers.size;
    const returningCustomers = returningEmails.length;
    const newCustomers = totalUnique - returningCustomers;
    const repeatPurchasePercentage = totalUnique > 0 ? ((returningCustomers / totalUnique) * 100) : 0;

    // Funnel Pipeline: 5 stages
    const invoicingCount = orders.filter(o => o.status === 'order_received').length;
    const designReviewCount = orders.filter(o => ['designing', 'artwork_review'].includes(o.status)).length;
    const awaitingPrintCount = orders.filter(o => ['approved_for_printing', 'ready_to_ship'].includes(o.status)).length;
    const inProductionCount = orders.filter(o => ['printing_in_progress', 'packed', 'processing'].includes(o.status)).length;
    const dispatchedCount = orders.filter(o => ['dispatched', 'delivered'].includes(o.status)).length;

    // Dynamic placement and color counting
    const placementMap = {};
    const colorMap = {};
    for (const o of orders) {
      if (!o.items) continue;
      for (const item of o.items) {
        if (item.customization && item.customization.placement) {
          const pl = item.customization.placement;
          placementMap[pl] = (placementMap[pl] || 0) + 1;
        }
        if (item.variant && item.variant.color) {
          const col = item.variant.color;
          colorMap[col] = (colorMap[col] || 0) + 1;
        }
      }
    }
    const placements = Object.entries(placementMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    const colors = Object.entries(colorMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

    // Helpers for calculating sums for arbitrary intervals
    const getStatsForRange = (startDate, endDate) => {
      const filtered = paidOrders.filter(o => {
        if (!o.date) return false;
        const d = new Date(o.date);
        return d >= startDate && d <= endDate;
      });
      const allFilteredOrders = orders.filter(o => {
        if (!o.date) return false;
        const d = new Date(o.date);
        return d >= startDate && d <= endDate;
      });
      const revenue = filtered.reduce((sum, o) => sum + Number(o.payment.amountPaid || 0), 0);
      const orderCount = allFilteredOrders.length;
      return { revenue, orderCount };
    };

    const now = new Date();
    
    // Day comparison: Today vs Yesterday
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
    const endOfYesterday = new Date(startOfToday.getTime() - 1);
    
    const todayStats = getStatsForRange(startOfToday, now);
    const yesterdayStats = getStatsForRange(startOfYesterday, endOfYesterday);
    
    // Week comparison: Last 7 Days vs Previous 7 Days
    const startOfLast7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfPrev7Days = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    
    const last7DaysStats = getStatsForRange(startOfLast7Days, now);
    const prev7DaysStats = getStatsForRange(startOfPrev7Days, startOfLast7Days);
    
    // Month comparison: Last 30 Days vs Previous 30 Days
    const startOfLast30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const startOfPrev30Days = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    
    const last30DaysStats = getStatsForRange(startOfLast30Days, now);
    const prev30DaysStats = getStatsForRange(startOfPrev30Days, startOfLast30Days);

    // Year comparison: Current Year vs Previous Year
    const startOfThisYear = new Date(now.getFullYear(), 0, 1);
    const startOfLastYear = new Date(now.getFullYear() - 1, 0, 1);
    const endOfLastYear = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59);
    
    const thisYearStats = getStatsForRange(startOfThisYear, now);
    const lastYearStats = getStatsForRange(startOfLastYear, endOfLastYear);

    // Growth calculator helper
    const calculateGrowth = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100 * 100) / 100;
    };

    const periodComparisons = {
      day: {
        currentRevenue: todayStats.revenue,
        previousRevenue: yesterdayStats.revenue,
        currentOrders: todayStats.orderCount,
        previousOrders: yesterdayStats.orderCount,
        revenueGrowth: calculateGrowth(todayStats.revenue, yesterdayStats.revenue),
        ordersGrowth: calculateGrowth(todayStats.orderCount, yesterdayStats.orderCount)
      },
      week: {
        currentRevenue: last7DaysStats.revenue,
        previousRevenue: prev7DaysStats.revenue,
        currentOrders: last7DaysStats.orderCount,
        previousOrders: prev7DaysStats.orderCount,
        revenueGrowth: calculateGrowth(last7DaysStats.revenue, prev7DaysStats.revenue),
        ordersGrowth: calculateGrowth(last7DaysStats.orderCount, prev7DaysStats.orderCount)
      },
      month: {
        currentRevenue: last30DaysStats.revenue,
        previousRevenue: prev30DaysStats.revenue,
        currentOrders: last30DaysStats.orderCount,
        previousOrders: prev30DaysStats.orderCount,
        revenueGrowth: calculateGrowth(last30DaysStats.revenue, prev30DaysStats.revenue),
        ordersGrowth: calculateGrowth(last30DaysStats.orderCount, prev30DaysStats.orderCount)
      },
      year: {
        currentRevenue: thisYearStats.revenue,
        previousRevenue: lastYearStats.revenue,
        currentOrders: thisYearStats.orderCount,
        previousOrders: lastYearStats.orderCount,
        revenueGrowth: calculateGrowth(thisYearStats.revenue, lastYearStats.revenue),
        ordersGrowth: calculateGrowth(thisYearStats.orderCount, lastYearStats.orderCount)
      }
    };

    // Generate daily trends map (last 30 days)
    const dailySalesTrendMap = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailySalesTrendMap[dateStr] = { dateStr, label, revenue: 0, orders: 0 };
    }

    // Generate monthly trends map (last 12 months)
    const monthlySalesTrendMap = {};
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = d.toISOString().slice(0, 7); // "YYYY-MM"
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      monthlySalesTrendMap[monthStr] = { monthStr, label, revenue: 0, orders: 0 };
    }

    // Populate daily and monthly maps
    for (const o of orders) {
      if (!o.date) continue;
      const orderDateStr = o.date.split('T')[0];
      const orderMonthStr = o.date.slice(0, 7);

      const isPaidOrPartial = o.payment.status === 'paid' || o.payment.status === 'partial';
      const amountPaid = Number(o.payment.amountPaid || 0);

      if (dailySalesTrendMap[orderDateStr]) {
        dailySalesTrendMap[orderDateStr].orders += 1;
        if (isPaidOrPartial) {
          dailySalesTrendMap[orderDateStr].revenue += amountPaid;
        }
      }

      if (monthlySalesTrendMap[orderMonthStr]) {
        monthlySalesTrendMap[orderMonthStr].orders += 1;
        if (isPaidOrPartial) {
          monthlySalesTrendMap[orderMonthStr].revenue += amountPaid;
        }
      }
    }

    const dailySalesTrend = Object.values(dailySalesTrendMap);
    const monthlySalesTrend = Object.values(monthlySalesTrendMap);

    // Traffic Analytics Queries
    const dailyVisitorsRes = await pool.query("SELECT COUNT(DISTINCT visitor_id) as count FROM page_views WHERE created_at >= CURRENT_DATE");
    const dailyVisitors = Number(dailyVisitorsRes.rows[0]?.count || 0);

    const monthlyVisitorsRes = await pool.query("SELECT COUNT(DISTINCT visitor_id) as count FROM page_views WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)");
    const monthlyVisitors = Number(monthlyVisitorsRes.rows[0]?.count || 0);

    const totalPageViewsRes = await pool.query("SELECT COUNT(*) as count FROM page_views");
    const totalPageViews = Number(totalPageViewsRes.rows[0]?.count || 0);

    const orders30DaysRes = await pool.query("SELECT COUNT(*) as count FROM orders WHERE date >= NOW() - INTERVAL '30 days' AND payment->>'status' != 'pending'");
    const orders30Days = Number(orders30DaysRes.rows[0]?.count || 0);

    const visitors30DaysRes = await pool.query("SELECT COUNT(DISTINCT visitor_id) as count FROM page_views WHERE created_at >= NOW() - INTERVAL '30 days'");
    const visitors30Days = Number(visitors30DaysRes.rows[0]?.count || 0);
    const conversionRate = visitors30Days > 0 ? ((orders30Days / visitors30Days) * 100) : 0;

    const trafficSourcesRes = await pool.query("SELECT referrer, COUNT(DISTINCT visitor_id) as visitors FROM page_views GROUP BY referrer");
    const sourcesMap = { "Direct": 0, "Search Engines": 0, "Social Media": 0, "Referrals": 0 };
    for (const row of trafficSourcesRes.rows) {
      const ref = (row.referrer || '').toLowerCase();
      const count = Number(row.visitors || 0);
      if (!ref || ref === 'direct' || ref.includes('localhost') || ref.includes('customworks.in') || ref.includes('127.0.0.1')) {
        sourcesMap["Direct"] += count;
      } else if (ref.includes('google') || ref.includes('bing') || ref.includes('yahoo') || ref.includes('duckduckgo')) {
        sourcesMap["Search Engines"] += count;
      } else if (ref.includes('instagram') || ref.includes('facebook') || ref.includes('twitter') || ref.includes('t.co') || ref.includes('wa.me') || ref.includes('linkedin') || ref.includes('whatsapp')) {
        sourcesMap["Social Media"] += count;
      } else {
        sourcesMap["Referrals"] += count;
      }
    }
    const trafficSources = Object.entries(sourcesMap).map(([name, value]) => ({ name, value }));

    const dailyTrafficTrendMap = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyTrafficTrendMap[dateStr] = { dateStr, label, visitors: 0, views: 0 };
    }

    const trafficTrendRes = await pool.query(`
      SELECT 
        created_at::date as date,
        COUNT(DISTINCT visitor_id) as visitors,
        COUNT(*) as views
      FROM page_views
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY created_at::date
    `);
    for (const row of trafficTrendRes.rows) {
      if (row.date) {
        const dateStr = new Date(row.date).toISOString().split('T')[0];
        if (dailyTrafficTrendMap[dateStr]) {
          dailyTrafficTrendMap[dateStr].visitors = Number(row.visitors || 0);
          dailyTrafficTrendMap[dateStr].views = Number(row.views || 0);
        }
      }
    }
    const dailyTrafficTrend = Object.values(dailyTrafficTrendMap);

    return {
      summary: {
        ordersToday,
        revenueToday,
        revenueThisMonth,
        revenueThisYear,
        ordersThisMonth,
        averageOrderValue,
        fulfillmentLoad,
        partialPaymentOrders,
        returnRequests: returnRequestsCount,
        totalRevenue,
        totalOrders: orders.length,
        pendingDesignApprovals,
        bestSellingProduct,
        mostOrderedCategory,
        newCustomers,
        returningCustomers,
        repeatPurchasePercentage,
        dailyVisitors,
        monthlyVisitors,
        totalPageViews,
        conversionRate,
        trafficSources,
        operations: {
          invoicing: invoicingCount,
          designReview: designReviewCount,
          awaitingPrint: awaitingPrintCount,
          inProduction: inProductionCount,
          dispatched: dispatchedCount
        }
      },
      revenueHistory: dailySalesTrend.slice(-7).map(d => ({ date: d.label, amount: d.revenue })),
      dailySalesTrend,
      monthlySalesTrend,
      periodComparisons,
      bestsellers,
      dailyTrafficTrend,
      customizations: {
        placements,
        colors
      }
    };
  },

  updateOrderArtworkReview: async (id, artworkReview) => {
    const res = await pool.query(
      'UPDATE orders SET artwork_review = $1 WHERE id = $2 RETURNING *',
      [JSON.stringify(artworkReview), id]
    );
    return res.rows[0] ? mapOrderToClient(res.rows[0]) : null;
  },

  getLeads: async () => {
    const res = await pool.query('SELECT * FROM leads ORDER BY created_at DESC');
    return res.rows.map(row => ({
      id: row.id,
      name: row.name,
      phone: row.phone,
      productRequirement: row.product_requirement,
      quantity: Number(row.quantity),
      additionalNotes: row.additional_notes || "",
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  },

  createLead: async (leadData) => {
    const res = await pool.query(
      'INSERT INTO leads (name, phone, product_requirement, quantity, additional_notes) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [
        leadData.name,
        leadData.phone,
        leadData.productRequirement,
        Number(leadData.quantity) || 1,
        leadData.additionalNotes || ""
      ]
    );
    const row = res.rows[0];
    return row ? {
      id: row.id,
      name: row.name,
      phone: row.phone,
      productRequirement: row.product_requirement,
      quantity: Number(row.quantity),
      additionalNotes: row.additional_notes || "",
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } : null;
  },

  updateLeadStatus: async (id, status) => {
    const res = await pool.query(
      'UPDATE leads SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, id]
    );
    const row = res.rows[0];
    return row ? {
      id: row.id,
      name: row.name,
      phone: row.phone,
      productRequirement: row.product_requirement,
      quantity: Number(row.quantity),
      additionalNotes: row.additional_notes || "",
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } : null;
  },

  deleteLead: async (id) => {
    const res = await pool.query('DELETE FROM leads WHERE id = $1 RETURNING id', [id]);
    return res.rowCount > 0;
  },

  getWhatsappNotifications: async (filter = {}) => {
    let query = 'SELECT * FROM whatsapp_notifications';
    const params = [];
    if (filter.status) {
      params.push(filter.status);
      query += ` WHERE status = $${params.length}`;
    }
    query += ' ORDER BY created_at DESC, sent_at DESC, id DESC';
    const res = await pool.query(query, params);
    return res.rows.map(row => ({
      id: row.id,
      orderId: row.order_id,
      phone: row.phone,
      event: row.event,
      message: row.message,
      adminUser: row.admin_user || 'System',
      sentAt: row.sent_at,
      status: row.status || 'sent',
      recipientEmail: row.recipient_email || '',
      subject: row.subject || '',
      htmlContent: row.html_content || '',
      createdAt: row.created_at || row.sent_at
    }));
  },

  getWhatsappNotificationById: async (id) => {
    const res = await pool.query('SELECT * FROM whatsapp_notifications WHERE id = $1', [id]);
    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      orderId: row.order_id,
      phone: row.phone,
      event: row.event,
      message: row.message,
      adminUser: row.admin_user || 'System',
      sentAt: row.sent_at,
      status: row.status || 'sent',
      recipientEmail: row.recipient_email || '',
      subject: row.subject || '',
      htmlContent: row.html_content || '',
      createdAt: row.created_at || row.sent_at
    };
  },

  updateWhatsappNotification: async (id, updates = {}) => {
    const fields = [];
    const values = [];
    if (updates.message !== undefined) {
      values.push(updates.message);
      fields.push(`message = $${values.length}`);
    }
    if (updates.subject !== undefined) {
      values.push(updates.subject);
      fields.push(`subject = $${values.length}`);
    }
    if (updates.recipientEmail !== undefined) {
      values.push(updates.recipientEmail);
      fields.push(`recipient_email = $${values.length}`);
    }
    if (updates.htmlContent !== undefined) {
      values.push(updates.htmlContent);
      fields.push(`html_content = $${values.length}`);
    }
    if (updates.status !== undefined) {
      values.push(updates.status);
      fields.push(`status = $${values.length}`);
    }
    if (updates.adminUser !== undefined) {
      values.push(updates.adminUser);
      fields.push(`admin_user = $${values.length}`);
    }
    if (updates.sentAt !== undefined) {
      values.push(updates.sentAt);
      fields.push(`sent_at = $${values.length}`);
    }
    if (fields.length === 0) return null;
    values.push(id);
    const query = `UPDATE whatsapp_notifications SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING *`;
    const res = await pool.query(query, values);
    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      orderId: row.order_id,
      phone: row.phone,
      event: row.event,
      message: row.message,
      adminUser: row.admin_user || 'System',
      sentAt: row.sent_at,
      status: row.status || 'sent',
      recipientEmail: row.recipient_email || '',
      subject: row.subject || '',
      htmlContent: row.html_content || '',
      createdAt: row.created_at || row.sent_at
    };
  },

  deleteWhatsappNotification: async (id) => {
    const res = await pool.query('DELETE FROM whatsapp_notifications WHERE id = $1 RETURNING id', [id]);
    return res.rowCount > 0;
  },

  logWhatsappNotification: async (orderId, phone, event, message, adminUser = 'System') => {
    const res = await pool.query(
      'INSERT INTO whatsapp_notifications (order_id, phone, event, message, admin_user, status, sent_at) VALUES ($1, $2, $3, $4, $5, \'sent\', CURRENT_TIMESTAMP) RETURNING *',
      [orderId, phone, event, message, adminUser]
    );
    const row = res.rows[0];
    return row ? {
      id: row.id,
      orderId: row.order_id,
      phone: row.phone,
      event: row.event,
      message: row.message,
      adminUser: row.admin_user || 'System',
      sentAt: row.sent_at,
      status: row.status || 'sent',
      recipientEmail: row.recipient_email || '',
      subject: row.subject || '',
      htmlContent: row.html_content || '',
      createdAt: row.created_at || row.sent_at
    } : null;
  },

  getSettings: async () => {
    const res = await pool.query('SELECT * FROM settings');
    return res.rows.reduce((acc, row) => {
      acc[row.key] = row.value;
      return acc;
    }, {});
  },

  updateSetting: async (key, value) => {
    const res = await pool.query(
      'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value RETURNING *',
      [key, value]
    );
    return res.rows[0];
  },

  // Database-backed Media Asset Management
  saveProductImage: async ({ id, productId, filename, mimeType, buffer, sizeBytes }) => {
    const imageId = id || `img_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const size = sizeBytes || buffer.length;
    const res = await pool.query(
      `INSERT INTO product_images (id, product_id, filename, mime_type, data, size_bytes)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET
         data = EXCLUDED.data,
         filename = EXCLUDED.filename,
         mime_type = EXCLUDED.mime_type,
         size_bytes = EXCLUDED.size_bytes
       RETURNING id, product_id, filename, mime_type, size_bytes, created_at`,
      [imageId, productId || null, filename || imageId, mimeType || 'image/webp', buffer, size]
    );
    return res.rows[0];
  },

  getProductImage: async (key) => {
    if (!key) return null;
    let cleanKey = key.trim().replace(/^\/+/, ''); // strip leading slash
    const withoutApi = cleanKey.replace(/^api\/products\/(images?\/)?/, '');
    const withoutProducts = withoutApi.replace(/^products\//, '');
    const filename = path.basename(cleanKey);

    const res = await pool.query(
      `SELECT id, product_id, filename, mime_type, data, size_bytes, created_at
       FROM product_images
       WHERE id = $1
          OR id = $2
          OR id = $3
          OR id = $4
          OR filename = $5
          OR filename = $6
       ORDER BY CASE WHEN id = $1 THEN 0 ELSE 1 END
       LIMIT 1`,
      [cleanKey, withoutApi, `products/${withoutProducts}`, withoutProducts, filename, path.basename(withoutProducts)]
    );
    return res.rows[0] || null;
  },

  deleteProductImage: async (id) => {
    const res = await pool.query('DELETE FROM product_images WHERE id = $1', [id]);
    return res.rowCount > 0;
  },

  listProductImages: async (productId = null, limit = 100) => {
    let query = 'SELECT id, product_id, filename, mime_type, size_bytes, created_at FROM product_images';
    const params = [];
    if (productId) {
      query += ' WHERE product_id = $1';
      params.push(productId);
    }
    query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1);
    params.push(limit);
    const res = await pool.query(query, params);
    return res.rows;
  },

  // Database-backed Media Storage for client & operator uploads (survives container restarts)
  saveUploadedFile: async ({ id, folder, filename, originalName, mimeType, buffer, sizeBytes }) => {
    const fileId = id || `/uploads/${folder}/${filename}`;
    const size = sizeBytes || buffer.length;
    const res = await pool.query(
      `INSERT INTO uploaded_files (id, folder, filename, original_name, mime_type, data, size_bytes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         data = EXCLUDED.data,
         folder = EXCLUDED.folder,
         filename = EXCLUDED.filename,
         original_name = EXCLUDED.original_name,
         mime_type = EXCLUDED.mime_type,
         size_bytes = EXCLUDED.size_bytes
       RETURNING id, folder, filename, original_name, mime_type, size_bytes, created_at`,
      [fileId, folder, filename, originalName || filename, mimeType || 'application/octet-stream', buffer, size]
    );
    return res.rows[0];
  },

  getUploadedFile: async (folder, filename) => {
    if (!filename) return null;
    const cleanFilename = path.basename(filename);
    const fileId = `/uploads/${folder}/${cleanFilename}`;
    const res = await pool.query(
      `SELECT id, folder, filename, original_name, mime_type, data, size_bytes, created_at
       FROM uploaded_files
       WHERE id = $1 OR (folder = $2 AND filename = $3) OR filename = $3
       LIMIT 1`,
      [fileId, folder, cleanFilename]
    );
    return res.rows[0] || null;
  },

  // Newsletter Subscribers Management
  subscribeNewsletter: async ({ email, source = 'footer', tags = ['all'] }) => {
    const crypto = require('crypto');
    const cleanEmail = String(email || '').trim().toLowerCase();
    
    // Check if subscriber exists
    const existing = await pool.query('SELECT * FROM newsletter_subscribers WHERE email = $1', [cleanEmail]);
    if (existing.rows.length > 0) {
      const subscriber = existing.rows[0];
      if (subscriber.status === 'subscribed') {
        return { subscriber, alreadySubscribed: true };
      }
      // Re-subscribe if previously unsubscribed
      const updateRes = await pool.query(
        `UPDATE newsletter_subscribers 
         SET status = 'subscribed', source = $1, unsubscribed_at = NULL, tags = $2 
         WHERE id = $3 
         RETURNING *`,
        [source || subscriber.source, tags || subscriber.tags, subscriber.id]
      );
      return { subscriber: updateRes.rows[0], resubscribed: true };
    }

    // New subscription
    const unsubscribeToken = crypto.randomBytes(24).toString('hex');
    const insertRes = await pool.query(
      `INSERT INTO newsletter_subscribers (email, source, status, unsubscribe_token, tags) 
       VALUES ($1, $2, 'subscribed', $3, $4) 
       RETURNING *`,
      [cleanEmail, source, unsubscribeToken, tags]
    );
    return { subscriber: insertRes.rows[0], isNew: true };
  },

  unsubscribeNewsletter: async (token) => {
    if (!token) return null;
    const res = await pool.query(
      `UPDATE newsletter_subscribers 
       SET status = 'unsubscribed', unsubscribed_at = CURRENT_TIMESTAMP 
       WHERE unsubscribe_token = $1 
       RETURNING *`,
      [token]
    );
    return res.rows[0] || null;
  },

  getNewsletterSubscribers: async ({ page = 1, limit = 50, search = '', status = 'all' } = {}) => {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (pageNum - 1) * limitNum;

    let whereClauses = [];
    let params = [];

    if (status && status !== 'all') {
      params.push(status);
      whereClauses.push(`status = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim().toLowerCase()}%`);
      whereClauses.push(`LOWER(email) LIKE $${params.length}`);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Total count
    const countRes = await pool.query(`SELECT COUNT(*) AS total FROM newsletter_subscribers ${whereSql}`, params);
    const total = parseInt(countRes.rows[0].total, 10);

    // Subscribers data
    const query = `
      SELECT id, email, source, status, unsubscribe_token, tags, created_at, unsubscribed_at 
      FROM newsletter_subscribers 
      ${whereSql} 
      ORDER BY created_at DESC 
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    const dataRes = await pool.query(query, [...params, limitNum, offset]);

    return {
      subscribers: dataRes.rows.map(r => ({
        id: r.id,
        email: r.email,
        source: r.source,
        status: r.status,
        unsubscribeToken: r.unsubscribe_token,
        tags: r.tags || [],
        createdAt: r.created_at,
        unsubscribedAt: r.unsubscribed_at
      })),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    };
  },

  getNewsletterStats: async () => {
    const res = await pool.query(`
      SELECT 
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status = 'subscribed') AS active,
        COUNT(*) FILTER (WHERE status = 'unsubscribed') AS unsubscribed,
        COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE) AS today
      FROM newsletter_subscribers
    `);
    const row = res.rows[0] || {};
    return {
      total: parseInt(row.total || '0', 10),
      active: parseInt(row.active || '0', 10),
      unsubscribed: parseInt(row.unsubscribed || '0', 10),
      today: parseInt(row.today || '0', 10)
    };
  },

  updateNewsletterSubscriberStatus: async (id, status) => {
    const res = await pool.query(
      `UPDATE newsletter_subscribers 
       SET status = $1, 
           unsubscribed_at = CASE WHEN $1 = 'unsubscribed' THEN CURRENT_TIMESTAMP ELSE NULL END 
       WHERE id = $2 
       RETURNING *`,
      [status, id]
    );
    return res.rows[0] || null;
  },

  deleteNewsletterSubscriber: async (id) => {
    const res = await pool.query('DELETE FROM newsletter_subscribers WHERE id = $1 RETURNING id', [id]);
    return res.rowCount > 0;
  },

  getActiveNewsletterSubscribers: async () => {
    const res = await pool.query(
      "SELECT id, email, unsubscribe_token FROM newsletter_subscribers WHERE status = 'subscribed' ORDER BY created_at ASC"
    );
    return res.rows.map(r => ({
      id: r.id,
      email: r.email,
      unsubscribeToken: r.unsubscribe_token
    }));
  },

  createNewsletterBroadcast: async (data) => {
    const res = await pool.query(
      `INSERT INTO newsletter_broadcasts (subject, headline, body_text, cta_text, cta_url, recipient_count, sent_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        data.subject,
        data.headline || null,
        data.bodyText,
        data.ctaText || null,
        data.ctaUrl || null,
        Number(data.recipientCount) || 0,
        data.sentBy || 'Admin'
      ]
    );
    return res.rows[0];
  },

  getNewsletterBroadcasts: async (limit = 20) => {
    const res = await pool.query(
      'SELECT * FROM newsletter_broadcasts ORDER BY sent_at DESC LIMIT $1',
      [limit]
    );
    return res.rows.map(r => ({
      id: r.id,
      subject: r.subject,
      headline: r.headline,
      bodyText: r.body_text,
      ctaText: r.cta_text,
      ctaUrl: r.cta_url,
      recipientCount: r.recipient_count,
      sentBy: r.sent_by,
      sentAt: r.sent_at
    }));
  }
};
