const test = require('node:test');
const assert = require('node:assert/strict');
const authMiddleware = require('../middleware/auth');

function responseRecorder() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test('forged x-middleware-subrequest is stripped and does not authenticate a direct API request', () => {
  const req = { headers: { 'x-middleware-subrequest': 'middleware:middleware:middleware' } };
  const res = responseRecorder();
  let continued = false;
  authMiddleware(req, res, () => { continued = true; });
  assert.equal(continued, false);
  assert.equal(res.statusCode, 401);
  assert.equal(Object.hasOwn(req.headers, 'x-middleware-subrequest'), false);
});
