const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('backend logging has centralized redaction and bounded JSON input', () => {
  const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  assert.match(server, /REDACTED_KEYS/);
  assert.match(server, /JSON_BODY_LIMIT \|\| '256kb'/);
  assert.match(server, /api\/analytics\/track', analyticsLimiter/);
});
