const {
  app,
  BrowserWindow,
  Menu,
  globalShortcut,
  shell,
  session,
} = require('electron');
const path = require('path');

const APP_BASE_URL = (process.env.GEONIXA_URL || 'https://learn.geonixa.in').replace(/\/+$/, '');
const START_URL = `${APP_BASE_URL}/login`;
const SECURE_UA_SUFFIX = 'GeonixaSecurePlayer/1.0 (Desktop; ContentProtected)';

const ALLOWED_HOST_PATTERNS = [
  /^learn\.geonixa\.in$/i,
  /^lms-lms-seven\.vercel\.app$/i,
  /^([a-z0-9-]+\.)?vercel\.app$/i,
  /^localhost$/i,
  /^127\.0\.0\.1$/i,
  /^accounts\.google\.com$/i,
  /^drive\.google\.com$/i,
  /^docs\.google\.com$/i,
  /^([a-z0-9-]+\.)?googleusercontent\.com$/i,
  /^([a-z0-9-]+\.)?youtube-nocookie\.com$/i,
  /^player\.vimeo\.com$/i,
];

let mainWindow = null;
let pendingDeepLinkUrl = null;

function isAllowedHost(urlStr) {
  try {
    const parsed = new URL(urlStr);
    if (!['https:', 'http:'].includes(parsed.protocol)) return false;
    return ALLOWED_HOST_PATTERNS.some((re) => re.test(parsed.hostname));
  } catch {
    return false;
  }
}

function resolveDeepLinkTarget(argvOrUrl) {
  const candidates = Array.isArray(argvOrUrl) ? argvOrUrl : [argvOrUrl];
  for (const item of candidates) {
    if (typeof item !== 'string' || !item.startsWith('geonixa-lms://')) continue;
    try {
      const parsed = new URL(item);
      const rawTarget = parsed.searchParams.get('url');
      if (rawTarget && isAllowedHost(rawTarget)) {
        return rawTarget;
      }
      const pathPart = (parsed.pathname || '').replace(/^\/+/, '');
      if (pathPart) {
        return `${APP_BASE_URL}/${pathPart}${parsed.search || ''}`;
      }
    } catch {
      // ignore malformed deep link
    }
  }
  return null;
}

function enforceWindowProtection(win) {
  if (!win || win.isDestroyed()) return;
  try {
    // Hardware OS-level screenshot & screen-recording blackout (Windows SetWindowDisplayAffinity & macOS NSWindow.sharingType)
    win.setContentProtection(true);
  } catch (err) {
    console.warn('[GeonixaSecurePlayer] setContentProtection failed:', err);
  }
  win.setMenuBarVisibility(false);
}

function attachWindowSecurityGuards(win) {
  enforceWindowProtection(win);

  win.on('show', () => enforceWindowProtection(win));
  win.on('focus', () => enforceWindowProtection(win));
  win.on('restore', () => enforceWindowProtection(win));

  // Suppress native right-click menu & keyboard shortcuts that inspect/save/capture
  win.webContents.on('context-menu', (e) => e.preventDefault());
  win.webContents.on('devtools-opened', () => {
    win.webContents.closeDevTools();
  });

  win.webContents.on('before-input-event', (event, input) => {
    const key = String(input.key || '').toLowerCase();
    const ctrlOrCmd = Boolean(input.control || input.meta);
    const isDevTools =
      key === 'f12' ||
      (ctrlOrCmd && input.shift && ['i', 'j', 'c', 'k'].includes(key));
    const isBlockedAction =
      key === 'printscreen' ||
      (ctrlOrCmd && ['p', 's', 'u'].includes(key)) ||
      (ctrlOrCmd && input.shift && ['s', 'r', '3', '4', '5', '6'].includes(key));

    if (isDevTools || isBlockedAction) {
      event.preventDefault();
    }
  });

  // Ensure any child window inherits setContentProtection(true) or opens non-LMS external links safely
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedHost(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          autoHideMenuBar: true,
          webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            devTools: false,
            partition: 'persist:geonixa-lms',
          },
        },
      };
    }
    shell.openExternal(url).catch(() => {});
    return { action: 'deny' };
  });

  win.webContents.on('did-create-window', (childWin) => {
    attachWindowSecurityGuards(childWin);
  });

  win.webContents.on('will-navigate', (event, navUrl) => {
    if (!isAllowedHost(navUrl)) {
      event.preventDefault();
      shell.openExternal(navUrl).catch(() => {});
    }
  });
}

function configureProtectedSession() {
  const ses = session.fromPartition('persist:geonixa-lms');
  const baseUA = ses.getUserAgent().replace(/\s*Electron\/[^\s]+/gi, '');
  const secureUA = baseUA.includes('GeonixaSecurePlayer/')
    ? baseUA
    : `${baseUA} ${SECURE_UA_SUFFIX}`;
  ses.setUserAgent(secureUA);

  // Deny all browser screen-sharing / display capture prompts inside the app
  ses.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (permission === 'display-capture' || permission === 'media') {
      callback(false);
      return;
    }
    callback(true);
  });

  if (typeof ses.setDisplayMediaRequestHandler === 'function') {
    ses.setDisplayMediaRequestHandler((_request, callback) => {
      callback({});
    });
  }

  // Stamp verified desktop app cookie + header for server-side App-Only Gate
  const cookieTargets = [APP_BASE_URL, 'https://lms-lms-seven.vercel.app'];
  for (const url of cookieTargets) {
    ses.cookies
      .set({
        url,
        name: 'gx_secure_app',
        value: 'desktop-v1',
        path: '/',
        secure: url.startsWith('https://'),
        sameSite: 'lax',
      })
      .catch(() => {});
  }

  ses.webRequest.onBeforeSendHeaders((details, callback) => {
    const headers = { ...details.requestHeaders };
    if (isAllowedHost(details.url)) {
      headers['User-Agent'] = secureUA;
      headers['x-geonixa-secure-app'] = 'desktop-v1';
    }
    callback({ requestHeaders: headers });
  });
}

function createMainWindow(initialUrl) {
  Menu.setApplicationMenu(null);
  configureProtectedSession();

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    title: 'Geonixa Secure Player',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: '#F8FAFC',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: false,
      partition: 'persist:geonixa-lms',
    },
  });

  attachWindowSecurityGuards(mainWindow);

  const target = initialUrl || pendingDeepLinkUrl || START_URL;
  pendingDeepLinkUrl = null;
  mainWindow.loadURL(target);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Register geonixa-lms:// custom URI handler
if (process.defaultApp && process.argv.length >= 2) {
  app.setAsDefaultProtocolClient('geonixa-lms', process.execPath, [path.resolve(process.argv[1])]);
} else {
  app.setAsDefaultProtocolClient('geonixa-lms');
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, commandLine) => {
    const deepUrl = resolveDeepLinkTarget(commandLine);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      if (deepUrl) mainWindow.loadURL(deepUrl);
    }
  });

  app.on('open-url', (event, url) => {
    event.preventDefault();
    const deepUrl = resolveDeepLinkTarget(url);
    if (deepUrl) {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.loadURL(deepUrl);
        mainWindow.focus();
      } else {
        pendingDeepLinkUrl = deepUrl;
      }
    }
  });

  app.whenReady().then(() => {
    const startupDeepUrl = resolveDeepLinkTarget(process.argv);
    createMainWindow(startupDeepUrl);

    // Block common global capture shortcuts while app is focused
    app.on('browser-window-focus', () => {
      try {
        globalShortcut.register('PrintScreen', () => {});
      } catch {}
    });
    app.on('browser-window-blur', () => {
      try {
        globalShortcut.unregister('PrintScreen');
      } catch {}
    });
  });

  app.on('will-quit', () => {
    globalShortcut.unregisterAll();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
}
