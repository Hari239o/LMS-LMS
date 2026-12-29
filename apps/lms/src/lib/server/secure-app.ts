export type SecureAppPlatform = 'desktop' | 'android' | null;

export function getSecurePlayerPlatform(req: Request): SecureAppPlatform {
  const ua = req.headers.get('user-agent') || '';
  if (ua.includes('GeonixaSecurePlayer/')) {
    return /android/i.test(ua) ? 'android' : 'desktop';
  }

  const headerVal = (req.headers.get('x-geonixa-secure-app') || '').toLowerCase().trim();
  if (headerVal.startsWith('android')) return 'android';
  if (headerVal.startsWith('desktop')) return 'desktop';

  return null;
}

export function isSecurePlayerRequest(req: Request): boolean {
  return getSecurePlayerPlatform(req) !== null;
}
