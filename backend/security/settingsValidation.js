function parseJsonSetting(value) {
  if (typeof value !== 'string') return value;
  try { return JSON.parse(value); } catch { return value; }
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateShape(template, value, keyPath = '') {
  if (Array.isArray(template)) {
    if (!Array.isArray(value)) return false;
    if (value.length > 200) return false;
    return true;
  }
  if (isRecord(template)) {
    if (!isRecord(value)) return false;
    if (keyPath === 'site_variables' || keyPath === 'site_tax_config' || keyPath === 'site_contact' || keyPath === 'site_links' || keyPath === 'site_footer') {
      return Object.entries(value).every(([k, v]) => typeof k === 'string' && validateShape(template[k] !== undefined ? template[k] : v, v, k));
    }
    const expected = Object.keys(template).sort();
    const received = Object.keys(value).sort();
    return expected.length === received.length && expected.every((key, i) => key === received[i] && validateShape(template[key], value[key], key));
  }
  if (typeof value !== typeof template) return false;
  if (typeof value === 'string') {
    if (value.length > 8000 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(value)) return false;
    const looksLikeUrl = /url$/i.test(keyPath) || /^(https?:|javascript:|data:)/i.test(value);
    if (looksLikeUrl && value) {
      if (value.startsWith('/')) return !value.startsWith('//');
      try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password;
      } catch { return false; }
    }
  }
  return true;
}

function validatePublicSetting(defaults, key, input) {
  if (!Object.prototype.hasOwnProperty.call(defaults, key)) return { valid: false };
  const template = parseJsonSetting(defaults[key]);
  const value = parseJsonSetting(input);
  if (!validateShape(template, value, key)) return { valid: false };
  const serialized = JSON.stringify(value);
  if (serialized.length > 20000) return { valid: false };
  return { valid: true, value: serialized };
}

const DEFAULT_EMAIL_SETTINGS = {
  email_notifications_enabled: 'true',
  email_dispatch_mode: 'manual',
  email_toggle_payment_verified: 'true',
  email_toggle_payment_rejected: 'true',
  email_toggle_design_submitted: 'true',
  email_toggle_design_approved: 'true',
  email_toggle_design_revision: 'true',
  email_toggle_revised_ready: 'true',
  email_toggle_status_changed: 'true',
  email_toggle_completed: 'true'
};

function selectPublicSettings(defaults, databaseSettings) {
  const result = { ...defaults };
  for (const [key, value] of Object.entries(databaseSettings || {})) {
    if (Object.prototype.hasOwnProperty.call(defaults, key)) result[key] = value;
  }
  return result;
}

function selectAdminSettings(publicDefaults, emailDefaults, databaseSettings) {
  const effectiveEmailDefaults = emailDefaults || DEFAULT_EMAIL_SETTINGS;
  const result = { ...publicDefaults, ...effectiveEmailDefaults };
  for (const [key, value] of Object.entries(databaseSettings || {})) {
    if (
      Object.prototype.hasOwnProperty.call(publicDefaults, key) ||
      Object.prototype.hasOwnProperty.call(effectiveEmailDefaults, key)
    ) {
      result[key] = value;
    }
  }
  return result;
}

function validateAdminSetting(publicDefaults, emailDefaults, key, input) {
  const effectiveEmailDefaults = emailDefaults || DEFAULT_EMAIL_SETTINGS;
  if (Object.prototype.hasOwnProperty.call(effectiveEmailDefaults, key)) {
    if (key === 'email_dispatch_mode') {
      if (input === 'manual' || input === 'auto') return { valid: true, value: input };
      return { valid: false };
    }
    if (input === true || input === 'true') return { valid: true, value: 'true' };
    if (input === false || input === 'false') return { valid: true, value: 'false' };
    return { valid: false };
  }
  return validatePublicSetting(publicDefaults, key, input);
}

module.exports = {
  DEFAULT_EMAIL_SETTINGS,
  validatePublicSetting,
  selectPublicSettings,
  validateAdminSetting,
  selectAdminSettings
};
