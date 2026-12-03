# GeoBrowse

A small Mac browser that looks to websites like it is in a city you choose.

```sh
bin/geobrowse --city "West Jakarta" --proxy socks5://127.0.0.1:1080 https://example.com
```

| What sites check | How GeoBrowse handles it |
|---|---|
| GPS (the "allow location" prompt) | Faked from the city's coordinates |
| Time zone and clock | Faked (`Asia/Jakarta`) |
| Language (`navigator.language`, `Accept-Language`) | Faked (`id-ID`) |
| **IP address** (most student and geo checks use this) | Sent through **your proxy**. Without `--proxy`, sites see your real IP. |
| WebRTC IP leak | Blocked (UDP that skips the proxy is disabled) |

Click the 📍 badge to open the **check page**. It shows what sites see, including the
public IP and where that IP is located. The IP line turns green when the IP's time zone
matches the faked one. **Check this before you log in anywhere.**

## Install on a Mac

You need [Node.js](https://nodejs.org) 20 or newer (`brew install node`).

```sh
git clone <this repo> geobrowse
cd geobrowse
npm install
bin/geobrowse --city "West Jakarta"
```

If you leave out the URL, the check page opens.

To build a real `.app` (in `dist/`, unsigned, so right-click it and choose **Open** the first time):

```sh
npm run dist
open -a dist/mac-arm64/GeoBrowse.app --args --city "West Jakarta" --proxy socks5://127.0.0.1:1080
```

## Options

| Flag | Meaning | Default |
|---|---|---|
| `--city <name>` | Built-in city, matched loosely (`west-jakarta` works) | `West Jakarta` |
| `--proxy <url>` | `socks5://`, `socks4://`, `http://` or `https://`, with optional `user:pass@` | none |
| `--lat <n>` `--lon <n>` | Any coordinates (override the city) | from city |
| `--timezone <tz>` | IANA name, for example `Asia/Jakarta` | from city |
| `--locale <tag>` | For example `id-ID` | from city |
| `--accuracy <m>` | GPS accuracy in meters | `50` |
| `[url]` | Page to open. `https://` is added if missing | check page |

Built-in cities: West Jakarta, Jakarta, Surabaya, Bandung, Denpasar, Singapore,
Kuala Lumpur, Tokyo, Sydney, London, New York and Los Angeles. To add more, edit `src/cities.js`.

## Getting an Indonesian IP

GeoBrowse does not include a proxy. You need one in the country you want to appear in.

**Do not use free public proxy lists.** A stranger runs them, so they can read and
change your traffic, including your school login.

### Option A: your own server in Jakarta (recommended)

Only you see the traffic. This costs a few dollars a month, and new cloud accounts often get free credit.

1. Create a small Linux VM in a Jakarta region:
   - Google Cloud: region `asia-southeast2` (Jakarta), machine `e2-micro`
   - AWS: region `ap-southeast-3` (Jakarta), instance `t3.micro` (you must enable the region first)
2. Add your SSH key while you create it, and note its public IP.
3. On your Mac, open a tunnel and leave this terminal open:
   ```sh
   ssh -N -D 1080 <user>@<server-ip>
   ```
4. In another terminal:
   ```sh
   bin/geobrowse --city "West Jakarta" --proxy socks5://127.0.0.1:1080
   ```
5. On the check page, confirm that the IP location says Jakarta / Indonesia.
6. Delete the VM when you are done so it stops costing money.

### Option B: a paid VPN with Indonesian servers

Many VPN apps offer a SOCKS5 or HTTP proxy address with a username and password.
Pass it to GeoBrowse like this:

```sh
bin/geobrowse --city "West Jakarta" --proxy "socks5://user:pass@host:1080"
```

You can also turn on the VPN app system-wide and run GeoBrowse without `--proxy`.

### Note

Both options give a data-center IP. Some verification sites flag those as VPNs.
If a check still fails, contacting the school or the verification service's help desk
and explaining that you are traveling is usually the fastest fix.

## Development

```sh
npm test    # unit tests (node:test)
npm start -- --city Tokyo example.com
```

- `src/cities.js` holds the city table.
- `src/args.js` and `src/proxy.js` handle CLI parsing and checks.
- `src/spoof.js` applies the CDP overrides (geolocation, time zone, locale, Accept-Language).
- `main.js` contains the Electron window, the proxy and permissions.
- `ui/` contains the toolbar and the check page.
