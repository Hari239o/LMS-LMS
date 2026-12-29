import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course, MentorFolder } from '@/lib/server/types';

import { ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Forbidden' },
        { status: authResult.status || 403 }
      );
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();
    const userName = (user.name || '').toLowerCase().trim();

    const db = await getDb();

    // 1. Fetch user doc to get any assignedCourses directly on user
    const userOrFilter: Record<string, unknown>[] = [];
    if (userEmail) userOrFilter.push({ email: userEmail });
    if (userId && ObjectId.isValid(userId)) userOrFilter.push({ _id: new ObjectId(userId) });
    if (userId) userOrFilter.push({ id: userId });

    const userDoc = userOrFilter.length > 0
      ? await db.collection('users').findOne({ $or: userOrFilter }).catch(() => null)
      : null;

    // Fetch courses, transactions, profile, live classes, issues, assignments, reports concurrently
    const [
      allCourses,
      mentorProfile,
      transactionsList,
      liveClassesList,
      assignmentSubmissions,
      studentIssuesList,
      monthlyReportsList,
      attendanceRecords,
    ] = await Promise.all([
      db.collection('courses').find({}).sort({ createdAt: -1 }).toArray().catch(() => []),
      db.collection('mentor_profiles').findOne(
        userEmail ? { $or: [{ mentorEmail: userEmail }, { contactEmail: userEmail }, { email: userEmail }, { userId }] } : {}
      ).catch(() => null),
      db.collection('mentor_transactions').find(
        userId ? { $or: [{ mentorId: userId }, { mentorEmail: userEmail }] } : {}
      ).toArray().catch(() => []),
      db.collection('live_classes').find({}).sort({ scheduledDate: 1 }).limit(10).toArray().catch(() => []),
      db.collection('assignment_submissions').find({}).sort({ submittedAt: -1 }).limit(50).toArray().catch(() => []),
      db.collection('student_issues').find({}).sort({ createdAt: -1 }).limit(15).toArray().catch(() => []),
      db.collection('monthly_reports').find(
        userId ? { $or: [{ mentorId: userId }, { mentorId: { $exists: false } }] } : {}
      ).sort({ createdAt: -1 }).limit(10).toArray().catch(() => []),
      db.collection('mentor_attendance_records').find(
        userEmail ? { $or: [{ mentorEmail: userEmail }, { mentorId: userId }] } : {}
      ).sort({ createdAt: -1 }).limit(50).toArray().catch(() => []),
    ]);

    // 2. Build set of mentor identifiers for strict matching
    const mentorIdentifiers = new Set<string>();
    if (userEmail) mentorIdentifiers.add(userEmail);
    if (userName) mentorIdentifiers.add(userName);
    if (userId) mentorIdentifiers.add(userId);
    if (mentorProfile?.displayName) mentorIdentifiers.add((mentorProfile.displayName as string).toLowerCase().trim());
    if (mentorProfile?.contactEmail) mentorIdentifiers.add((mentorProfile.contactEmail as string).toLowerCase().trim());
    if (userDoc?.name) mentorIdentifiers.add((userDoc.name as string).toLowerCase().trim());

    // Explicitly assigned course tokens from user doc or mentor profile
    const rawTokens: string[] = [
      ...(Array.isArray(userDoc?.assignedCourses) ? userDoc.assignedCourses : []),
      ...(Array.isArray(mentorProfile?.assignedCourses) ? mentorProfile.assignedCourses : []),
      ...(mentorProfile?.assignedCourse ? [mentorProfile.assignedCourse as string] : []),
      ...(mentorProfile?.courseId ? [mentorProfile.courseId as string] : []),
    ];
    const assignedTokens = new Set<string>(rawTokens.map((t) => (t || '').toLowerCase().trim()).filter(Boolean));

    // 3. Identify strictly assigned courses for this particular mentor
    interface DynamicCourseItem {
      id: string;
      courseId: string;
      folderId?: string;
      title: string;
      subCourseName?: string;
      parentCourseTitle: string;
      category: string;
      status: string;
      students: number;
      revenue: string;
      rating: number;
      classesCount: number;
      materials: Array<{ id: string; title: string; type: string; status: string; url?: string }>;
      attendance: {
        averagePercent: number;
        sessionsHeld: number;
        totalSessions: number;
        lowAttendanceCount: number;
      };
    }

    const assignedCourses: DynamicCourseItem[] = [];
    const studentEmailsSet = new Set<string>();

    for (const rawCourse of allCourses) {
      const c = rawCourse as unknown as Course;
      const cId = c.id || c._id?.toString() || '';
      const parentTitle = c.title || c.name || 'Core Curriculum';
      const parentTitleLower = parentTitle.toLowerCase().trim();
      const cInstructorLower = (c.instructor || '').toLowerCase().trim();
      const cAssignedMentorNameLower = ((c as unknown as { assignedMentorName?: string }).assignedMentorName || '').toLowerCase().trim();
      const cAssignedMentorEmailLower = ((c as unknown as { assignedMentorEmail?: string }).assignedMentorEmail || '').toLowerCase().trim();
      const cAssignedMentorId = ((c as unknown as { assignedMentorId?: string }).assignedMentorId || c.mentorId || '').trim();

      const isCourseDirectMatch =
        (cAssignedMentorEmailLower && cAssignedMentorEmailLower === userEmail) ||
        (cAssignedMentorId && cAssignedMentorId === userId) ||
        (cAssignedMentorNameLower && mentorIdentifiers.has(cAssignedMentorNameLower)) ||
        (cInstructorLower && mentorIdentifiers.has(cInstructorLower)) ||
        assignedTokens.has(cId.toLowerCase()) ||
        assignedTokens.has(parentTitleLower);

      const folders: MentorFolder[] = Array.isArray(c.mentorFolders) ? c.mentorFolders : [];
      let matchedAnyFolder = false;

      for (const folder of folders) {
        const fEmail = (folder.mentorEmail || '').toLowerCase().trim();
        const fName = (folder.mentorName || '').toLowerCase().trim();
        const fId = (folder as { mentorId?: string }).mentorId || folder.id || '';
        const fNameLower = (folder.name || '').toLowerCase().trim();
        const comboTitleLower = `${parentTitleLower} - ${fNameLower}`;

        const isFolderMatch =
          (fEmail && fEmail === userEmail) ||
          (fName && mentorIdentifiers.has(fName)) ||
          (fId && fId === userId) ||
          assignedTokens.has(folder.id.toLowerCase()) ||
          assignedTokens.has(fNameLower) ||
          assignedTokens.has(comboTitleLower) ||
          (isCourseDirectMatch && (!fEmail || fEmail === userEmail) && (!fName || mentorIdentifiers.has(fName) || fName === 'assigned mentor'));

        if (isFolderMatch) {
          matchedAnyFolder = true;
          const assignedEmails = folder.assignedStudentEmails || [];
          assignedEmails.forEach((em) => studentEmailsSet.add(em.toLowerCase()));
          const studentCount = assignedEmails.length || (folder.assignedStudentIds?.length || 0);
          const price = folder.price || c.price || 49;
          const revVal = studentCount * price;

          const materials = (folder.classes || []).map((cls, idx) => ({
            id: cls.id || `cls-${idx}`,
            title: cls.title || `Class ${idx + 1}`,
            type: cls.videoUrl ? 'Video' : 'Document',
            status: 'Live',
            url: cls.videoUrl,
          }));

          // Compute course-specific attendance from real records
          const matchingRecords = attendanceRecords.filter((r) => {
            const courseName = (r.courseName || '').toLowerCase().trim();
            return courseName === fNameLower || courseName === parentTitleLower || courseName === comboTitleLower;
          });
          const sessionsHeld = matchingRecords.length;
          let totalPresent = 0;
          let totalRoster = 0;
          const studentAttendanceMap = new Map<string, { present: number; total: number }>();

          for (const rec of matchingRecords) {
            const roster = Array.isArray(rec.roster) ? rec.roster : [];
            for (const attendee of roster) {
              totalRoster += 1;
              const sEmail = (attendee.email || attendee.studentId || attendee.name || '').toLowerCase();
              const current = studentAttendanceMap.get(sEmail) || { present: 0, total: 0 };
              current.total += 1;
              if ((attendee.status || '').toLowerCase() === 'present') {
                totalPresent += 1;
                current.present += 1;
              }
              studentAttendanceMap.set(sEmail, current);
            }
          }

          let lowAttendanceCount = 0;
          studentAttendanceMap.forEach((val) => {
            if (val.total > 0 && val.present / val.total < 0.75) {
              lowAttendanceCount += 1;
            }
          });

          const averagePercent = totalRoster > 0 ? Math.round((totalPresent / totalRoster) * 100) : (sessionsHeld > 0 ? 85 : 0);

          assignedCourses.push({
            id: `${cId}?folderId=${encodeURIComponent(folder.id)}`,
            courseId: cId,
            folderId: folder.id,
            title: `${parentTitle}: ${folder.name}`,
            subCourseName: folder.name,
            parentCourseTitle: parentTitle,
            category: folder.category || c.category || 'Specialized Track',
            status: c.status || 'Published',
            students: studentCount,
            revenue: `$${revVal.toLocaleString()}`,
            rating: typeof (folder as any).rating === 'number' ? (folder as any).rating : (typeof c.rating === 'number' ? c.rating : 0),
            classesCount: folder.classes?.length || 0,
            materials,
            attendance: {
              averagePercent,
              sessionsHeld,
              totalSessions: Math.max(sessionsHeld, folder.classes?.length || 20),
              lowAttendanceCount,
            },
          });
        }
      }

      // If no subfolders matched but mentor is direct instructor or explicitly assigned, include course directly
      if (!matchedAnyFolder && isCourseDirectMatch) {
        const studentCount = c.enrolledCount || c.enrolledStudents?.length || 0;
        const price = c.price || 99;
        const revVal = studentCount * price;

        const materials = (c.curriculum || []).map((curr, idx: number) => ({
          id: curr.id || `cur-${idx}`,
          title: curr.title || `Curriculum Item ${idx + 1}`,
          type: curr.type || 'Lecture',
          status: 'Live',
          url: curr.videoUrl,
        }));

        // Compute direct course attendance from real records
        const matchingRecords = attendanceRecords.filter((r) => {
          const courseName = (r.courseName || '').toLowerCase().trim();
          return courseName === parentTitleLower || courseName === cId.toLowerCase();
        });
        const sessionsHeld = matchingRecords.length;
        let totalPresent = 0;
        let totalRoster = 0;
        const studentAttendanceMap = new Map<string, { present: number; total: number }>();

        for (const rec of matchingRecords) {
          const roster = Array.isArray(rec.roster) ? rec.roster : [];
          for (const attendee of roster) {
            totalRoster += 1;
            const sEmail = (attendee.email || attendee.studentId || attendee.name || '').toLowerCase();
            const current = studentAttendanceMap.get(sEmail) || { present: 0, total: 0 };
            current.total += 1;
            if ((attendee.status || '').toLowerCase() === 'present') {
              totalPresent += 1;
              current.present += 1;
            }
            studentAttendanceMap.set(sEmail, current);
          }
        }

        let lowAttendanceCount = 0;
        studentAttendanceMap.forEach((val) => {
          if (val.total > 0 && val.present / val.total < 0.75) {
            lowAttendanceCount += 1;
          }
        });

        const averagePercent = totalRoster > 0 ? Math.round((totalPresent / totalRoster) * 100) : (sessionsHeld > 0 ? 85 : 0);

        assignedCourses.push({
          id: cId,
          courseId: cId,
          title: parentTitle,
          parentCourseTitle: parentTitle,
          category: c.category || 'Development',
          status: c.status || 'Published',
          students: studentCount,
          revenue: `$${revVal.toLocaleString()}`,
          rating: typeof c.rating === 'number' ? c.rating : 0,
          classesCount: (c.curriculum || []).length,
          materials,
          attendance: {
            averagePercent,
            sessionsHeld,
            totalSessions: Math.max(sessionsHeld, (c.curriculum || []).length || 20),
            lowAttendanceCount,
          },
        });
      }
    }

    // Notice: NO FALLBACK COURSES. If the mentor has 0 courses assigned, assignedCourses remains empty!

    // 4. Earnings calculation
    let totalEarningsNum = 0;
    for (const t of transactionsList) {
      if (t.amount) {
        const val = parseFloat(t.amount.toString().replace(/[^0-9.-]/g, ''));
        if (!isNaN(val)) totalEarningsNum += Math.abs(val);
      }
    }

    if (totalEarningsNum === 0) {
      totalEarningsNum = assignedCourses.reduce((sum, c) => {
        const num = parseFloat(c.revenue.replace(/[^0-9.-]/g, '')) || 0;
        return sum + num;
      }, 0);
    }

    const totalStudentsCount = assignedCourses.length > 0 ? (studentEmailsSet.size || assignedCourses.reduce((sum, c) => sum + c.students, 0)) : 0;
    const activeCoursesCount = assignedCourses.length;
    const monthlyRevenue = assignedCourses.length > 0 ? `$${Math.round(totalEarningsNum).toLocaleString()}` : '$0';

    // Query true student ratings for this mentor from course_ratings collection
    const mentorCourseIds = assignedCourses.map((c) => c.courseId || c.id).filter(Boolean);
    const mentorRatings = activeCoursesCount > 0
      ? await db.collection('course_ratings').find({
          $or: [
            ...(userEmail ? [{ mentorEmail: userEmail }] : []),
            ...(userId ? [{ mentorId: userId }] : []),
            ...(mentorCourseIds.length > 0 ? [{ courseId: { $in: mentorCourseIds } }] : []),
          ],
        }).toArray().catch(() => [])
      : [];

    let averageRatingVal = '0.0';
    if (mentorRatings.length > 0) {
      const avg = mentorRatings.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / mentorRatings.length;
      averageRatingVal = avg.toFixed(1);
    } else if (mentorProfile?.rating && typeof mentorProfile.rating === 'number' && mentorProfile.rating > 0) {
      averageRatingVal = Number(mentorProfile.rating).toFixed(1);
    }

    // Map real ratings onto individual assigned courses
    assignedCourses.forEach((c) => {
      const cRatings = mentorRatings.filter((r) => r.courseId === c.courseId || r.courseId === c.id);
      if (cRatings.length > 0) {
        c.rating = Number((cRatings.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / cRatings.length).toFixed(1));
      } else {
        c.rating = 0.0;
      }
    });

    // 5. Overall Attendance Summary (from first course or aggregate of assigned courses)
    const overallAttendance = assignedCourses[0]?.attendance || {
      averagePercent: 0,
      sessionsHeld: 0,
      totalSessions: 0,
      lowAttendanceCount: 0,
    };

    // 6. Attention Queue Real Counts
    const pendingCodeReviews = assignmentSubmissions.filter(
      (a) => (a.status || '').toUpperCase() === 'SUBMITTED' || (a.status || '').toUpperCase() === 'PENDING'
    );
    const openStudentIssues = studentIssuesList.filter(
      (i) => (i.status || '').toUpperCase() === 'OPEN' || (i.status || '').toUpperCase() === 'PENDING'
    );
    const examSubmissionsNeedingGrading = assignmentSubmissions.filter(
      (a) => (a.assignmentTitle || '').toLowerCase().includes('exam') || (a.assignmentTitle || '').toLowerCase().includes('mid-term')
    );

    // 7. Live Classes
    const upcomingLiveClasses = liveClassesList.map((c) => {
      let month = 'UPCOMING';
      let day = '1';
      if (c.scheduledDate) {
        const d = new Date(c.scheduledDate);
        if (!isNaN(d.getTime())) {
          month = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
          day = d.getDate().toString();
        }
      }
      return {
        id: c._id?.toString() || c.id,
        title: c.title || 'Live Interactive Class',
        month,
        day,
        time: c.scheduledTime || '10:00 AM',
        meetingLink: c.meetingLink || '',
        enrolledCount: c.enrolledCount || 0,
        status: c.status || 'SCHEDULED',
      };
    });

    // 8. Monthly Reports
    const formattedReports = monthlyReportsList.map((r) => ({
      id: r._id?.toString() || r.id,
      month: r.month || 'Current Month',
      year: r.year || new Date().getFullYear(),
      totalClasses: r.totalClasses || 12,
      studentCount: r.studentCount || totalStudentsCount,
      rating: typeof r.rating === 'number' ? r.rating : (averageRatingVal !== '0.0' ? Number(averageRatingVal) : 0),
      comments: r.comments || '',
      status: r.status || 'PUBLISHED',
      createdAt: r.createdAt || Date.now(),
    }));

    return NextResponse.json({
      status: 'OPERATIONAL',
      mentorName: user?.name || mentorProfile?.displayName || mentorProfile?.fullName || 'Verified Mentor',
      mentorEmail: userEmail,
      stats: {
        totalStudents: totalStudentsCount.toLocaleString(),
        activeCourses: `${activeCoursesCount} Course${activeCoursesCount === 1 ? '' : 's'}`,
        averageRating: `${averageRatingVal} Rating`,
        monthlyRevenue: monthlyRevenue,
      },
      attentionQueue: {
        pendingCodeReviewsCount: pendingCodeReviews.length,
        studentLmsIssuesCount: openStudentIssues.length,
        examSubmissionsCount: examSubmissionsNeedingGrading.length,
        totalItemsCount: pendingCodeReviews.length + openStudentIssues.length + examSubmissionsNeedingGrading.length,
      },
      courses: assignedCourses,
      liveClasses: upcomingLiveClasses,
      attendance: overallAttendance,
      reports: formattedReports,
      studentIssues: studentIssuesList.slice(0, 4).map((iss) => ({
        id: iss._id?.toString() || iss.id,
        studentName: iss.studentName || 'Student',
        subject: iss.subject || 'LMS Access Question',
        description: iss.description || '',
        priority: iss.priority || 'MEDIUM',
        status: iss.status || 'OPEN',
      })),
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error fetching mentor dashboard:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
