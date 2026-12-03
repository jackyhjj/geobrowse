const test = require('node:test');
const assert = require('node:assert');
const { findCity, listCities } = require('../src/cities');

const WJ = { name: 'West Jakarta', lat: -6.1683, lon: 106.7589, timezone: 'Asia/Jakarta', locale: 'id-ID' };

test('finds West Jakarta', () => {
  assert.deepStrictEqual(findCity('West Jakarta'), WJ);
});
test('loose match: case, spaces, hyphens', () => {
  assert.deepStrictEqual(findCity('west-jakarta'), WJ);
  assert.deepStrictEqual(findCity('  WEST   jakarta '), WJ);
});
test('unknown city -> null', () => {
  assert.strictEqual(findCity('Atlantis'), null);
});
test('listCities has West Jakarta', () => {
  assert.ok(listCities().includes('West Jakarta'));
});
