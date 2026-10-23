import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({
      activeStudents: 48,
      avgSessionRating: 4.9,
      completionRate: 88,
      retentionRate: 94,
      totalTeachingHours: 124,
      weeklyEngagement: [
        { day: 'Mon', hours: 4.5 },
        { day: 'Tue', hours: 6.0 },
        { day: 'Wed', hours: 5.2 },
        { day: 'Thu', hours: 7.1 },
        { day: 'Fri', hours: 4.0 },
      ],
    });
  } catch (error: any) {
    console.error('Error fetching mentor analytics:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
