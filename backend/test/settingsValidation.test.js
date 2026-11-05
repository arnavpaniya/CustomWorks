const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validatePublicSetting,
  selectPublicSettings,
  validateAdminSetting,
  selectAdminSettings,
  DEFAULT_EMAIL_SETTINGS
} = require('../security/settingsValidation');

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

test('admin setting validation handles email notification settings and public settings', () => {
  // Valid boolean strings and primitives for email settings
  assert.deepEqual(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_notifications_enabled', 'true'), { valid: true, value: 'true' });
  assert.deepEqual(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_notifications_enabled', 'false'), { valid: true, value: 'false' });
  assert.deepEqual(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_notifications_enabled', true), { valid: true, value: 'true' });
  assert.deepEqual(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_notifications_enabled', false), { valid: true, value: 'false' });
  assert.deepEqual(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_toggle_payment_verified', 'false'), { valid: true, value: 'false' });
  assert.deepEqual(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_dispatch_mode', 'manual'), { valid: true, value: 'manual' });
  assert.deepEqual(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_dispatch_mode', 'auto'), { valid: true, value: 'auto' });
  assert.equal(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_dispatch_mode', 'invalid').valid, false);

  // Invalid email setting values
  assert.equal(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_notifications_enabled', 'maybe').valid, false);
  assert.equal(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_notifications_enabled', 123).valid, false);
  assert.equal(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'email_unknown_key', 'true').valid, false);

  // Still validates public CMS settings properly
  assert.equal(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'site_announcement', { enabled: true, badge: 'OK', text: 'Hi', link: '/products' }).valid, true);
  assert.equal(validateAdminSetting(defaults, DEFAULT_EMAIL_SETTINGS, 'unknown_setting', 'val').valid, false);
});

test('admin settings select includes email settings, public settings, and overrides from database', () => {
  const dbSettings = {
    email_notifications_enabled: 'false',
    email_toggle_payment_verified: 'false',
    site_announcement: 'custom-announcement',
    UNAUTHORIZED_INTERNAL_KEY: 'secret'
  };

  const selected = selectAdminSettings(defaults, DEFAULT_EMAIL_SETTINGS, dbSettings);

  // Preserves public defaults
  assert.equal(selected.site_contact, defaults.site_contact);
  // Uses db override for public setting
  assert.equal(selected.site_announcement, 'custom-announcement');
  // Uses db override for email settings
  assert.equal(selected.email_notifications_enabled, 'false');
  assert.equal(selected.email_toggle_payment_verified, 'false');
  // Keeps default for untouched email settings
  assert.equal(selected.email_toggle_completed, 'true');
  // Omits unauthorized keys
  assert.equal(selected.UNAUTHORIZED_INTERNAL_KEY, undefined);

  // Public settings selector STILL omits email settings
  const publicOnly = selectPublicSettings(defaults, dbSettings);
  assert.equal(publicOnly.email_notifications_enabled, undefined);
  assert.equal(publicOnly.email_toggle_payment_verified, undefined);
});
