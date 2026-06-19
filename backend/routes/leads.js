const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');

// POST /api/leads (Public quote request form submission)
router.post('/', async (req, res) => {
  try {
    const { name, phone, productRequirement, quantity, additionalNotes } = req.body;
    if (!name || !phone || !productRequirement || !quantity) {
      return res.status(400).json({ error: 'Name, phone, product requirement, and quantity are required.' });
    }

    const newLead = await store.createLead({
      name,
      phone,
      productRequirement,
      quantity,
      additionalNotes
    });

    if (!newLead) {
      return res.status(500).json({ error: 'Failed to create lead.' });
    }

    res.status(201).json(newLead);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/leads (Admin only)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const leads = await store.getLeads();
    res.json({ leads });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PATCH /api/leads/:id (Admin only)
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Status is required.' });
    }

    const updatedLead = await store.updateLeadStatus(req.params.id, status);
    if (!updatedLead) {
      return res.status(404).json({ error: 'Lead not found.' });
    }

    res.json(updatedLead);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
