import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId } from 'mongodb';

interface RawRosterItem {
  id?: string;
  name?: string;
  studentId?: string;
  email?: string;
  status?: string;
}

/**
 * Helper to parse a date and time string from the Live Classes section into a Date range.
 * Supports standard live class time formats: "08:00 PM", "8:00 PM", "20:00", "11:00 AM", etc.
 */
function parseSessionTiming(
  dateStr: string,
  timeStr: string,
  durationMinutes = 60
): {
  startTime: Date | null;
  endTime: Date | null;
  formattedRange: string;
  isUpcoming: boolean;
  isActive: boolean;
  isEnded: boolean;
} {
  if (!dateStr || !timeStr) {
    return {
      startTime: null,
      endTime: null,
      formattedRange: 'Not scheduled in Live Classes',
      isUpcoming: false,
      isActive: false,
      isEnded: false,
    };
  }

  const now = new Date();
  let baseDate = new Date();

  const parsedDate = new Date(dateStr);
  if (!isNaN(parsedDate.getTime())) {
    baseDate = parsedDate;
  }

  let hours = 20;
  let minutes = 0;

  const cleanTime = timeStr.trim().toLowerCase();
  const isPM = cleanTime.includes('pm');
  const isAM = cleanTime.includes('am');
  const digitsOnly = cleanTime.replace(/[^\d:]/g, '');
  const parts = digitsOnly.split(':');

  if (parts.length > 0 && parts[0]) {
    let h = parseInt(parts[0], 10);
    const m = parts.length > 1 ? parseInt(parts[1], 10) : 0;
    if (isPM && h < 12) h += 12;
    if (isAM && h === 12) h = 0;
    hours = isNaN(h) ? 20 : h;
    minutes = isNaN(m) ? 0 : m;
  }

  const startTime = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    hours,
    minutes,
    0
  );
  const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);

  const startFormatted = startTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const endFormatted = endTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const nowMs = now.getTime();
  const startMs = startTime.getTime();
  const endMs = endTime.getTime();

  return {
    startTime,
    endTime,
    formattedRange: `${startFormatted} - ${endFormatted} (${durationMinutes} mins)`,
    isUpcoming: nowMs < startMs,
    isActive: nowMs >= startMs && nowMs <= endMs,
    isEnded: nowMs > endMs,
  };
}

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, [
      'ROLE_MENTOR',
      'MENTOR',
      'ROLE_ADMIN',
      'ADMIN',
      'STUDENT',
      'ROLE_STUDENT',
    ]);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();
    const userName = (user.name || '').toLowerCase().trim();
    const userRole = (user.role || '').toUpperCase();
    const isMentor = userRole.includes('MENTOR');

    const { searchParams } = new URL(req.url);
    const requestedCourse = (searchParams.get('course') || '').trim();
    const classNumberParam = searchParams.get('classNumber') || '1';
    const classNumber = parseInt(classNumberParam, 10) || 1;
    const month = searchParams.get('month') || new Date().toLocaleString('en-US', { month: 'long' });
    const year = searchParams.get('year') || new Date().getFullYear().toString();

    const db = await getDb();
    const mentorAttendanceCol = db.collection('mentor_attendance_records');
    const liveClassesCol = db.collection('live_classes');
    const mentorLiveClassesCol = db.collection('mentor_live_classes');
    const usersCol = db.collection('users');

    // 0. Mentor Course Isolation: Find strictly assigned courses for this mentor
    const [mentorProfile, userDoc, allCourses] = await Promise.all([
      db.collection('mentor_profiles').findOne(
        userEmail ? { $or: [{ mentorEmail: userEmail }, { contactEmail: userEmail }, { email: userEmail }, { userId }] } : {}
      ).catch(() => null),
      db.collection('users').findOne(
        userEmail ? { $or: [{ email: userEmail }, ...(ObjectId.isValid(userId) ? [{ _id: new ObjectId(userId) }] : [])] } : {}
      ).catch(() => null),
      db.collection('courses').find({}).toArray().catch(() => []),
    ]);

    const mentorIdentifiers = new Set<string>();
    if (userEmail) mentorIdentifiers.add(userEmail);
    if (userName) mentorIdentifiers.add(userName);
    if (userId) mentorIdentifiers.add(userId);
    if (mentorProfile?.displayName) mentorIdentifiers.add(String(mentorProfile.displayName).toLowerCase().trim());
    if (mentorProfile?.contactEmail) mentorIdentifiers.add(String(mentorProfile.contactEmail).toLowerCase().trim());

    const rawAssignedTokens: string[] = [
      ...(Array.isArray(userDoc?.assignedCourses) ? userDoc.assignedCourses : []),
      ...(Array.isArray(mentorProfile?.assignedCourses) ? mentorProfile.assignedCourses : []),
      ...(mentorProfile?.assignedCourse ? [mentorProfile.assignedCourse as string] : []),
      ...(mentorProfile?.courseId ? [mentorProfile.courseId as string] : []),
    ];
    const assignedTokens = new Set<string>(rawAssignedTokens.map((t) => (t || '').toLowerCase().trim()).filter(Boolean));

    const mentorAllowedCourses: string[] = [];
    const mentorAssignedStudentEmails = new Set<string>();

    allCourses.forEach((c) => {
      const cId = c.id || c._id?.toString() || '';
      const cTitle = c.title || c.name || '';
      const cTitleLower = cTitle.toLowerCase().trim();
      const cAssignedMentorEmail = (c.assignedMentorEmail || '').toLowerCase().trim();
      const cAssignedMentorId = (c.assignedMentorId || c.mentorId || '').trim();
      const cInstructorLower = (c.instructor || '').toLowerCase().trim();

      const isDirectCourseMatch =
        (cAssignedMentorEmail && cAssignedMentorEmail === userEmail) ||
        (cAssignedMentorId && cAssignedMentorId === userId) ||
        (cInstructorLower && mentorIdentifiers.has(cInstructorLower)) ||
        assignedTokens.has(cId.toLowerCase()) ||
        assignedTokens.has(cTitleLower);

      let matchedAnyFolder = false;
      if (Array.isArray(c.mentorFolders)) {
        c.mentorFolders.forEach((f: any) => {
          const fMentorEmail = (f.mentorEmail || '').toLowerCase().trim();
          const fMentorName = (f.mentorName || '').toLowerCase().trim();
          const fMentorId = (f.mentorId || f.id || '').trim();
          const fId = (f.id || '').toLowerCase().trim();
          const fNameLower = (f.name || '').toLowerCase().trim();
          const comboTitleLower = `${cTitleLower} - ${fNameLower}`;

          const isFolderAssigned =
            (fMentorEmail && fMentorEmail === userEmail) ||
            (fMentorName && mentorIdentifiers.has(fMentorName)) ||
            (fMentorId && fMentorId === userId) ||
            assignedTokens.has(fId) ||
            assignedTokens.has(fNameLower) ||
            assignedTokens.has(comboTitleLower) ||
            (isDirectCourseMatch && (!fMentorEmail || fMentorEmail === userEmail));

          if (isFolderAssigned) {
            matchedAnyFolder = true;
            if (!mentorAllowedCourses.includes(cTitle)) mentorAllowedCourses.push(cTitle);
            const folderCombo = `${cTitle}: ${f.name}`;
            if (!mentorAllowedCourses.includes(folderCombo)) mentorAllowedCourses.push(folderCombo);

            if (Array.isArray(f.assignedStudentEmails)) {
              f.assignedStudentEmails.forEach((se: string) => mentorAssignedStudentEmails.add(se.toLowerCase().trim()));
            }
          }
        });
      }

      if (!matchedAnyFolder && isDirectCourseMatch) {
        if (!mentorAllowedCourses.includes(cTitle)) mentorAllowedCourses.push(cTitle);
      }
    });

    // Resolve course: clamp to mentor's assigned courses if mentor
    let effectiveCourse = requestedCourse;
    if (isMentor && mentorAllowedCourses.length > 0) {
      const match = mentorAllowedCourses.find(
        (ac) => ac.toLowerCase() === requestedCourse.toLowerCase() ||
                ac.split(/[:\-]/)[0].trim().toLowerCase() === requestedCourse.toLowerCase()
      );
      effectiveCourse = match || mentorAllowedCourses[0];
    } else if (!effectiveCourse && mentorAllowedCourses.length > 0) {
      effectiveCourse = mentorAllowedCourses[0];
    }

    const courseBaseName = effectiveCourse.split(/[:\-]/)[0].trim();

    // 1. Fetch scheduled Live Classes for this Course from the Live Classes Section
    const liveClassFilter: Record<string, any> = {};
    if (courseBaseName) {
      const escBase = courseBaseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const escFull = effectiveCourse.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      liveClassFilter.$or = [
        { courseTitle: { $regex: new RegExp(escBase, 'i') } },
        { courseTitle: { $regex: new RegExp(escFull, 'i') } },
        { courseId: { $regex: new RegExp(`^${escBase}$`, 'i') } },
        { title: { $regex: new RegExp(escBase, 'i') } },
      ];
    }

    const [liveList, mentorLiveList] = await Promise.all([
      liveClassesCol.find(liveClassFilter).sort({ scheduledDate: 1, scheduledTime: 1 }).toArray().catch(() => []),
      mentorLiveClassesCol.find(liveClassFilter).sort({ scheduledDate: 1, scheduledTime: 1 }).toArray().catch(() => []),
    ]);

    // Consolidate unique live classes for this course
    const liveMap = new Map<string, any>();
    [...liveList, ...mentorLiveList].forEach((item) => {
      const id = item.id || item._id?.toString() || `${item.title}_${item.scheduledDate}`;
      if (!liveMap.has(id)) {
        liveMap.set(id, {
          ...item,
          id,
        });
      }
    });

    const allCourseLiveClasses = Array.from(liveMap.values());

    // Find matching scheduled live class for classNumber (by classNumber, title, or index)
    const matchedLiveClass = allCourseLiveClasses.find(
      (c, idx) =>
        c.classNumber === classNumber ||
        (c.title && new RegExp(`\\bclass\\s*0*${classNumber}\\b`, 'i').test(c.title)) ||
        idx + 1 === classNumber
    );

    const isScheduled = Boolean(matchedLiveClass);
    const scheduledDate = matchedLiveClass?.scheduledDate || '';
    const scheduledTime = matchedLiveClass?.scheduledTime || '';
    const durationMinutes = matchedLiveClass?.durationMinutes || 60;
    const sessionTopic = matchedLiveClass?.title || `Class ${classNumber} · Live Classroom Session`;

    // Calculate timing from the Live Classes section
    const timingInfo = parseSessionTiming(scheduledDate, scheduledTime, durationMinutes);

    // Rule: Once class has completed, mentor has NO access to make or modify attendance
    const isClassEnded = isScheduled && timingInfo.isEnded;
    const isClassActive = isScheduled && timingInfo.isActive;
    const isClassUpcoming = isScheduled && timingInfo.isUpcoming;
    const canMarkAttendance = isClassActive;

    // 2. Fetch or auto-create Attendance Record for this Course & Class Number
    const attQuery: Record<string, any> = {
      courseName: { $regex: new RegExp(`^${courseBaseName}$`, 'i') },
      classNumber,
    };

    let existingRecord = await mentorAttendanceCol.findOne(attQuery, { sort: { updatedAt: -1 } });

    // 3. Fetch ONLY REAL enrolled students for this course (Zero Dummy Data)
    const studentQuery: Record<string, any> = {
      role: { $in: ['STUDENT', 'student', 'Student'] },
    };

    if (isMentor && mentorAssignedStudentEmails.size > 0) {
      // Strictly restrict student roster to this mentor's assigned students
      studentQuery.email = { $in: Array.from(mentorAssignedStudentEmails) };
    } else if (courseBaseName) {
      const esc = courseBaseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      studentQuery.$or = [
        { enrolledCourses: { $regex: new RegExp(esc, 'i') } },
        { assignedCourses: { $regex: new RegExp(esc, 'i') } },
        { course: { $regex: new RegExp(esc, 'i') } },
      ];
    }

    const realStudentUsers = await usersCol.find(studentQuery).toArray();

    // Map real student users
    const baseRoster = realStudentUsers.map((u, i) => ({
      id: u._id?.toString() || `stu-${i + 1}`,
      name: u.name || `Student ${i + 1}`,
      studentId: (u as { studentIdNumber?: string }).studentIdNumber || u.studentId || `GNX-ST-${String(i + 1).padStart(4, '0')}`,
      email: u.email || '',
      status: 'present',
    }));

    // 4. Auto-Absent Rule: If live class timings have ended, automatically mark unmarked learners as Absent
    if (isScheduled && timingInfo.isEnded && baseRoster.length > 0) {
      if (!existingRecord) {
        const autoAbsentRoster = baseRoster.map((s) => ({
          ...s,
          status: 'absent',
          markedByMentorId: 'auto-system-timer',
          markedByMentorName: 'Live Class Concluded (Auto-Absent)',
          markedByMentorEmail: 'timer@geonixa.com',
          markedAt: Date.now(),
        }));

        const autoRecord = {
          courseName: courseBaseName || 'Assigned Track',
          classNumber,
          sessionName: sessionTopic,
          month,
          year,
          date: scheduledDate || new Date().toISOString().split('T')[0],
          scheduledDate,
          scheduledTime,
          durationMinutes,
          roster: autoAbsentRoster,
          presentCount: 0,
          absentCount: autoAbsentRoster.length,
          excusedCount: 0,
          totalLearners: autoAbsentRoster.length,
          published: true,
          autoClosed: true,
          closedReason: 'Class timing ended. Unmarked learners defaulted to absent.',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const insertRes = await mentorAttendanceCol.insertOne(autoRecord);
        await db.collection('attendance_records').insertOne({
          ...autoRecord,
          _id: insertRes.insertedId,
        }).catch(() => {});

        existingRecord = {
          ...autoRecord,
          _id: insertRes.insertedId,
        };
      }
    }

    const finalRoster = existingRecord && Array.isArray(existingRecord.roster)
      ? existingRecord.roster
      : baseRoster;

    return NextResponse.json({
      courseName: courseBaseName || effectiveCourse || 'Assigned Track',
      displayCourseName: effectiveCourse,
      allowedCourses: mentorAllowedCourses.length > 0 ? mentorAllowedCourses : [courseBaseName || 'JAVA'],
      classNumber,
      sessionName: sessionTopic,
      month,
      year,
      date: scheduledDate || new Date().toISOString().split('T')[0],
      isScheduled,
      canMarkAttendance,
      isClassEnded,
      isClassActive,
      isClassUpcoming,
      lockReason: isClassEnded
        ? 'Class timings have concluded. Mentors no longer have access to mark or modify attendance.'
        : isClassUpcoming
        ? `Attendance opens during the scheduled live class (${scheduledDate} at ${timingInfo.formattedRange}).`
        : !isScheduled
        ? 'Class has not been scheduled in Live Classes section yet.'
        : null,
      classSchedule: isScheduled
        ? {
            scheduledDate,
            scheduledTime,
            durationMinutes,
            startTime: timingInfo.startTime?.toISOString() || null,
            endTime: timingInfo.endTime?.toISOString() || null,
            formattedRange: timingInfo.formattedRange,
            isUpcoming: timingInfo.isUpcoming,
            isActive: timingInfo.isActive,
            isEnded: timingInfo.isEnded,
            title: sessionTopic,
            meetingLink: matchedLiveClass?.meetingLink || '',
            meetingId: matchedLiveClass?.meetingId || '',
          }
        : null,
      courseLiveClasses: allCourseLiveClasses.map((c, i) => ({
        id: c.id || c._id?.toString(),
        title: c.title,
        classNumber: c.classNumber || i + 1,
        scheduledDate: c.scheduledDate,
        scheduledTime: c.scheduledTime,
        durationMinutes: c.durationMinutes || 60,
      })),
      roster: finalRoster,
      published: Boolean(existingRecord?.published),
      id: existingRecord?._id?.toString() || '',
    });
  } catch (error: unknown) {
    console.error('Error fetching mentor attendance:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const db = await getDb();
    const mentorAttendanceCol = db.collection('mentor_attendance_records');
    const attendanceCol = db.collection('attendance_records');
    const now = Date.now();

    const mentorId = authResult.user.id || authResult.user._id?.toString() || 'mentor-sys';
    const mentorName = authResult.user.name || 'Certified Mentor';
    const mentorEmail = authResult.user.email || 'mentor@geonixa.com';

    const courseName = body.courseName || body.courseId || 'General Live Class';
    const classNumber = parseInt(body.classNumber, 10) || 1;
    const sessionName = body.sessionName || `Class ${classNumber} · Live Session`;
    const date = body.date || new Date().toISOString().split('T')[0];
    const month = body.month || new Date().toLocaleString('en-US', { month: 'long' });
    const year = body.year || new Date().getFullYear().toString();
    const scheduledTime = body.scheduledTime || '';
    const durationMinutes = body.durationMinutes || 60;

    // Strict Enforcement: If class timing has concluded, mentor has NO access to mark attendance
    const courseBaseName = (courseName || '').split(/[:\-]/)[0].trim();
    const liveClassesCol = db.collection('live_classes');
    const mentorLiveClassesCol = db.collection('mentor_live_classes');
    const escBase = courseBaseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const liveFilter = {
      $or: [
        { courseTitle: { $regex: new RegExp(escBase, 'i') } },
        { title: { $regex: new RegExp(escBase, 'i') } },
      ],
    };

    const [liveList, mentorLiveList] = await Promise.all([
      liveClassesCol.find(liveFilter).toArray().catch(() => []),
      mentorLiveClassesCol.find(liveFilter).toArray().catch(() => []),
    ]);

    const liveMap = new Map<string, any>();
    [...liveList, ...mentorLiveList].forEach((item) => {
      const id = item.id || item._id?.toString() || `${item.title}_${item.scheduledDate}`;
      if (!liveMap.has(id)) liveMap.set(id, item);
    });

    const allCourseLiveClasses = Array.from(liveMap.values());
    const matchedLiveClass = allCourseLiveClasses.find(
      (c, idx) =>
        c.classNumber === classNumber ||
        (c.title && new RegExp(`\\bclass\\s*0*${classNumber}\\b`, 'i').test(c.title)) ||
        idx + 1 === classNumber
    );

    if (!matchedLiveClass) {
      return NextResponse.json(
        { error: 'Attendance locked: Class has not been scheduled in Live Classes section yet.' },
        { status: 403 }
      );
    }

    const timingInfo = parseSessionTiming(
      matchedLiveClass.scheduledDate,
      matchedLiveClass.scheduledTime,
      matchedLiveClass.durationMinutes || 60
    );
    if (timingInfo.isEnded) {
      return NextResponse.json(
        { error: 'Attendance window closed: The class session has concluded. Mentors no longer have access to mark or modify attendance.' },
        { status: 403 }
      );
    }
    if (timingInfo.isUpcoming) {
      return NextResponse.json(
        { error: `Attendance locked: Class has not started yet. Opens on ${matchedLiveClass.scheduledDate} at ${matchedLiveClass.scheduledTime}.` },
        { status: 403 }
      );
    }

    const rawRoster: RawRosterItem[] = Array.isArray(body.roster) ? body.roster : [];
    const augmentedRoster = rawRoster.map((r: RawRosterItem, idx: number) => ({
      id: r.id || `stu-${idx + 1}`,
      name: r.name || `Student ${idx + 1}`,
      studentId: (r as { studentIdNumber?: string }).studentIdNumber || r.studentId || `GNX-ST-${String(idx + 1).padStart(4, '0')}`,
      email: r.email || '',
      status: (r.status || 'present').toLowerCase(),
      markedByMentorId: mentorId,
      markedByMentorName: mentorName,
      markedByMentorEmail: mentorEmail,
      markedAt: now,
      courseName,
      classNumber,
      sessionName,
      date,
    }));

    const presentCount = augmentedRoster.filter((r) => r.status === 'present').length;
    const absentCount = augmentedRoster.filter((r) => r.status === 'absent').length;
    const excusedCount = augmentedRoster.filter((r) => r.status === 'excused').length;

    const attendanceDoc = {
      mentorId,
      mentorName,
      mentorEmail,
      courseName,
      classNumber,
      month,
      year,
      date,
      scheduledTime,
      durationMinutes,
      sessionName,
      roster: augmentedRoster,
      presentCount,
      absentCount,
      excusedCount,
      totalLearners: augmentedRoster.length,
      published: Boolean(body.published ?? true),
      createdAt: now,
      updatedAt: now,
    };

    const res = await mentorAttendanceCol.updateOne(
      {
        courseName: { $regex: new RegExp(`^${courseName}$`, 'i') },
        classNumber,
      },
      { $set: attendanceDoc },
      { upsert: true }
    );

    const recordId = res.upsertedId?.toString() || body.id || 'rec-' + now;

    // Dual-sync to attendance_records
    await attendanceCol.updateOne(
      {
        courseId: courseName,
        classNumber,
      },
      {
        $set: {
          ...attendanceDoc,
          courseId: courseName,
          classId: `class-${classNumber}`,
          attendees: augmentedRoster.map((r) => ({
            studentId: r.studentId,
            studentName: r.name,
            studentEmail: r.email,
            status: r.status.toUpperCase(),
            markedByMentorId: mentorId,
            markedByMentorName: mentorName,
            markedByMentorEmail: mentorEmail,
            markedAt: now,
          })),
        },
      },
      { upsert: true }
    ).catch(() => {});

    // Broadcast live notifications to Students & Admin
    await db.collection('notifications').insertMany([
      {
        title: `Attendance Published: ${courseName} Class ${classNumber}`,
        message: `Mentor ${mentorName} published attendance for Class ${classNumber} (${sessionName}). Verified ${presentCount} present, ${absentCount} absent.`,
        type: 'ATTENDANCE_PUBLISHED',
        targetRole: 'STUDENT',
        courseName,
        classNumber,
        mentorName,
        presentCount,
        absentCount,
        createdAt: now,
        read: false,
      },
      {
        title: `Mentor Logged Attendance: ${courseName} Class ${classNumber}`,
        message: `Mentor ${mentorName} (${mentorEmail}) saved session attendance for ${courseName} (Class ${classNumber}): ${presentCount} Present, ${absentCount} Absent, ${excusedCount} Excused.`,
        type: 'ATTENDANCE_SUBMITTED_ADMIN',
        targetRole: 'ADMIN',
        courseName,
        classNumber,
        mentorName,
        mentorEmail,
        presentCount,
        absentCount,
        createdAt: now,
        read: false,
      },
    ]).catch(() => {});

    return NextResponse.json({
      ...attendanceDoc,
      id: recordId,
      success: true,
    });
  } catch (error: unknown) {
    console.error('Error saving mentor attendance:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
