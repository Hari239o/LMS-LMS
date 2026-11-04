import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User, Course } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();
    const userName = (user.name || '').toLowerCase().trim();

    const db = await (await import('@/lib/server/db')).getDb();
    const coursesCol = await getCollection<Course>('courses');
    const usersCol = await getCollection<User>('users');

    const [courses, mentorProfile, userDoc] = await Promise.all([
      coursesCol.find({}).toArray(),
      db.collection('mentor_profiles').findOne(
        userEmail ? { $or: [{ mentorEmail: userEmail }, { contactEmail: userEmail }, { email: userEmail }, { userId }] } : {}
      ).catch(() => null),
      db.collection('users').findOne(
        userEmail ? { $or: [{ email: userEmail }, { _id: userId ? { $in: [userId] } : undefined }] } : {}
      ).catch(() => null)
    ]);

    const mentorIdentifiers = new Set<string>();
    if (userEmail) mentorIdentifiers.add(userEmail);
    if (userName) mentorIdentifiers.add(userName);
    if (userId) mentorIdentifiers.add(userId);
    if (mentorProfile?.displayName) mentorIdentifiers.add((mentorProfile.displayName as string).toLowerCase().trim());
    if (mentorProfile?.contactEmail) mentorIdentifiers.add((mentorProfile.contactEmail as string).toLowerCase().trim());
    if (userDoc?.name) mentorIdentifiers.add((userDoc.name as string).toLowerCase().trim());

    const rawTokens: string[] = [
      ...(Array.isArray(userDoc?.assignedCourses) ? userDoc.assignedCourses : []),
      ...(Array.isArray(mentorProfile?.assignedCourses) ? mentorProfile.assignedCourses : []),
      ...(mentorProfile?.assignedCourse ? [mentorProfile.assignedCourse as string] : []),
      ...(mentorProfile?.courseId ? [mentorProfile.courseId as string] : []),
    ];
    const assignedTokens = new Set<string>(rawTokens.map((t) => (t || '').toLowerCase().trim()).filter(Boolean));

    // Gather all course and batch identifier tokens that belong to this mentor
    const mentorCourseTokens = new Set<string>();
    const directStudentEmails = new Set<string>();
    const studentCourseMap = new Map<string, { courseTitle: string; totalClasses: number }>();

    courses.forEach((c: any) => {
      const cId = c.id || c._id?.toString() || '';
      const parentTitle = (c.title || c.name || 'Assigned Course').trim();
      const parentTitleLower = parentTitle.toLowerCase();
      const cInstructorLower = (c.instructor || '').toLowerCase().trim();
      const cAssignedMentorNameLower = (c.assignedMentorName || '').toLowerCase().trim();
      const cAssignedMentorEmailLower = (c.assignedMentorEmail || '').toLowerCase().trim();
      const cAssignedMentorId = (c.assignedMentorId || c.mentorId || '').trim();

      const isCourseDirectMatch =
        (cAssignedMentorEmailLower && cAssignedMentorEmailLower === userEmail) ||
        (cAssignedMentorId && cAssignedMentorId === userId) ||
        (cAssignedMentorNameLower && mentorIdentifiers.has(cAssignedMentorNameLower)) ||
        (cInstructorLower && mentorIdentifiers.has(cInstructorLower)) ||
        assignedTokens.has(cId.toLowerCase()) ||
        assignedTokens.has(parentTitleLower);

      if (isCourseDirectMatch) {
        mentorCourseTokens.add(cId.toLowerCase());
        mentorCourseTokens.add(parentTitleLower);
        (c.enrolledStudents || c.assignedStudentEmails || []).forEach((em: string) => {
          const emLower = (em || '').toLowerCase().trim();
          if (emLower) {
            directStudentEmails.add(emLower);
            if (!studentCourseMap.has(emLower)) {
              studentCourseMap.set(emLower, {
                courseTitle: parentTitle,
                totalClasses: (c.curriculum || []).length || 20,
              });
            }
          }
        });
      }

      const folders = Array.isArray(c.mentorFolders) ? c.mentorFolders : [];
      folders.forEach((folder: any) => {
        const fEmail = (folder.mentorEmail || '').toLowerCase().trim();
        const fName = (folder.mentorName || '').toLowerCase().trim();
        const fId = folder.mentorId || folder.id || '';
        const fNameLower = (folder.name || '').toLowerCase().trim();
        const comboTitle = `${parentTitle} - ${folder.name || 'Cohort'}`.trim();

        const isAssigned =
          (fEmail && fEmail === userEmail) ||
          (fName && mentorIdentifiers.has(fName)) ||
          (fId && fId === userId) ||
          assignedTokens.has(folder.id.toLowerCase()) ||
          assignedTokens.has(fNameLower) ||
          assignedTokens.has(comboTitle.toLowerCase()) ||
          (isCourseDirectMatch && (!fEmail || fEmail === userEmail) && (!fName || mentorIdentifiers.has(fName) || fName === 'assigned mentor'));

        if (isAssigned) {
          mentorCourseTokens.add(folder.id.toLowerCase());
          mentorCourseTokens.add(fNameLower);
          mentorCourseTokens.add(comboTitle.toLowerCase());
          mentorCourseTokens.add(parentTitleLower);
          const fTotalClasses = folder.classes?.length || (c.curriculum || []).length || 16;
          (folder.assignedStudentEmails || []).forEach((em: string) => {
            const emLower = (em || '').toLowerCase().trim();
            if (emLower) {
              directStudentEmails.add(emLower);
              studentCourseMap.set(emLower, {
                courseTitle: `${parentTitle}: ${folder.name}`,
                totalClasses: fTotalClasses,
              });
            }
          });
        }
      });
    });

    if (mentorCourseTokens.size === 0 && directStudentEmails.size === 0) {
      return NextResponse.json({
        students: [],
        stats: { totalStudents: 0, needSupport: 0, activeThisWeek: 0 },
      });
    }

    const students = await usersCol
      .find({
        $or: [
          { role: { $in: ['STUDENT', 'ROLE_STUDENT', 'student', 'Student'] } },
          { email: { $in: Array.from(directStudentEmails) } },
        ],
      })
      .sort({ createdAt: -1 })
      .toArray();

    const seenEmails = new Set<string>();
    const filteredUsers = students.filter((s) => {
      const emailLower = (s.email || '').toLowerCase().trim();
      if (!emailLower || seenEmails.has(emailLower)) return false;

      const studentTokens = [
        ...(Array.isArray(s.enrolledCourses) ? s.enrolledCourses : []),
        ...(Array.isArray(s.assignedCourses) ? s.assignedCourses : []),
        ...(Array.isArray(s.courses) ? s.courses : []),
        ...(s.course ? [s.course] : []),
        ...(s.batch ? [s.batch] : []),
      ].map((crs) => String(crs).toLowerCase().trim()).filter(Boolean);

      const matches =
        directStudentEmails.has(emailLower) ||
        studentTokens.some((crs) => {
          if (mentorCourseTokens.has(crs)) return true;
          for (const mToken of mentorCourseTokens) {
            if (mToken === crs) return true;
            if (crs.length > 2 && mToken.length > 2 && (crs.includes(mToken) || mToken.includes(crs))) return true;
          }
          return false;
        });

      if (matches) {
        seenEmails.add(emailLower);
        return true;
      }
      return false;
    });

    // Also include any direct student emails not yet registered in users collection
    const uncreatedStudents: Array<{
      id: string;
      name: string;
      email: string;
      cohort: string;
      learningHours: number;
      status: string;
      enrolledCourses: string[];
    }> = [];

    directStudentEmails.forEach((em) => {
      if (!seenEmails.has(em)) {
        seenEmails.add(em);
        const namePart = em.split('@')[0].replace(/[._-]/g, ' ');
        const capName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        uncreatedStudents.push({
          id: `unreg-${em}`,
          name: capName,
          email: em,
          cohort: '2026-A',
          learningHours: 0,
          status: 'Enrolled',
          enrolledCourses: [studentCourseMap.get(em)?.courseTitle || 'Assigned Course'],
        });
      }
    });

    const allMatchedStudents = [...filteredUsers, ...uncreatedStudents];
    const studentEmails = allMatchedStudents.map((s) => (s.email || '').toLowerCase().trim()).filter(Boolean);

    // Fetch submissions for these students
    const submissions = studentEmails.length > 0
      ? await db.collection('assignment_submissions').find({
          studentEmail: { $in: studentEmails },
        }).sort({ submittedAt: -1 }).toArray().catch(() => [])
      : [];

    const normalized = allMatchedStudents.map((s, idx) => {
      const emailLower = (s.email || '').toLowerCase().trim();
      let courseInfo = studentCourseMap.get(emailLower);
      if (!courseInfo) {
        const fallbackTitle =
          (s.enrolledCourses && s.enrolledCourses.find((c: string) => !c.startsWith('mf-') && !/^[0-9a-f]{24}$/i.test(c))) ||
          (s as any).course ||
          (courses.length > 0 ? courses[0].title : 'Assigned Track');
        courseInfo = {
          courseTitle: fallbackTitle,
          totalClasses: 20,
        };
      }

      const sSubmissions = submissions.filter((sub) => (sub.studentEmail || '').toLowerCase().trim() === emailLower);
      const graded = sSubmissions.filter((sub) => typeof sub.grade === 'number' || typeof sub.score === 'number');
      const assignmentAvg = graded.length > 0
        ? `${Math.round(graded.reduce((sum, g) => sum + (Number(g.grade ?? g.score) || 0), 0) / graded.length)}%`
        : sSubmissions.length > 0
        ? 'Pending Review'
        : 'No submissions';

      // Real lessons completed / progress calculation
      const completedClasses = Math.min(courseInfo.totalClasses, sSubmissions.length);
      const progress = courseInfo.totalClasses > 0 ? Math.round((completedClasses / courseInfo.totalClasses) * 100) : 0;

      const recentActivities: string[] = [];
      sSubmissions.slice(0, 3).forEach((sub) => {
        const title = sub.assignmentTitle || sub.title || 'Assignment';
        const dateStr = sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : 'Recently';
        recentActivities.push(`Submitted "${title}" - ${dateStr}`);
      });
      if (recentActivities.length === 0) {
        recentActivities.push('Enrolled in course by administrator');
        recentActivities.push('Ready for upcoming live lab');
      }

      const lastActive = sSubmissions.length > 0
        ? 'Today'
        : (s as any).createdAt && Date.now() - new Date((s as any).createdAt).getTime() < 86400000 * 2
        ? 'Today'
        : 'Active this week';

      return {
        id: (s as any).id || (s as any)._id?.toString() || `stu-${idx + 1}`,
        name: s.name || emailLower.split('@')[0],
        email: s.email,
        course: courseInfo.courseTitle,
        progress: progress,
        lastActive: lastActive,
        lessonsCompleted: `${completedClasses} / ${courseInfo.totalClasses}`,
        assignmentAvg: assignmentAvg,
        lastActiveDetail: lastActive === 'Today' ? 'Today, recently active' : 'Active this cohort',
        note: `Enrolled in ${courseInfo.courseTitle}. Track progress and reviews.`,
        recentActivities: recentActivities,
        status: s.status || 'Active',
      };
    });

    const needSupportCount = normalized.filter((s) => s.progress < 30).length;
    const activeThisWeekCount = normalized.length;

    return NextResponse.json({
      students: normalized,
      stats: {
        totalStudents: normalized.length,
        needSupport: needSupportCount,
        activeThisWeek: activeThisWeekCount,
      },
    });
  } catch (error: unknown) {
    console.error('Error fetching mentor students:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
