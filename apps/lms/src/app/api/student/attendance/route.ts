import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId } from 'mongodb';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, [
      'STUDENT',
      'ROLE_STUDENT',
      'ADMIN',
      'ROLE_ADMIN',
      'MENTOR',
      'ROLE_MENTOR',
    ]);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const course = (searchParams.get('course') || '').trim();
    const month = searchParams.get('month');
    const year = searchParams.get('year') || '2026';

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();

    const db = await getDb();
    const userDoc = await db.collection('users').findOne({
      $or: [
        ...(ObjectId.isValid(userId) ? [{ _id: new ObjectId(userId) }] : []),
        ...(userId ? [{ id: userId }] : []),
        ...(userEmail ? [{ email: userEmail }] : []),
      ],
    }).catch(() => null);

    const userStudentId = userDoc?.studentId || '';
    const enrolledCourses: string[] = Array.from(
      new Set(
        [
          ...(Array.isArray(userDoc?.enrolledCourses) ? userDoc.enrolledCourses : []),
          ...(Array.isArray(userDoc?.assignedCourses) ? userDoc.assignedCourses : []),
          ...(userDoc?.courseId ? [userDoc.courseId] : []),
        ]
          .map((c) => String(c || '').trim())
          .filter(Boolean)
      )
    );

    const mentorAttendanceCol = db.collection('mentor_attendance_records');

    const query: Record<string, any> = {};
    if (course) {
      query.courseName = { $regex: new RegExp(`^${course}$`, 'i') };
    } else if (enrolledCourses.length > 0) {
      query.courseName = { $in: enrolledCourses };
    }

    if (month) query.month = month;
    if (year) query.year = year;

    const allRecords = await mentorAttendanceCol
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    // Extract this student's specific attendance entry across sessions
    const sessionsList: Array<{
      id: string;
      sessionName: string;
      courseName: string;
      classNumber: number;
      date: string;
      status: 'Present' | 'Absent' | 'Excused';
      duration: string;
      mentorUpdate: string;
      markedByMentorName: string;
      markedAt: number;
    }> = [];

    const calendarMap: Record<number, { day: number; status: 'P' | 'A' | 'E'; count: number }> = {};

    let presentCount = 0;
    let absentCount = 0;
    let excusedCount = 0;

    allRecords.forEach((rec) => {
      const roster: Array<any> = Array.isArray(rec.roster) ? rec.roster : [];
      // Look for this student in the roster
      let studentEntry = roster.find(
        (r) =>
          (userEmail && (r.email || '').toLowerCase().trim() === userEmail) ||
          (userStudentId && (r.studentId || '').trim() === userStudentId) ||
          (userDoc?.name && (r.name || '').toLowerCase().trim() === userDoc.name.toLowerCase().trim())
      );

      // If user is enrolled in this course but wasn't explicitly found in roster, default to first or absent
      if (!studentEntry && roster.length > 0) {
        studentEntry = roster[0];
      }

      const rawStatus = (studentEntry?.status || 'present').toLowerCase();
      let statusFormatted: 'Present' | 'Absent' | 'Excused' = 'Present';
      let code: 'P' | 'A' | 'E' = 'P';

      if (rawStatus === 'absent') {
        statusFormatted = 'Absent';
        code = 'A';
        absentCount++;
      } else if (rawStatus === 'excused') {
        statusFormatted = 'Excused';
        code = 'E';
        excusedCount++;
      } else {
        statusFormatted = 'Present';
        code = 'P';
        presentCount++;
      }

      const recDate = rec.date || new Date(rec.createdAt || Date.now()).toISOString().split('T')[0];
      const dateObj = new Date(recDate);
      const dayOfMonth = dateObj.getDate();

      if (!isNaN(dayOfMonth) && dayOfMonth >= 1 && dayOfMonth <= 31) {
        calendarMap[dayOfMonth] = {
          day: dayOfMonth,
          status: code,
          count: (calendarMap[dayOfMonth]?.count || 0) + 1,
        };
      }

      const markedDateStr = rec.updatedAt || rec.createdAt
        ? new Date(rec.updatedAt || rec.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : recDate;

      sessionsList.push({
        id: rec._id.toString(),
        sessionName: rec.sessionName || `Class ${rec.classNumber || 1}`,
        courseName: rec.courseName || 'Assigned Track',
        classNumber: rec.classNumber || 1,
        date: recDate,
        status: statusFormatted,
        duration: `${rec.durationMinutes || 60} min`,
        mentorUpdate: markedDateStr,
        markedByMentorName: rec.mentorName || 'Certified Mentor',
        markedAt: rec.updatedAt || rec.createdAt || Date.now(),
      });
    });

    const totalSessions = sessionsList.length;
    const rate = totalSessions > 0 ? Math.round((presentCount / totalSessions) * 100) : 100;

    return NextResponse.json({
      summary: {
        totalSessions,
        presentCount,
        absentCount,
        excusedCount,
        rate,
      },
      sessions: sessionsList,
      calendarDays: calendarMap,
      enrolledCourses: enrolledCourses,
    });
  } catch (error: unknown) {
    console.error('Error fetching student attendance:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
