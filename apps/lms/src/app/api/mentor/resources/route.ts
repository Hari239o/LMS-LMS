import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Document } from 'mongodb';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const course = searchParams.get('course');
    const batch = searchParams.get('batch');

    const db = await getDb();
    const filter: Record<string, unknown> = {};

    if (course && course !== 'All Courses' && course !== 'All') {
      filter.courseName = course;
    }
    if (batch && batch !== 'All Batches' && batch !== 'All') {
      filter.batch = batch;
    }

    const resources = await db
      .collection('course_resources')
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray()
      .catch(() => []);

    return NextResponse.json(
      resources.map((r: Document) => ({
        id: String(r._id || r.id),
        title: r.title || 'Learning Resource',
        courseName: r.courseName || 'Python Full Stack Bootcamp',
        batch: r.batch || 'Batch 1',
        resourceType: r.resourceType || 'PDF',
        fileUrl: r.fileUrl || '',
        fileName: r.fileName || '',
        fileSize: r.fileSize || '',
        externalUrl: r.externalUrl || '',
        content: r.content || '',
        description: r.description || '',
        mentorId: r.mentorId || '',
        mentorName: r.mentorName || 'Assigned Mentor',
        createdAt: Number(r.createdAt || Date.now()),
      }))
    );
  } catch (error: unknown) {
    console.error('Error fetching resources:', error);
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
      courseName,
      batch,
      resourceType,
      fileUrl,
      fileName,
      fileSize,
      externalUrl,
      content,
      description,
    } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: 'Resource title is required' }, { status: 400 });
    }

    const db = await getDb();
    const now = Date.now();

    const resource = {
      title: title.trim(),
      courseName: courseName || 'Python Full Stack Bootcamp',
      batch: batch || 'Batch 1',
      resourceType: resourceType || 'PDF',
      fileUrl: fileUrl || '',
      fileName: fileName || '',
      fileSize: fileSize || '',
      externalUrl: externalUrl || '',
      content: content || '',
      description: description?.trim() || '',
      mentorId: user.id || String(user._id || ''),
      mentorName: user.name || 'Course Mentor',
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection('course_resources').insertOne(resource);

    return NextResponse.json({
      success: true,
      message: 'Resource published to batch successfully',
      resource: {
        ...resource,
        id: result.insertedId.toString(),
      },
    });
  } catch (error: unknown) {
    console.error('Error creating resource:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
