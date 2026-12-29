export const SECURE_PLAYER_UA_MARKER = 'GeonixaSecurePlayer/';
export const SECURE_APP_COOKIE_NAME = 'gx_secure_app';

export const GITHUB_RELEASES_URL = 'https://github.com/Hari239o/LMS-LMS/releases';
export const DOWNLOAD_ANDROID_APK_URL = '/downloads/Geonixa-Secure-Player.apk';
export const DOWNLOAD_WINDOWS_EXE_URL =
  'https://github.com/Hari239o/LMS-LMS/releases/latest/download/Geonixa-Secure-Player-Setup.exe';
export const DOWNLOAD_MAC_DMG_URL =
  'https://github.com/Hari239o/LMS-LMS/releases/latest/download/Geonixa-Secure-Player.dmg';

export type SecureAppPlatform = 'desktop' | 'android' | null;

interface GeonixaSecureBridgeObject {
  isSecureApp?: boolean;
  platform?: 'desktop' | 'android';
  contentProtection?: boolean;
  version?: string;
}

export function detectSecurePlayerClient(): {
  isSecureApp: boolean;
  platform: SecureAppPlatform;
} {
  if (typeof window === 'undefined') {
    return { isSecureApp: false, platform: null };
  }

  const win = window as unknown as {
    geonixaSecurePlayer?: GeonixaSecureBridgeObject;
    GeonixaAndroidBridge?: { isSecureApp?: () => boolean; getPlatform?: () => string };
  };

  if (win.geonixaSecurePlayer?.isSecureApp) {
    const plat = win.geonixaSecurePlayer.platform === 'android' ? 'android' : 'desktop';
    return { isSecureApp: true, platform: plat };
  }

  try {
    if (win.GeonixaAndroidBridge?.isSecureApp?.()) {
      return { isSecureApp: true, platform: 'android' };
    }
  } catch {
    // ignore WebView bridge call issues
  }

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  if (ua.includes(SECURE_PLAYER_UA_MARKER)) {
    const plat = /android/i.test(ua) ? 'android' : 'desktop';
    return { isSecureApp: true, platform: plat };
  }

  const datasetPlat =
    typeof document !== 'undefined' ? document.documentElement?.dataset?.geonixaSecureApp : undefined;
  if (datasetPlat === 'android' || datasetPlat === 'desktop') {
    return { isSecureApp: true, platform: datasetPlat };
  }

  const cookieMatch =
    typeof document !== 'undefined'
      ? document.cookie.match(/(?:^|;\s*)gx_secure_app=([^;]+)/)
      : null;
  if (cookieMatch?.[1]) {
    const val = decodeURIComponent(cookieMatch[1]).toLowerCase();
    if (val.startsWith('android')) return { isSecureApp: true, platform: 'android' };
    if (val.startsWith('desktop')) return { isSecureApp: true, platform: 'desktop' };
  }

  return { isSecureApp: false, platform: null };
}

export function buildAppDeepLink(currentHref?: string): string {
  const target =
    currentHref ||
    (typeof window !== 'undefined' ? window.location.href : 'https://learn.geonixa.in/student');
  return `geonixa-lms://open?url=${encodeURIComponent(target)}`;
}
