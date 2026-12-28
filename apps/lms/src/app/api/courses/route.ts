import { NextResponse } from 'next/server';
import { getCollection, getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { getStudentEnrollmentContext, sanitizeCourseForViewer } from '@/lib/server/course-access';
import { Course } from '@/lib/server/types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req).catch(() => ({
      authenticated: false,
      user: null,
    }));
    const viewer = authResult.authenticated && authResult.user ? authResult.user : null;

    const db = await getDb();
    const coursesCol = db.collection<Course>('courses');
    const courses = await coursesCol.find({}).sort({ createdAt: -1 }).toArray();
    const ctx = await getStudentEnrollmentContext(db, viewer);

    const sanitized = courses.map((c) => sanitizeCourseForViewer(c, ctx));

    return NextResponse.json(sanitized, {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  } catch (error: unknown) {
    console.error('Error fetching courses:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const body = await req.json();
    const { title, name, code, instructor, description, folderId, thumbnail } = body;

    const courseTitle = title || name;
    if (!courseTitle || !courseTitle.trim()) {
      return NextResponse.json({ error: 'Course title is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    const now = Date.now();

    const courseDoc: Course = {
      title: courseTitle.trim(),
      code: code ? code.trim() : `CRS-${Math.floor(100 + Math.random() * 900)}`,
      instructor: instructor || user.name || 'Instructor',
      description: description || 'Master fundamental concepts and build practical projects.',
      folderId: folderId || null,
      workspaceId: user.workspaceId || 'default',
      thumbnail: thumbnail || null,
      mentorId: user.id || user._id?.toString(),
      enrolledCount: 0,
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    };

    const res = await coursesCol.insertOne(courseDoc);
    const id = res.insertedId.toString();

    return NextResponse.json({
      ...courseDoc,
      id,
    });
  } catch (error: any) {
    console.error('Error creating course:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
