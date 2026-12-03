const test = require('node:test');
const assert = require('node:assert');
const { parseArgs, normalizeUrl } = require('../src/args');

test('default city is West Jakarta, no proxy, no url', () => {
  const o = parseArgs([]);
  assert.strictEqual(o.location.label, 'West Jakarta');
  assert.strictEqual(o.location.lat, -6.1683);
  assert.strictEqual(o.location.lon, 106.7589);
  assert.strictEqual(o.location.timezone, 'Asia/Jakarta');
  assert.strictEqual(o.location.locale, 'id-ID');
  assert.strictEqual(o.proxy, null);
  assert.strictEqual(o.url, null);
});
test('--city, --proxy, url', () => {
  const o = parseArgs(['--city', 'Tokyo', '--proxy', 'socks5://127.0.0.1:1080', 'example.com']);
  assert.strictEqual(o.location.label, 'Tokyo');
  assert.strictEqual(o.proxy, 'socks5://127.0.0.1:1080');
  assert.strictEqual(o.url, 'https://example.com');
});
test('--key=value form works', () => {
  assert.strictEqual(parseArgs(['--city=west-jakarta']).location.label, 'West Jakarta');
});
test('overrides', () => {
  const o = parseArgs(['--lat', '1.5', '--lon', '2.5', '--timezone', 'UTC', '--locale', 'en-US']);
  assert.deepStrictEqual([o.location.lat, o.location.lon, o.location.timezone, o.location.locale], [1.5, 2.5, 'UTC', 'en-US']);
});
test('unknown city throws with list', () => {
  assert.throws(() => parseArgs(['--city', 'Atlantis']), /West Jakarta/);
});
test('bad lat throws', () => {
  assert.throws(() => parseArgs(['--lat', 'abc']), /lat/);
});
test('electron own args ignored', () => {
  const o = parseArgs(['/x/electron', '.', '--inspect', '--no-sandbox', '--city', 'Tokyo']);
  assert.strictEqual(o.location.label, 'Tokyo');
  assert.strictEqual(o.url, null);
});
test('normalizeUrl', () => {
  assert.strictEqual(normalizeUrl('google.com'), 'https://google.com');
  assert.strictEqual(normalizeUrl('http://a.b/c'), 'http://a.b/c');
  assert.strictEqual(normalizeUrl('  '), null);
});
