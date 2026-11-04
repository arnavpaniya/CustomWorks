/* eslint-disable @typescript-eslint/no-require-imports */
const crypto = require('node:crypto');

function decodeBase64Url(value) {
  return Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

function verifyCloudflareAccessJwt(token, config, now = Date.now()) {
  if (!token || !config.publicKey || !config.issuer || !config.audience) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const header = JSON.parse(decodeBase64Url(parts[0]).toString('utf8'));
    const claims = JSON.parse(decodeBase64Url(parts[1]).toString('utf8'));
    if (header.alg !== 'RS256' || typeof claims.exp !== 'number' || claims.exp <= Math.floor(now / 1000)) return false;
    if (typeof claims.nbf === 'number' && claims.nbf > Math.floor(now / 1000)) return false;
    if (claims.iss !== config.issuer) return false;
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!audiences.includes(config.audience)) return false;
    return crypto.verify(
      'RSA-SHA256',
      Buffer.from(`${parts[0]}.${parts[1]}`),
      config.publicKey,
      decodeBase64Url(parts[2]),
    );
  } catch {
    return false;
  }
}

function accessGatePassed(request, env = process.env) {
  // Keep local development convenient, but never make production exposure
  // depend on an opt-in flag being present in the deployment environment.
  if (env.NODE_ENV !== 'production' && env.REQUIRE_ACCESS_GATE !== 'true') return true;
  const token = request.headers.get('cf-access-jwt-assertion');
  return verifyCloudflareAccessJwt(token, {
    publicKey: env.CF_ACCESS_PUBLIC_KEY,
    issuer: env.CF_ACCESS_ISSUER,
    audience: env.CF_ACCESS_AUD,
  });
}

module.exports = { accessGatePassed, verifyCloudflareAccessJwt };
