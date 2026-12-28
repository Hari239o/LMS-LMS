import { NextResponse } from 'next/server';
import { getCollection, getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { computeFolderUnlockState, getStudentEnrollmentContext } from '@/lib/server/course-access';
import { Course, MentorFolder, CourseClass } from '@/lib/server/types';
import { ObjectId, Filter } from 'mongodb';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const authResult = await authenticateRequest(req, [
      'ROLE_MENTOR',
      'MENTOR',
      'ROLE_ADMIN',
      'ADMIN',
      'ROLE_STUDENT',
      'STUDENT',
    ]);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: authResult.status || 403 });
    }

    const { courseId } = await params;
    const db = await getDb();
    const coursesCol = db.collection<Course>('courses');
    let filter: Filter<Course> = {};
    try {
      filter = { _id: new ObjectId(courseId) } as Filter<Course>;
    } catch {
      filter = { id: courseId } as Filter<Course>;
    }

    const course = await coursesCol.findOne(filter);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const ctx = await getStudentEnrollmentContext(db, authResult.user);
    const { hasCourseAccess, unlockedFolderIds } = computeFolderUnlockState(course, ctx);

    const { searchParams } = new URL(req.url);
    const folderId = searchParams.get('folderId');

    if (folderId && course?.mentorFolders) {
      const folder = course.mentorFolders.find((f: MentorFolder) => f.id === folderId);
      if (folder) {
        if (ctx.role === 'STUDENT' && !unlockedFolderIds.has(folder.id)) {
          return NextResponse.json({ error: 'Forbidden: Admin course assignment required' }, { status: 403 });
        }
        return NextResponse.json(
          (folder.classes || []).map((c: CourseClass, idx: number) => ({
            id: c.id || `cls-${idx}`,
            title: c.title,
            duration: c.duration,
            videoUrl: c.videoUrl,
            notes: c.notes,
            resourceUrl: c.resourceUrl,
          }))
        );
      }
    }

    if (ctx.role === 'STUDENT' && !hasCourseAccess) {
      return NextResponse.json({ error: 'Forbidden: Admin course assignment required' }, { status: 403 });
    }

    return NextResponse.json((course as Record<string, unknown>)?.curriculum || []);
  } catch (error: unknown) {
    console.error('Error fetching curriculum:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const coursesCol = await getCollection<Course>('courses');
    let filter: Filter<Course> = {};
    try {
      filter = { _id: new ObjectId(courseId) } as Filter<Course>;
    } catch {
      filter = { id: courseId } as Filter<Course>;
    }

    await coursesCol.updateOne(filter, {
      $set: { curriculum: body, updatedAt: Date.now() },
    });

    return NextResponse.json({ success: true, curriculum: body });
  } catch (error: unknown) {
    console.error('Error updating curriculum:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
