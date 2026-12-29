import { NextRequest, NextResponse } from 'next/server';
import {
  extractBearerOrCookieToken,
  extractCookieValue,
  getGoogleDriveAccessTokenEdge,
  sealDriveToken,
  verifyJwtHs256Edge,
  verifyStreamTicket,
} from '@/lib/server/stream-token';
import { canBypassSecureAppGate, isSecureAppRequest } from '@/lib/secure-client';

export const runtime = 'edge';

const INITIAL_PROBE_BYTES = 65536; // 64 KB fast header probe (instant jump to moov atom without multi-MB delay)

function extractDriveId(fileId: string | null, rawUrl: string | null): string | null {
  if (fileId && fileId.trim()) return fileId.trim();
  if (!rawUrl) return null;
  const matchD = rawUrl.match(/\/file\/d\/([a-zA-Z0-9_-]{15,100})/);
  if (matchD?.[1]) return matchD[1];
  const matchId = rawUrl.match(/[?&]id=([a-zA-Z0-9_-]{15,100})/);
  if (matchId?.[1]) return matchId[1];
  if (/^[a-zA-Z0-9_-]{20,80}$/.test(rawUrl.trim())) return rawUrl.trim();
  return null;
}

function buildFastRangeForDriveApi(rangeHeader: string | null): string {
  if (!rangeHeader) {
    return `bytes=0-${INITIAL_PROBE_BYTES - 1}`;
  }
  const openZeroMatch = /^bytes=0-$/i.test(rangeHeader.trim());
  if (openZeroMatch) {
    return `bytes=0-${INITIAL_PROBE_BYTES - 1}`;
  }
  // For start > 0 or explicit ranges, stream unbounded continuously so Edge never stalls every 4MB
  return rangeHeader;
}

function buildSafeRangeForPublicFallback(rangeHeader: string | null): string | undefined {
  if (!rangeHeader) return undefined;
  if (/^bytes=0-$/i.test(rangeHeader.trim())) {
    return `bytes=0-${INITIAL_PROBE_BYTES - 1}`;
  }
  return rangeHeader;
}

function resolveMimeType(contentType: string, contentDisposition: string): string {
  const ct = contentType.toLowerCase();
  const cd = contentDisposition.toLowerCase();
  if (cd.includes('.webm') || ct.includes('webm')) return 'video/webm';
  if (cd.includes('.mkv') || ct.includes('matroska')) return 'video/x-matroska';
  if (cd.includes('.mov') || ct.includes('quicktime')) return 'video/quicktime';
  if (ct.startsWith('video/')) return contentType;
  return 'video/mp4';
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get('id');
    const rawUrl = searchParams.get('url');
    const targetFileId = extractDriveId(fileId, rawUrl);

    if (!targetFileId) {
      return new NextResponse('Missing video or drive file ID', { status: 400 });
    }

    // 1. Fast Edge cryptographic JWT verification (no MongoDB round-trip)
    const sessionJwt = extractBearerOrCookieToken(req);
    const jwtUser = await verifyJwtHs256Edge(sessionJwt);
    if (!jwtUser) {
      return new NextResponse('Unauthorized: Sign in required to stream course videos', { status: 401 });
    }

    // 1b. Strictly block student video playback outside the Geonixa Secure Android/Desktop apps
    if (!canBypassSecureAppGate(jwtUser.role) && !isSecureAppRequest(req.headers)) {
      return new NextResponse(
        'Forbidden: Course video playback requires the Geonixa Secure App (Android / Windows) with OS screenshot protection.',
        { status: 403 }
      );
    }

    // 2. Verify signed stream ticket from query param (`?st=`) or cached cookie (`vs_<id>`)
    const cookieKey = `vs_${targetFileId.slice(0, 16)}`;
    const ticketFromQuery = searchParams.get('st');
    const ticketFromCookie = extractCookieValue(req, cookieKey);
    const candidateTicket = ticketFromQuery || ticketFromCookie;

    let setAuthCookieHeader: string | null = null;
    let ticketAuthorized = false;

    if (candidateTicket) {
      const verified = await verifyStreamTicket(candidateTicket, targetFileId);
      if (verified) {
        const matchesUser =
          (jwtUser.id && (verified.u === jwtUser.id || verified.e === jwtUser.email)) ||
          (jwtUser.email && (verified.e === jwtUser.email || verified.u === jwtUser.email));
        if (matchesUser) {
          ticketAuthorized = true;
        }
      }
    }

    // 3. Fallback: verify once against MongoDB via Node authorize endpoint and cache ticket in an HttpOnly cookie
    if (!ticketAuthorized) {
      const authUrl = new URL('/api/video-stream/authorize', req.url);
      authUrl.searchParams.set('id', targetFileId);
      if (rawUrl) authUrl.searchParams.set('url', rawUrl);

      const forwardHeaders = new Headers();
      const cookieHdr = req.headers.get('cookie');
      const authHdr = req.headers.get('authorization');
      const uaHdr = req.headers.get('user-agent');
      const appHdr = req.headers.get('x-geonixa-app');
      if (cookieHdr) forwardHeaders.set('cookie', cookieHdr);
      if (authHdr) forwardHeaders.set('authorization', authHdr);
      if (uaHdr) forwardHeaders.set('user-agent', uaHdr);
      if (appHdr) forwardHeaders.set('x-geonixa-app', appHdr);

      const authRes = await fetch(authUrl.toString(), {
        headers: forwardHeaders,
        cache: 'no-store',
      });

      if (!authRes.ok) {
        const msg = authRes.status === 401 ? 'Unauthorized' : 'Forbidden: Admin course assignment required to stream this class';
        return new NextResponse(msg, { status: authRes.status });
      }

      const authData = (await authRes.json().catch(() => null)) as { allowed?: boolean; ticket?: string } | null;
      if (!authData?.allowed || !authData.ticket) {
        return new NextResponse('Forbidden: Admin course assignment required to stream this class', { status: 403 });
      }

      setAuthCookieHeader = `${cookieKey}=${encodeURIComponent(authData.ticket)}; Path=/api/video-stream; HttpOnly; SameSite=Lax; Max-Age=14400`;
    }

    const clientRange = req.headers.get('range');
    let upstreamRes: Response | null = null;
    let setDriveCookieHeader: string | null = null;

    // 4. Primary: Authenticated Google Drive API v3 (uses sealed vs_gt cookie first for 0ms OAuth time)
    const sealedDriveCookie = extractCookieValue(req, 'vs_gt');
    const driveTok = await getGoogleDriveAccessTokenEdge(sealedDriveCookie);
    if (driveTok?.token) {
      if (!driveTok.fromCookie) {
        const sealed = await sealDriveToken(driveTok.token, driveTok.expiresAt);
        if (sealed) {
          setDriveCookieHeader = `vs_gt=${encodeURIComponent(sealed)}; Path=/api/video-stream; HttpOnly; SameSite=Lax; Max-Age=2400`;
        }
      }
      const driveApiUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(targetFileId)}?alt=media&supportsAllDrives=true`;
      const fastRange = buildFastRangeForDriveApi(clientRange);
      const apiRes = await fetch(driveApiUrl, {
        headers: {
          Authorization: `Bearer ${driveTok.token}`,
          Range: fastRange,
        },
      });
      if (apiRes.ok || apiRes.status === 206) {
        upstreamRes = apiRes;
      }
    }

    // 5. Fallback: Google Drive usercontent download (for externally shared public links outside service account)
    if (!upstreamRes) {
      const publicUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(targetFileId)}&export=download&confirm=t`;
      const fallbackHeaders: Record<string, string> = {};
      const safeFallbackRange = buildSafeRangeForPublicFallback(clientRange);
      if (safeFallbackRange) {
        fallbackHeaders['Range'] = safeFallbackRange;
      }
      const pubRes = await fetch(publicUrl, {
        headers: fallbackHeaders,
        redirect: 'follow',
      });
      if (!pubRes.ok && pubRes.status !== 206) {
        return new NextResponse(`Video source returned status ${pubRes.status}`, { status: pubRes.status });
      }
      const pubCt = (pubRes.headers.get('content-type') || '').toLowerCase();
      if (pubCt.includes('text/html')) {
        return new NextResponse('Google Drive temporarily throttled anonymous download quota; share file with service account or retry shortly.', {
          status: 502,
        });
      }
      upstreamRes = pubRes;
    }

    const rawCt = upstreamRes.headers.get('content-type') || '';
    if (rawCt.toLowerCase().includes('text/html')) {
      return new NextResponse('Upstream returned HTML instead of video stream', { status: 502 });
    }

    const responseHeaders = new Headers();
    const contentDisposition = upstreamRes.headers.get('content-disposition') || '';
    responseHeaders.set('Content-Type', resolveMimeType(rawCt, contentDisposition));
    responseHeaders.set('Accept-Ranges', 'bytes');
    responseHeaders.set('Cache-Control', 'private, max-age=86400');
    responseHeaders.set('Content-Disposition', 'inline');
    responseHeaders.set('X-Content-Type-Options', 'nosniff');

    const contentLength = upstreamRes.headers.get('content-length');
    if (contentLength) {
      responseHeaders.set('Content-Length', contentLength);
    }

    const contentRange = upstreamRes.headers.get('content-range');
    if (contentRange) {
      responseHeaders.set('Content-Range', contentRange);
    }

    if (setAuthCookieHeader) {
      responseHeaders.append('Set-Cookie', setAuthCookieHeader);
    }
    if (setDriveCookieHeader) {
      responseHeaders.append('Set-Cookie', setDriveCookieHeader);
    }

    return new NextResponse(upstreamRes.body, {
      status: upstreamRes.status,
      headers: responseHeaders,
    });
  } catch (err: unknown) {
    console.error('Error in Edge video streaming proxy:', err);
    return new NextResponse('Error streaming video', { status: 500 });
  }
}
