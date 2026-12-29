const DEFAULT_SECRET = 'GeonixaLms#SecretKey2026Hari!9908';

function getSecret(): string {
  return (process.env.AUTH_SECRET || process.env.JWT_SECRET || DEFAULT_SECRET).trim();
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + pad);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function encodeUtf8(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}

function decodeUtf8(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes);
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const secretBytes = encodeUtf8(secret);
  return globalThis.crypto.subtle.importKey(
    'raw',
    secretBytes.buffer.slice(secretBytes.byteOffset, secretBytes.byteOffset + secretBytes.byteLength) as ArrayBuffer,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function hmacSign(data: string, secret: string): Promise<string> {
  const key = await importHmacKey(secret);
  const dataBytes = encodeUtf8(data);
  const sig = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    dataBytes.buffer.slice(dataBytes.byteOffset, dataBytes.byteOffset + dataBytes.byteLength) as ArrayBuffer
  );
  return toBase64Url(new Uint8Array(sig));
}

async function hmacVerify(data: string, sigB64Url: string, secret: string): Promise<boolean> {
  try {
    const key = await importHmacKey(secret);
    const sigBytes = fromBase64Url(sigB64Url);
    const dataBytes = encodeUtf8(data);
    return await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes.buffer.slice(sigBytes.byteOffset, sigBytes.byteOffset + sigBytes.byteLength) as ArrayBuffer,
      dataBytes.buffer.slice(dataBytes.byteOffset, dataBytes.byteOffset + dataBytes.byteLength) as ArrayBuffer
    );
  } catch {
    return false;
  }
}

export interface StreamTicketPayload {
  u: string; // userId or lowercase email
  e: string; // lowercase email
  f: string; // target Drive fileId or url hash
  exp: number; // unix seconds
}

export async function signStreamTicket(params: {
  uid?: string;
  email?: string;
  fileId: string;
  ttlSeconds?: number;
}): Promise<string> {
  const ttl = params.ttlSeconds ?? 4 * 60 * 60; // 4 hours default
  const payload: StreamTicketPayload = {
    u: (params.uid || params.email || '').trim().toLowerCase(),
    e: (params.email || '').trim().toLowerCase(),
    f: params.fileId.trim(),
    exp: Math.floor(Date.now() / 1000) + ttl,
  };
  const encoded = toBase64Url(encodeUtf8(JSON.stringify(payload)));
  const sig = await hmacSign(encoded, getSecret());
  return `${encoded}.${sig}`;
}

export async function verifyStreamTicket(
  ticket: string | null | undefined,
  expectedFileId: string
): Promise<StreamTicketPayload | null> {
  if (!ticket || !expectedFileId) return null;
  const parts = ticket.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const ok = await hmacVerify(encoded, sig, getSecret());
  if (!ok) return null;

  try {
    const parsed = JSON.parse(decodeUtf8(fromBase64Url(encoded))) as StreamTicketPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < nowSec) return null;
    if (parsed.f !== expectedFileId.trim()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface EdgeJwtUser {
  email: string;
  id: string;
  role: string;
}

export async function verifyJwtHs256Edge(token: string | null | undefined): Promise<EdgeJwtUser | null> {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  const ok = await hmacVerify(`${headerB64}.${payloadB64}`, sigB64, getSecret());
  if (!ok) return null;

  try {
    const payload = JSON.parse(decodeUtf8(fromBase64Url(payloadB64))) as Record<string, unknown>;
    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && payload.exp < nowSec) {
      return null;
    }
    const email = String(payload.email || payload.sub || '').trim().toLowerCase();
    if (!email) return null;
    const rawRole = payload.role || (Array.isArray(payload.roles) ? payload.roles[0] : 'STUDENT');
    const cleanRole = String(rawRole).toUpperCase().replace(/^ROLE_/, '');
    return {
      email,
      id: String(payload.id || '').trim().toLowerCase(),
      role: cleanRole,
    };
  } catch {
    return null;
  }
}

export function extractBearerOrCookieToken(req: Request): string | null {
  const authHeader = req.headers.get('authorization') || req.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }
  const cookieHeader = req.headers.get('cookie');
  if (cookieHeader) {
    const match = cookieHeader.match(/(?:^|;\s*)token=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
  }
  return null;
}

export function extractCookieValue(req: Request, name: string): string | null {
  const cookieHeader = req.headers.get('cookie');
  if (!cookieHeader) return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

interface ServiceAccountCreds {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

function parseServiceAccountFromEnv(): ServiceAccountCreds | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.trim();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ServiceAccountCreds;
    if (parsed?.client_email && parsed?.private_key) return parsed;
  } catch {
    try {
      const decoded = decodeUtf8(fromBase64Url(raw.replace(/\s+/g, '')));
      const parsed = JSON.parse(decoded) as ServiceAccountCreds;
      if (parsed?.client_email && parsed?.private_key) return parsed;
    } catch {
      try {
        const binary = atob(raw.replace(/\s+/g, ''));
        const parsed = JSON.parse(binary) as ServiceAccountCreds;
        if (parsed?.client_email && parsed?.private_key) return parsed;
      } catch {
        return null;
      }
    }
  }
  return null;
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const cleaned = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\\n/g, '')
    .replace(/\s+/g, '');
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

let cachedDriveToken: { token: string; expiresAt: number } | null = null;
let inFlightDriveToken: Promise<string | null> | null = null;

async function deriveAesKey(): Promise<CryptoKey> {
  const secretBytes = encodeUtf8(getSecret());
  const digest = await globalThis.crypto.subtle.digest(
    'SHA-256',
    secretBytes.buffer.slice(secretBytes.byteOffset, secretBytes.byteOffset + secretBytes.byteLength) as ArrayBuffer
  );
  return globalThis.crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function sealDriveToken(accessToken: string, expiresAtMs: number): Promise<string | null> {
  try {
    const key = await deriveAesKey();
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const plain = encodeUtf8(JSON.stringify({ t: accessToken, exp: expiresAtMs }));
    const cipherBuf = await globalThis.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      plain.buffer.slice(plain.byteOffset, plain.byteOffset + plain.byteLength) as ArrayBuffer
    );
    return `${toBase64Url(iv)}.${toBase64Url(new Uint8Array(cipherBuf))}`;
  } catch {
    return null;
  }
}

export async function unsealDriveToken(sealed: string | null | undefined): Promise<{ token: string; expiresAt: number } | null> {
  if (!sealed) return null;
  const parts = sealed.split('.');
  if (parts.length !== 2) return null;
  try {
    const iv = fromBase64Url(parts[0]);
    const cipher = fromBase64Url(parts[1]);
    const key = await deriveAesKey();
    const plainBuf = await globalThis.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv.buffer.slice(iv.byteOffset, iv.byteOffset + iv.byteLength) as ArrayBuffer,
      },
      key,
      cipher.buffer.slice(cipher.byteOffset, cipher.byteOffset + cipher.byteLength) as ArrayBuffer
    );
    const parsed = JSON.parse(decodeUtf8(new Uint8Array(plainBuf))) as { t?: string; exp?: number };
    if (!parsed?.t || typeof parsed.exp !== 'number') return null;
    if (parsed.exp <= Date.now() + 2 * 60 * 1000) return null;
    return { token: parsed.t, expiresAt: parsed.exp };
  } catch {
    return null;
  }
}

/**
 * Acquires and caches a Google Drive OAuth2 access token using WebCrypto (Edge & Node compatible).
 * Checks encrypted cookie token first to avoid extra oauth2.googleapis.com round-trips across Edge isolates.
 */
export async function getGoogleDriveAccessTokenEdge(
  sealedCookieToken?: string | null
): Promise<{ token: string; expiresAt: number; fromCookie: boolean } | null> {
  const now = Date.now();
  if (cachedDriveToken && cachedDriveToken.expiresAt > now + 5 * 60 * 1000) {
    return { token: cachedDriveToken.token, expiresAt: cachedDriveToken.expiresAt, fromCookie: true };
  }

  if (sealedCookieToken) {
    const unsealed = await unsealDriveToken(sealedCookieToken);
    if (unsealed) {
      cachedDriveToken = { token: unsealed.token, expiresAt: unsealed.expiresAt };
      return { token: unsealed.token, expiresAt: unsealed.expiresAt, fromCookie: true };
    }
  }

  if (inFlightDriveToken) {
    const tok = await inFlightDriveToken;
    return tok && cachedDriveToken ? { token: tok, expiresAt: cachedDriveToken.expiresAt, fromCookie: false } : null;
  }

  inFlightDriveToken = (async () => {
    try {
      const creds = parseServiceAccountFromEnv();
      if (!creds) return null;

      const iat = Math.floor(Date.now() / 1000);
      const exp = iat + 3600;
      const header = toBase64Url(encodeUtf8(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
      const claim = toBase64Url(
        encodeUtf8(
          JSON.stringify({
            iss: creds.client_email,
            scope: 'https://www.googleapis.com/auth/drive.readonly',
            aud: creds.token_uri || 'https://oauth2.googleapis.com/token',
            exp,
            iat,
          })
        )
      );

      const unsigned = `${header}.${claim}`;
      const key = await globalThis.crypto.subtle.importKey(
        'pkcs8',
        pemToArrayBuffer(creds.private_key),
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['sign']
      );
      const unsignedBytes = encodeUtf8(unsigned);
      const sigBuf = await globalThis.crypto.subtle.sign(
        'RSASSA-PKCS1-v1_5',
        key,
        unsignedBytes.buffer.slice(
          unsignedBytes.byteOffset,
          unsignedBytes.byteOffset + unsignedBytes.byteLength
        ) as ArrayBuffer
      );
      const assertion = `${unsigned}.${toBase64Url(new Uint8Array(sigBuf))}`;

      const res = await fetch(creds.token_uri || 'https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion,
        }).toString(),
      });

      if (!res.ok) {
        return null;
      }

      const data = (await res.json()) as { access_token?: string; expires_in?: number };
      if (!data.access_token) return null;

      cachedDriveToken = {
        token: data.access_token,
        expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      };
      return cachedDriveToken.token;
    } catch {
      return null;
    } finally {
      inFlightDriveToken = null;
    }
  })();

  const fetched = await inFlightDriveToken;
  return fetched && cachedDriveToken
    ? { token: fetched, expiresAt: cachedDriveToken.expiresAt, fromCookie: false }
    : null;
}
