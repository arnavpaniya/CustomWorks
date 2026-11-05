const test = require('node:test');
const assert = require('node:assert/strict');
const { hasPermission, getCanonicalRole } = require('../security/permissions');

test('owner has every permission, staff lacks sensitive controls, read-only has reads only', () => {
  const permissions = [
    'orders:read', 'orders:write', 'orders:payment', 'orders:refund', 'products:read', 'products:write',
    'settings:read', 'settings:write', 'invoices:read', 'invoices:write', 'designs:read', 'designs:review',
    'leads:read', 'leads:write', 'analytics:read', 'admins:read', 'admins:manage'
  ];
  for (const permission of permissions) assert.equal(hasPermission('owner', permission), true, permission);
  for (const permission of ['settings:write', 'orders:payment', 'orders:refund', 'admins:manage']) assert.equal(hasPermission('staff', permission), false, permission);
  for (const permission of permissions.filter(permission => !permission.endsWith(':read'))) assert.equal(hasPermission('read-only', permission), false, permission);
  for (const permission of permissions.filter(permission => permission.endsWith(':read'))) assert.equal(hasPermission('read-only', permission), true, permission);
});

test('unknown roles and permissions are denied and legacy role aliases map to owner', () => {
  assert.equal(hasPermission('unknown', 'orders:read'), false);
  assert.equal(hasPermission('owner', 'not-a-permission'), false);
  assert.equal(getCanonicalRole('admin'), 'owner');
  assert.equal(getCanonicalRole('superadmin'), 'owner');
  assert.equal(getCanonicalRole('website handler'), 'owner');
  assert.equal(getCanonicalRole('website_handler'), 'owner');
  assert.equal(getCanonicalRole('manager'), 'owner');
  assert.equal(getCanonicalRole('developer'), 'read-only');
  assert.equal(hasPermission('website handler', 'admins:read'), true);
  assert.equal(hasPermission('website handler', 'settings:write'), true);
  assert.equal(hasPermission('website handler', 'orders:refund'), true);
});

test('every protected route declares a permission or is a documented public/session route', () => {
  process.env.NODE_ENV = 'test';
  const routes = [
    ['orders', require('../routes/orders'), new Set(['POST /checkout', 'POST /webhook'])],
    ['products', require('../routes/products'), new Set(['GET /public', 'GET /images/:id(*),/image/:id(*)'])],
    ['settings', require('../routes/settings'), new Set(['GET /public'])],
    ['designs', require('../routes/designs'), new Set(['POST /upload-temp'])],
    ['analytics', require('../routes/analytics'), new Set(['POST /track'])],
    ['invoices', require('../routes/invoices'), new Set(['GET /:orderId'])],
    ['leads', require('../routes/leads'), new Set(['POST /'])],
    ['auth', require('../routes/auth'), new Set([
      'GET /admin-csrf', 'POST /admin-login', 'POST /admin-refresh-token', 'POST /admin-logout', 'POST /admin-change-password'
    ])]
  ];
  const seen = new Set();
  for (const [name, router, publicRoutes] of routes) {
    for (const layer of router.stack) {
      if (!layer.route) continue;
      for (const method of Object.keys(layer.route.methods)) {
        const key = `${method.toUpperCase()} ${layer.route.path}`;
        const qualified = `${name}:${key}`;
        seen.add(qualified);
        const hasGuard = layer.route.stack.some(item => item.handle.permission || item.handle.permissionIfAdmin === true);
        assert.ok(hasGuard || publicRoutes.has(key), `${qualified} has no permission guard or public/session classification`);
      }
    }
  }
  assert.ok(seen.size > 30, 'route audit did not inspect the expected API surface');
});
