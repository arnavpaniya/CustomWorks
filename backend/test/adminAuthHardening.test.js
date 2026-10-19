const test = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';
const authRouter = require('../routes/auth');

test('legacy self-service administrator routes are absent', () => {
  const paths = authRouter.stack.filter(layer => layer.route).map(layer => layer.route.path);
  for (const path of ['/admin-register', '/admin-forgot-password', '/admin-reset-password', '/admin-verify-email']) {
    assert.equal(paths.includes(path), false, `${path} must not be mounted`);
  }
});

test('login source performs dummy hash comparison and gates unverified or inactive accounts', () => {
  const fs = require('node:fs');
  const source = fs.readFileSync(require.resolve('../routes/auth'), 'utf8');
  assert.match(source, /admin\?\.password \|\| DUMMY_PASSWORD_HASH/);
  assert.match(source, /!admin\.is_verified \|\| admin\.is_active === false/);
  assert.match(source, /failed_attempts = \$1, locked_until/);
});

test('cookie bearer sentinel is no longer accepted as an auth shortcut', async () => {
  process.env.JWT_SECRET = 'test-only-not-a-real-key';
  const middleware = require('../middleware/auth');
  const req = { headers: { authorization: 'Bearer cookies' } };
  let statusCode;
  const res = { status(code) { statusCode = code; return this; }, json() { return this; } };
  await middleware(req, res, () => assert.fail('sentinel unexpectedly authenticated'));
  assert.equal(statusCode, 401);
});
