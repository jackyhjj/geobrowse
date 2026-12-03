# GeoBrowse Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Small Electron browser for macOS that fakes GPS, time zone and language for a chosen city and routes traffic through a proxy.

**Architecture:** Pure Node modules (`cities`, `args`, `proxy`) hold all logic and are unit-tested with `node:test`. `main.js` wires them into Electron: one `BrowserWindow` with a toolbar page and a `WebContentsView` for the site; `spoof.js` applies CDP `Emulation.*` overrides to every web contents.

**Tech Stack:** Node 20+, Electron 33, electron-builder (mac dmg/zip), `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-03-geobrowse-design.md`

## Global Constraints
- Must run on macOS arm64 + x64. CLI: `geobrowse --city <name> [--proxy <url>] [url]`.
- West Jakarta = lat -6.1683, lon 106.7589, tz `Asia/Jakarta`, locale `id-ID`.
- No network calls except the page user opens and the check page IP lookup.

## Review Focus
- Unknown city name -> exit with error listing known cities (Task 1 test).
- City name with odd case/spaces/hyphen ("west-jakarta", " West  Jakarta ") -> matches (Task 1 test).
- Proxy without scheme ("127.0.0.1:1080") -> clear error, not silent direct connect (Task 2 test).
- URL without scheme ("google.com") -> `https://google.com` (Task 2 test).
- Popup / `target=_blank` windows -> same spoof as main view (Task 3, manual check on check page).

---

### Task 1: City table + location resolve

**Files:** Create `src/cities.js`, `test/cities.test.js`

**Interfaces:**
- Produces: `findCity(name: string) -> City|null`, `listCities() -> string[]`,
  `City = {name, lat, lon, timezone, locale}`.

- [ ] Test: `findCity('West Jakarta')` deep-equals West Jakarta values above; `findCity('west-jakarta')` and `findCity('  WEST   jakarta ')` same; `findCity('Atlantis') === null`; `listCities()` includes `'West Jakarta'`.
- [ ] Run `node --test` -> FAIL. Implement (key = lowercase, collapse spaces/hyphens). Run -> PASS. Commit.

### Task 2: CLI args + proxy normalize

**Files:** Create `src/args.js`, `src/proxy.js`, `test/args.test.js`, `test/proxy.test.js`

**Interfaces:**
- Consumes: `findCity`, `listCities`.
- Produces: `parseArgs(argv: string[]) -> {location:{label,lat,lon,accuracy,timezone,locale}, proxy:string|null, url:string|null}` (throws `Error` with message containing known cities on unknown city); `normalizeUrl(s) -> string`; `toProxyRules(url: string) -> string` (Electron `proxyRules`, e.g. `socks5://127.0.0.1:1080`, throws on missing/unknown scheme).

- [ ] Tests: default city West Jakarta when no `--city`; `--lat/--lon/--timezone/--locale` override; unknown city throws /West Jakarta/; `normalizeUrl('google.com') === 'https://google.com'`; `toProxyRules('127.0.0.1:1080')` throws; `toProxyRules('socks5://h:1080') === 'socks5://h:1080'`; electron's own args (`--inspect`, path to main.js) ignored.
- [ ] FAIL -> implement -> PASS -> commit.

### Task 3: Electron shell + spoof + check page

**Files:** Create `main.js`, `src/spoof.js`, `ui/toolbar.html`, `ui/preload.js`, `ui/check.html`, `package.json`, `bin/geobrowse`, `README.md`

**Interfaces:**
- Consumes: `parseArgs`, `toProxyRules`.
- Produces: `applySpoof(webContents, location) -> Promise<void>` using `debugger.attach('1.3')` + `Emulation.setGeolocationOverride`, `Emulation.setTimezoneOverride`, `Emulation.setLocaleOverride`, `Network.setUserAgentOverride({userAgent, acceptLanguage})`.

- [ ] main.js: parse args; `app.commandLine.appendSwitch('lang', locale)`; set proxy on default session; grant `geolocation` permission; WebRTC policy `disable_non_proxied_udp`; hook `web-contents-created` -> `applySpoof`; toolbar with back/forward/reload/URL bar + badge "📍 West Jakarta · Asia/Jakarta · proxy on/off".
- [ ] check.html shows geolocation, `Intl` time zone, `navigator.language`, public IP from `https://api.ipify.org?format=json`.
- [ ] Verify headless on Linux with `xvfb-run npm start -- --city "West Jakarta"` + screenshot of check page showing -6.1683/106.7589, Asia/Jakarta, id-ID.
- [ ] README: Mac install (`npm install`, `npm start -- ...`, `npm run dist`), Jakarta proxy guide (GCP `asia-southeast2` / AWS `ap-southeast-3` VM + `ssh -N -D 1080`), safety note on free proxies. Commit.
