import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { LiveClass } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const body = await req.json();

    const classesCol = await getCollection<LiveClass>('live_classes');
    const newClass: LiveClass = {
      title: body.title || 'Live Interactive Architecture Review',
      courseId: body.courseId || null,
      mentorId: user.id || user._id?.toString(),
      scheduledDate: body.scheduledDate || new Date().toISOString().split('T')[0],
      scheduledTime: body.scheduledTime || '11:00 AM',
      durationMinutes: Number(body.durationMinutes || 60),
      meetingLink: body.meetingLink || 'https://meet.google.com/gnx-live-arch',
      status: 'SCHEDULED',
      createdAt: Date.now(),
    };

    const res = await classesCol.insertOne(newClass);
    return NextResponse.json({
      success: true,
      class: { ...newClass, id: res.insertedId.toString() },
    });
  } catch (error: any) {
    console.error('Error in popup schedule class:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
