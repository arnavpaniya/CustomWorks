const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { csrfFailure } = require('../security/csrf');

const key = 'unit-test-only-key';
const origin = 'https://admin.customworks.in';
const cookieHeader = '__Host-adminToken=session; __Host-adminCsrf=csrf123';
const whitelist = [origin];

function check(overrides = {}) {
  return csrfFailure({ method: 'POST', cookieHeader, authorization: '', originHeader: origin,
    refererHeader: '', fetchSite: 'same-origin', csrfHeader: 'csrf123', whitelist,
    nodeEnv: 'production', jwtSecret: key, ...overrides });
}

test('cookie mutations require an exact allowed origin and matching double-submit token', () => {
  assert.equal(check(), null);
  assert.equal(check({ originHeader: 'https://attacker.example' }), 'Request origin is not allowed');
  assert.equal(check({ csrfHeader: 'wrong' }), 'CSRF validation failed');
  assert.equal(check({ originHeader: '', refererHeader: '', csrfHeader: '' }), 'Request origin is required');
  assert.equal(check({ fetchSite: 'cross-site' }), 'Cross-site request rejected');
});

test('valid signed admin bearer bypasses cookie CSRF requirements', () => {
  const token = jwt.sign({ role: 'staff' }, key, { algorithm: 'HS256', expiresIn: '1m' });
  assert.equal(check({ authorization: `Bearer ${token}`, originHeader: '', csrfHeader: '' }), null);
  assert.equal(check({ authorization: 'Bearer forged', originHeader: '', csrfHeader: '' }), 'Request origin is required');
});

test('safe methods and requests without admin cookies do not require CSRF tokens', () => {
  assert.equal(check({ method: 'GET', csrfHeader: '' }), null);
  assert.equal(check({ cookieHeader: '', originHeader: '', csrfHeader: '' }), null);
});
