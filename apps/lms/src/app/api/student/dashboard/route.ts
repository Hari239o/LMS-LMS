import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User } from '@/lib/server/types';
import { ObjectId, WithId, Document } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, [
      'ROLE_STUDENT',
      'STUDENT',
      'ROLE_ADMIN',
      'ADMIN',
      'ROLE_MENTOR',
      'MENTOR',
    ]);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Unauthorized' },
        { status: authResult.status || 401 }
      );
    }

    const db = await getDb();
    const user = authResult.user;

    const userEnrolledIds: string[] = [];
    let studentName = 'Student';
    let userDoc: WithId<User> | (User & { [key: string]: unknown }) | null = null;

    if (user) {
      userDoc = await db.collection<User>('users').findOne({
        $or: [
          ...(user._id ? [{ _id: new ObjectId(user._id.toString()) }] : []),
          ...(user.id ? [{ id: user.id }] : []),
          { email: user.email?.toLowerCase() }
        ]
      } as any) as WithId<User> | (User & { [key: string]: unknown }) | null;

      if (userDoc) {
        // Use the exact name filled by the student during profile creation/registration
        studentName = userDoc.name || (userDoc as Record<string, unknown>).fullName as string || user.name || 'Student';
        
        if (Array.isArray(userDoc.enrolledCourses)) {
          userEnrolledIds.push(...userDoc.enrolledCourses);
        }
        if (Array.isArray((userDoc as Record<string, unknown>).assignedCourses)) {
          userEnrolledIds.push(...((userDoc as Record<string, unknown>).assignedCourses as string[]));
        }
        if (Array.isArray((userDoc as Record<string, unknown>).batches)) {
          userEnrolledIds.push(...((userDoc as Record<string, unknown>).batches as string[]));
        }
        if (Array.isArray((userDoc as Record<string, unknown>).mainCourses)) {
          userEnrolledIds.push(...((userDoc as Record<string, unknown>).mainCourses as string[]));
        }
        if (Array.isArray((userDoc as Record<string, unknown>).referenceCourses)) {
          userEnrolledIds.push(...((userDoc as Record<string, unknown>).referenceCourses as string[]));
        }
        if ((userDoc as Record<string, unknown>).batch) {
          userEnrolledIds.push((userDoc as Record<string, unknown>).batch as string);
        }
        if ((userDoc as Record<string, unknown>).courseId) {
          userEnrolledIds.push((userDoc as Record<string, unknown>).courseId as string);
        }
        if ((userDoc as Record<string, unknown>).referenceCourse) {
          userEnrolledIds.push((userDoc as Record<string, unknown>).referenceCourse as string);
        }
      } else {
        studentName = user.name || 'Student';
      }
    }

    const userEmail = (userDoc?.email || user?.email || '').toLowerCase().trim();
    const userId = (userDoc?.id || userDoc?._id?.toString() || user?.id || user?._id?.toString() || '').trim();

    const [
      allCourses,
      liveList,
      mentorLiveList,
      progressList,
      studentBatches,
    ] = await Promise.all([
      db.collection('courses').find({}).toArray().catch(() => []),
      db.collection('live_classes').find({}).sort({ createdAt: -1 }).toArray().catch(() => []),
      db.collection('mentor_live_classes').find({}).sort({ createdAt: -1 }).toArray().catch(() => []),
      db.collection('course_progress').find({
        $or: [
          ...(userId ? [{ userId }] : []),
          ...(userEmail ? [{ userEmail }] : [])
        ],
        completed: true
      }).toArray().catch(() => []),
      userEmail
        ? db.collection('batches').find({
            studentEmails: { $regex: `^${userEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
          }).toArray().catch(() => [])
        : Promise.resolve([]),
    ]);

    for (const b of studentBatches as Document[]) {
      if (b.name) userEnrolledIds.push(String(b.name));
      if (b.courseName) userEnrolledIds.push(String(b.courseName));
      if (b.courseId) userEnrolledIds.push(String(b.courseId));
    }

    const completedClassSet = new Set<string>([
      ...progressList.map((p) => String(p.classId || '')),
      ...(Array.isArray(userDoc?.completedClasses) ? userDoc.completedClasses.map(String) : [])
    ]);

    const userCourseProgressMap = (userDoc?.courseProgress || {}) as Record<string, number>;

    // Build enrolled list based on courses and subfolders that user has access to
    const normalizedEnrolled = Array.from(new Set(userEnrolledIds.map((s) => String(s).trim().toLowerCase()).filter(Boolean)));
    const enrolledCourses: Array<{
      id: string;
      title: string;
      lesson: string;
      progress: number;
      image: string;
      totalClasses?: number;
      completedClasses?: number;
    }> = [];

    allCourses.forEach((c: Document) => {
      const cObjId = (c._id?.toString() || '').toLowerCase();
      const cCustomId = ((c.id as string) || '').toLowerCase();
      const cCode = ((c.code as string) || '').toLowerCase();
      const cId = cObjId || cCustomId;
      const cTitle = (c.title as string) || (c.name as string) || 'Masterclass';
      const cTitleLower = cTitle.toLowerCase();
      const cImage = (c.thumbnail as string) || '/images/course_machine_learning.png';

      // Check if student email/ID is in course enrolledStudents
      const enrolledStudentList: string[] = (
        Array.isArray(c.enrolledStudents) ? c.enrolledStudents : []
      ).map((e: unknown) => String(e).toLowerCase().trim());

      const isEnrolledAtCourseLevel = 
        (userEmail && enrolledStudentList.includes(userEmail)) ||
        (userId && enrolledStudentList.includes(userId)) ||
        (cObjId && normalizedEnrolled.includes(cObjId)) ||
        (cCustomId && normalizedEnrolled.includes(cCustomId)) ||
        (cCode && normalizedEnrolled.includes(cCode)) ||
        normalizedEnrolled.includes(cTitleLower);

      if (Array.isArray(c.mentorFolders) && c.mentorFolders.length > 0) {
        c.mentorFolders.forEach((f: Document) => {
          const fId = ((f.id as string) || '').toLowerCase();
          const fName = ((f.name as string) || '').toLowerCase();

          const folderStudents: string[] = [
            ...(Array.isArray(f.enrolledStudents) ? f.enrolledStudents : []),
            ...(Array.isArray(f.assignedStudentEmails) ? f.assignedStudentEmails : []),
            ...(Array.isArray(f.assignedStudentIds) ? f.assignedStudentIds : []),
          ].map((e: unknown) => String(e).toLowerCase().trim());

          const hasFolderAccess =
            isEnrolledAtCourseLevel ||
            (userEmail && folderStudents.includes(userEmail)) ||
            (userId && folderStudents.includes(userId)) ||
            normalizedEnrolled.some((sub) => {
              return (
                (fId && sub === fId) ||
                (fName && sub === fName) ||
                sub === `${cTitleLower} - ${fName}` ||
                (cObjId && fId && sub === `${cObjId}:${fId}`) ||
                (cCustomId && fId && sub === `${cCustomId}:${fId}`) ||
                (cObjId && sub === cObjId) ||
                (cCustomId && sub === cCustomId) ||
                sub === cTitleLower
              );
            });

          if (hasFolderAccess) {
            const folderClasses: any[] = Array.isArray(f.classes) ? f.classes : [];
            const totalClassesCount = folderClasses.length;
            const completedCount = folderClasses.filter((cls: any) => {
              const clsId = String(cls.id || cls._id?.toString() || '');
              return (
                completedClassSet.has(clsId) ||
                completedClassSet.has(`${f.id}:${clsId}`) ||
                completedClassSet.has(`${cId}:${f.id}:${clsId}`)
              );
            }).length;

            const calculatedProgress = totalClassesCount > 0
              ? Math.min(100, Math.round((completedCount / totalClassesCount) * 100))
              : 0;

            const savedProgress = userCourseProgressMap[f.id] ?? userCourseProgressMap[cId];
            const finalProgress = typeof savedProgress === 'number'
              ? Math.max(calculatedProgress, savedProgress)
              : calculatedProgress;

            const nextUncompleted = folderClasses.find((cls: any) => {
              const clsId = String(cls.id || cls._id?.toString() || '');
              return !(
                completedClassSet.has(clsId) ||
                completedClassSet.has(`${f.id}:${clsId}`) ||
                completedClassSet.has(`${cId}:${f.id}:${clsId}`)
              );
            });
            const lessonSummary =
              totalClassesCount === 0
                ? `Mentor: ${f.mentorName || 'Assigned Mentor'} · Curriculum updating`
                : nextUncompleted
                ? `${nextUncompleted.title || 'Next Class'} (${completedCount}/${totalClassesCount} completed)`
                : `All ${totalClassesCount} classes completed`;

            enrolledCourses.push({
              id: `${c._id?.toString() || c.id}?folderId=${f.id}`,
              title: `${cTitle}: ${f.name}`,
              lesson: lessonSummary,
              progress: finalProgress,
              image: cImage,
              totalClasses: totalClassesCount,
              completedClasses: completedCount,
            });
          }
        });
      } else if (isEnrolledAtCourseLevel) {
        const courseClasses: any[] = Array.isArray(c.classes) ? c.classes : [];
        const totalClassesCount = courseClasses.length;
        const completedCount = courseClasses.filter((cls: any) => {
          const clsId = String(cls.id || cls._id?.toString() || '');
          return completedClassSet.has(clsId) || completedClassSet.has(`${cId}:${clsId}`);
        }).length;

        const calculatedProgress = totalClassesCount > 0
          ? Math.min(100, Math.round((completedCount / totalClassesCount) * 100))
          : 0;

        const savedProgress = userCourseProgressMap[cId];
        const finalProgress = typeof savedProgress === 'number'
          ? Math.max(calculatedProgress, savedProgress)
          : calculatedProgress;

        enrolledCourses.push({
          id: c._id?.toString() || c.id,
          title: cTitle,
          lesson: `${(c.category as string) || 'Specialized Track'}`,
          progress: finalProgress,
          image: cImage,
          totalClasses: totalClassesCount,
          completedClasses: completedCount,
        });
      }
    });

    // Merge and deduplicate live classes from both mentor and admin (strictly unique)
    const liveClassesMap = new Map<string, Record<string, unknown>>();
    [...liveList, ...mentorLiveList].forEach((cl: Document) => {
      const docId = cl._id?.toString() || (cl.id as string) || '';
      const normTitle = ((cl.title as string) || (cl.courseName as string) || '').toLowerCase().trim();
      const normDate = ((cl.scheduledDate as string) || '').toLowerCase().trim();
      const normTime = ((cl.time as string) || (cl.scheduledTime as string) || '').toLowerCase().trim();
      const normCourse = ((cl.courseId as string) || (cl.courseName as string) || '').toLowerCase().trim();

      // Deduplicate key across identical live class sessions
      const key = `${normTitle}_${normDate}_${normTime}_${normCourse}` || docId;
      if (key && !liveClassesMap.has(key)) {
        liveClassesMap.set(key, {
          id: docId || key,
          title: cl.title || cl.courseName || 'Live Mentorship Lab',
          courseName: cl.courseName || cl.courseTitle || 'Live Class',
          courseId: cl.courseId || '',
          instructor: cl.mentorName || cl.instructorName || cl.instructor || 'Lead Mentor',
          scheduledDate: cl.scheduledDate || 'Today',
          time: cl.time || cl.scheduledTime || '14:00 ET',
          durationMinutes: cl.durationMinutes || 60,
          status: cl.status || 'Upcoming',
          meetingLink: cl.meetingLink || '',
          meetingId: cl.meetingId || '',
          passcode: cl.passcode || '',
          batch: cl.batch || 'All Batches',
          createdAt: cl.createdAt || Date.now(),
        });
      }
    });

    const allClasses = Array.from(liveClassesMap.values());

    // Students strictly only have access to live classes for courses they are actively enrolled in
    const enrolledCourseIds = new Set(enrolledCourses.map((ec) => ec.id.split('?')[0].toLowerCase()));
    const enrolledCourseTitles = new Set(enrolledCourses.map((ec) => ec.title.toLowerCase()));

    const upcomingSessions = (enrolledCourses.length === 0 && normalizedEnrolled.length === 0)
      ? []
      : allClasses.filter((cl: Record<string, unknown>) => {
          const cId = ((cl.courseId as string) || '').toLowerCase().trim();
          const cName = ((cl.courseName as string) || '').toLowerCase().trim();
          return (
            (cId && (enrolledCourseIds.has(cId) || normalizedEnrolled.includes(cId))) ||
            (cName && Array.from(enrolledCourseTitles).some((t) => t.includes(cName) || cName.includes(t))) ||
            normalizedEnrolled.some((sub) => sub === cId || (cName && (cName.includes(sub) || sub.includes(cName))))
          );
        });

    // 1. Total courses they enrolled
    const enrolledCount = enrolledCourses.length;
    const enrolledCoursesDisplay = `${enrolledCount} ${enrolledCount === 1 ? 'Course' : 'Courses'}`;

    // 2. How many hours / minutes they watched (dynamic from user's actual watched learning hours)
    const watchedHoursRaw = typeof userDoc?.learningHours === 'number'
      ? userDoc.learningHours
      : typeof userDoc?.watchedHours === 'number'
      ? userDoc.watchedHours
      : typeof userDoc?.watchTimeHours === 'number'
      ? userDoc.watchTimeHours
      : 0;
    const watchedSecondsRaw = typeof (userDoc as Record<string, unknown>)?.watchedSeconds === 'number'
      ? ((userDoc as Record<string, unknown>).watchedSeconds as number)
      : Math.round(watchedHoursRaw * 3600);
    const totalMinutes = Math.round(watchedSecondsRaw / 60);

    const formattedLearningHours = watchedSecondsRaw <= 0
      ? '0 Hours'
      : watchedSecondsRaw < 3600
      ? `${Math.max(1, totalMinutes)} ${Math.max(1, totalMinutes) === 1 ? 'Min' : 'Mins'}`
      : `${(watchedSecondsRaw / 3600).toFixed(1).replace(/\.0$/, '')} Hours`;

    // 3. Real-time dynamic Study Streak (record today's visit & compute consecutive active days)
    const todayStr = new Date().toISOString().split('T')[0];
    const existingDatesRaw = Array.isArray((userDoc as Record<string, unknown>)?.activeStudyDates)
      ? ((userDoc as Record<string, unknown>).activeStudyDates as unknown[]).map(String)
      : [];
    const activeDatesSet = new Set<string>([...existingDatesRaw, todayStr]);

    if (userDoc?._id) {
      await db.collection('users').updateOne(
        { _id: userDoc._id },
        {
          $addToSet: { activeStudyDates: todayStr } as Record<string, unknown>,
          $set: { lastActiveDate: todayStr },
        }
      ).catch(() => {});
    }

    // Compute consecutive days ending today
    let consecutiveStreak = 0;
    const cursorDate = new Date();
    for (let i = 0; i < 365; i++) {
      const dateKey = cursorDate.toISOString().split('T')[0];
      if (activeDatesSet.has(dateKey)) {
        consecutiveStreak += 1;
        cursorDate.setUTCDate(cursorDate.getUTCDate() - 1);
      } else {
        break;
      }
    }

    const userCreatedAt = userDoc?.createdAt ? new Date(userDoc.createdAt).getTime() : Date.now();
    const diffMs = Math.max(0, Date.now() - userCreatedAt);
    const calculatedDays = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1);
    const daysUsingLms = Math.max(
      consecutiveStreak,
      typeof userDoc?.studyStreak === 'number' && userDoc.studyStreak > 0 ? userDoc.studyStreak : 0,
      existingDatesRaw.length > 0 ? consecutiveStreak : calculatedDays
    );

    const studyStreakDisplay = `${daysUsingLms} ${daysUsingLms === 1 ? 'Day' : 'Days'}`;

    const totalClassesCount = enrolledCourses.reduce((sum, ec) => sum + (ec.totalClasses || 0), 0);
    const completedClassesCount = enrolledCourses.reduce((sum, ec) => sum + (ec.completedClasses || 0), 0);
    const avgProgress = enrolledCount > 0
      ? Math.round(enrolledCourses.reduce((sum, ec) => sum + (ec.progress || 0), 0) / enrolledCount)
      : 0;

    const isProfileCompleted = Boolean(
      userDoc?.isProfileCompleted || (
        userDoc?.name &&
        userDoc?.phone &&
        userDoc?.location &&
        userDoc?.learningGoal &&
        (userDoc?.about || userDoc?.bio)
      )
    );

    return NextResponse.json(
      {
        status: 'OPERATIONAL',
        studentName,
        isProfileCompleted,
        stats: {
          enrolledCourses: enrolledCoursesDisplay,
          learningHours: formattedLearningHours,
          studyStreak: studyStreakDisplay,
          enrolledCount,
          totalMinutes,
          completedClassesCount,
          totalClassesCount,
          avgProgress,
          activeDaysCount: activeDatesSet.size,
        },
        enrolledCourses,
        upcomingSessions,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error fetching student dashboard:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
