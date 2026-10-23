import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { AttendanceRecord } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const attendanceCol = await getCollection<AttendanceRecord>('attendance_records');
    const records = await attendanceCol.find({}).sort({ date: -1 }).toArray();

    return NextResponse.json(
      records.map((r) => ({ ...r, id: r.id || r._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching attendance:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const attendanceCol = await getCollection<AttendanceRecord>('attendance_records');
    const now = Date.now();

    const record: AttendanceRecord = {
      courseId: body.courseId || 'general',
      classId: body.classId,
      date: body.date || new Date().toISOString().split('T')[0],
      attendees: body.attendees || [],
      createdAt: now,
    };

    const res = await attendanceCol.insertOne(record);
    return NextResponse.json({ ...record, id: res.insertedId.toString() });
  } catch (error: any) {
    console.error('Error saving attendance:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
