// Turn "socks5://user:pass@host:port" into Electron proxyRules + creds.
const SCHEMES = { 'socks5:': 'socks5', 'socks:': 'socks5', 'socks4:': 'socks4', 'http:': 'http', 'https:': 'https' };

function parse(str) {
  const s = String(str || '').trim();
  if (!/^[a-z0-9]+:\/\//i.test(s)) {
    throw new Error(`Proxy "${s}" needs a scheme, e.g. socks5://127.0.0.1:1080`);
  }
  const u = new URL(s);
  const scheme = SCHEMES[u.protocol];
  if (!scheme) throw new Error(`Proxy scheme "${u.protocol}" not supported. Use socks5, socks4, http or https.`);
  if (!u.hostname) throw new Error(`Proxy "${s}" has no host`);
  if (!u.port) throw new Error(`Proxy "${s}" needs a port, e.g. :1080`);
  return { scheme, u };
}

function toProxyRules(str) {
  const { scheme, u } = parse(str);
  return `${scheme}://${u.hostname}:${u.port}`;
}

function proxyCredentials(str) {
  const { u } = parse(str);
  if (!u.username) return null;
  return { username: decodeURIComponent(u.username), password: decodeURIComponent(u.password) };
}

module.exports = { toProxyRules, proxyCredentials };
