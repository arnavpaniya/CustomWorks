const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');

// POST /api/leads (Public quote request & contact enquiry form submission)
router.post('/', async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      enquiryType,
      productRequirement,
      quantity,
      deliveryDate,
      budgetRange,
      orderNumber,
      message,
      additionalNotes
    } = req.body;

    const trimmedName = (name || '').trim();
    const trimmedEmail = (email || '').trim();
    const trimmedPhone = (phone || '').trim();

    if (!trimmedName) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!trimmedEmail && !trimmedPhone) {
      return res.status(400).json({ error: 'Please provide an email address or phone number.' });
    }

    // Compile comprehensive notes for the Admin Leads desk
    const noteSections = [];
    if (enquiryType) noteSections.push(`[${enquiryType}]`);
    if (trimmedEmail) noteSections.push(`Email: ${trimmedEmail}`);
    if (orderNumber) noteSections.push(`Referenced Order: ${orderNumber}`);
    if (deliveryDate) noteSections.push(`Target Delivery: ${deliveryDate}`);
    if (budgetRange) noteSections.push(`Budget: ${budgetRange}`);
    if (message) noteSections.push(`Message:\n${message}`);
    if (additionalNotes) noteSections.push(`Additional Notes: ${additionalNotes}`);

    const finalNotes = noteSections.join('\n');
    const finalRequirement = productRequirement || enquiryType || 'General Enquiry';
    const finalQuantity = Number(quantity) > 0 ? Number(quantity) : 1;
    const finalPhone = trimmedPhone || (trimmedEmail ? `Email: ${trimmedEmail}` : 'N/A');

    const newLead = await store.createLead({
      name: trimmedName,
      phone: finalPhone,
      productRequirement: finalRequirement,
      quantity: finalQuantity,
      additionalNotes: finalNotes
    });

    if (!newLead) {
      return res.status(500).json({ error: 'Failed to record enquiry.' });
    }

    res.status(201).json({
      success: true,
      message: 'Enquiry received successfully. Our studio team will get back to you shortly.',
      lead: newLead
    });
  } catch (err) {
    console.error('Lead submission error:', err);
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
