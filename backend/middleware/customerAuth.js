const jwt = require('jsonwebtoken');
const axios = require('axios');
const { getApps, initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

let googlePublicCertificates = null;
let googleCertificatesExpiresAt = 0;

function getFirebaseAdminAuth() {
  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawServiceAccount) return null;
  const projectId = process.env.FIREBASE_PROJECT_ID || 'customwork-a58e0';
  const app = getApps().find(existing => existing.name === 'customer-token-revocation') || initializeApp({
    credential: cert(JSON.parse(rawServiceAccount)),
    projectId
  }, 'customer-token-revocation');
  return getAuth(app);
}

function validateFirebaseClaims(decoded, projectId) {
  if (!decoded || decoded.aud !== projectId || decoded.iss !== `https://securetoken.google.com/${projectId}` ||
      !Number.isFinite(decoded.exp) || decoded.exp <= Math.floor(Date.now() / 1000) || typeof decoded.email !== 'string' || !decoded.email) {
    throw Object.assign(new Error('Invalid customer token claims'), { code: 'CUSTOMER_TOKEN_INVALID' });
  }
  if (decoded.email_verified !== true) {
    throw Object.assign(new Error('Email verification is required'), { code: 'CUSTOMER_EMAIL_NOT_VERIFIED' });
  }
  if (!Number.isFinite(decoded.auth_time) || decoded.auth_time > Math.floor(Date.now() / 1000) + 60 ||
      typeof decoded.firebase?.sign_in_provider !== 'string' || !decoded.firebase.sign_in_provider) {
    throw Object.assign(new Error('Customer authentication claims are incomplete'), { code: 'CUSTOMER_TOKEN_INVALID' });
  }
  const uid = decoded.user_id || decoded.sub;
  if (typeof uid !== 'string' || !uid) throw Object.assign(new Error('Customer UID is missing'), { code: 'CUSTOMER_TOKEN_INVALID' });
  return { uid, email: decoded.email, name: decoded.name || '', picture: decoded.picture || '', signInProvider: decoded.firebase.sign_in_provider };
}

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
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Customer authentication is required.', code: 'CUSTOMER_AUTH_REQUIRED' });
  }

  try {
    const decodedToken = jwt.decode(token, { complete: true });
    if (!decodedToken || !decodedToken.header || decodedToken.header.alg !== 'RS256') {
      return res.status(401).json({ error: 'Access Denied: Invalid token format' });
    }

    const firebaseProjectId = process.env.FIREBASE_PROJECT_ID || 'customwork-a58e0';
    const adminAuth = getFirebaseAdminAuth();
    let decoded;
    if (adminAuth) {
      decoded = await adminAuth.verifyIdToken(token, true);
    } else {
      const kid = decodedToken.header.kid;
      if (!kid) return res.status(401).json({ error: 'Access Denied: Invalid token format' });
      const certs = await getGooglePublicCertificates();
      const publicCert = certs[kid];
      if (!publicCert) return res.status(401).json({ error: 'Access Denied: Invalid signature key' });
      decoded = jwt.verify(token, publicCert, {
        algorithms: ['RS256'],
        audience: firebaseProjectId,
        issuer: `https://securetoken.google.com/${firebaseProjectId}`
      });
    }

    req.user = validateFirebaseClaims(decoded, firebaseProjectId);

    next();
  } catch (err) {
    if (err.code === 'CUSTOMER_EMAIL_NOT_VERIFIED') {
      return res.status(403).json({ error: 'Verify your email address before using customer account features.', code: err.code });
    }
    return res.status(401).json({ error: 'Access Denied: Invalid or expired customer session' });
  }
};

module.exports.validateFirebaseClaims = validateFirebaseClaims;
