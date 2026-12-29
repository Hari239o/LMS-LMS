const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('__GEONIXA_SECURE_APP__', Object.freeze({
  platform: 'desktop',
  contentProtected: true,
  version: '1.0.0',
}));
