import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MentorTransaction } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const txCol = await getCollection<MentorTransaction>('mentor_transactions');
    const transactions = await txCol.find({}).sort({ createdAt: -1 }).toArray();

    let totalPositive = 0;
    let payoutsTotal = 0;
    let pendingCount = 0;
    let pendingTotal = 0;

    transactions.forEach((t: any) => {
      const raw = String(t.amount || '').replace(/[^0-9.-]/g, '');
      const num = parseFloat(raw);
      if (!isNaN(num)) {
        if (t.isPositive !== false || num > 0) {
          totalPositive += Math.abs(num);
        } else {
          payoutsTotal += Math.abs(num);
        }
      }
      if (t.status === 'Pending' || t.status === 'PENDING') {
        pendingCount++;
        if (!isNaN(num)) pendingTotal += Math.abs(num);
      }
    });

    return NextResponse.json({
      totalRevenue: Math.round(totalPositive * 85),
      monthlyRecurring: Math.round(totalPositive * 85 * 0.2),
      mentorPayoutsProcessed: Math.round(payoutsTotal * 85),
      pendingPayoutsCount: pendingCount,
      pendingPayoutsTotal: Math.round(pendingTotal * 85),
      transactions: transactions.map((t: any) => ({
        id: String(t.id || t._id || t.txId || ''),
        mentorId: t.mentorId || '',
        mentorName: t.mentorName || t.student || 'Authorized Member',
        amount: String(t.amount || '0').replace('$', '₹'),
        status: t.status || 'Paid',
        type: t.isPositive ? 'INFLOW' : 'PAYOUT',
        desc: t.courseDesc || 'Curriculum Revenue',
        date: t.date || 'Recent',
        createdAt: t.createdAt || Date.now(),
      })),
    });
  } catch (error: any) {
    console.error('Error fetching finance summary:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
