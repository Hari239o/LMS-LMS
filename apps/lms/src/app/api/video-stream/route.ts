import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { canUserStreamMedia, getStudentEnrollmentContext } from '@/lib/server/course-access';

export async function GET(req: NextRequest) {
  try {
    const authResult = await authenticateRequest(req).catch(() => ({
      authenticated: false,
      user: null,
      status: 401,
    }));
    if (!authResult.authenticated || !authResult.user) {
      return new NextResponse('Unauthorized: Sign in required to stream course videos', { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get('id');
    const rawUrl = searchParams.get('url');

    let targetFileId = fileId;
    if (!targetFileId && rawUrl) {
      const matchD = rawUrl.match(/\/file\/d\/([a-zA-Z0-9_-]{15,100})/);
      if (matchD && matchD[1]) {
        targetFileId = matchD[1];
      } else {
        const matchId = rawUrl.match(/[?&]id=([a-zA-Z0-9_-]{15,100})/);
        if (matchId && matchId[1]) {
          targetFileId = matchId[1];
        }
      }
    }

    if (!targetFileId) {
      return new NextResponse('Missing video or drive file ID', { status: 400 });
    }

    const db = await getDb();
    const ctx = await getStudentEnrollmentContext(db, authResult.user);
    const allowed = await canUserStreamMedia(db, ctx, targetFileId, rawUrl);
    if (!allowed) {
      return new NextResponse('Forbidden: Admin course assignment required to stream this class', { status: 403 });
    }

    const streamUrl = `https://drive.usercontent.google.com/download?id=${targetFileId}&export=download&confirm=t`;
    
    // Forward bounded Range header so seeking to any timestamp works reliably on serverless runtimes
    const MAX_CHUNK_BYTES = 2 * 1024 * 1024; // 2 MB per chunk keeps 206 seeks instant under Vercel limits
    const rangeHeader = req.headers.get('range');
    const fetchHeaders: Record<string, string> = {};
    if (rangeHeader) {
      const rangeMatch = rangeHeader.match(/bytes=(\d+)-(\d*)/i);
      if (rangeMatch) {
        const start = Number(rangeMatch[1]);
        const requestedEnd = rangeMatch[2] ? Number(rangeMatch[2]) : null;
        const cappedEnd =
          requestedEnd !== null && requestedEnd >= start
            ? Math.min(requestedEnd, start + MAX_CHUNK_BYTES - 1)
            : start + MAX_CHUNK_BYTES - 1;
        fetchHeaders['Range'] = `bytes=${start}-${cappedEnd}`;
      } else {
        fetchHeaders['Range'] = rangeHeader;
      }
    } else {
      fetchHeaders['Range'] = `bytes=0-${MAX_CHUNK_BYTES - 1}`;
    }

    const driveRes = await fetch(streamUrl, {
      headers: fetchHeaders,
      redirect: 'follow',
    });

    if (!driveRes.ok && driveRes.status !== 206) {
      return new NextResponse(`Video source returned status ${driveRes.status}`, { status: driveRes.status });
    }

    const responseHeaders = new Headers();
    const contentType = driveRes.headers.get('content-type') || '';
    const contentDisposition = driveRes.headers.get('content-disposition') || '';

    // Detect format from content-disposition filename or content-type
    let mimeType = 'video/mp4';
    if (contentDisposition.includes('.webm') || contentType.includes('webm')) {
      mimeType = 'video/webm';
    } else if (contentDisposition.includes('.mov')) {
      mimeType = 'video/quicktime';
    } else if (contentDisposition.includes('.mkv')) {
      mimeType = 'video/x-matroska';
    } else if (contentType && contentType.startsWith('video/')) {
      mimeType = contentType;
    }

    responseHeaders.set('Content-Type', mimeType);
    responseHeaders.set('Accept-Ranges', 'bytes');
    responseHeaders.set('Cache-Control', 'private, no-store');

    const contentLength = driveRes.headers.get('content-length');
    if (contentLength) {
      responseHeaders.set('Content-Length', contentLength);
    }

    const contentRange = driveRes.headers.get('content-range');
    if (contentRange) {
      responseHeaders.set('Content-Range', contentRange);
    }

    return new NextResponse(driveRes.body, {
      status: driveRes.status,
      headers: responseHeaders,
    });
  } catch (err: unknown) {
    console.error('Error in video streaming proxy:', err);
    return new NextResponse('Error streaming video', { status: 500 });
  }
}
