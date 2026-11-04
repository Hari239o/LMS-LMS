import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId, Document, WithId } from 'mongodb';

export interface StudentLiveClassDoc extends Document {
  id?: string;
  title: string;
  courseId?: string | null;
  courseTitle?: string;
  mentorId?: string;
  mentorName?: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes?: number;
  meetingLink?: string;
  meetingId?: string;
  passcode?: string;
  batch?: string;
  status?: string;
  createdAt?: number;
}

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['STUDENT', 'ROLE_STUDENT', 'ADMIN', 'ROLE_ADMIN', 'MENTOR', 'ROLE_MENTOR']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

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

    // 1. Gather all enrolled course and batch tokens for this student
    const enrolledArray: string[] = [
      ...(Array.isArray(userDoc?.enrolledCourses) ? userDoc.enrolledCourses : []),
      ...(Array.isArray(user?.enrolledCourses) ? user.enrolledCourses : []),
      ...(Array.isArray(userDoc?.assignedCourses) ? userDoc.assignedCourses : []),
      ...(Array.isArray(user?.assignedCourses) ? user.assignedCourses : []),
      ...(userDoc?.course ? [userDoc.course] : []),
      ...(user?.course ? [user.course] : []),
      ...(userDoc?.courseId ? [userDoc.courseId] : []),
      ...(userDoc?.batch ? [userDoc.batch] : []),
      ...(user?.batch ? [user.batch] : []),
    ];

    // Also look up courses in MongoDB where this student is enrolled directly or within a mentor folder
    const matchingCoursesInDb = await db.collection('courses').find({
      $or: [
        ...(userEmail ? [
          { enrolledStudents: userEmail },
          { assignedStudentEmails: userEmail },
          { 'mentorFolders.assignedStudentEmails': userEmail },
          { 'mentorFolders.enrolledStudents': userEmail },
        ] : []),
        ...(userId ? [
          { enrolledStudents: userId },
          { assignedStudentIds: userId },
          { 'mentorFolders.assignedStudentIds': userId },
          { 'mentorFolders.enrolledStudents': userId },
        ] : []),
      ],
    }).toArray().catch(() => []);

    matchingCoursesInDb.forEach((c) => {
      if (c._id) enrolledArray.push(c._id.toString());
      if (c.id) enrolledArray.push(c.id);
      if (c.title) enrolledArray.push(c.title);
      if (c.name) enrolledArray.push(c.name);
      (c.mentorFolders || []).forEach((f: any) => {
        const studentEmails = [
          ...(Array.isArray(f.assignedStudentEmails) ? f.assignedStudentEmails : []),
          ...(Array.isArray(f.enrolledStudents) ? f.enrolledStudents : []),
        ].map((e: string) => String(e).toLowerCase().trim());
        const studentIds = [
          ...(Array.isArray(f.assignedStudentIds) ? f.assignedStudentIds : []),
          ...(Array.isArray(f.enrolledStudents) ? f.enrolledStudents : []),
        ].map((e: string) => String(e).toLowerCase().trim());

        const hasAccess =
          (userEmail && studentEmails.includes(userEmail)) ||
          (userId && studentIds.includes(userId.toLowerCase()));

        if (hasAccess) {
          if (f.id) enrolledArray.push(f.id);
          if (f.name) enrolledArray.push(f.name);
          if (c.title && f.name) {
            enrolledArray.push(`${c.title}: ${f.name}`);
            enrolledArray.push(`${c.title} - ${f.name}`);
          }
          if (c._id && f.id) {
            enrolledArray.push(`${c._id}?folderId=${f.id}`);
            enrolledArray.push(`${c._id}:${f.id}`);
          }
        }
      });
    });

    const userEnrolledTokens = new Set<string>();
    enrolledArray.forEach((c) => {
      if (!c) return;
      const str = String(c).toLowerCase().trim();
      if (!str) return;
      userEnrolledTokens.add(str);
      userEnrolledTokens.add(str.replace(/:/g, ' - '));
      userEnrolledTokens.add(str.replace(/-/g, ' : '));
      userEnrolledTokens.add(str.replace(/\s*[:\-]\s*/g, ' '));
      userEnrolledTokens.add(str.replace(/\s+/g, ' '));
    });

    // If the student is not enrolled in any course, strictly return empty array
    if (userEnrolledTokens.size === 0) {
      return NextResponse.json([]);
    }

    // 2. Fetch live classes from both collections
    const [liveList, mentorLiveList] = await Promise.all([
      db.collection<StudentLiveClassDoc>('live_classes').find({}).sort({ createdAt: -1 }).toArray().catch(() => []),
      db.collection<StudentLiveClassDoc>('mentor_live_classes').find({}).sort({ createdAt: -1 }).toArray().catch(() => []),
    ]);

    // 3. Deduplicate uniquely by composite content signature
    const seenSignatures = new Set<string>();
    const uniqueClasses: Array<StudentLiveClassDoc & { id: string }> = [];

    [...liveList, ...mentorLiveList].forEach((item: WithId<StudentLiveClassDoc>) => {
      const docId = item.id || item._id?.toString() || '';
      const normTitle = (item.title || '').trim().toLowerCase();
      const normDate = (item.scheduledDate || '').trim().toLowerCase();
      const normTime = (item.scheduledTime || '').trim().toLowerCase();
      const normCourse = (item.courseTitle || item.courseId || '').trim().toLowerCase();
      const signature = `${normCourse}__${normTitle}__${normDate}__${normTime}`;

      if (!seenSignatures.has(signature)) {
        seenSignatures.add(signature);
        uniqueClasses.push({
          ...item,
          id: docId || signature,
        });
      }
    });

    // 4. Filter strictly by student enrolled courses/batches
    const matchingClasses = uniqueClasses.filter((c) => {
      const rawCourseId = (c.courseId || '').toLowerCase().trim();
      const rawCourseTitle = (c.courseTitle || (c as any).courseName || '').toLowerCase().trim();
      const rawBatch = (c.batch || '').toLowerCase().trim();

      // If class has no course association at all, do not show to student
      if (!rawCourseId && !rawCourseTitle) {
        return false;
      }

      // Check courseId match
      if (rawCourseId) {
        if (userEnrolledTokens.has(rawCourseId)) return true;

        const [baseCourseId, queryPart] = rawCourseId.split('?');
        if (baseCourseId && userEnrolledTokens.has(baseCourseId)) {
          if (queryPart && queryPart.includes('folderid=')) {
            const match = queryPart.match(/folderid=([^&]+)/);
            const fId = match ? match[1].toLowerCase() : '';
            if (fId) {
              if (userEnrolledTokens.has(fId)) return true;
            } else {
              return true;
            }
          } else {
            return true;
          }
        }
      }

      // Check courseTitle match
      if (rawCourseTitle) {
        if (userEnrolledTokens.has(rawCourseTitle)) return true;

        const normTitle = rawCourseTitle.replace(/\s*[:\-]\s*/g, ' ').replace(/\s+/g, ' ');
        if (userEnrolledTokens.has(normTitle)) return true;

        const parts = rawCourseTitle.split(/[:\-]/).map((p: string) => p.trim()).filter(Boolean);
        if (parts.length > 0) {
          const coursePart = parts[0];
          const subPart = parts[1] || '';
          if (userEnrolledTokens.has(coursePart)) {
            if (!subPart || userEnrolledTokens.has(subPart)) {
              return true;
            }
          }
        }

        for (const token of userEnrolledTokens) {
          if (!token || token.length < 3) continue;
          if (rawCourseTitle === token || normTitle === token) return true;
        }
      }

      // Check batch match
      if (rawBatch && rawBatch !== 'all batches') {
        if (userEnrolledTokens.has(rawBatch)) {
          if (rawCourseTitle && Array.from(userEnrolledTokens).some((t) => rawCourseTitle.includes(t) || t.includes(rawCourseTitle))) {
            return true;
          }
        }
      }

      return false;
    });

    // 5. Sort chronologically
    const result = matchingClasses.sort((a, b) => {
      const timeA = new Date(`${a.scheduledDate} ${a.scheduledTime || '00:00'}`).getTime() || a.createdAt || 0;
      const timeB = new Date(`${b.scheduledDate} ${b.scheduledTime || '00:00'}`).getTime() || b.createdAt || 0;
      return timeA - timeB;
    });

    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error('Error fetching student live classes:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
