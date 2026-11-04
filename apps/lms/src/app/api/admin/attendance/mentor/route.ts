import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const db = await getDb();
    const records = await db
      .collection('admin_mentor_attendance')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(
      records.map((r) => ({
        ...r,
        id: r._id.toString(),
      }))
    );
  } catch (error: unknown) {
    console.error('Error fetching admin mentor attendance:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { mentorId, mentorName, mentorEmail, date, sessionTitle, status, notes } = body;

    if (!mentorName || !status) {
      return NextResponse.json(
        { error: 'Missing required fields: mentorName and status are required' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const attendanceCol = db.collection('admin_mentor_attendance');
    const now = Date.now();

    const recordDate = date || new Date().toISOString().split('T')[0];
    const dateObj = new Date(recordDate);
    const month = dateObj.toLocaleString('en-US', { month: 'long' });
    const year = dateObj.getFullYear().toString();

    const doc = {
      mentorId: mentorId || 'mentor-custom',
      mentorName,
      mentorEmail: mentorEmail || '',
      date: recordDate,
      month,
      year,
      sessionTitle: sessionTitle || 'Live Mentoring Session',
      status: (status || 'PRESENT').toUpperCase(),
      notes: notes || '',
      markedByAdminEmail: authResult.user.email || 'admin@geonixa.com',
      createdAt: now,
      updatedAt: now,
    };

    const res = await attendanceCol.insertOne(doc);

    return NextResponse.json({
      ...doc,
      id: res.insertedId.toString(),
      success: true,
    });
  } catch (error: unknown) {
    console.error('Error saving mentor attendance:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
