const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const dns = require('dns');
const store = require('../store');
const authMiddleware = require('../middleware/auth');

// Force IPv4-first globally in this module context if possible
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

// Helper to set HTTP-only cookies
function setAuthCookies(res, token, refreshToken) {
  const isProduction = process.env.NODE_ENV === 'production';
  
  res.cookie('adminToken', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 15 * 60 * 1000 // 15 minutes
  });

  if (refreshToken) {
    res.cookie('adminRefreshToken', refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
  }
}

// Helper to clear cookies
function clearAuthCookies(res) {
  const isProduction = process.env.NODE_ENV === 'production';
  res.clearCookie('adminToken', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax'
  });
  res.clearCookie('adminRefreshToken', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax'
  });
}

// GET /api/auth/admin-me (Return user info from active session)
router.get('/admin-me', authMiddleware, (req, res) => {
  res.json({ 
    username: req.admin.username,
    role: req.admin.role,
    profilePic: req.admin.profilePic
  });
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
    if (!admin) {
      // Prevent user enumeration by sending general error
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check email verification status
    if (!admin.is_verified) {
      return res.status(403).json({ error: 'Please verify your email address first.' });
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const secret = process.env.JWT_SECRET || 'super_secret_customworks_key_2026_jwt_token';
    const token = jwt.sign(
      { 
        username: admin.username, 
        role: admin.role || 'admin',
        profilePic: admin.profile_pic || ''
      },
      secret,
      { expiresIn: '15m' } // Short-lived access token
    );

    // Generate secure cryptographically random refresh token
    const refreshToken = crypto.randomBytes(32).toString('hex');
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    // Store hashed refresh token in database
    await store.pool.query('UPDATE admins SET refresh_token = $1 WHERE id = $2', [hashedRefreshToken, admin.id]);

    // Set secure HTTP-only cookies
    setAuthCookies(res, token, refreshToken);

    res.json({ success: true, username: admin.username });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-register
router.post('/admin-register', async (req, res) => {
  try {
    const { username, password, email, role, profilePic } = req.body;
    if (!username || !password || !email || !role) {
      return res.status(400).json({ error: 'Username, password, email, and role are required' });
    }

    if (typeof role !== 'string' || role.trim().length === 0) {
      return res.status(400).json({ error: 'Role must be a valid non-empty string' });
    }
    if (role.length > 50) {
      return res.status(400).json({ error: 'Role must be 50 characters or less' });
    }

    const userResult = await store.pool.query('SELECT id FROM admins WHERE username = $1', [username.trim()]);
    if (userResult.rows.length > 0) {
      return res.status(400).json({ error: 'Username is already taken' });
    }

    const emailResult = await store.pool.query('SELECT id FROM admins WHERE email = $1', [email.trim()]);
    if (emailResult.rows.length > 0) {
      return res.status(400).json({ error: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12); // Hardened bcrypt salt rounds
    
    // Generate secure 6-digit verification token
    const otp = crypto.randomInt(100000, 999999).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours expiry for initial verification

    await store.pool.query(
      'INSERT INTO admins (username, password, email, role, profile_pic, is_verified, verification_token, verification_token_expires) VALUES ($1, $2, $3, $4, $5, FALSE, $6, $7)',
      [username.trim(), hashedPassword, email.trim(), role, profilePic || null, hashedOtp, expires]
    );

    console.log(`[EMAIL VERIFICATION REQUIRED] OTP code for ${username} (${email}): ${otp}`);

    // Send email using nodemailer if SMTP is configured
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      try {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          },
          lookup: (hostname, options, callback) => {
            dns.lookup(hostname, { family: 4 }, callback);
          }
        });

        await transporter.sendMail({
          from: `"CustomWorks Security" <${process.env.SMTP_USER}>`,
          to: email.trim(),
          subject: 'Admin Email Verification Code',
          text: `Hello ${username},\n\nYour 6-digit email verification OTP is: ${otp}\n\nIf you did not register, please ignore this email.`,
          html: `<p>Hello <strong>${username}</strong>,</p><p>Your 6-digit email verification OTP is: <strong style="font-size: 18px; color: #4F46E5; letter-spacing: 2px;">${otp}</strong></p><p>If you did not register, please ignore this email.</p>`
        });
      } catch (emailErr) {
        console.error('Failed to send verification email via SMTP:', emailErr.message);
      }
    }

    res.json({ success: true, message: 'Registration successful. Please verify your email to log in.' });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-verify-email
router.post('/admin-verify-email', async (req, res) => {
  try {
    const { email, token } = req.body;
    if (!email || !token) {
      return res.status(400).json({ error: 'Email and verification code are required' });
    }

    const result = await store.pool.query('SELECT * FROM admins WHERE email = $1', [email.trim()]);
    const admin = result.rows[0];
    if (!admin || !admin.verification_token) {
      return res.status(400).json({ error: 'Invalid verification request' });
    }

    const now = new Date();
    if (admin.verification_token_expires && new Date(admin.verification_token_expires) < now) {
      return res.status(400).json({ error: 'Verification code has expired' });
    }

    const match = await bcrypt.compare(token.trim(), admin.verification_token);
    if (!match) {
      return res.status(400).json({ error: 'Invalid verification code' });
    }

    await store.pool.query(
      'UPDATE admins SET is_verified = TRUE, verification_token = NULL, verification_token_expires = NULL WHERE id = $1',
      [admin.id]
    );

    res.json({ success: true, message: 'Email verified successfully. You can now log in.' });
  } catch (err) {
    console.error('Verification error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-refresh-token (Token Rotation Endpoint)
router.post('/admin-refresh-token', async (req, res) => {
  try {
    let refreshToken = null;
    if (req.headers.cookie) {
      const cookies = {};
      req.headers.cookie.split(';').forEach(c => {
        const parts = c.split('=');
        if (parts.length === 2) {
          cookies[parts[0].trim()] = parts[1].trim();
        }
      });
      refreshToken = cookies['adminRefreshToken'];
    }

    if (!refreshToken) {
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
      clearAuthCookies(res);
      return res.status(401).json({ error: 'Session invalid. Please log in again.' });
    }

    // Rotate tokens
    const secret = process.env.JWT_SECRET || 'super_secret_customworks_key_2026_jwt_token';
    const newAccessToken = jwt.sign(
      { 
        username: matchedAdmin.username, 
        role: matchedAdmin.role || 'admin',
        profilePic: matchedAdmin.profile_pic || ''
      },
      secret,
      { expiresIn: '15m' }
    );

    const newRefreshToken = crypto.randomBytes(32).toString('hex');
    const hashedNewRefreshToken = await bcrypt.hash(newRefreshToken, 10);

    // Save rotated refresh token
    await store.pool.query('UPDATE admins SET refresh_token = $1 WHERE id = $2', [hashedNewRefreshToken, matchedAdmin.id]);

    // Set updated cookies
    setAuthCookies(res, newAccessToken, newRefreshToken);

    res.json({ success: true });
  } catch (err) {
    console.error('Refresh token error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-logout
router.post('/admin-logout', authMiddleware, async (req, res) => {
  try {
    const username = req.admin.username;
    // Clear refresh token in DB
    await store.pool.query('UPDATE admins SET refresh_token = NULL WHERE username = $1', [username]);
    
    // Clear cookies
    clearAuthCookies(res);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-forgot-password
router.post('/admin-forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const result = await store.pool.query('SELECT * FROM admins WHERE email = $1', [email.trim()]);
    const admin = result.rows[0];
    
    // Account Enumeration Mitigation: return success even if email doesn't exist
    if (!admin) {
      return res.json({ message: 'If the email exists, a reset code has been sent.' });
    }

    // Generate secure 6-digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await store.pool.query(
      'UPDATE admins SET reset_token = $1, reset_token_expires = $2 WHERE id = $3',
      [hashedOtp, expires, admin.id]
    );

    console.log(`[PASSWORD RESET CODE] OTP for ${admin.username} (${admin.email}): ${otp}`);

    // Send email using nodemailer if SMTP is configured
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      try {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          },
          lookup: (hostname, options, callback) => {
            dns.lookup(hostname, { family: 4 }, callback);
          }
        });

        await transporter.sendMail({
          from: `"CustomWorks Security" <${process.env.SMTP_USER}>`,
          to: admin.email,
          subject: 'Admin Password Reset Code',
          text: `Hello ${admin.username},\n\nYour 6-digit password reset OTP is: ${otp}\n\nThis code will expire in 15 minutes.`,
          html: `<p>Hello <strong>${admin.username}</strong>,</p><p>Your 6-digit password reset OTP is: <strong style="font-size: 18px; color: #4F46E5; letter-spacing: 2px;">${otp}</strong></p><p>This code will expire in 15 minutes.</p>`
        });
      } catch (emailErr) {
        console.error('Failed to send reset email via SMTP:', emailErr.message);
      }
    }

    res.json({ message: 'If the email exists, a reset code has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-reset-password
router.post('/admin-reset-password', async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;
    if (!email || !token || !newPassword) {
      return res.status(400).json({ error: 'Email, token, and new password are required' });
    }

    const result = await store.pool.query('SELECT * FROM admins WHERE email = $1', [email.trim()]);
    const admin = result.rows[0];
    if (!admin || !admin.reset_token) {
      return res.status(400).json({ error: 'Invalid reset code or email' });
    }

    const now = new Date();
    if (admin.reset_token_expires && new Date(admin.reset_token_expires) < now) {
      return res.status(400).json({ error: 'Reset code has expired' });
    }

    const match = await bcrypt.compare(token.trim(), admin.reset_token);
    if (!match) {
      return res.status(400).json({ error: 'Invalid reset code or email' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update password, clear reset tokens, and revoke all refresh tokens (active sessions)
    await store.pool.query(
      'UPDATE admins SET password = $1, reset_token = NULL, reset_token_expires = NULL, refresh_token = NULL WHERE id = $2',
      [hashedPassword, admin.id]
    );

    res.json({ message: 'Password has been reset successfully' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-change-password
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
