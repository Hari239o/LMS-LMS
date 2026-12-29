# Geonixa Academy — Android Secure Player (`FLAG_SECURE`)

Native Android Kotlin WebView app wrapping `https://learn.geonixa.in` with OS-level **`WindowManager.LayoutParams.FLAG_SECURE`** enabled.

- **Screenshots Strictly Blocked**: Android blocks hardware `Power + Volume Down` and multi-finger screenshots (`Can't take screenshot due to security policy`).
- **Screen Recording Blackout**: Android Screen Recorder and casting produce a solid black screen across all classes, videos, and PDFs.
- **Google Drive Streams**: Plays Google Drive classes directly with zero external DRM keys.
- **Deep Link Support**: Supports `geonixa://open?path=...` to launch directly from Chrome into the selected course.

## Build the `.apk` (Option 1 — GitHub Actions Cloud Build, Easiest)
Push to `main` (or trigger **"Build Geonixa Secure Apps"** manually in GitHub Actions) to automatically build `Geonixa-Academy.apk` and `Geonixa-Academy-Setup.exe` and publish them to the `latest-apps` GitHub Release!

## Build the `.apk` (Option 2 — Android Studio Locally)
1. Open the `android-app` folder in **Android Studio**.
2. Wait for Gradle Sync to finish.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)** (or **Generate Signed Bundle / APK** for Play Store/release signing).
4. Locate the generated `.apk` at `android-app/app/build/outputs/apk/release/app-release.apk` (or `debug/app-debug.apk`).
