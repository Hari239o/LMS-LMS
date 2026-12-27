import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { Exam } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const examsCol = await getCollection<Exam>('exams');
    const exams = await examsCol.find({}).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(
      exams.map((e) => ({ ...e, id: e.id || e._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching exams:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p5');
    if (rbacDenied) return rbacDenied;

    const user = authResult.user;
    const body = await req.json();
    const { title, courseId, description, scheduledDate, durationMinutes, totalMarks } = body;

    const examsCol = await getCollection<Exam>('exams');
    const now = Date.now();

    const exam: Exam = {
      courseId: courseId || 'general',
      mentorId: user.id || user._id?.toString(),
      title: title || 'Midterm Assessment',
      description: description || 'Comprehensive practical examination.',
      scheduledDate: scheduledDate || new Date().toISOString().split('T')[0],
      durationMinutes: durationMinutes ? Number(durationMinutes) : 90,
      totalMarks: totalMarks ? Number(totalMarks) : 100,
      status: 'PUBLISHED',
      createdAt: now,
    };

    const res = await examsCol.insertOne(exam);
    return NextResponse.json({ ...exam, id: res.insertedId.toString() });
  } catch (error: any) {
    console.error('Error creating exam:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
