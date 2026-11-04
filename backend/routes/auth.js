const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const dns = require('dns');
const store = require('../store');
const { requirePermission } = require('../security/permissions');
const authMiddleware = require('../middleware/auth');
const DUMMY_PASSWORD_HASH = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
const REFRESH_TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function createRefreshToken() {
  return `${Date.now().toString(36)}.${crypto.randomBytes(32).toString('hex')}`;
}

function isFreshRefreshToken(token) {
  const issuedAt = Number.parseInt(String(token || '').split('.')[0], 36);
  return Number.isSafeInteger(issuedAt) && issuedAt <= Date.now() + 60_000 && Date.now() - issuedAt <= REFRESH_TOKEN_MAX_AGE_MS;
}

// Force IPv4-first globally in this module context if possible
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

// Helper to set HTTP-only cookies
function cookieConfig(req) {
  const host = (req.hostname || '').toLowerCase();
  const local = host === 'localhost' || host === '127.0.0.1' || host === '::1';
  const secure = process.env.COOKIE_SECURE === 'true' || (!local && process.env.COOKIE_SECURE !== 'false');
  return { secure, accessName: secure ? '__Host-adminToken' : 'adminToken', refreshName: secure ? '__Host-adminRefreshToken' : 'adminRefreshToken' };
}

function setAuthCookies(res, token, refreshToken, req) {
  const { secure, accessName, refreshName } = cookieConfig(req);
  const sameSite = process.env.COOKIE_SAME_SITE || (secure ? 'none' : 'lax');
  
  res.cookie(accessName, token, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    maxAge: 15 * 60 * 1000 // 15 minutes
  });

  if (refreshToken) {
    res.cookie(refreshName, refreshToken, {
      httpOnly: true,
      secure,
      sameSite,
      path: '/',
      maxAge: REFRESH_TOKEN_MAX_AGE_MS
    });
  }
}

function setCsrfCookie(res, req, value) {
  const { secure } = cookieConfig(req);
  const sameSite = process.env.COOKIE_SAME_SITE || (secure ? 'none' : 'lax');
  res.cookie(secure ? '__Host-adminCsrf' : 'adminCsrf', value, {
    httpOnly: false, secure, sameSite, path: '/', maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

// Helper to clear cookies
function clearAuthCookies(res, req) {
  const { secure, accessName, refreshName } = cookieConfig(req);
  const sameSite = process.env.COOKIE_SAME_SITE || (secure ? 'none' : 'lax');
  res.clearCookie(accessName, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/'
  });
  res.clearCookie(refreshName, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/'
  });
}

function clearCsrfCookie(res, req) {
  const { secure } = cookieConfig(req);
  const sameSite = process.env.COOKIE_SAME_SITE || (secure ? 'none' : 'lax');
  res.clearCookie(secure ? '__Host-adminCsrf' : 'adminCsrf', {
    httpOnly: false,
    secure,
    sameSite,
    path: '/'
  });
}

// GET /api/auth/admin-me (Return user info from active session)
router.get('/admin-me', authMiddleware, requirePermission('admins:read'), (req, res) => {
  const cookieName = cookieConfig(req).secure ? '__Host-adminCsrf' : 'adminCsrf';
  const csrfToken = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) || '';
  res.json({ 
    username: req.admin.username,
    role: req.admin.role,
    profilePic: req.admin.profilePic,
    csrfToken
  });
});

// The CSRF token is intentionally readable by the admin app. It is not an
// authentication credential; it must match the same-origin cookie on writes.
router.get('/admin-csrf', (req, res) => {
  const cookieName = cookieConfig(req).secure ? '__Host-adminCsrf' : 'adminCsrf';
  const csrfToken = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) || '';
  if (!csrfToken) return res.status(401).json({ error: 'No active admin session' });
  res.setHeader('Cache-Control', 'no-store');
  res.json({ csrfToken });
});

// POST /api/auth/admin-login
router.post('/admin-login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const result = await store.pool.query('SELECT * FROM admins WHERE username = $1', [username.trim()]);
    const admin = result.rows[0];
    const match = await bcrypt.compare(password, admin?.password || DUMMY_PASSWORD_HASH);
    if (!admin || !match || !admin.is_verified || admin.is_active === false || (admin.locked_until && new Date(admin.locked_until) > new Date())) {
      if (admin && admin.is_active !== false && (!admin.locked_until || new Date(admin.locked_until) <= new Date())) {
        const failures = Number(admin.failed_attempts || 0) + 1;
        const delaySeconds = failures >= 5 ? Math.min(3600, 30 * (2 ** Math.min(failures - 5, 7))) : 0;
        await store.pool.query(
          'UPDATE admins SET failed_attempts = $1, locked_until = CASE WHEN $2 > 0 THEN CURRENT_TIMESTAMP + ($2 * INTERVAL \'1 second\') ELSE locked_until END WHERE id = $3',
          [failures, delaySeconds, admin.id]
        );
      }
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await store.pool.query('UPDATE admins SET last_login = CURRENT_TIMESTAMP, failed_attempts = 0, locked_until = NULL WHERE id = $1', [admin.id]);

    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(503).json({ error: 'Authentication is temporarily unavailable' });
    const token = jwt.sign(
      { 
        username: admin.username, 
        role: admin.role || 'admin',
        profilePic: admin.profile_pic || ''
      },
      secret,
      { expiresIn: '15m' }
    );

    // Generate secure cryptographically random refresh token
    const refreshToken = createRefreshToken();
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    // Store hashed refresh token in database
    await store.pool.query('UPDATE admins SET refresh_token = $1 WHERE id = $2', [hashedRefreshToken, admin.id]);

    // Set secure HTTP-only cookies
    setAuthCookies(res, token, refreshToken, req);
    const csrfToken = crypto.randomBytes(32).toString('hex');
    setCsrfCookie(res, req, csrfToken);

    res.json({ success: true, username: admin.username, csrfToken });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-refresh-token (Token Rotation Endpoint)
router.post('/admin-refresh-token', async (req, res) => {
  try {
    let refreshToken = null;
    const cookies = {};
    if (req.headers.cookie) {
      req.headers.cookie.split(';').forEach(c => {
        const parts = c.split('=');
        if (parts.length === 2) {
          cookies[parts[0].trim()] = parts[1].trim();
        }
      });
      refreshToken = cookies['__Host-adminRefreshToken'] || cookies.adminRefreshToken;
    }

    if (!refreshToken) {
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
    if (!isFreshRefreshToken(refreshToken)) {
      clearAuthCookies(res, req);
      clearCsrfCookie(res, req);
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }

    // Retrieve admin associated with this refresh token
    // Since refresh token is hashed in DB, we look it up or retrieve active sessions.
    // For lookup, we fetch all admins and perform comparisons, or use a query. 
    // Since table is tiny (<10 rows), we can fetch and compare, or index.
    const result = await store.pool.query('SELECT * FROM admins WHERE refresh_token IS NOT NULL');
    let matchedAdmin = null;

    for (const row of result.rows) {
      const match = await bcrypt.compare(refreshToken, row.refresh_token);
      if (match) {
        matchedAdmin = row;
        break;
      }
    }

    // Token Reuse Detection: If not matched, clear refresh token for security
    if (!matchedAdmin) {
      clearAuthCookies(res, req);
      clearCsrfCookie(res, req);
      return res.status(401).json({ error: 'Session invalid. Please log in again.' });
    }
    if (!matchedAdmin.is_verified || matchedAdmin.is_active === false) {
      await store.pool.query('UPDATE admins SET refresh_token = NULL WHERE id = $1', [matchedAdmin.id]);
      clearAuthCookies(res, req);
      clearCsrfCookie(res, req);
      return res.status(401).json({ error: 'This administrator account is disabled.' });
    }

    // Rotate tokens
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(503).json({ error: 'Authentication is temporarily unavailable' });
    const newAccessToken = jwt.sign(
      { 
        username: matchedAdmin.username, 
        role: matchedAdmin.role || 'admin',
        profilePic: matchedAdmin.profile_pic || ''
      },
      secret,
      { expiresIn: '15m' }
    );

    const newRefreshToken = createRefreshToken();
    const hashedNewRefreshToken = await bcrypt.hash(newRefreshToken, 10);

    // Save rotated refresh token
    await store.pool.query('UPDATE admins SET refresh_token = $1 WHERE id = $2', [hashedNewRefreshToken, matchedAdmin.id]);

    // Set updated cookies
    setAuthCookies(res, newAccessToken, newRefreshToken, req);
    const csrfToken = cookies['__Host-adminCsrf'] || cookies.adminCsrf;
    if (csrfToken) setCsrfCookie(res, req, csrfToken);

    res.json({ success: true, csrfToken: csrfToken || '' });
  } catch (err) {
    console.error('Refresh token error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-logout
router.post('/admin-logout', async (req, res) => {
  try {
    let username = null;
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.slice('Bearer '.length).trim();
    }
    if (!token && req.headers.cookie) {
      const cookies = {};
      req.headers.cookie.split(';').forEach(c => {
        const parts = c.split('=');
        if (parts.length >= 2) cookies[parts[0].trim()] = parts.slice(1).join('=').trim();
      });
      token = cookies['__Host-adminToken'] || cookies.adminToken;
    }
    if (token) {
      try {
        const secret = process.env.JWT_SECRET;
        if (secret) {
          const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
          if (decoded && decoded.username) username = decoded.username;
        }
      } catch {
        // Token might already be expired, proceed with logout cleanup
      }
    }

    if (username) {
      await store.pool.query('UPDATE admins SET refresh_token = NULL WHERE username = $1', [username]);
    } else if (req.headers.cookie) {
      const cookies = Object.fromEntries(req.headers.cookie.split(';').map(part => part.trim().split(/=(.*)/s).slice(0, 2)));
      const refreshToken = cookies['__Host-adminRefreshToken'] || cookies.adminRefreshToken;
      if (refreshToken) {
        const admins = await store.pool.query('SELECT id, refresh_token FROM admins WHERE refresh_token IS NOT NULL');
        for (const admin of admins.rows) {
          if (await bcrypt.compare(refreshToken, admin.refresh_token)) {
            await store.pool.query('UPDATE admins SET refresh_token = NULL WHERE id = $1', [admin.id]);
            break;
          }
        }
      }
    }

    // Always clear cookies
    clearAuthCookies(res, req);
    clearCsrfCookie(res, req);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.post('/admin-change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    const username = req.admin.username;
    const result = await store.pool.query('SELECT * FROM admins WHERE username = $1', [username]);
    const admin = result.rows[0];
    if (!admin) {
      return res.status(404).json({ error: 'Administrator not found' });
    }

    const match = await bcrypt.compare(currentPassword, admin.password);
    if (!match) {
      return res.status(400).json({ error: 'Incorrect current password' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update password and invalidate all sessions
    await store.pool.query(
      'UPDATE admins SET password = $1, refresh_token = NULL WHERE id = $2',
      [hashedPassword, admin.id]
    );

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
