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
    const sample = template[0];
    return value.length <= 100 && value.every(item => sample === undefined || validateShape(sample, item, keyPath));
  }
  if (isRecord(template)) {
    if (!isRecord(value)) return false;
    // For site_variables and open dictionary settings, allow flexible string key-value pairs
    if (keyPath === 'site_variables' || keyPath === '') {
      const allStrings = Object.entries(value).every(
        ([k, v]) => typeof k === 'string' && typeof v === 'string' && v.length <= 4000
      );
      if (allStrings) return true;
    }
    const expected = Object.keys(template).sort();
    const received = Object.keys(value).sort();
    return expected.length === received.length && expected.every((key, i) => key === received[i] && validateShape(template[key], value[key], key));
  }
  if (typeof value !== typeof template) return false;
  if (typeof value === 'string') {
    if (value.length > 4000 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(value)) return false;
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
  if (!validateShape(template, value)) return { valid: false };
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
