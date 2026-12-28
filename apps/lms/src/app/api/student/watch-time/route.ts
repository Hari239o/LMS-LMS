import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId } from 'mongodb';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const secondsWatched = Math.max(0, Number(body.seconds || 0));
    const minutesWatched = Number(body.minutes || (secondsWatched / 60));
    const hoursWatched = Number(body.hours || (secondsWatched / 3600));

    if (hoursWatched <= 0) {
      return NextResponse.json({ success: true, message: 'No watch time to record' });
    }

    const db = await getDb();
    const user = authResult.user;
    const filter = user._id
      ? { _id: new ObjectId(user._id.toString()) }
      : { email: (user.email || '').toLowerCase().trim() };

    const hoursToAdd = hoursWatched;
    const todayStr = new Date().toISOString().split('T')[0];

    await db.collection('users').updateOne(filter, {
      $inc: {
        watchedSeconds: secondsWatched,
        learningHours: hoursToAdd,
        watchedHours: hoursToAdd,
      },
      $addToSet: {
        activeStudyDates: todayStr,
      } as Record<string, unknown>,
      $set: {
        lastWatchedAt: Date.now(),
        lastActiveDate: todayStr,
        updatedAt: Date.now(),
      },
    });

    return NextResponse.json({
      success: true,
      addedHours: hoursToAdd,
    });
  } catch (error: any) {
    console.error('Error logging student watch time:', error);
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 });
  }
}
