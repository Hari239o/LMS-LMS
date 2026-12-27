import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { MonthlyReport } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p6');
    if (rbacDenied) return rbacDenied;

    const user = authResult.user;
    const body = await req.json();

    const reportsCol = await getCollection<MonthlyReport>('monthly_reports');
    const report: MonthlyReport = {
      mentorId: user.id || user._id?.toString(),
      month: body.month || new Date().toLocaleString('en-US', { month: 'long' }),
      year: body.year || new Date().getFullYear(),
      totalClasses: Number(body.totalClasses || 14),
      studentCount: Number(body.studentCount || 48),
      rating: Number(body.rating || 4.9),
      comments: body.comments || 'Monthly summary published via dialog workflow.',
      createdAt: Date.now(),
    };

    const res = await reportsCol.insertOne(report);
    return NextResponse.json({ success: true, report: { ...report, id: res.insertedId.toString() } });
  } catch (error: any) {
    console.error('Error publishing report:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
