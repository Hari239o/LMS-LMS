# Geonixa Academy — Secure Desktop App

Lightweight Electron wrapper around `https://learn.geonixa.in` with OS-level **`setContentProtection(true)`** enabled.

- **Windows**: Prevents screenshots (`PrintScreen`, `Win+Shift+S`, Snipping Tool) and blocks screen recording / OBS window capture (captured frames turn black).
- **macOS**: Prevents OS screen captures and screen recordings of the app window.
- **Google Drive Streams**: Works natively with zero third-party video DRM keys.
- **Deep Link Support**: Registers `geonixa://` so clicking **"Open in Geonixa App"** from Chrome launches directly into the course.

## Build Windows Installer (`.exe`)
```bash
cd desktop
npm install
npm run dist:win
```
Output installer: `desktop/dist/Geonixa-Academy-Setup.exe`

## Build macOS Installer (`.dmg`)
```bash
cd desktop
npm install
npm run dist:mac
```
Output installer: `desktop/dist/Geonixa-Academy.dmg`
