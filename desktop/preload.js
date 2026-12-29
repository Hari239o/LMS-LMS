const { contextBridge } = require('electron');

try {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.geonixaSecureApp = 'desktop';
  } else if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
      if (document.documentElement) {
        document.documentElement.dataset.geonixaSecureApp = 'desktop';
      }
    });
  }
} catch {
  // ignore DOM access errors before load
}

contextBridge.exposeInMainWorld('geonixaSecurePlayer', {
  isSecureApp: true,
  platform: 'desktop',
  contentProtection: true,
  version: '1.0.0',
});
