import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MentorTransaction } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const txCol = await getCollection<MentorTransaction>('mentor_transactions');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    await txCol.updateOne(filter, {
      $set: { status: 'PROCESSED', processedAt: Date.now() } as any,
    });

    return NextResponse.json({ success: true, message: 'Payout confirmed and transferred' });
  } catch (error: any) {
    console.error('Error confirming payout:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
