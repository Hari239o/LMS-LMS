const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');

const BASE_URL = (process.env.GEONIXA_LMS_URL || 'https://learn.geonixa.in').replace(/\/+$/, '');
const CLIENT_UA_MARKER = 'GeonixaSecureDesktop/1.0';
const ALLOWED_IN_APP_HOSTS = new Set([
  'learn.geonixa.in',
  'lms-lms-seven.vercel.app',
  'accounts.google.com',
]);

let mainWindow = null;
let pendingDeepLinkPath = null;

function parseDeepLinkPath(argvOrUrl) {
  const raw = Array.isArray(argvOrUrl)
    ? argvOrUrl.find((arg) => typeof arg === 'string' && arg.startsWith('geonixa://'))
    : typeof argvOrUrl === 'string' && argvOrUrl.startsWith('geonixa://')
      ? argvOrUrl
      : null;

  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    const p = parsed.searchParams.get('path');
    if (p && p.startsWith('/') && !p.startsWith('//')) {
      return p;
    }
    if (parsed.pathname && parsed.pathname !== '/') {
      return parsed.pathname.startsWith('/') ? parsed.pathname : `/${parsed.pathname}`;
    }
  } catch {
    // ignore malformed deep link
  }
  return '/student';
}

function applyStrictProtection(win) {
  if (!win || win.isDestroyed()) return;
  // Blocks Windows Snipping Tool / PrintScreen / OBS / Game Bar and macOS screenshot/screen-recording frames
  win.setContentProtection(true);
}

function createWindow(initialPath = '/') {
  const win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: 'Geonixa Academy — Secure Player',
    autoHideMenuBar: true,
    backgroundColor: '#F8FAFC',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: false,
    },
  });

  applyStrictProtection(win);
  Menu.setApplicationMenu(null);

  // Enforce content protection whenever window regains state
  win.on('show', () => applyStrictProtection(win));
  win.on('focus', () => applyStrictProtection(win));
  win.on('restore', () => applyStrictProtection(win));

  // Append GeonixaSecureDesktop/1.0 so backend & frontend verify genuine protected container
  const baseUA = win.webContents.getUserAgent();
  if (!baseUA.includes(CLIENT_UA_MARKER)) {
    win.webContents.setUserAgent(`${baseUA} ${CLIENT_UA_MARKER}`);
  }

  // Block DevTools, Print, Save, and PrintScreen inside window
  win.webContents.on('before-input-event', (event, input) => {
    const key = (input.key || '').toLowerCase();
    const isDevTools =
      key === 'f12' ||
      ((input.control || input.meta) && input.shift && ['i', 'j', 'c', 'k'].includes(key));
    const isPrintOrSave = (input.control || input.meta) && ['p', 's', 'u'].includes(key);
    const isCapture = key === 'printscreen' || ((input.control || input.meta) && input.shift && ['s', 'r', '3', '4', '5'].includes(key));

    if (isDevTools || isPrintOrSave || isCapture) {
      event.preventDefault();
    }
  });

  // Disable context menu
  win.webContents.on('context-menu', (e) => e.preventDefault());

  // Keep LMS & OAuth inside protected window; open external links safely
  win.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (ALLOWED_IN_APP_HOSTS.has(parsed.hostname)) {
        return { action: 'allow' };
      }
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        shell.openExternal(url);
      }
    } catch {
      // ignore invalid URL
    }
    return { action: 'deny' };
  });

  const targetPath = initialPath.startsWith('/') ? initialPath : `/${initialPath}`;
  win.loadURL(`${BASE_URL}${targetPath}`);

  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });

  mainWindow = win;
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  if (process.defaultApp && process.argv.length >= 2) {
    app.setAsDefaultProtocolClient('geonixa', process.execPath, [path.resolve(process.argv[1])]);
  } else {
    app.setAsDefaultProtocolClient('geonixa');
  }

  pendingDeepLinkPath = parseDeepLinkPath(process.argv);

  app.on('second-instance', (_event, argv) => {
    const deepPath = parseDeepLinkPath(argv);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      applyStrictProtection(mainWindow);
      if (deepPath) mainWindow.loadURL(`${BASE_URL}${deepPath}`);
    }
  });

  app.on('open-url', (event, url) => {
    event.preventDefault();
    const deepPath = parseDeepLinkPath(url);
    if (mainWindow && deepPath) {
      mainWindow.loadURL(`${BASE_URL}${deepPath}`);
    } else if (deepPath) {
      pendingDeepLinkPath = deepPath;
    }
  });

  app.whenReady().then(() => {
    createWindow(pendingDeepLinkPath || '/student');
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow('/student');
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
