const jwt = require('jsonwebtoken');
const axios = require('axios');

let googlePublicCertificates = null;
let googleCertificatesExpiresAt = 0;

async function getGooglePublicCertificates() {
  const now = Date.now();
  if (googlePublicCertificates && now < googleCertificatesExpiresAt) {
    return googlePublicCertificates;
  }

  try {
    const response = await axios.get('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
    googlePublicCertificates = response.data;
    
    const cacheControl = response.headers['cache-control'] || '';
    const match = cacheControl.match(/max-age=(\d+)/);
    const maxAge = match ? parseInt(match[1]) * 1000 : 3600000;
    
    googleCertificatesExpiresAt = now + maxAge;
    return googlePublicCertificates;
  } catch (err) {
    console.error('Failed to fetch Google public certificates:', err.message);
    throw new Error('Certificate authority unreachable');
  }
}

module.exports = async (req, res, next) => {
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
    token = cookies['customerToken'];
  }

  // 2. Fallback to Authorization Header
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Access Denied: No customer session token provided' });
  }

  try {
    const decodedToken = jwt.decode(token, { complete: true });
    if (!decodedToken || !decodedToken.header || !decodedToken.header.kid) {
      return res.status(401).json({ error: 'Access Denied: Invalid token format' });
    }

    const kid = decodedToken.header.kid;
    const certs = await getGooglePublicCertificates();
    const publicCert = certs[kid];

    if (!publicCert) {
      return res.status(401).json({ error: 'Access Denied: Invalid signature key' });
    }

    const firebaseProjectId = process.env.FIREBASE_PROJECT_ID || 'customwork-a58e0';
    const decoded = jwt.verify(token, publicCert, {
      algorithms: ['RS256'],
      audience: firebaseProjectId,
      issuer: `https://securetoken.google.com/${firebaseProjectId}`
    });

    if (!decoded || !decoded.email) {
      return res.status(401).json({ error: 'Access Denied: Unverified email identity' });
    }

    req.user = {
      uid: decoded.user_id || decoded.sub,
      email: decoded.email,
      name: decoded.name || '',
      picture: decoded.picture || ''
    };

    next();
  } catch (err) {
    console.error('Customer Auth Error:', err.message);
    return res.status(401).json({ error: 'Access Denied: Invalid or expired customer session' });
  }
};
