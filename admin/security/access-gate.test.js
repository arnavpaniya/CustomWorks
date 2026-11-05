/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { accessGatePassed, verifyCloudflareAccessJwt } = require('./access-gate');

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const issuer = 'https://team.example.cloudflareaccess.com';
const audience = 'admin-app-audience';

function token(claims = {}, key = privateKey) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const header = encode({ alg: 'RS256', typ: 'JWT' });
  const payload = encode({ iss: issuer, aud: audience, exp: Math.floor(Date.now() / 1000) + 60, ...claims });
  const unsigned = `${header}.${payload}`;
  const signature = crypto.sign('RSA-SHA256', Buffer.from(unsigned), key).toString('base64url');
  return `${unsigned}.${signature}`;
}

test('gate is optional unless explicitly enabled and fail-closed when enabled without config', () => {
  const request = { headers: new Headers() };
  assert.equal(accessGatePassed(request, { REQUIRE_ACCESS_GATE: 'false' }), true);
  assert.equal(accessGatePassed(request, { REQUIRE_ACCESS_GATE: 'true' }), false);
  assert.equal(accessGatePassed(request, { NODE_ENV: 'production', REQUIRE_ACCESS_GATE: 'false' }), true);
  assert.equal(accessGatePassed(request, {}), true);
});

test('accepts only a valid, current Cloudflare Access JWT for configured issuer and audience', () => {
  const config = { publicKey, issuer, audience };
  assert.equal(verifyCloudflareAccessJwt(token(), config), true);
  assert.equal(verifyCloudflareAccessJwt(token({ aud: 'other-app' }), config), false);
  assert.equal(verifyCloudflareAccessJwt(token({ exp: 1 }), config), false);
  assert.equal(verifyCloudflareAccessJwt(token(), { ...config, publicKey: crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).publicKey }), false);
});

test('requires Cloudflare gate JWT when access gate is enabled', () => {
  const signed = token();
  const request = { headers: new Headers({ 'cf-access-jwt-assertion': signed }) };
  assert.equal(accessGatePassed(request, {
    REQUIRE_ACCESS_GATE: 'true',
    CF_ACCESS_PUBLIC_KEY: publicKey,
    CF_ACCESS_ISSUER: issuer,
    CF_ACCESS_AUD: audience,
  }), true);
});
