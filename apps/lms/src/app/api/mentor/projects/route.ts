import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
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

    if (type === 'submissions') {
      const submissions = await db
        .collection('project_submissions')
        .find({})
        .sort({ submittedAt: -1 })
        .toArray();
      const normalized = (submissions || []).map((s) => ({
        ...s,
        id: s.id || s._id?.toString(),
      }));
      return NextResponse.json(normalized);
    }

    const projects = await db
      .collection('project_briefs')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const normalized = (projects || []).map((p) => ({
      ...p,
      id: p.id || p._id?.toString(),
    }));

    return NextResponse.json(normalized);
  } catch (error: unknown) {
    console.error('Error fetching projects:', error);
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
      deadline,
    } = body;

    if (!title || !courseTitle) {
      return NextResponse.json({ error: 'Title and course are required' }, { status: 400 });
    }

    if (!pdfUrl) {
      return NextResponse.json({ error: 'Please upload a project brief PDF' }, { status: 400 });
    }

    const db = await getDb();
    const now = Date.now();

    const project = {
      title: title.trim(),
      assignTo: assignTo === 'INDIVIDUAL' ? 'INDIVIDUAL' : 'COURSE',
      courseId: courseId || '',
      courseTitle: courseTitle.trim(),
      studentId: studentId || '',
      studentName: studentName || '',
      studentEmail: studentEmail || '',
      pdfUrl: pdfUrl.trim(),
      pdfFileName: pdfFileName || 'project.pdf',
      pdfSize: pdfSize || 0,
      description: (description || '').trim(),
      dueDate: dueDate || deadline || '',
      deadline: dueDate || deadline || '',
      mentorId: user.id || user._id?.toString() || '',
      mentorName: user.name || 'Mentor',
      createdAt: now,
      status: 'PUBLISHED',
    };

    const res = await db.collection('project_briefs').insertOne(project);
    return NextResponse.json({ ...project, id: res.insertedId.toString() }, { status: 201 });
  } catch (error: unknown) {
    console.error('Error creating project brief:', error);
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
      return NextResponse.json({ error: 'Project ID required' }, { status: 400 });
    }

    const db = await getDb();
    let filter: Record<string, unknown> = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    await db.collection('project_briefs').deleteOne(filter);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Error deleting project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
