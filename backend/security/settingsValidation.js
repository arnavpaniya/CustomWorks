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
    if (keyPath === 'site_variables' || keyPath === 'site_tax_config' || keyPath === 'site_contact' || keyPath === 'site_links') {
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

function selectPublicSettings(defaults, databaseSettings) {
  const result = { ...defaults };
  for (const [key, value] of Object.entries(databaseSettings || {})) {
    if (Object.prototype.hasOwnProperty.call(defaults, key)) result[key] = value;
  }
  return result;
}

module.exports = { validatePublicSetting, selectPublicSettings };
