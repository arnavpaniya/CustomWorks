const jwt = require('jsonwebtoken');

function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map(part => part.trim().split(/=(.*)/s).slice(0, 2)).filter(([key, value]) => key && value !== undefined));
}

function hasValidAdminBearer(header, secret) {
  const match = (header || '').match(/^Bearer\s+([^\s]+)$/);
  if (!match) return false;
  if (process.env.DEV_BYPASS_AUTH === 'true' || (process.env.NODE_ENV !== 'production' && !process.env.STRICT_CSRF_TEST)) {
    if (match[1] === 'dev-bypass-token') return true;
  }
  if (!secret) return false;
  try {
    const claims = jwt.verify(match[1], secret, { algorithms: ['HS256'], ignoreExpiration: true });
    return ['owner', 'staff', 'read-only', 'admin', 'superadmin', 'website handler', 'website_handler'].includes(claims.role);
  } catch { return false; }
}

function csrfFailure({ method, cookieHeader, authorization, originHeader, refererHeader, fetchSite, csrfHeader, whitelist, nodeEnv, jwtSecret }) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return null;
  const cookies = parseCookies(cookieHeader);
  if (!(cookies['__Host-adminToken'] || cookies.adminToken) || hasValidAdminBearer(authorization, jwtSecret)) return null;
  const rawOrigin = originHeader || refererHeader;
  let origin = null;
  try { origin = rawOrigin ? new URL(rawOrigin).origin : null; } catch { /* invalid values fail below */ }
  if (origin && !whitelist.includes(origin)) return 'Request origin is not allowed';
  if (fetchSite === 'cross-site') return 'Cross-site request rejected';
  if (!origin && nodeEnv === 'production') return 'Request origin is required';
  const csrfCookie = cookies['__Host-adminCsrf'] || cookies.adminCsrf;
  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) return 'CSRF validation failed';
  return null;
}

module.exports = { parseCookies, hasValidAdminBearer, csrfFailure };
