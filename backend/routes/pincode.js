const express = require('express');
const router = express.Router();

const PREFIX_ESTIMATES = {
  '560': { state: 'Karnataka', city: 'Bengaluru' },
  '110': { state: 'Delhi', city: 'New Delhi' },
  '400': { state: 'Maharashtra', city: 'Mumbai' },
  '411': { state: 'Maharashtra', city: 'Pune' },
  '600': { state: 'Tamil Nadu', city: 'Chennai' },
  '500': { state: 'Telangana', city: 'Hyderabad' },
  '700': { state: 'West Bengal', city: 'Kolkata' },
  '380': { state: 'Gujarat', city: 'Ahmedabad' },
  '302': { state: 'Rajasthan', city: 'Jaipur' },
  '122': { state: 'Haryana', city: 'Gurugram (Gurgaon)' },
  '2013': { state: 'Uttar Pradesh', city: 'Noida' },
  '226': { state: 'Uttar Pradesh', city: 'Lucknow' },
  '682': { state: 'Kerala', city: 'Kochi' },
  '160': { state: 'Chandigarh', city: 'Chandigarh' }
};

function normalizeState(raw) {
  if (!raw) return '';
  const s = raw.trim();
  const lower = s.toLowerCase();
  if (lower === 'delhi' || lower === 'new delhi') return 'Delhi';
  if (lower.includes('karnataka')) return 'Karnataka';
  if (lower.includes('maharashtra')) return 'Maharashtra';
  if (lower.includes('tamil nadu')) return 'Tamil Nadu';
  if (lower.includes('telangana')) return 'Telangana';
  if (lower.includes('uttar pradesh')) return 'Uttar Pradesh';
  if (lower.includes('west bengal')) return 'West Bengal';
  if (lower.includes('gujarat')) return 'Gujarat';
  if (lower.includes('rajasthan')) return 'Rajasthan';
  if (lower.includes('haryana')) return 'Haryana';
  if (lower.includes('kerala')) return 'Kerala';
  return s;
}

function normalizeCity(raw) {
  if (!raw) return '';
  const c = raw.trim();
  const lower = c.toLowerCase();
  if (lower === 'bangalore' || lower.startsWith('bangalore')) return 'Bengaluru';
  if (lower.includes('gurgaon') || lower.includes('gurugram')) return 'Gurugram (Gurgaon)';
  if (lower.includes('gautam buddha')) return 'Noida';
  return c;
}

// GET /api/pincode/:pincode
router.get('/:pincode', async (req, res) => {
  const cleanPin = String(req.params.pincode || '').trim();
  if (!/^\d{6}$/.test(cleanPin)) {
    return res.status(400).json({ success: false, error: 'Pincode must be 6 digits' });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const lookupUrl = new URL(`/pincode/${encodeURIComponent(cleanPin)}`, 'https://api.postalpincode.in');
    const response = await fetch(lookupUrl.toString(), {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });
    clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data[0]?.Status === 'Success' && Array.isArray(data[0]?.PostOffice) && data[0].PostOffice.length > 0) {
        const po = data[0].PostOffice[0];
        const state = normalizeState(po.State);
        const city = normalizeCity(po.District || po.Name);

        res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('Access-Control-Allow-Origin', '*');
        return res.json({
          success: true,
          pincode: cleanPin,
          state,
          city,
          district: po.District || ''
        });
      }
    }
  } catch (err) {
    // Timeout or network error
  }

  // Fallback prefix estimate
  for (const [prefix, val] of Object.entries(PREFIX_ESTIMATES)) {
    if (cleanPin.startsWith(prefix)) {
      return res.json({
        success: true,
        pincode: cleanPin,
        state: val.state,
        city: val.city,
        fallback: true
      });
    }
  }

  return res.status(404).json({ success: false, error: 'Pincode not found' });
});

module.exports = router;
