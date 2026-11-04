import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Document } from 'mongodb';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN']);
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
      filter.$or = [
        { batch: batch },
        { batch: 'All Batches' },
      ];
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
        mentorName: r.mentorName || 'Course Mentor',
        createdAt: Number(r.createdAt || Date.now()),
      }))
    );
  } catch (error: unknown) {
    console.error('Error fetching student resources:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
