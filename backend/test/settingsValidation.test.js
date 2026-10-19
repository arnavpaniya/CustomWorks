const test = require('node:test');
const assert = require('node:assert/strict');
const { validatePublicSetting, selectPublicSettings } = require('../security/settingsValidation');

const defaults = {
  site_announcement: JSON.stringify({ enabled: true, badge: 'SALE', text: 'Welcome', link: '/products' }),
  site_contact: JSON.stringify({ phone: '12345678', mapUrl: 'https://maps.example.test' })
};

test('public setting writes require an allowlisted key and exact schema', () => {
  assert.equal(validatePublicSetting(defaults, 'site_announcement', { enabled: false, badge: 'NEW', text: 'Hello', link: '/products' }).valid, true);
  assert.equal(validatePublicSetting(defaults, 'internal_key', 'secret').valid, false);
  assert.equal(validatePublicSetting(defaults, 'site_announcement', { enabled: true, badge: 'X', text: 'Y', link: '/', internal: true }).valid, false);
  assert.equal(validatePublicSetting(defaults, 'site_announcement', { enabled: 'yes', badge: 'X', text: 'Y', link: '/' }).valid, false);
});

test('rejects unsafe URLs and public responses omit operational keys', () => {
  assert.equal(validatePublicSetting(defaults, 'site_contact', { phone: '12345678', mapUrl: 'javascript:alert(1)' }).valid, false);
  assert.deepEqual(selectPublicSettings(defaults, { site_announcement: 'safe-value', JWT_SECRET: 'hidden' }), {
    site_announcement: 'safe-value', site_contact: defaults.site_contact
  });
});
