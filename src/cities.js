// Built-in cities. Add more here.
const CITIES = [
  { name: 'West Jakarta', lat: -6.1683, lon: 106.7589, timezone: 'Asia/Jakarta', locale: 'id-ID' },
  { name: 'Jakarta', lat: -6.2088, lon: 106.8456, timezone: 'Asia/Jakarta', locale: 'id-ID' },
  { name: 'Surabaya', lat: -7.2575, lon: 112.7521, timezone: 'Asia/Jakarta', locale: 'id-ID' },
  { name: 'Bandung', lat: -6.9175, lon: 107.6191, timezone: 'Asia/Jakarta', locale: 'id-ID' },
  { name: 'Denpasar', lat: -8.6705, lon: 115.2126, timezone: 'Asia/Makassar', locale: 'id-ID' },
  { name: 'Singapore', lat: 1.3521, lon: 103.8198, timezone: 'Asia/Singapore', locale: 'en-SG' },
  { name: 'Kuala Lumpur', lat: 3.139, lon: 101.6869, timezone: 'Asia/Kuala_Lumpur', locale: 'ms-MY' },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503, timezone: 'Asia/Tokyo', locale: 'ja-JP' },
  { name: 'Sydney', lat: -33.8688, lon: 151.2093, timezone: 'Australia/Sydney', locale: 'en-AU' },
  { name: 'London', lat: 51.5072, lon: -0.1276, timezone: 'Europe/London', locale: 'en-GB' },
  { name: 'New York', lat: 40.7128, lon: -74.006, timezone: 'America/New_York', locale: 'en-US' },
  { name: 'Los Angeles', lat: 34.0522, lon: -118.2437, timezone: 'America/Los_Angeles', locale: 'en-US' },
];

const key = (s) => String(s).toLowerCase().replace(/[\s_-]+/g, ' ').trim();

function findCity(name) {
  const k = key(name);
  const c = CITIES.find((c) => key(c.name) === k);
  return c ? { ...c } : null;
}

function listCities() {
  return CITIES.map((c) => c.name);
}

module.exports = { findCity, listCities };
