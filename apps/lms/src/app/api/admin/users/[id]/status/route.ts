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

    const body = await req.json();
    const rawStatus = String(body.status || 'Active').trim();
    const upper = rawStatus.toUpperCase();
    const isRevoking = ['REVOKED', 'SUSPENDED', 'DISABLED', 'INACTIVE', 'BLOCKED', 'BANNED'].includes(upper);
    const normalizedStatus = isRevoking ? (upper === 'SUSPENDED' ? 'Suspended' : 'Revoked') : 'Active';

    const usersCol = await getCollection<User>('users');
    const filter = ObjectId.isValid(userId)
      ? { $or: [{ _id: new ObjectId(userId) }, { id: userId }] }
      : { id: userId };

    const existing = await usersCol.findOne(filter as Record<string, unknown>);
    if (!existing) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const now = Date.now();
    if (isRevoking) {
      await usersCol.updateOne(filter as Record<string, unknown>, {
        $set: {
          status: normalizedStatus,
          isRevoked: true,
          revokedAt: now,
          sessionVersion: (existing.sessionVersion || 0) + 1,
          updatedAt: now,
        },
      });
    } else {
      await usersCol.updateOne(filter as Record<string, unknown>, {
        $set: {
          status: 'Active',
          isRevoked: false,
          updatedAt: now,
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        status: normalizedStatus,
        isRevoked: isRevoking,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error: any) {
    console.error('Error updating user status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
