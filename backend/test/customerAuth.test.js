const test = require('node:test');
const assert = require('node:assert/strict');
const { validateFirebaseClaims } = require('../middleware/customerAuth');

const projectId = 'test-project';
const claims = () => ({
  aud: projectId,
  iss: `https://securetoken.google.com/${projectId}`,
  exp: Math.floor(Date.now() / 1000) + 300,
  auth_time: Math.floor(Date.now() / 1000) - 10,
  email: 'customer@example.test',
  email_verified: true,
  user_id: 'firebase-uid-123',
  firebase: { sign_in_provider: 'password' }
});

test('accepts verified Firebase identity and records UID and provider', () => {
  assert.deepEqual(validateFirebaseClaims(claims(), projectId), {
    uid: 'firebase-uid-123', email: 'customer@example.test', name: '', picture: '', signInProvider: 'password'
  });
});

test('rejects unverified, expired, wrong-project, or incomplete Firebase claims', () => {
  for (const mutate of [
    value => { value.email_verified = false; },
    value => { value.exp = 1; },
    value => { value.aud = 'other-project'; },
    value => { value.iss = 'https://securetoken.google.com/other-project'; },
    value => { delete value.auth_time; },
    value => { delete value.firebase.sign_in_provider; }
  ]) {
    const value = claims();
    mutate(value);
    assert.throws(() => validateFirebaseClaims(value, projectId));
  }
});
