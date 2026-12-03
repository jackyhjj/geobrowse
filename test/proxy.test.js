const test = require('node:test');
const assert = require('node:assert');
const { toProxyRules } = require('../src/proxy');

test('accepts known schemes', () => {
  assert.strictEqual(toProxyRules('socks5://h:1080'), 'socks5://h:1080');
  assert.strictEqual(toProxyRules('http://1.2.3.4:8080'), 'http://1.2.3.4:8080');
});
test('socks maps to socks5', () => {
  assert.strictEqual(toProxyRules('socks://h:1080'), 'socks5://h:1080');
});
test('no scheme throws', () => {
  assert.throws(() => toProxyRules('127.0.0.1:1080'), /scheme/);
});
test('bad scheme throws', () => {
  assert.throws(() => toProxyRules('ftp://h:21'), /scheme/);
});
test('no port throws', () => {
  assert.throws(() => toProxyRules('socks5://h'), /port/);
});
