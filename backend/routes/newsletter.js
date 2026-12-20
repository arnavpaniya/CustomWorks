const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');
const { requirePermission } = require('../security/permissions');
const rateLimit = require('express-rate-limit');
const { 
  sendNewsletterWelcomeEmail, 
  sendNewsletterTestEmail, 
  sendNewsletterBroadcastEmail 
} = require('../utils/mailer');

const isDev = process.env.NODE_ENV !== 'production';

// Rate limiter for newsletter subscription submissions: 8 per 10 minutes per IP
const subscribeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: isDev ? 1000 : 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many subscription attempts. Please try again in a few minutes.' }
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

// ==========================================
// 1. PUBLIC ROUTES
// ==========================================

// POST /api/newsletter/subscribe
router.post('/subscribe', subscribeLimiter, async (req, res) => {
  try {
    const { email, source, tags, _website } = req.body;

    // Honeypot anti-spam check
    if (typeof _website === 'string' && _website.trim()) {
      return res.status(200).json({
        success: true,
        message: "You're all set! Welcome to the print loop."
      });
    }

    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanEmail) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (cleanEmail.length > 254 || !EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address format.' });
    }

    const cleanSource = String(source || 'footer').slice(0, 50);
    const subscriberTags = Array.isArray(tags) ? tags.map(t => String(t).slice(0, 30)) : ['all'];

    const result = await store.subscribeNewsletter({
      email: cleanEmail,
      source: cleanSource,
      tags: subscriberTags
    });

    if (result.alreadySubscribed) {
      return res.status(200).json({
        success: true,
        message: "You're already in our print loop! Look out for our upcoming issue.",
        status: 'already_subscribed'
      });
    }

    // Trigger welcome email in background (non-blocking)
    if (result.subscriber && result.subscriber.unsubscribe_token) {
      sendNewsletterWelcomeEmail(cleanEmail, result.subscriber.unsubscribe_token).catch(err => {
        console.warn('Newsletter welcome dispatch failed:', err.message);
      });
    }

    return res.status(201).json({
      success: true,
      message: "You're on the list! Welcome code CWFIRST10 is on its way to your inbox.",
      status: 'subscribed'
    });
  } catch (err) {
    console.error('Newsletter subscribe error:', err);
    res.status(500).json({ error: 'Failed to process subscription. Please try again.' });
  }
});

// GET /api/newsletter/unsubscribe?token=...
router.get('/unsubscribe', async (req, res) => {
  try {
    const token = String(req.query.token || '').trim();
    if (!token) {
      return res.status(400).send(`
        <html>
          <body style="font-family: sans-serif; text-align: center; padding: 50px; background: #FAF8F5;">
            <h2>Invalid Unsubscribe Link</h2>
            <p>No token was provided in this request.</p>
          </body>
        </html>
      `);
    }

    const subscriber = await store.unsubscribeNewsletter(token);
    if (!subscriber) {
      return res.status(404).send(`
        <html>
          <body style="font-family: sans-serif; text-align: center; padding: 50px; background: #FAF8F5;">
            <h2>Subscription Not Found</h2>
            <p>This unsubscribe link is invalid or has already been used.</p>
          </body>
        </html>
      `);
    }

    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Unsubscribed — CustomWorks</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #F5F0E6; color: #171715; margin: 0; padding: 40px 20px; display: flex; align-items: center; justify-content: center; min-height: 80vh; }
            .card { background: #fff; max-width: 460px; width: 100%; padding: 40px 32px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.06); text-align: center; border: 1px solid #E5DFD3; }
            h1 { font-size: 22px; font-weight: 800; margin-top: 0; margin-bottom: 12px; }
            p { font-size: 14px; line-height: 1.6; color: #5A606E; margin-bottom: 24px; }
            .btn { display: inline-block; background: #171715; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 9999px; font-weight: 700; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>You&apos;ve Been Unsubscribed</h1>
            <p><strong>${subscriber.email}</strong> will no longer receive monthly newsletter drops or marketing emails from CustomWorks.</p>
            <a class="btn" href="https://customworks.in">Return to CustomWorks Store</a>
          </div>
        </body>
      </html>
    `);
  } catch (err) {
    console.error('Newsletter unsubscribe error:', err);
    res.status(500).send('An error occurred while processing your unsubscribe request.');
  }
});

// ==========================================
// 2. ADMIN SECURE ROUTES
// ==========================================

// GET /api/newsletter/stats
router.get('/stats', authMiddleware, requirePermission('newsletter:read'), async (req, res) => {
  try {
    const stats = await store.getNewsletterStats();
    res.json(stats);
  } catch (err) {
    console.error('Newsletter stats error:', err);
    res.status(500).json({ error: 'Failed to retrieve newsletter statistics' });
  }
});

// GET /api/newsletter/subscribers
router.get('/subscribers', authMiddleware, requirePermission('newsletter:read'), async (req, res) => {
  try {
    const { page, limit, search, status } = req.query;
    const data = await store.getNewsletterSubscribers({ page, limit, search, status });
    res.json(data);
  } catch (err) {
    console.error('Newsletter subscribers list error:', err);
    res.status(500).json({ error: 'Failed to retrieve subscriber list' });
  }
});

// PATCH /api/newsletter/subscribers/:id/status
router.patch('/subscribers/:id/status', authMiddleware, requirePermission('newsletter:write'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['subscribed', 'unsubscribed'].includes(status)) {
      return res.status(400).json({ error: 'Valid status ("subscribed" or "unsubscribed") is required.' });
    }

    const updated = await store.updateNewsletterSubscriberStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Subscriber not found' });
    }

    res.json({ success: true, subscriber: updated });
  } catch (err) {
    console.error('Newsletter update error:', err);
    res.status(500).json({ error: 'Failed to update subscriber status' });
  }
});

// DELETE /api/newsletter/subscribers/:id
router.delete('/subscribers/:id', authMiddleware, requirePermission('newsletter:write'), async (req, res) => {
  try {
    const success = await store.deleteNewsletterSubscriber(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Subscriber not found' });
    }
    res.json({ success: true, message: 'Subscriber deleted successfully', id: req.params.id });
  } catch (err) {
    console.error('Newsletter delete error:', err);
    res.status(500).json({ error: 'Failed to delete subscriber' });
  }
});

// GET /api/newsletter/export (CSV Download)
router.get('/export', authMiddleware, requirePermission('newsletter:read'), async (req, res) => {
  try {
    const { status } = req.query;
    // Fetch all matching subscribers (up to 10,000)
    const data = await store.getNewsletterSubscribers({ page: 1, limit: 10000, status: status || 'all' });
    
    // Construct CSV
    const rows = [
      ['ID', 'Email', 'Status', 'Source', 'Subscribed At', 'Unsubscribed At']
    ];

    data.subscribers.forEach(s => {
      rows.push([
        s.id,
        `"${s.email.replace(/"/g, '""')}"`,
        s.status,
        s.source,
        s.createdAt ? new Date(s.createdAt).toISOString() : '',
        s.unsubscribedAt ? new Date(s.unsubscribedAt).toISOString() : ''
      ]);
    });

    const csvContent = rows.map(r => r.join(',')).join('\n');
    const timestamp = new Date().toISOString().split('T')[0];

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="customworks-subscribers-${timestamp}.csv"`);
    res.send(csvContent);
  } catch (err) {
    console.error('Newsletter CSV export error:', err);
    res.status(500).json({ error: 'Failed to export subscriber CSV' });
  }
});

// ==========================================
// 3. BROADCAST CAMPAIGN DISPATCH ROUTES
// ==========================================

// GET /api/newsletter/broadcasts (History of past sent broadcasts)
router.get('/broadcasts', authMiddleware, requirePermission('newsletter:read'), async (req, res) => {
  try {
    const broadcasts = await store.getNewsletterBroadcasts(30);
    res.json({ broadcasts });
  } catch (err) {
    console.error('Fetch broadcasts error:', err);
    res.status(500).json({ error: 'Failed to retrieve broadcast history' });
  }
});

// POST /api/newsletter/broadcast/test (Send a preview to admin's inbox)
router.post('/broadcast/test', authMiddleware, requirePermission('newsletter:write'), async (req, res) => {
  try {
    const { testEmail, subject, headline, bodyText, ctaText, ctaUrl } = req.body;

    const cleanEmail = String(testEmail || '').trim().toLowerCase();
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid test recipient email address.' });
    }
    if (!subject || !String(subject).trim()) {
      return res.status(400).json({ error: 'Subject line is required.' });
    }
    if (!bodyText || !String(bodyText).trim()) {
      return res.status(400).json({ error: 'Email content body is required.' });
    }

    await sendNewsletterTestEmail({
      testEmail: cleanEmail,
      subject: String(subject).trim(),
      headline: headline ? String(headline).trim() : null,
      bodyText: String(bodyText).trim(),
      ctaText: ctaText ? String(ctaText).trim() : null,
      ctaUrl: ctaUrl ? String(ctaUrl).trim() : null
    });

    res.json({
      success: true,
      message: `Test preview email successfully sent to ${cleanEmail}`
    });
  } catch (err) {
    console.error('Newsletter test broadcast error:', err);
    res.status(500).json({ error: err.message || 'Failed to dispatch test email preview' });
  }
});

// POST /api/newsletter/broadcast/send (Send to all active subscribers)
router.post('/broadcast/send', authMiddleware, requirePermission('newsletter:write'), async (req, res) => {
  try {
    const { subject, headline, bodyText, ctaText, ctaUrl } = req.body;

    if (!subject || !String(subject).trim()) {
      return res.status(400).json({ error: 'Subject line is required.' });
    }
    if (!bodyText || !String(bodyText).trim()) {
      return res.status(400).json({ error: 'Email body text is required.' });
    }

    const cleanSubject = String(subject).trim();
    const cleanHeadline = headline ? String(headline).trim() : cleanSubject;
    const cleanBodyText = String(bodyText).trim();
    const cleanCtaText = ctaText ? String(ctaText).trim() : null;
    const cleanCtaUrl = ctaUrl ? String(ctaUrl).trim() : null;

    // Fetch active subscribers
    const activeSubscribers = await store.getActiveNewsletterSubscribers();
    if (!activeSubscribers || activeSubscribers.length === 0) {
      return res.status(400).json({ error: 'No active subscribers found in your database to send to.' });
    }

    let successCount = 0;
    let failCount = 0;
    let lastError = null;

    // Throttle dispatch in chunks of 5 with 150ms delay
    const chunkSize = 5;
    for (let i = 0; i < activeSubscribers.length; i += chunkSize) {
      const chunk = activeSubscribers.slice(i, i + chunkSize);
      await Promise.all(
        chunk.map(async (sub) => {
          try {
            await sendNewsletterBroadcastEmail({
              recipientEmail: sub.email,
              subject: cleanSubject,
              headline: cleanHeadline,
              bodyText: cleanBodyText,
              ctaText: cleanCtaText,
              ctaUrl: cleanCtaUrl,
              unsubscribeToken: sub.unsubscribeToken
            });
            successCount++;
          } catch (sendErr) {
            console.error(`Failed to dispatch broadcast to ${sub.email}:`, sendErr.message);
            lastError = sendErr.message;
            failCount++;
          }
        })
      );
      if (i + chunkSize < activeSubscribers.length) {
        await new Promise(resolve => setTimeout(resolve, 150));
      }
    }

    if (successCount === 0 && failCount > 0) {
      return res.status(500).json({
        error: `Failed to deliver broadcast: ${lastError || 'Delivery provider failed'}. Please verify your Resend credentials and domain status.`
      });
    }

    // Record the broadcast in history
    const sentBy = req.user?.username || req.user?.name || req.admin?.username || 'Admin';
    await store.createNewsletterBroadcast({
      subject: cleanSubject,
      headline: cleanHeadline,
      bodyText: cleanBodyText,
      ctaText: cleanCtaText,
      ctaUrl: cleanCtaUrl,
      recipientCount: successCount,
      sentBy
    });

    res.json({
      success: true,
      sentCount: successCount,
      failedCount: failCount,
      totalSubscribers: activeSubscribers.length,
      message: `Broadcast complete! Successfully sent to ${successCount} subscriber${successCount === 1 ? '' : 's'}.${failCount > 0 ? ` (${failCount} failed)` : ''}`
    });
  } catch (err) {
    console.error('Newsletter live broadcast error:', err);
    res.status(500).json({ error: err.message || 'Failed to dispatch broadcast' });
  }
});

module.exports = router;
