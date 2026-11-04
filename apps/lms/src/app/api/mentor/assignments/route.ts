import { NextResponse } from 'next/server';
import { getCollection, getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { AssignmentSubmission } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const db = await getDb();

    if (type === 'assignments') {
      const assignments = await db
        .collection('assignments')
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
      const normalized = (assignments || []).map((a) => ({
        ...a,
        id: a.id || a._id?.toString(),
      }));
      return NextResponse.json(normalized);
    }

    const assignmentsCol = await getCollection<AssignmentSubmission>('assignment_submissions');
    const submissions = await assignmentsCol.find({}).sort({ submittedAt: -1 }).toArray();

    const normalized = (submissions || []).map((a) => ({
      ...a,
      id: a.id || a._id?.toString(),
    }));

    return NextResponse.json(normalized);
  } catch (error: unknown) {
    console.error('Error fetching assignments:', error);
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
    const {
      title,
      assignTo = 'COURSE',
      courseId,
      courseTitle,
      studentId,
      studentName,
      studentEmail,
      pdfUrl,
      pdfFileName,
      pdfSize,
      description,
      dueDate,
      maxScore,
    } = body;

    if (!title || !courseTitle) {
      return NextResponse.json({ error: 'Title and course are required' }, { status: 400 });
    }

    if (!pdfUrl) {
      return NextResponse.json({ error: 'Please upload a PDF file for this assignment' }, { status: 400 });
    }

    const db = await getDb();
    const newAssignment = {
      title: title.trim(),
      assignTo: assignTo === 'INDIVIDUAL' ? 'INDIVIDUAL' : 'COURSE',
      courseId: courseId || '',
      courseTitle: courseTitle.trim(),
      studentId: studentId || '',
      studentName: studentName || '',
      studentEmail: studentEmail || '',
      pdfUrl: pdfUrl.trim(),
      pdfFileName: pdfFileName || 'assignment.pdf',
      pdfSize: pdfSize || 0,
      description: (description || '').trim(),
      dueDate: dueDate || '',
      maxScore: Number(maxScore) || 100,
      mentorId: authResult.user.id || authResult.user._id?.toString() || '',
      mentorName: authResult.user.name || 'Mentor',
      createdAt: Date.now(),
      status: 'PUBLISHED',
    };

    const result = await db.collection('assignments').insertOne(newAssignment);

    return NextResponse.json(
      {
        success: true,
        assignment: { ...newAssignment, id: result.insertedId.toString() },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error creating assignment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Assignment ID required' }, { status: 400 });
    }

    const db = await getDb();
    let filter: Record<string, unknown> = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    await db.collection('assignments').deleteOne(filter);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Error deleting assignment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

