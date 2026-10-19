const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { assertSafeNonProductionEnvironment } = require('../security/environmentGuard');

test('blocks live Razorpay credentials in non-production', () => {
  assert.throws(() => assertSafeNonProductionEnvironment({ NODE_ENV: 'development', RAZORPAY_KEY_ID: 'rzp_live_hidden' }), /live payment key/);
  assert.doesNotThrow(() => assertSafeNonProductionEnvironment({ NODE_ENV: 'production', RAZORPAY_KEY_ID: 'rzp_live_hidden' }));
});

test('blocks a production database fingerprint without storing its URL in preview config', () => {
  const databaseUrl = 'postgres://user:password@db.example.net/prod-db';
  const fingerprint = crypto.createHash('sha256').update(databaseUrl).digest('hex');
  assert.throws(() => assertSafeNonProductionEnvironment({
    NODE_ENV: 'preview', DATABASE_URL: databaseUrl, PRODUCTION_DATABASE_URL_SHA256: fingerprint,
  }), /production database URL/);
  assert.doesNotThrow(() => assertSafeNonProductionEnvironment({ NODE_ENV: 'development', DATABASE_URL: 'postgres://localhost/dev' }));
});
