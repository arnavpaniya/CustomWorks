const test = require('node:test');
const assert = require('node:assert/strict');
const { signatures } = require('../utils/uploadValidation');

test('rejects an extension whose bytes identify another format', () => {
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(signatures['.jpg'](png), false);
  assert.equal(signatures['.svg'], undefined);
});

test('recognizes supported file signatures independent of Content-Type', () => {
  assert.equal(signatures['.pdf'](Buffer.from('%PDF-1.7')), true);
  assert.equal(signatures['.png'](Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), true);
});
