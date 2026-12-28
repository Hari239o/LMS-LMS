import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { computeFolderUnlockState, getStudentEnrollmentContext } from '@/lib/server/course-access';
import { Course } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']).catch(() => ({
      authenticated: false,
      user: null
    }));

    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = await getDb();
    const user = authResult.user;
    const userEmail = (user.email || '').toLowerCase().trim();
    const userId = (user.id || user._id?.toString() || '').trim();

    const progressDocs = await db.collection('course_progress').find({
      $or: [
        ...(userId ? [{ userId }] : []),
        ...(userEmail ? [{ userEmail }] : [])
      ],
      completed: true
    }).toArray().catch(() => []);

    const userDoc = await db.collection('users').findOne({
      $or: [
        ...(user._id ? [{ _id: new ObjectId(user._id.toString()) }] : []),
        ...(user.id ? [{ id: user.id }] : []),
        { email: userEmail }
      ]
    }).catch(() => null);

    const completedClasses = Array.from(new Set([
      ...progressDocs.map((p) => String(p.classId || '')),
      ...(Array.isArray(userDoc?.completedClasses) ? userDoc.completedClasses.map(String) : [])
    ])).filter(Boolean);

    return NextResponse.json({
      success: true,
      completedClasses,
      courseProgress: userDoc?.courseProgress || {}
    });
  } catch (error: any) {
    console.error('Error fetching student progress:', error);
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']).catch(() => ({
      authenticated: false,
      user: null
    }));

    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { courseId, folderId, classId, completed = true } = body;

    if (!classId) {
      return NextResponse.json({ error: 'classId is required' }, { status: 400 });
    }

    const db = await getDb();
    const user = authResult.user;
    const userEmail = (user.email || '').toLowerCase().trim();
    const userId = (user.id || user._id?.toString() || '').trim();

    if (courseId) {
      const ctx = await getStudentEnrollmentContext(db, user);
      if (ctx.role === 'STUDENT') {
        const courseDoc = await db.collection<Course>('courses').findOne({
          $or: [
            ...(ObjectId.isValid(String(courseId)) ? [{ _id: new ObjectId(String(courseId)) }] : []),
            { id: String(courseId) },
            { title: String(courseId) },
          ],
        });
        if (!courseDoc) {
          return NextResponse.json({ error: 'Course not found' }, { status: 404 });
        }
        const { hasCourseAccess, unlockedFolderIds } = computeFolderUnlockState(courseDoc, ctx);
        const allowed = folderId ? unlockedFolderIds.has(String(folderId)) : hasCourseAccess;
        if (!allowed) {
          return NextResponse.json(
            { error: 'Forbidden: Admin course assignment required' },
            { status: 403 }
          );
        }
      }
    } else {
      const ctx = await getStudentEnrollmentContext(db, user);
      if (ctx.role === 'STUDENT') {
        return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
      }
    }

    const filter = user._id
      ? { _id: new ObjectId(user._id.toString()) }
      : { email: userEmail };

    const isCompleted = completed !== false;

    // 1. Upsert progress in dedicated course_progress collection
    await db.collection('course_progress').updateOne(
      {
        $or: [
          ...(userId ? [{ userId }] : []),
          ...(userEmail ? [{ userEmail }] : [])
        ],
        classId: String(classId)
      },
      {
        $set: {
          userId,
          userEmail,
          courseId: courseId ? String(courseId) : undefined,
          folderId: folderId ? String(folderId) : undefined,
          classId: String(classId),
          completed: isCompleted,
          updatedAt: Date.now()
        }
      },
      { upsert: true }
    );

    const todayStr = new Date().toISOString().split('T')[0];

    // 2. Update user's completedClasses array and record active study date
    if (isCompleted) {
      await db.collection('users').updateOne(filter, {
        $addToSet: {
          completedClasses: String(classId),
          activeStudyDates: todayStr,
        } as any,
        $set: { lastActiveDate: todayStr, updatedAt: Date.now() }
      });
    } else {
      await db.collection('users').updateOne(filter, {
        $pull: { completedClasses: String(classId) } as any,
        $set: { updatedAt: Date.now() }
      });
    }

    // 3. Compute new course/folder progress
    let calculatedProgress = 0;
    if (courseId) {
      try {
        const course = await db.collection('courses').findOne({
          $or: [
            ...(ObjectId.isValid(courseId) ? [{ _id: new ObjectId(courseId) }] : []),
            { id: courseId },
            { title: courseId }
          ]
        });

        if (course) {
          // Find the specific folder or use all classes
          let relevantClasses: any[] = [];
          if (folderId && Array.isArray(course.mentorFolders)) {
            const folder = course.mentorFolders.find((f: any) => f.id === folderId || f.name === folderId);
            if (folder && Array.isArray(folder.classes)) {
              relevantClasses = folder.classes;
            }
          }
          if (relevantClasses.length === 0 && Array.isArray(course.classes)) {
            relevantClasses = course.classes;
          }
          if (relevantClasses.length === 0 && Array.isArray(course.mentorFolders)) {
            relevantClasses = course.mentorFolders.flatMap((f: any) => f.classes || []);
          }

          if (relevantClasses.length > 0) {
            // Get all completed classes for user
            const allCompletedDocs = await db.collection('course_progress').find({
              $or: [
                ...(userId ? [{ userId }] : []),
                ...(userEmail ? [{ userEmail }] : [])
              ],
              completed: true
            }).toArray().catch(() => []);

            const completedIdSet = new Set([
              ...allCompletedDocs.map((p) => String(p.classId || '')),
              String(classId)
            ]);

            const completedCount = relevantClasses.filter((c: any) => {
              const cid = String(c.id || c._id?.toString() || '');
              return completedIdSet.has(cid);
            }).length;

            calculatedProgress = Math.min(100, Math.round((completedCount / relevantClasses.length) * 100));

            // Save course progress map in user doc
            const progressKey = folderId ? String(folderId) : String(courseId);
            await db.collection('users').updateOne(filter, {
              $set: {
                [`courseProgress.${progressKey}`]: calculatedProgress,
                [`courseProgress.${courseId}`]: calculatedProgress
              }
            });
          }
        }
      } catch (err) {
        console.warn('Could not compute exact course progress:', err);
      }
    }

    return NextResponse.json({
      success: true,
      completed: isCompleted,
      classId: String(classId),
      progress: calculatedProgress
    });
  } catch (error: any) {
    console.error('Error updating student progress:', error);
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 });
  }
}
