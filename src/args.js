// CLI parsing: geobrowse --city "West Jakarta" --proxy socks5://... [url]
const { findCity, listCities } = require('./cities');
const { toProxyRules } = require('./proxy');

const DEFAULT_CITY = 'West Jakarta';
const VALUE_FLAGS = ['city', 'proxy', 'lat', 'lon', 'timezone', 'locale', 'accuracy'];

function normalizeUrl(s) {
  const t = String(s || '').trim();
  if (!t) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return t;
  return `https://${t}`;
}

function num(name, v) {
  const n = Number(v);
  if (v === undefined || v === '' || !Number.isFinite(n)) throw new Error(`--${name} must be a number, got "${v}"`);
  return n;
}

function parseArgs(argv) {
  const flags = {};
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const m = /^--([a-z]+)(?:=(.*))?$/.exec(a);
    if (m && VALUE_FLAGS.includes(m[1])) {
      flags[m[1]] = m[2] !== undefined ? m[2] : argv[++i];
    } else if (a.startsWith('-')) {
      // electron / chromium flag: ignore
    } else {
      rest.push(a);
    }
  }

  const cityName = flags.city || DEFAULT_CITY;
  const city = findCity(cityName);
  if (!city) {
    throw new Error(`Unknown city "${cityName}". Known: ${listCities().join(', ')}. Or use --lat/--lon/--timezone/--locale.`);
  }

  const location = {
    label: city.name,
    lat: flags.lat !== undefined ? num('lat', flags.lat) : city.lat,
    lon: flags.lon !== undefined ? num('lon', flags.lon) : city.lon,
    accuracy: flags.accuracy !== undefined ? num('accuracy', flags.accuracy) : 50,
    timezone: flags.timezone || city.timezone,
    locale: flags.locale || city.locale,
  };
  if (flags.lat !== undefined || flags.lon !== undefined) location.label = `${location.lat}, ${location.lon}`;
  if (location.lat < -90 || location.lat > 90) throw new Error('--lat must be between -90 and 90');
  if (location.lon < -180 || location.lon > 180) throw new Error('--lon must be between -180 and 180');

  let proxy = null;
  if (flags.proxy) {
    toProxyRules(flags.proxy); // validate now, fail early
    proxy = flags.proxy;
  }

  // Skip electron binary path and app path (".", "main.js", dirs).
  const urls = rest.filter((r) => r !== '.' && !/(^|[\/\\])(electron|main\.js|GeoBrowse)(\.app|\.exe)?$/i.test(r) && !r.startsWith('/'));
  return { location, proxy, url: normalizeUrl(urls[urls.length - 1]) };
}

module.exports = { parseArgs, normalizeUrl, DEFAULT_CITY };
