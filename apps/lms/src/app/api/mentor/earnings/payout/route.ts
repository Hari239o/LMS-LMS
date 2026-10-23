import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MentorTransaction, MentorProfile } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString();
    const body = await req.json();
    const amount = Number(body.amount || 250);

    const txCol = await getCollection<MentorTransaction>('mentor_transactions');
    const profileCol = await getCollection<MentorProfile>('mentor_profiles');
    const now = Date.now();

    const tx: MentorTransaction = {
      mentorId: userId,
      amount,
      type: 'PAYOUT',
      status: 'PENDING',
      referenceId: `PO-${Date.now()}`,
      createdAt: now,
    };

    const res = await txCol.insertOne(tx);
    await profileCol.updateOne(
      { userId },
      { $inc: { pendingBalance: -amount } as any }
    );

    return NextResponse.json({
      success: true,
      message: 'Payout request submitted',
      payoutId: res.insertedId.toString(),
      amount,
    });
  } catch (error: any) {
    console.error('Error requesting payout:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
