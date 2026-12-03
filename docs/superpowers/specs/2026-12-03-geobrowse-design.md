# GeoBrowse — Design

## Intent
User is a real student, on vacation abroad. School/student-status check fails
because the user is not "home". User wants a small Mac browser that looks like
it is in a chosen city (first use: **West Jakarta**, Indonesia) so they can
re-verify their own student status.

## Goals
- Small desktop browser that runs on macOS (Apple Silicon + Intel).
- Start from command line with a city and a URL:
  `geobrowse --city "West Jakarta" --proxy socks5://127.0.0.1:1080 https://example.com`
- Fake what the page can see: GPS (Geolocation API), time zone, language
  (`navigator.language`, `Accept-Language`).
- Send all traffic through a user-given proxy so the IP is in that country.
- Block WebRTC IP leak when proxy is set.
- Built-in check page that shows what sites see (GPS, time zone, language, public IP).
- README: Mac setup + how to make own Jakarta proxy (cloud VM + `ssh -D`).

## Non-goals
- No built-in VPN/proxy service. No free public proxy lists (unsafe for logins).
- No tabs, bookmarks, extensions, sync.
- No bypass of anti-bot / fingerprint systems beyond the above.

## Anti-goals
- Claims "location set" while IP still leaks home country without telling user.
  -> Check page and startup banner must show the real public IP seen.

## Approaches
1. **Electron app (picked).** Real window + URL bar; CDP emulation gives solid
   geo/time zone/locale fakes; `session.setProxy` for proxy. Trade: ~150 MB.
2. Playwright script launching Chrome. Small, solid, but "automation" bar, no app.
3. Native Swift/WKWebView. Smallest, but proxy needs macOS 14+, untestable here.

## Decisions
- City table built in (West Jakarta: lat -6.1683, lon 106.7589,
  tz `Asia/Jakarta`, locale `id-ID`) + a few others. `--lat/--lon/--timezone/--locale`
  override any field; unknown city -> clear error listing known cities.
- Proxy schemes: `socks5://`, `socks4://`, `http://`, `https://`. No scheme -> error.
- URL without scheme gets `https://`. No URL -> open check page.
- Spoof applied to every web contents (incl. popups) before first navigation.

## Left to builder
- UI look, file layout, test framework (`node:test`).
