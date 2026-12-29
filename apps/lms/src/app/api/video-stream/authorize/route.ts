import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { canUserStreamMedia, getStudentEnrollmentContext } from '@/lib/server/course-access';
import { signStreamTicket } from '@/lib/server/stream-token';
import { isSecurePlayerRequest } from '@/lib/server/secure-app';

export async function GET(req: NextRequest) {
  try {
    const authResult = await authenticateRequest(req).catch(() => ({
      authenticated: false,
      user: null,
      status: 401,
    }));
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ allowed: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const targetFileId = (searchParams.get('id') || '').trim();
    const rawUrl = (searchParams.get('url') || '').trim();

    if (!targetFileId) {
      return NextResponse.json({ allowed: false, error: 'Missing file ID' }, { status: 400 });
    }

    const normalizedRole = String(authResult.user?.role || '').toUpperCase().replace(/^ROLE_/, '');
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'MENTOR'].includes(normalizedRole);
    if (!isStaff && !isSecurePlayerRequest(req)) {
      return NextResponse.json(
        { allowed: false, error: 'Open in Geonixa Secure Player app to play classes.' },
        { status: 403 }
      );
    }

    const db = await getDb();
    const ctx = await getStudentEnrollmentContext(db, authResult.user);
    const allowed = await canUserStreamMedia(db, ctx, targetFileId, rawUrl || null);

    if (!allowed) {
      return NextResponse.json({ allowed: false, error: 'Forbidden' }, { status: 403 });
    }

    const ticket = await signStreamTicket({
      uid: ctx.userId,
      email: ctx.userEmail,
      fileId: targetFileId,
      ttlSeconds: 4 * 60 * 60,
    });

    return NextResponse.json(
      { allowed: true, ticket },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (err: unknown) {
    console.error('Video stream authorization error:', err);
    return NextResponse.json({ allowed: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
