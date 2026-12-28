import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { computeFolderUnlockState, getStudentEnrollmentContext } from '@/lib/server/course-access';
import { Course } from '@/lib/server/types';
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
    const ctx = await getStudentEnrollmentContext(db, authResult.user);

    const allowedTokens = new Set<string>(ctx.tokens);
    if (ctx.role === 'STUDENT') {
      const allCourses = await db.collection<Course>('courses').find({}).toArray().catch(() => []);
      for (const c of allCourses) {
        const { hasCourseAccess, unlockedFolderIds } = computeFolderUnlockState(c, ctx);
        if (hasCourseAccess) {
          if (c._id) allowedTokens.add(c._id.toString().toLowerCase());
          if (c.id) allowedTokens.add(c.id.toLowerCase());
          if (c.title) allowedTokens.add(c.title.toLowerCase());
          if (c.name) allowedTokens.add(c.name.toLowerCase());
          for (const f of c.mentorFolders || []) {
            if (unlockedFolderIds.has(f.id)) {
              if (f.id) allowedTokens.add(f.id.toLowerCase());
              if (f.name) allowedTokens.add(f.name.toLowerCase());
            }
          }
        }
      }

      if (allowedTokens.size === 0) {
        return NextResponse.json([]);
      }
    }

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

    const visibleResources = ctx.role === 'STUDENT'
      ? resources.filter((r: Document) => {
          const rCourse = String(r.courseName || '').toLowerCase().trim();
          const rCourseId = String(r.courseId || '').toLowerCase().trim();
          const rBatch = String(r.batch || '').toLowerCase().trim();
          return (
            (rCourseId && allowedTokens.has(rCourseId)) ||
            (rCourse && allowedTokens.has(rCourse)) ||
            (rBatch && allowedTokens.has(rBatch))
          );
        })
      : resources;

    return NextResponse.json(
      visibleResources.map((r: Document) => ({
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
