function isAllowedStoredUrl(value, { allowInvoicePath = false, env = process.env } = {}) {
  if (value === null || value === undefined || value === '') return true;
  if (typeof value !== 'string' || value.length > 2048 || /[\u0000-\u0020\\]/.test(value)) return false;
  if (allowInvoicePath && /^\/uploads\/invoices\/[A-Za-z0-9_.-]+$/.test(value)) return true;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return false;
    const hosts = (env.ALLOWED_FILE_URL_HOSTS || '').split(',').map(host => host.trim().toLowerCase()).filter(Boolean);
    return hosts.includes(url.hostname.toLowerCase());
  } catch { return false; }
}

module.exports = { isAllowedStoredUrl };
