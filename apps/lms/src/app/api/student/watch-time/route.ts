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

    const hoursToAdd = Math.round((hoursWatched) * 100) / 100;

    await db.collection('users').updateOne(filter, {
      $inc: {
        learningHours: hoursToAdd,
        watchedHours: hoursToAdd,
      },
      $set: {
        lastWatchedAt: Date.now(),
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
