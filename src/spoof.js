// Fake GPS, time zone and language on one web contents via Chrome DevTools Protocol.
async function applySpoof(wc, loc) {
  const dbg = wc.debugger;
  if (!dbg.isAttached()) dbg.attach('1.3');
  const send = (m, p) => dbg.sendCommand(m, p);
  const lang = loc.locale.split('-')[0];
  await Promise.all([
    send('Emulation.setGeolocationOverride', { latitude: loc.lat, longitude: loc.lon, accuracy: loc.accuracy }),
    send('Emulation.setTimezoneOverride', { timezoneId: loc.timezone }),
    send('Emulation.setLocaleOverride', { locale: loc.locale }),
    send('Network.setUserAgentOverride', {
      userAgent: wc.getUserAgent(),
      acceptLanguage: `${loc.locale},${lang}`,
    }),
  ]);
}

module.exports = { applySpoof };
