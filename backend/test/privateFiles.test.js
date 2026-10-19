const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('backend does not expose the uploads directory through Express static serving', () => {
  const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
  assert.doesNotMatch(server, /express\.static\([^\n]*uploads/i);
  assert.doesNotMatch(server, /app\.use\(['"]\/uploads['"]/);
});

test('archive uploads are disabled unless explicitly enabled and admin upload handlers are rate limited', () => {
  const designs = fs.readFileSync(path.join(root, 'routes/designs.js'), 'utf8');
  const invoices = fs.readFileSync(path.join(root, 'routes/invoices.js'), 'utf8');
  assert.match(designs, /ALLOW_ARCHIVE_UPLOADS === 'true'/);
  assert.match(designs, /submit-revision', authMiddleware, requirePermission\('designs:review'\), uploadLimiter/);
  assert.match(designs, /submit-whatsapp-approval', authMiddleware, requirePermission\('designs:review'\), uploadLimiter/);
  assert.match(invoices, /upload\/:orderId', authMiddleware, requirePermission\('invoices:write'\), uploadLimiter/);
});

test('production local storage requires explicit operator override', () => {
  const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
  assert.match(server, /NODE_ENV === 'production' && !process\.env\.CLOUDINARY_URL && process\.env\.ALLOW_LOCAL_STORAGE !== 'true'/);
});
