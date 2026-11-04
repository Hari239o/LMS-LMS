import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';

function getRecentRollingMonths(count = 6) {
  const result: Array<{ short: string; full: string; year: string }> = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({
      short: d.toLocaleString('en-US', { month: 'short' }),
      full: d.toLocaleString('en-US', { month: 'long' }),
      year: d.getFullYear().toString(),
    });
  }
  return result;
}

function resolveMonthShort(
  record: { month?: string; date?: string; createdAt?: number },
  rollingMonths: Array<{ short: string; full: string }>
): string {
  if (record.month) {
    const mStr = String(record.month).toLowerCase().trim();
    const match = rollingMonths.find(
      (rm) => rm.full.toLowerCase() === mStr || rm.short.toLowerCase() === mStr.slice(0, 3)
    );
    if (match) return match.short;
  }
  if (record.date) {
    const d = new Date(record.date);
    if (!isNaN(d.getTime())) {
      const short = d.toLocaleString('en-US', { month: 'short' });
      const match = rollingMonths.find((rm) => rm.short === short);
      if (match) return match.short;
    }
  }
  if (record.createdAt) {
    const d = new Date(record.createdAt);
    if (!isNaN(d.getTime())) {
      const short = d.toLocaleString('en-US', { month: 'short' });
      const match = rollingMonths.find((rm) => rm.short === short);
      if (match) return match.short;
    }
  }
  return rollingMonths[rollingMonths.length - 1].short;
}

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const type = (searchParams.get('type') || 'students').toLowerCase();
    const rollingMonths = getRecentRollingMonths(6);

    const db = await getDb();

    if (type === 'mentors') {
      // 1. MENTOR ATTENDANCE
      const mentorRecords = await db
        .collection('admin_mentor_attendance')
        .find({})
        .sort({ createdAt: -1 })
        .toArray();

      // Aggregate monthly bar chart data
      const monthlyBuckets: Record<string, { present: number; total: number }> = {};
      rollingMonths.forEach((m) => {
        monthlyBuckets[m.short] = { present: 0, total: 0 };
      });

      let presentCount = 0;
      let absentCount = 0;
      let excusedCount = 0;

      mentorRecords.forEach((r) => {
        const isPresent = r.status === 'PRESENT';
        if (isPresent) presentCount++;
        else if (r.status === 'ABSENT') absentCount++;
        else excusedCount++;

        const monthShort = resolveMonthShort(r as any, rollingMonths);

        if (monthlyBuckets[monthShort]) {
          monthlyBuckets[monthShort].total++;
          if (isPresent) monthlyBuckets[monthShort].present++;
        }
      });

      const totalCount = mentorRecords.length;
      const rate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

      const barData = rollingMonths.map((m) => {
        const bucket = monthlyBuckets[m.short] || { present: 0, total: 0 };
        const monthRate = bucket.total > 0 ? Math.round((bucket.present / bucket.total) * 100) : 0;
        return {
          month: m.short,
          fullMonth: m.full,
          year: m.year,
          presentCount: bucket.present,
          totalCount: bucket.total,
          rate: monthRate,
        };
      });

      const formattedRecords = mentorRecords.map((r) => ({
        id: r._id.toString(),
        mentorId: r.mentorId,
        mentorName: r.mentorName || 'Mentor',
        mentorEmail: r.mentorEmail || '',
        sessionTitle: r.sessionTitle || 'Live Mentoring Session',
        date: r.date || new Date().toISOString().split('T')[0],
        status: (r.status || 'PRESENT').toUpperCase(),
        notes: r.notes || '',
        markedByAdminEmail: r.markedByAdminEmail || 'admin@geonixa.com',
        createdAt: r.createdAt || Date.now(),
      }));

      return NextResponse.json({
        type: 'mentors',
        summary: {
          totalCount,
          presentCount,
          absentCount,
          excusedCount,
          rate,
        },
        barData,
        records: formattedRecords,
      });
    } else {
      // 2. STUDENT ATTENDANCE (Default)
      // Read from mentor_attendance_records (marked by mentors during live classes)
      const mentorSubmissions = await db
        .collection('mentor_attendance_records')
        .find({})
        .sort({ createdAt: -1 })
        .toArray();

      // Flatten student roster records with mentor attribution
      const studentRecords: Array<Record<string, unknown>> = [];
      const monthlyBuckets: Record<string, { present: number; total: number }> = {};
      rollingMonths.forEach((m) => {
        monthlyBuckets[m.short] = { present: 0, total: 0 };
      });

      let presentCount = 0;
      let absentCount = 0;
      let excusedCount = 0;

      mentorSubmissions.forEach((sub) => {
        const mentorName = sub.mentorName || 'Certified Mentor';
        const mentorEmail = sub.mentorEmail || 'mentor@geonixa.com';
        const mentorId = sub.mentorId || 'gnx-mentor';
        const courseName = sub.courseName || 'Live Classroom Course';
        const sessionName = sub.sessionName || 'Live Lab Session';
        const date = sub.date || new Date(sub.createdAt || Date.now()).toISOString().split('T')[0];
        const createdAt = sub.createdAt || Date.now();

        const monthShort = resolveMonthShort({ month: sub.month, date, createdAt }, rollingMonths);

        const roster = Array.isArray(sub.roster) ? sub.roster : [];
        roster.forEach((stu: Record<string, unknown>, idx: number) => {
          const status = String(stu.status || 'present').toLowerCase();
          const isPresent = status === 'present';
          if (isPresent) presentCount++;
          else if (status === 'absent') absentCount++;
          else excusedCount++;

          if (monthlyBuckets[monthShort]) {
            monthlyBuckets[monthShort].total++;
            if (isPresent) monthlyBuckets[monthShort].present++;
          }

          studentRecords.push({
            id: `${sub._id.toString()}-${stu.id || idx}`,
            submissionId: sub._id.toString(),
            studentId: stu.studentId || `GNX-ST-${String(idx + 1).padStart(4, '0')}`,
            studentName: stu.name || `Student ${idx + 1}`,
            studentEmail: stu.email || `${String(stu.name || 'student').toLowerCase().replace(/\s+/g, '.')}@example.com`,
            courseName,
            sessionName,
            date,
            status,
            markedByMentorId: stu.markedByMentorId || mentorId,
            markedByMentorName: stu.markedByMentorName || mentorName,
            markedByMentorEmail: stu.markedByMentorEmail || mentorEmail,
            markedAt: stu.markedAt || createdAt,
          });
        });
      });

      const totalCount = studentRecords.length;
      const rate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

      const barData = rollingMonths.map((m) => {
        const bucket = monthlyBuckets[m.short] || { present: 0, total: 0 };
        const monthRate = bucket.total > 0 ? Math.round((bucket.present / bucket.total) * 100) : 0;
        return {
          month: m.short,
          fullMonth: m.full,
          year: m.year,
          presentCount: bucket.present,
          totalCount: bucket.total,
          rate: monthRate,
        };
      });

      return NextResponse.json({
        type: 'students',
        summary: {
          totalCount,
          presentCount,
          absentCount,
          excusedCount,
          rate,
        },
        barData,
        records: studentRecords,
      });
    }
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error fetching admin attendance data:', err);
    return NextResponse.json({ error: err?.message || 'Internal Server Error' }, { status: 500 });
  }
}

