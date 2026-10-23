import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MonthlyReport } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString();

    const reportsCol = await getCollection<MonthlyReport>('monthly_reports');
    const reports = await reportsCol.find({ mentorId: userId }).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(
      reports.map((r) => ({ ...r, id: r.id || r._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching monthly reports:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const body = await req.json();

    const reportsCol = await getCollection<MonthlyReport>('monthly_reports');
    const now = Date.now();

    const report: MonthlyReport = {
      mentorId: user.id || user._id?.toString(),
      month: body.month || new Date().toLocaleString('en-US', { month: 'long' }),
      year: body.year || new Date().getFullYear(),
      totalClasses: body.totalClasses || 12,
      studentCount: body.studentCount || 48,
      rating: body.rating || 4.9,
      comments: body.comments || 'Strong engagement, exceptional capstone participation.',
      createdAt: now,
    };

    const res = await reportsCol.insertOne(report);
    return NextResponse.json({ ...report, id: res.insertedId.toString() });
  } catch (error: any) {
    console.error('Error saving monthly report:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
