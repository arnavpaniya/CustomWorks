const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');
const { requirePermission } = require('../security/permissions');

// GET /api/analytics/summary
router.get('/summary', authMiddleware, requirePermission('analytics:read'), async (req, res) => {
  try {
    const summary = await store.getAnalyticsSummary();
    res.json(summary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/analytics/track (Public page view tracking)
router.post('/track', async (req, res) => {
  try {
    const { visitorId, page, referrer } = req.body;
    if (
      typeof visitorId !== 'string' || visitorId.length < 1 || visitorId.length > 100 ||
      typeof page !== 'string' || page.length < 1 || page.length > 255 ||
      (referrer !== undefined && (typeof referrer !== 'string' || referrer.length > 255))
    ) {
      return res.status(400).json({ error: 'visitorId and page are required.' });
    }
    const ip = req.ip || req.headers['x-forwarded-for'] || '';
    const view = await store.recordPageView(visitorId, page, referrer, ip);
    res.status(201).json(view);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
