export type SecureAppPlatform = "android" | "desktop" | "browser";

export interface GeonixaSecureBridge {
  platform?: "android" | "desktop";
  contentProtected?: boolean;
  version?: string;
}

declare global {
  interface Window {
    __GEONIXA_SECURE_APP__?: GeonixaSecureBridge;
  }
}

export const SECURE_ANDROID_UA_MARKER = "GeonixaSecureAndroid/";
export const SECURE_DESKTOP_UA_MARKER = "GeonixaSecureDesktop/";

const DEFAULT_RELEASE_BASE = "https://github.com/Hari239o/LMS-LMS/releases/download/latest-apps";

export function getSecureAppDownloadUrls() {
  const androidApkUrl =
    process.env.NEXT_PUBLIC_ANDROID_APK_URL?.trim() ||
    `${DEFAULT_RELEASE_BASE}/Geonixa-Academy.apk`;
  const windowsExeUrl =
    process.env.NEXT_PUBLIC_DESKTOP_EXE_URL?.trim() ||
    `${DEFAULT_RELEASE_BASE}/Geonixa-Academy-Setup.exe`;
  const releasesPageUrl = "https://github.com/Hari239o/LMS-LMS/releases";

  return {
    androidApkUrl,
    windowsExeUrl,
    releasesPageUrl,
  };
}

export function buildGeonixaDeepLink(path: string = "/student"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `geonixa://open?path=${encodeURIComponent(normalized)}`;
}

/**
 * Checks User-Agent / custom header strings on the server or client to determine
 * whether the request comes from our FLAG_SECURE Android app or setContentProtection Electron app.
 */
export function hasSecureAppUserAgent(userAgent: string | null | undefined, headerMarker?: string | null): boolean {
  const ua = String(userAgent || "");
  const hdr = String(headerMarker || "");
  return (
    ua.includes(SECURE_ANDROID_UA_MARKER) ||
    ua.includes(SECURE_DESKTOP_UA_MARKER) ||
    hdr.includes(SECURE_ANDROID_UA_MARKER) ||
    hdr.includes(SECURE_DESKTOP_UA_MARKER) ||
    hdr === "android-flag-secure" ||
    hdr === "desktop-content-protection"
  );
}

/**
 * Server-side Request/Headers guard used by API routes (Edge & Node compatible).
 */
export function isSecureAppRequest(headers: Headers): boolean {
  const ua = headers.get("user-agent");
  const marker = headers.get("x-geonixa-app");
  return hasSecureAppUserAgent(ua, marker);
}

/**
 * Client-side detector for Next.js components.
 * Always returns "browser" during SSR; evaluates window bridge & navigator.userAgent on mount.
 */
export function detectSecureAppClient(): SecureAppPlatform {
  if (typeof window === "undefined") return "browser";
  const bridge = window.__GEONIXA_SECURE_APP__;
  if (bridge?.contentProtected) {
    if (bridge.platform === "android") return "android";
    if (bridge.platform === "desktop") return "desktop";
  }
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (ua.includes(SECURE_ANDROID_UA_MARKER)) return "android";
  if (ua.includes(SECURE_DESKTOP_UA_MARKER)) return "desktop";
  return "browser";
}

export function isRunningInSecureApp(): boolean {
  const platform = detectSecureAppClient();
  return platform === "android" || platform === "desktop";
}

/**
 * Checks whether a signed-in user role is permitted to view/stream in standard web browsers.
 * Admins and Mentors can preview content from the browser dashboard; Students must use the Secure App.
 */
export function canBypassSecureAppGate(role: string | null | undefined): boolean {
  const cleanRole = String(role || "").toUpperCase().replace(/^ROLE_/, "");
  return cleanRole === "ADMIN" || cleanRole === "MENTOR" || cleanRole === "SUPER_ADMIN";
}
