const jwt = require('jsonwebtoken');
const { getCanonicalRole, ROLE_PERMISSIONS } = require('../security/permissions');

function devBypassEnabled() {
  // Never infer a local development environment from NODE_ENV being unset.
  // Deployments with a missing NODE_ENV must fail closed like production.
  return process.env.NODE_ENV !== 'production' && process.env.DEV_BYPASS_AUTH === 'true';
}

module.exports = (req, res, next) => {
  // The API does not rely on Next.js middleware for access control. Ignore
  // internal subrequest headers if a deployment proxy forwards them.
  delete req.headers['x-middleware-subrequest'];
  const candidates = [];

  // 1. Try to extract from Authorization Header first (Bearer token takes precedence)
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    const bearer = req.headers.authorization.slice('Bearer '.length).trim();
    if (bearer) candidates.push(bearer);
  }

  // 2. Try to extract from HTTP-only cookie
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

  if (candidates.length === 0) {
    if (devBypassEnabled()) {
      req.admin = { id: 6, username: 'Dev Admin', email: 'dev-admin@example.local', role: 'owner' };
      return next();
    }
    return res.status(401).json({ error: 'Access Denied: No token provided' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(503).json({ error: 'Authentication is temporarily unavailable' });

  let decoded = null;
  for (const token of candidates) {
    try {
      const result = jwt.verify(token, secret, { algorithms: ['HS256'], maxAge: '15m' });
      if (result && typeof result === 'object') {
        decoded = result;
        break;
      }
    } catch {
      // Continue to next candidate token
    }
  }

  if (!decoded) {
    if (devBypassEnabled()) {
      req.admin = { id: 6, username: 'Dev Admin', email: 'dev-admin@example.local', role: 'owner' };
      return next();
    }
    return res.status(401).json({ error: 'Access Denied: Invalid or expired token' });
  }

  // Ensure the decoded token has valid admin role permissions
  if (typeof decoded.role !== 'string' || !decoded.role.trim()) {
    return res.status(403).json({ error: 'Access Denied: Insufficient permissions' });
  }
  const rawRole = decoded.role.trim().toLowerCase();
  const canonicalRole = getCanonicalRole(rawRole);
  if (!ROLE_PERMISSIONS[canonicalRole]) {
    return res.status(403).json({ error: 'Access Denied: Insufficient permissions' });
  }

  req.admin = { ...decoded, role: decoded.role || canonicalRole, canonicalRole };
  next();
};
