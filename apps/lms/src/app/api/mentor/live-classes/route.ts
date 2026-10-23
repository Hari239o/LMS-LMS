import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { LiveClass } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString();

    const classesCol = await getCollection<LiveClass>('live_classes');
    const classes = await classesCol
      .find({
        $or: [{ mentorId: userId }, { mentorId: { $exists: false } }],
      })
      .sort({ scheduledDate: 1 })
      .toArray();

    const normalized = classes.map((c) => ({
      ...c,
      id: c.id || c._id?.toString(),
    }));

    return NextResponse.json(normalized);
  } catch (error: any) {
    console.error('Error fetching live classes:', error);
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
    const { title, courseId, scheduledDate, scheduledTime, durationMinutes, meetingLink } = body;

    if (!title || !scheduledDate) {
      return NextResponse.json({ error: 'Title and scheduledDate are required' }, { status: 400 });
    }

    const classesCol = await getCollection<LiveClass>('live_classes');
    const now = Date.now();

    const newClass: LiveClass = {
      title: title.trim(),
      courseId: courseId || null,
      mentorId: user.id || user._id?.toString(),
      scheduledDate,
      scheduledTime: scheduledTime || '10:00 AM',
      durationMinutes: durationMinutes ? Number(durationMinutes) : 60,
      meetingLink: meetingLink || 'https://meet.google.com/new',
      status: 'SCHEDULED',
      createdAt: now,
    };

    const res = await classesCol.insertOne(newClass);
    return NextResponse.json({
      ...newClass,
      id: res.insertedId.toString(),
    });
  } catch (error: any) {
    console.error('Error scheduling live class:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
