import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id?: string; userId?: string }> }
) {
  try {
    const p = await params as any; const userId = p.id || p.userId;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const status = body.status || 'Active';

    const usersCol = await getCollection<User>('users');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(userId) };
    } catch {
      filter = { id: userId };
    }

    await usersCol.updateOne(filter, {
      $set: { status, updatedAt: Date.now() },
    });

    return NextResponse.json({ success: true, status });
  } catch (error: any) {
    console.error('Error updating user status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
