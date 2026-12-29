'use client';

export type DeviceCategory = 'DESKTOP' | 'MOBILE';

const DEVICE_STORAGE_KEY = 'geonixa_device_id';
const DEVICE_COOKIE_KEY = 'gx_did';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

function setDeviceCookie(id: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${DEVICE_COOKIE_KEY}=${encodeURIComponent(id)}; path=/; max-age=315360000; SameSite=Lax`;
}

function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'gx-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
}

export function getOrCreateClientDeviceId(): string {
  if (typeof window === 'undefined') return '';
  let existing = '';
  try {
    existing = localStorage.getItem(DEVICE_STORAGE_KEY) || '';
  } catch {}
  if (!existing) {
    existing = getCookie(DEVICE_COOKIE_KEY) || '';
  }
  if (!existing) {
    existing = generateUuidV4();
  }
  try {
    localStorage.setItem(DEVICE_STORAGE_KEY, existing);
  } catch {}
  setDeviceCookie(existing);
  return existing;
}

export function detectClientDeviceInfo(): {
  deviceId: string;
  deviceType: DeviceCategory;
  deviceName: string;
} {
  const deviceId = getOrCreateClientDeviceId();
  if (typeof navigator === 'undefined') {
    return { deviceId, deviceType: 'DESKTOP', deviceName: 'Desktop Browser' };
  }

  const ua = navigator.userAgent || '';
  const uaData = (navigator as unknown as { userAgentData?: { mobile?: boolean; platform?: string } }).userAgentData;
  const isMobileUa =
    Boolean(uaData?.mobile) ||
    /android|iphone|ipad|ipod|mobile|tablet|blackberry|iemobile|opera mini/i.test(ua);

  const deviceType: DeviceCategory = isMobileUa ? 'MOBILE' : 'DESKTOP';

  let os = 'Unknown OS';
  if (/windows/i.test(ua)) os = 'Windows';
  else if (/macintosh|mac os x/i.test(ua) && !/iphone|ipad/i.test(ua)) os = 'macOS';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/iphone|ipad|ipod/i.test(ua)) os = /ipad/i.test(ua) ? 'iPadOS' : 'iOS';
  else if (/linux/i.test(ua)) os = 'Linux';

  let browser = 'Browser';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
  else if (/safari/i.test(ua)) browser = 'Safari';

  return {
    deviceId,
    deviceType,
    deviceName: `${os} • ${browser}`,
  };
}
