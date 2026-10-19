const test = require('node:test');
const assert = require('node:assert/strict');
const { rejectAdminRegistration } = require('../security/adminRegistration');

function invoke(headers) {
  let statusCode;
  let body;
  const response = {
    status(code) { statusCode = code; return this; },
    json(value) { body = value; return this; },
  };
  rejectAdminRegistration({ headers }, response);
  return { statusCode, body };
}

test('unauthenticated registration is disabled with 404', () => {
  assert.deepEqual(invoke({}), { statusCode: 404, body: { error: 'Not found' } });
});

test('untrusted role and account fields cannot create an administrator', () => {
  const req = { headers: {}, body: { username: 'attacker', email: 'attacker@example.invalid', role: 'owner' } };
  let statusCode;
  const res = { status(code) { statusCode = code; return this; }, json() { return this; } };
  rejectAdminRegistration(req, res);
  assert.equal(statusCode, 404);
});

test('forged registration secret header cannot create an administrator', () => {
  assert.deepEqual(invoke({ 'x-admin-registration-secret': 'forged' }), {
    statusCode: 404,
    body: { error: 'Not found' },
  });
});
