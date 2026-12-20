const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const dns = require('dns');
if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { assertSafeNonProductionEnvironment } = require('./security/environmentGuard');
const { csrfFailure } = require('./security/csrf');

assertSafeNonProductionEnvironment(process.env);

const app = express();
app.disable('x-powered-by');

// Trust reverse proxy hops (defaults to 1 in production for Render / cloud reverse proxies, or explicit TRUST_PROXY_HOPS)
const defaultHops = process.env.NODE_ENV === 'production' ? 1 : 0;
const proxyHops = process.env.TRUST_PROXY_HOPS === undefined ? defaultHops : Number(process.env.TRUST_PROXY_HOPS);
if (!Number.isInteger(proxyHops) || proxyHops < 0) throw new Error('TRUST_PROXY_HOPS must be a non-negative integer');
app.set('trust proxy', proxyHops);

const REDACTED_KEYS = new Set([
  'authorization', 'cookie', 'set-cookie', 'token', 'secret', 'password',
  'signature', 'gateway_response', 'gatewayResponse', 'refreshToken',
  'accesstoken', 'razorpay_signature', 'razorpaysignature'
]);

function redactLogValue(value, key = '') {
  if (REDACTED_KEYS.has(key.toLowerCase())) return '[REDACTED]';
  if (Array.isArray(value)) return value.map(item => redactLogValue(item));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([childKey, childValue]) => [
      childKey,
      redactLogValue(childValue, childKey)
    ]));
  }
  return value;
}

function logEvent(level, event, metadata = {}) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    ...redactLogValue(metadata)
  }));
}

// Global exposure of logging helper for auth and other routes
global.logEvent = logEvent;

// HTTPS enforcement in production
app.use((req, res, next) => {
  const hosts = (process.env.PUBLIC_API_HOST || '').split(',').map(host => host.trim().toLowerCase()).filter(Boolean);
  const requestHost = (req.headers.host || '').toLowerCase().split(':')[0];
  if (process.env.NODE_ENV === 'production' && hosts.length > 0 && !hosts.includes(requestHost)) {
    return res.status(400).json({ error: 'Invalid Host header' });
  }
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  if (process.env.NODE_ENV === 'production' && !isHttps) {
    logEvent('info', 'http_redirect_to_https', { url: req.originalUrl, ip: req.ip });
    return res.redirect(301, `https://${req.headers.host || requestHost}${req.url}`);
  }
  next();
});

// Security Headers via Helmet
app.use(helmet({
  hsts: { maxAge: 63072000, includeSubDomains: true, preload: true },
  frameguard: { action: 'deny' },
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy-Report-Only', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  next();
});

// CORS Configuration with strict whitelist (No Wildcards when credentials are true)
const whitelist = [
  'https://customworks.in',
  'https://www.customworks.in',
  'https://admin.customworks.in',
  'https://customworks-kmr1.onrender.com'
];

if (process.env.NODE_ENV !== 'production') {
  whitelist.push(
    'http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002',
    'http://127.0.0.1:3000', 'http://127.0.0.1:3001', 'http://127.0.0.1:3002'
  );
}

if (process.env.ALLOWED_ORIGINS) {
  process.env.ALLOWED_ORIGINS.split(',').forEach(origin => {
    whitelist.push(origin.trim());
  });
}

app.use(cors((req, callback) => {
  const origin = req.header('Origin');
  let corsOptions;
  
  if (!origin || whitelist.includes(origin)) {
    corsOptions = {
      origin: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type', 'Authorization', 'Cookie', 'X-CSRF-Token',
        'Idempotency-Key', 'idempotency-key'
      ],
      credentials: true
    };
    callback(null, corsOptions);
  } else {
    logEvent('warn', 'cors_rejected_origin', { origin, ip: req.ip });
    callback(null, { origin: false });
  }
}));
app.use((req, res, next) => {
  const origin = req.header('Origin');
  if (origin && !whitelist.includes(origin)) return res.status(403).json({ error: 'Origin is not allowed' });
  next();
});

app.use(express.json({
  limit: process.env.JSON_BODY_LIMIT || '20mb',
  verify: (req, res, buffer) => { req.rawBody = Buffer.from(buffer); }
}));

app.use((req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  // Login and logout endpoints are credential/session termination operations, exempt from CSRF validation
  if (
    req.path === '/api/auth/admin-login' ||
    req.path === '/auth/admin-login' ||
    req.path === '/api/auth/admin-logout' ||
    req.path === '/auth/admin-logout' ||
    req.path === '/api/auth/customer-login' ||
    req.path === '/auth/customer-login'
  ) {
    return next();
  }
  const error = csrfFailure({
    method: req.method, cookieHeader: req.headers.cookie, authorization: req.get('authorization'),
    originHeader: req.get('origin'), refererHeader: req.get('referer'), fetchSite: req.get('sec-fetch-site'),
    csrfHeader: req.get('x-csrf-token'), whitelist, nodeEnv: process.env.NODE_ENV, jwtSecret: process.env.JWT_SECRET
  });
  return error ? res.status(403).json({ error }) : next();
});

// Enforce Rate Limiters (Sliding Window / Token Bucket equivalent via express-rate-limit)
// Unknown and test-like deployment environments must keep production limits.
const isDev = process.env.NODE_ENV === 'development';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDev ? 50000 : 1000,
  skip: () => isDev,
  handler: (req, res) => {
    logEvent('warn', 'rate_limit_triggered_api', { ip: req.ip, path: req.path });
    res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDev ? 1000 : 10,
  skip: (req) => isDev,
  handler: (req, res) => {
    logEvent('warn', 'rate_limit_triggered_auth', { ip: req.ip, path: req.path });
    res.status(429).json({ error: 'Too many authentication attempts. Please try again in 15 minutes.' });
  }
});

const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDev ? 1000 : 30,
  skip: (req) => isDev || req.method === 'GET',
  handler: (req, res) => {
    logEvent('warn', 'rate_limit_triggered_checkout', { ip: req.ip, path: req.path });
    res.status(429).json({ error: 'Checkout request limit reached. Please try again later.' });
  }
});

const analyticsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 50000 : 300,
  skip: (req) => isDev,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => {
    logEvent('warn', 'rate_limit_triggered_analytics', { ip: req.ip, path: req.path });
    res.status(429).json({ error: 'Analytics request limit reached. Please try again later.' });
  }
});

// Apply Rate Limiters to specific routes
app.use('/api/auth/admin-login', authLimiter);

app.use('/api/orders/checkout', checkoutLimiter);
app.use('/api/leads', checkoutLimiter);
app.use('/api/analytics/track', analyticsLimiter);

// Database-backed product media server for direct `/products/*` or `/images/products/*` requests
app.get(['/products/*', '/images/products/*'], async (req, res, next) => {
  try {
    const store = require('./store');
    const image = await store.getProductImage(req.path);
    if (image) {
      res.setHeader('Content-Type', image.mime_type || 'image/webp');
      res.setHeader('Content-Length', image.size_bytes || image.data.length);
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      return res.send(image.data);
    }
  } catch (e) {
    // pass to next
  }
  next();
});

// Database-backed uploaded media server with local disk fallback (replaces static uploads)
app.get('/uploads/:folder/:filename', apiLimiter, async (req, res, next) => {
  try {
    const allowedFolders = ['temp_designs', 'artwork_reviews', 'invoices'];
    const folder = req.params.folder;
    if (!allowedFolders.includes(folder)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const filename = path.basename(req.params.filename);
    const store = require('./store');

    // 1. Database storage (persistent across Render deployments and container restarts)
    try {
      const dbFile = await store.getUploadedFile(folder, filename);
      if (dbFile && dbFile.data) {
        res.setHeader('Content-Type', dbFile.mime_type || 'application/octet-stream');
        res.setHeader('Content-Length', dbFile.size_bytes || dbFile.data.length);
        res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        const disposition = (dbFile.mime_type?.startsWith('image/') || dbFile.mime_type === 'application/pdf') ? 'inline' : 'attachment';
        res.setHeader('Content-Disposition', `${disposition}; filename="${filename}"`);
        return res.send(dbFile.data);
      }
    } catch (dbErr) {
      // fallback to local disk
    }

    // 2. Local disk fallback
    const localPath = path.join(__dirname, 'uploads', folder, filename);
    if (fs.existsSync(localPath)) {
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.sendFile(localPath);
    }

    return res.status(404).send('File not found');
  } catch (err) {
    next(err);
  }
});

app.use('/api/', apiLimiter);
app.use('/api/', (req, res, next) => {
  const isImageRoute = req.path.startsWith('/products/image') || req.path.startsWith('/products/images');
  if (req.path !== '/health' && !isImageRoute) {
    res.setHeader('Cache-Control', 'no-store');
  }
  next();
});

// Routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/orders',    require('./routes/orders'));
app.use('/api/designs',   require('./routes/designs'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/invoices',  require('./routes/invoices'));
app.use('/api/products',  require('./routes/products'));
app.use('/api/leads',     require('./routes/leads'));
app.use('/api/settings',  require('./routes/settings'));
app.use('/api/newsletter',require('./routes/newsletter'));
app.use('/api/pincode',   require('./routes/pincode'));

require('./jobs/reconcilePayments').startPaymentReconciliationJob();

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

// Root welcome route
app.get('/', (_, res) => res.json({ status: 'ok' }));

// Global error handling middleware (sanitizes error stack traces in production)
app.use((err, req, res, next) => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  logEvent('error', 'unhandled_application_error', {
    message: process.env.NODE_ENV === 'production' ? 'request_failed' : err.message,
    path: req.path,
    method: req.method,
    ip: req.ip
  });

  res.status(res.statusCode && res.statusCode !== 200 ? res.statusCode : 500).json({
    error: isProduction ? 'Internal Server Error' : err.message
  });
});

// Start server
const port = process.env.PORT || 4000;
if (process.env.NODE_ENV === 'production' && !process.env.CLOUDINARY_URL && process.env.ALLOW_LOCAL_STORAGE !== 'true') {
  if (process.env.REQUIRE_PRODUCTION_FILE_STORAGE === 'true') {
    throw new Error('Production file storage requires CLOUDINARY_URL or explicit ALLOW_LOCAL_STORAGE=true');
  }
  logEvent('warn', 'local_storage_fallback_warning', {
    message: 'Production file storage falling back to local disk storage because CLOUDINARY_URL is not set'
  });
}
app.listen(port, () =>
  logEvent('info', 'server_started', { port, environment: process.env.NODE_ENV || 'development' })
);
