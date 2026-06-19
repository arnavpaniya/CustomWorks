const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const store = require('../store');
const authMiddleware = require('../middleware/auth');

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
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const secret = process.env.JWT_SECRET || 'super_secret_customworks_key_2026_jwt_token';
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

    const token = jwt.sign(
      { username: admin.username, role: 'admin' },
      secret,
      { expiresIn }
    );

    res.json({ token, username: admin.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/admin-register
router.post('/admin-register', async (req, res) => {
  try {
    const { username, password, email, registrationKey } = req.body;
    if (!username || !password || !email || !registrationKey) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const expectedKey = process.env.ADMIN_REGISTRATION_KEY || 'customworks_admin_secret_key_2026';
    if (registrationKey !== expectedKey) {
      return res.status(403).json({ error: 'Invalid registration key' });
    }

    const userResult = await store.pool.query('SELECT id FROM admins WHERE username = $1', [username.trim()]);
    if (userResult.rows.length > 0) {
      return res.status(400).json({ error: 'Username is already taken' });
    }

    const emailResult = await store.pool.query('SELECT id FROM admins WHERE email = $1', [email.trim()]);
    if (emailResult.rows.length > 0) {
      return res.status(400).json({ error: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await store.pool.query(
      'INSERT INTO admins (username, password, email) VALUES ($1, $2, $3)',
      [username.trim(), hashedPassword, email.trim()]
    );

    res.json({ success: true, message: 'Administrator registered successfully' });
  } catch (err) {
    console.error(err);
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
    if (!admin) {
      // Prevent account enumeration by returning general success message anyway
      return res.json({ message: 'If the email exists, a reset code has been sent.' });
    }

    // Generate 6-digit OTP code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await store.pool.query(
      'UPDATE admins SET reset_token = $1, reset_token_expires = $2 WHERE id = $3',
      [otp, expires, admin.id]
    );

    console.log(`[ADMIN PASSWORD RESET] OTP for ${admin.username} (${admin.email}): ${otp}`);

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
          }
        });

        await transporter.sendMail({
          from: `"CustomWorks Security" <${process.env.SMTP_USER}>`,
          to: admin.email,
          subject: 'Admin Password Reset Code',
          text: `Hello ${admin.username},\n\nYour 6-digit password reset OTP is: ${otp}\n\nThis code will expire in 15 minutes.\n\nIf you did not request this, please ignore this email.`,
          html: `<p>Hello <strong>${admin.username}</strong>,</p><p>Your 6-digit password reset OTP is: <strong style="font-size: 18px; color: #4F46E5; letter-spacing: 2px;">${otp}</strong></p><p>This code will expire in 15 minutes.</p><p>If you did not request this, please ignore this email.</p>`
        });
        console.log(`Reset email sent to ${admin.email}`);
      } catch (emailErr) {
        console.error('Failed to send reset email via SMTP:', emailErr);
      }
    }

    res.json({ message: 'If the email exists, a reset code has been sent.', devToken: process.env.NODE_ENV !== 'production' ? otp : undefined });
  } catch (err) {
    console.error(err);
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
    if (!admin || admin.reset_token !== token.trim()) {
      return res.status(400).json({ error: 'Invalid reset code or email' });
    }

    const now = new Date();
    if (admin.reset_token_expires && new Date(admin.reset_token_expires) < now) {
      return res.status(400).json({ error: 'Reset code has expired' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await store.pool.query(
      'UPDATE admins SET password = $1, reset_token = NULL, reset_token_expires = NULL WHERE id = $2',
      [hashedPassword, admin.id]
    );

    res.json({ message: 'Password has been reset successfully' });
  } catch (err) {
    console.error(err);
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

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await store.pool.query('UPDATE admins SET password = $1 WHERE id = $2', [hashedPassword, admin.id]);

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
