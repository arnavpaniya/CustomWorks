const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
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
    const secret = process.env.JWT_SECRET || 'super_secret_customworks_key_2026_jwt_token';
    
    // Explicitly enforce HS256 algorithm to reject 'none' algorithm attacks
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    
    // Ensure the decoded token has admin role permissions
    const allowedRoles = ['admin', 'super_admin', 'designer', 'fulfillment'];
    if (!decoded || !allowedRoles.includes(decoded.role)) {
      return res.status(403).json({ error: 'Access Denied: Insufficient permissions' });
    }

    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Access Denied: Invalid or expired token' });
  }
};
