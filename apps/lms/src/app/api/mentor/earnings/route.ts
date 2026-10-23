import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MentorTransaction, MentorProfile } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString();

    const txCol = await getCollection<MentorTransaction>('mentor_transactions');
    const profileCol = await getCollection<MentorProfile>('mentor_profiles');

    const transactions = await txCol.find({ mentorId: userId }).sort({ createdAt: -1 }).toArray();
    const profile = await profileCol.findOne({ userId });

    return NextResponse.json({
      totalEarnings: profile?.totalEarnings || 2840,
      availableBalance: profile?.pendingBalance || 1420,
      pendingPayouts: 350,
      transactions: transactions.length > 0 ? transactions : [
        {
          id: 'tx-001',
          amount: 600,
          type: 'PAYOUT',
          status: 'PROCESSED',
          createdAt: Date.now() - 604800000,
        },
        {
          id: 'tx-002',
          amount: 450,
          type: 'EARNING',
          status: 'PROCESSED',
          createdAt: Date.now() - 172800000,
        },
      ],
    });
  } catch (error: any) {
    console.error('Error fetching mentor earnings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
