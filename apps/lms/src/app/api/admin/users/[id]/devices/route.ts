import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id?: string; userId?: string }> }
) {
  try {
    const p = (await params) as { id?: string; userId?: string };
    const userId = (p.id || p.userId || '').trim();
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const slot = String(body.slot || 'all').toLowerCase();
    if (!['desktop', 'mobile', 'all'].includes(slot)) {
      return NextResponse.json({ error: 'Invalid device slot' }, { status: 400 });
    }

    const usersCol = await getCollection<User>('users');
    const filter = ObjectId.isValid(userId)
      ? { $or: [{ _id: new ObjectId(userId) }, { id: userId }] }
      : { id: userId };

    const existing = await usersCol.findOne(filter as Record<string, unknown>);
    if (!existing) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const now = Date.now();
    const setFields: Record<string, unknown> = { updatedAt: now };
    if (slot === 'all') {
      setFields['boundDevices.desktop'] = null;
      setFields['boundDevices.mobile'] = null;
    } else if (slot === 'desktop') {
      setFields['boundDevices.desktop'] = null;
    } else if (slot === 'mobile') {
      setFields['boundDevices.mobile'] = null;
    }

    if (slot === 'all') {
      setFields.sessionVersion = (existing.sessionVersion || 0) + 1;
    }
    await usersCol.updateOne(filter as Record<string, unknown>, { $set: setFields });

    const updated = await usersCol.findOne(filter as Record<string, unknown>);

    return NextResponse.json(
      {
        success: true,
        slot,
        boundDevices: updated?.boundDevices || { desktop: null, mobile: null },
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error: unknown) {
    console.error('Error resetting student device lock:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
