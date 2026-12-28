import { NextRequest, NextResponse } from 'next/server';
import {
  extractBearerOrCookieToken,
  extractCookieValue,
  getGoogleDriveAccessTokenEdge,
  verifyJwtHs256Edge,
  verifyStreamTicket,
} from '@/lib/server/stream-token';

export const runtime = 'edge';

const INITIAL_CHUNK_BYTES = 1536 * 1024; // 1.5 MB fast initial probe (allows immediate jump to MP4 moov atom)
const STREAM_CHUNK_BYTES = 4 * 1024 * 1024; // 4 MB bounded range chunk for smooth zero-stall playback
const MAX_RANGE_SPAN_BYTES = 6 * 1024 * 1024;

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

function buildBoundedRangeForDriveApi(rangeHeader: string | null): string {
  if (!rangeHeader) {
    return `bytes=0-${INITIAL_CHUNK_BYTES - 1}`;
  }
  const openMatch = rangeHeader.match(/^bytes=(\d+)-$/i);
  if (openMatch) {
    const start = Number(openMatch[1]);
    const chunkSize = start === 0 ? INITIAL_CHUNK_BYTES : STREAM_CHUNK_BYTES;
    return `bytes=${start}-${start + chunkSize - 1}`;
  }
  const closedMatch = rangeHeader.match(/^bytes=(\d+)-(\d+)$/i);
  if (closedMatch) {
    const start = Number(closedMatch[1]);
    const end = Number(closedMatch[2]);
    if (Number.isFinite(start) && Number.isFinite(end) && end >= start) {
      if (end - start + 1 > MAX_RANGE_SPAN_BYTES) {
        return `bytes=${start}-${start + STREAM_CHUNK_BYTES - 1}`;
      }
      return `bytes=${start}-${end}`;
    }
  }
  return rangeHeader;
}

function buildSafeRangeForPublicFallback(rangeHeader: string | null): string | undefined {
  if (!rangeHeader) return undefined;
  // On drive.usercontent.google.com, sending end > fileSize returns an error, so only cap start=0 open-ended probes safely
  if (/^bytes=0-$/i.test(rangeHeader.trim())) {
    return `bytes=0-${INITIAL_CHUNK_BYTES - 1}`;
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
      if (cookieHdr) forwardHeaders.set('cookie', cookieHdr);
      if (authHdr) forwardHeaders.set('authorization', authHdr);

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

    // 4. Primary: Authenticated Google Drive API v3 (bypasses anonymous "Quota exceeded" limits + clamps ranges cleanly)
    const driveAccessToken = await getGoogleDriveAccessTokenEdge();
    if (driveAccessToken) {
      const driveApiUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(targetFileId)}?alt=media&supportsAllDrives=true`;
      const boundedRange = buildBoundedRangeForDriveApi(clientRange);
      const apiRes = await fetch(driveApiUrl, {
        headers: {
          Authorization: `Bearer ${driveAccessToken}`,
          Range: boundedRange,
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
    responseHeaders.set('Cache-Control', 'private, max-age=3600');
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

    return new NextResponse(upstreamRes.body, {
      status: upstreamRes.status,
      headers: responseHeaders,
    });
  } catch (err: unknown) {
    console.error('Error in Edge video streaming proxy:', err);
    return new NextResponse('Error streaming video', { status: 500 });
  }
}
