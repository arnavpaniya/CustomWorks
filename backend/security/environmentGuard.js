const crypto = require('node:crypto');

function isLivePaymentKey(keyId = '') {
  return typeof keyId === 'string' && keyId.startsWith('rzp_live_');
}

function matchesProductionDatabase(databaseUrl = '', fingerprint = '') {
  if (!databaseUrl) return false;
  if (fingerprint) {
    const expected = fingerprint.trim().toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(expected)) return false;
    const actual = crypto.createHash('sha256').update(databaseUrl).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
  }
  try {
    const parsed = new URL(databaseUrl);
    return /(production|prod)([-_.]|$)/i.test(`${parsed.hostname}/${parsed.pathname}`);
  } catch {
    return false;
  }
}

function assertSafeNonProductionEnvironment(env = process.env) {
  if (env.NODE_ENV === 'production') {
    if (env.DEV_BYPASS_AUTH === 'true') {
      throw new Error('Refusing to start production with DEV_BYPASS_AUTH enabled.');
    }
    return;
  }
  if (isLivePaymentKey(env.RAZORPAY_KEY_ID)) {
    throw new Error('Refusing to start a non-production environment with a live payment key.');
  }
  if (matchesProductionDatabase(env.DATABASE_URL, env.PRODUCTION_DATABASE_URL_SHA256)) {
    throw new Error('Refusing to start a non-production environment with a production database URL.');
  }
}

module.exports = { assertSafeNonProductionEnvironment, isLivePaymentKey, matchesProductionDatabase };
