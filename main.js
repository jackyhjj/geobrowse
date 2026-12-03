// GeoBrowse: small browser that looks like it is somewhere else.
const path = require('node:path');
const { app, BrowserWindow, WebContentsView, ipcMain, session, dialog } = require('electron');
const { parseArgs } = require('./src/args');
const { toProxyRules, proxyCredentials } = require('./src/proxy');
const { applySpoof } = require('./src/spoof');

let opts;
try {
  opts = parseArgs(process.argv.slice(1));
} catch (e) {
  console.error(`geobrowse: ${e.message}`);
  app.whenReady().then(() => {
    dialog.showErrorBox('GeoBrowse', e.message);
    app.exit(2);
  });
}

const TOOLBAR_H = 44;
const CHECK_PAGE = `file://${path.join(__dirname, 'ui', 'check.html')}`;

if (opts) {
  const loc = opts.location;
  process.env.TZ = loc.timezone; // backup for time zone in all windows
  app.commandLine.appendSwitch('lang', loc.locale);
  app.commandLine.appendSwitch('accept-lang', `${loc.locale},${loc.locale.split('-')[0]}`);
  app.commandLine.appendSwitch('force-webrtc-ip-handling-policy', 'disable_non_proxied_udp');
  // Look like plain Chrome, not Electron.
  app.userAgentFallback = app.userAgentFallback
    .replace(/ Electron\/\S+/, '')
    .replace(/ geobrowse\/\S+/i, '');

  const spoofed = new WeakMap(); // webContents -> Promise
  app.on('web-contents-created', (_e, wc) => {
    wc.setWebRTCIPHandlingPolicy('disable_non_proxied_udp');
    spoofed.set(wc, applySpoof(wc, loc).catch((err) => console.error('spoof failed:', err.message)));
  });

  if (opts.proxy) {
    const creds = proxyCredentials(opts.proxy);
    if (creds) {
      app.on('login', (event, _wc, _details, authInfo, cb) => {
        if (!authInfo.isProxy) return;
        event.preventDefault();
        cb(creds.username, creds.password);
      });
    }
  }

  app.whenReady().then(async () => {
    const ses = session.defaultSession;
    if (opts.proxy) await ses.setProxy({ proxyRules: toProxyRules(opts.proxy) });
    // Allow geolocation (it is faked). Block notifications.
    ses.setPermissionRequestHandler((_wc, perm, cb) => cb(perm !== 'notifications'));
    ses.setPermissionCheckHandler((_wc, perm) => perm !== 'notifications');

    const win = new BrowserWindow({
      width: 1200,
      height: 820,
      title: 'GeoBrowse',
      webPreferences: { preload: path.join(__dirname, 'ui', 'preload.js') },
    });
    const view = new WebContentsView();
    win.contentView.addChildView(view);
    const layout = () => {
      const [w, h] = win.getContentSize();
      view.setBounds({ x: 0, y: TOOLBAR_H, width: w, height: h - TOOLBAR_H });
    };
    layout();
    win.on('resize', layout);

    const page = view.webContents;
    const state = (extra = {}) => win.webContents.send('state', {
      url: page.getURL() === CHECK_PAGE ? 'geobrowse:check' : page.getURL(),
      canBack: page.navigationHistory.canGoBack(),
      canForward: page.navigationHistory.canGoForward(),
      loading: page.isLoading(),
      badge: `📍 ${loc.label} · ${loc.timezone} · ${loc.locale} · proxy ${opts.proxy ? 'ON' : 'OFF'}`,
      proxyOn: !!opts.proxy,
      ...extra,
    });
    ['did-navigate', 'did-navigate-in-page', 'did-start-loading', 'did-stop-loading'].forEach((ev) => page.on(ev, () => state()));
    page.on('page-title-updated', (_e, t) => win.setTitle(`${t} — GeoBrowse`));
    page.on('did-fail-load', (_e, code, desc, url, isMain) => {
      if (!isMain || code === -3) return; // -3 = aborted, normal
      const hint = opts.proxy ? ' Is your proxy / SSH tunnel running?' : '';
      state({ error: `Could not load ${url}: ${desc}.${hint}` });
    });

    let primed = false;
    const go = async (raw) => {
      if (!primed) {
        // Time zone/locale fakes need a live page. Load blank first, wait for fakes, then real URL.
        primed = true;
        await page.loadURL('about:blank');
        await spoofed.get(page);
      }
      const t = String(raw || '').trim();
      if (!t || t === 'geobrowse:check') return page.loadURL(CHECK_PAGE);
      const url = /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : (/\s/.test(t) || !t.includes('.') ? `https://duckduckgo.com/?q=${encodeURIComponent(t)}` : `https://${t}`);
      return page.loadURL(url).catch(() => {});
    };
    ipcMain.on('nav', (_e, cmd, arg) => {
      if (cmd === 'go') go(arg);
      else if (cmd === 'back' && page.navigationHistory.canGoBack()) page.navigationHistory.goBack();
      else if (cmd === 'forward' && page.navigationHistory.canGoForward()) page.navigationHistory.goForward();
      else if (cmd === 'reload') page.reload();
      else if (cmd === 'check') go('geobrowse:check');
    });

    await win.loadFile(path.join(__dirname, 'ui', 'toolbar.html'));
    state();
    go(opts.url);
  });

  app.on('window-all-closed', () => app.quit());
}
