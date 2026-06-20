const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');

// GET /api/settings
router.get('/', authMiddleware, async (req, res) => {
  try {
    const settings = await store.getSettings();
    res.json({ settings });
  } catch (err) {
    console.error("Failed to fetch settings:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/settings
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { key, value } = req.body;
    if (!key) return res.status(400).json({ error: 'Setting key is required.' });
    const updated = await store.updateSetting(key, String(value));
    res.json(updated);
  } catch (err) {
    console.error("Failed to update setting:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/settings/bulk
router.post('/bulk', authMiddleware, async (req, res) => {
  try {
    const { settings } = req.body;
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ error: 'Settings object is required.' });
    }
    const results = {};
    for (const [key, val] of Object.entries(settings)) {
      const updated = await store.updateSetting(key, String(val));
      results[key] = updated.value;
    }
    res.json({ settings: results });
  } catch (err) {
    console.error("Failed to update settings bulk:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
