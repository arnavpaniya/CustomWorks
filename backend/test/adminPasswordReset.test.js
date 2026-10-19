const test = require('node:test');
const assert = require('node:assert/strict');
const { rejectAdminPasswordReset } = require('../security/adminPasswordReset');

test('public forgot and reset endpoints return 404 regardless of submitted data', () => {
  for (const body of [{}, { email: 'owner@example.invalid' }, { email: 'owner@example.invalid', token: '123456', newPassword: 'attacker' }]) {
    let statusCode;
    const response = { status(code) { statusCode = code; return this; }, json() { return this; } };
    rejectAdminPasswordReset({ body }, response);
    assert.equal(statusCode, 404);
  }
});

test('the login source no longer exposes self-service reset UI or reset-token logging', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const login = fs.readFileSync(path.join(__dirname, '../../admin/app/page.tsx'), 'utf8');
  const auth = fs.readFileSync(path.join(__dirname, '../routes/auth.js'), 'utf8');
  assert.doesNotMatch(login, /Forgot password|admin-forgot-password|admin-reset-password/);
  assert.doesNotMatch(auth, /PASSWORD RESET CODE|\[PASSWORD RESET CODE\]/);
  assert.match(auth, /router\.post\('\/admin-reset-password', rejectAdminPasswordReset\)/);
});
