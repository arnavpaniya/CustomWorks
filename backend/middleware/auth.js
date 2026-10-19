const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  // The API does not rely on Next.js middleware for access control. Ignore
  // internal subrequest headers if a deployment proxy forwards them.
  delete req.headers['x-middleware-subrequest'];
  let token = null;

  // 1. Try to extract from HTTP-only cookie
  if (req.headers.cookie) {
    const cookies = {};
    req.headers.cookie.split(';').forEach(c => {
      const parts = c.split('=');
      if (parts.length === 2) {
        cookies[parts[0].trim()] = parts[1].trim();
      }
    });
    token = cookies['adminToken'];
  }

  // 2. Fallback to Authorization Header
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    const headerToken = req.headers.authorization.split(' ')[1];
    if (headerToken !== 'cookies') {
      token = headerToken;
    }
  }

  if (!token) {
    return res.status(401).json({ error: 'Access Denied: No token provided' });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(503).json({ error: 'Authentication is temporarily unavailable' });
    
    // Explicitly enforce HS256 algorithm to reject 'none' algorithm attacks
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    
    // Ensure the decoded token has admin role permissions
    if (!decoded || !['owner', 'staff', 'read-only', 'admin', 'superadmin'].includes(decoded.role)) {
      return res.status(403).json({ error: 'Access Denied: Insufficient permissions' });
    }

    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Access Denied: Invalid or expired token' });
  }
};
