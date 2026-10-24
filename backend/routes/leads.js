const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const store = require('../store');
const { requirePermission } = require('../security/permissions');
const rateLimit = require('express-rate-limit');
const submitLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Unable to submit this enquiry right now.' } });
const enquiryTypes = new Set(['General Enquiry', 'Custom Printing', 'Corporate & Bulk Orders', 'Existing Order', 'Other']);
const budgetRanges = new Set(['Under ₹5,000', '₹5,000 – ₹20,000', '₹20,000 – ₹50,000', '₹50,000 – ₹1,50,000', '₹1,50,000+', 'Flexible / Need Studio Estimate']);

// POST /api/leads (Public quote request & contact enquiry form submission)
router.post('/', submitLimiter, async (req, res) => {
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

    if (typeof req.body._website === 'string' && req.body._website.trim()) {
      return res.status(201).json({ success: true, message: 'Enquiry received successfully.' });
    }

    const trimmedName = (name || '').trim();
    const trimmedEmail = (email || '').trim();
    const trimmedPhone = (phone || '').trim();

    if (!trimmedName) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!trimmedEmail && !trimmedPhone) {
      return res.status(400).json({ error: 'Please provide an email address or phone number.' });
    }
    const fields = [trimmedName, trimmedEmail, trimmedPhone, enquiryType, productRequirement, deliveryDate, budgetRange, orderNumber, message, additionalNotes];
    if (fields.some(value => typeof value === 'string' && value.length > 5000) || trimmedName.length > 100 || trimmedEmail.length > 254 || trimmedPhone.length > 20 || String(productRequirement || '').length > 255 || String(orderNumber || '').length > 50) {
      return res.status(400).json({ error: 'Invalid enquiry.' });
    }
    if ((trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) || (trimmedPhone && !/^\+?[0-9 ()-]{7,20}$/.test(trimmedPhone))) {
      return res.status(400).json({ error: 'Invalid enquiry.' });
    }
    if (!enquiryTypes.has(enquiryType) || (budgetRange && !budgetRanges.has(budgetRange))) {
      return res.status(400).json({ error: 'Invalid enquiry.' });
    }
    if (quantity !== undefined && (!Number.isSafeInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > 100000)) {
      return res.status(400).json({ error: 'Invalid enquiry.' });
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

    // Register enquiry in Unified Communications CRM
    try {
      await store.logWhatsappNotification(
        null,
        finalPhone,
        'Commission Brief Received',
        `[Brief from ${trimmedName}] Type: ${enquiryType || 'Custom'} | Item: ${finalRequirement} (${finalQuantity} pcs) | Phone: ${finalPhone}\n${finalNotes}`,
        'Storefront Commission Desk'
      );
    } catch (crmErr) {
      console.warn('Could not record lead notification in CRM logs:', crmErr.message);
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
router.get('/', authMiddleware, requirePermission('leads:read'), async (req, res) => {
  try {
    const leads = await store.getLeads();
    res.json({ leads });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PATCH /api/leads/:id (Admin only)
router.patch('/:id', authMiddleware, requirePermission('leads:write'), async (req, res) => {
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

// DELETE /api/leads/:id (Admin only)
router.delete('/:id', authMiddleware, requirePermission('leads:write'), async (req, res) => {
  try {
    const success = await store.deleteLead(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Lead not found.' });
    }
    res.json({ message: 'Lead deleted successfully.', id: req.params.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
