/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { headersForNextRequest } = require('./requestHeaders');

test('removes forged Next internal subrequest header before forwarding', () => {
  const headers = headersForNextRequest(new Headers({
    'x-middleware-subrequest': 'middleware:middleware:middleware',
    'x-example': 'preserved',
  }));
  assert.equal(headers.has('x-middleware-subrequest'), false);
  assert.equal(headers.get('x-example'), 'preserved');
});
