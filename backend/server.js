require('dotenv').config();
const dns = require('dns');
if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { assertSafeNonProductionEnvironment } = require('./security/environmentGuard');

assertSafeNonProductionEnvironment(process.env);

const app = express();
app.disable('x-powered-by');

// Trust reverse proxy (e.g. Render load balancer) for secure cookies and correct IP detection
app.set('trust proxy', 1);

// Structured JSON Logging Helper
function logEvent(level, event, metadata = {}) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    ...metadata
  }));
}

// Global exposure of logging helper for auth and other routes
global.logEvent = logEvent;

// HTTPS enforcement in production
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && !req.secure && req.headers['x-forwarded-proto'] !== 'https') {
    logEvent('info', 'http_redirect_to_https', { url: req.originalUrl, ip: req.ip });
    return res.redirect(301, `https://${req.headers.host}${req.url}`);
  }
  next();
});

// Security Headers via Helmet
app.use(helmet({
  hsts: { maxAge: 63072000, includeSubDomains: true, preload: true },
  frameguard: { action: 'deny' },
  contentSecurityPolicy: false,
}));
app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy-Report-Only', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  next();
});

// CORS Configuration with strict whitelist (No Wildcards when credentials are true)
const whitelist = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'https://customworks.in',
  'https://admin.customworks.in'
];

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
      allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
      credentials: true
    };
    callback(null, corsOptions);
  } else {
    logEvent('warn', 'cors_rejected_origin', { origin, ip: req.ip });
    callback(new Error('Not allowed by CORS'));
  }
}));

app.use(express.json({
  verify: (req, res, buffer) => { req.rawBody = Buffer.from(buffer); }
}));

// Allow cross-origin downloads from whitelisted admin domains
app.use('/uploads', (req, res, next) => {
  const origin = req.header('Origin');
  if (origin && whitelist.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
});
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Enforce Rate Limiters (Sliding Window / Token Bucket equivalent via express-rate-limit)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  handler: (req, res) => {
    logEvent('warn', 'rate_limit_triggered_api', { ip: req.ip, path: req.path });
    res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests (login, verification, registration)
    handler: (req, res) => {
    logEvent('warn', 'rate_limit_triggered_auth', { ip: req.ip, path: req.path });
    res.status(429).json({ error: 'Too many authentication attempts. Please try again in 15 minutes.' });
  }
});

const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit checkout and lead submission to 10 requests
  handler: (req, res) => {
    logEvent('warn', 'rate_limit_triggered_checkout', { ip: req.ip, path: req.path });
    res.status(429).json({ error: 'Checkout request limit reached. Please try again later.' });
  }
});

// Apply Rate Limiters to specific routes
app.use('/api/auth/admin-login', authLimiter);
app.use('/api/auth/admin-register', authLimiter);
app.use('/api/auth/admin-forgot-password', authLimiter);
app.use('/api/auth/admin-reset-password', authLimiter);
app.use('/api/auth/admin-verify-email', authLimiter);

app.use('/api/orders/checkout', checkoutLimiter);
app.use('/api/leads', checkoutLimiter);

app.use('/api/', apiLimiter);

// Routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/orders',    require('./routes/orders'));
app.use('/api/designs',   require('./routes/designs'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/invoices',  require('./routes/invoices'));
app.use('/api/products',  require('./routes/products'));
app.use('/api/leads',     require('./routes/leads'));
app.use('/api/settings',  require('./routes/settings'));

require('./jobs/reconcilePayments').startPaymentReconciliationJob();

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

// Root welcome route
app.get('/', (_, res) => res.json({ 
  message: 'CustomWorks API is up and running! 🚀',
  status: 'active',
  version: '1.0.0'
}));

// Global error handling middleware (sanitizes error stack traces in production)
app.use((err, req, res, next) => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  logEvent('error', 'unhandled_application_error', {
    message: err.message,
    stack: err.stack,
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
app.listen(port, () =>
  logEvent('info', 'server_started', { port, environment: process.env.NODE_ENV || 'development' })
);
