import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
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

    // Gather all course and batch identifier tokens for this student
    const enrolledArray: string[] = [
      ...(Array.isArray(userDoc?.enrolledCourses) ? userDoc.enrolledCourses : []),
      ...(Array.isArray(user?.enrolledCourses) ? user.enrolledCourses : []),
      ...(Array.isArray(userDoc?.assignedCourses) ? userDoc.assignedCourses : []),
      ...(Array.isArray(user?.assignedCourses) ? user.assignedCourses : []),
      ...(userDoc?.course ? [userDoc.course] : []),
      ...(user?.course ? [user.course] : []),
      ...(userDoc?.batch ? [userDoc.batch] : []),
      ...(user?.batch ? [user.batch] : []),
    ];

    // Also look up any courses in MongoDB where this student is enrolled directly or within a mentor folder
    const matchingCoursesInDb = await db.collection('courses').find({
      $or: [
        { enrolledStudents: userEmail },
        { assignedStudentEmails: userEmail },
        { 'mentorFolders.assignedStudentEmails': userEmail },
      ],
    }).toArray().catch(() => []);

    matchingCoursesInDb.forEach((c) => {
      if (c._id) enrolledArray.push(c._id.toString());
      if (c.id) enrolledArray.push(c.id);
      if (c.title) enrolledArray.push(c.title);
      (c.mentorFolders || []).forEach((f: any) => {
        const studentEmails = (f.assignedStudentEmails || []).map((e: string) => String(e).toLowerCase().trim());
        if (studentEmails.includes(userEmail)) {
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
      userEnrolledTokens.add(str);
      userEnrolledTokens.add(str.replace(/:/g, ' - '));
      userEnrolledTokens.add(str.replace(/-/g, ' : '));
      userEnrolledTokens.add(str.replace(/\s*[:\-]\s*/g, ' '));
      userEnrolledTokens.add(str.replace(/\s+/g, ' '));
    });

    // Fetch all published assignments
    const allAssignments = await db
      .collection('assignments')
      .find({ status: 'PUBLISHED' })
      .sort({ createdAt: -1 })
      .toArray();

    // Fetch student's own submissions
    const submissions = await db
      .collection('assignment_submissions')
      .find({
        $or: [
          ...(userId ? [{ studentId: userId }] : []),
          ...(userEmail ? [{ studentEmail: userEmail }] : []),
        ],
      })
      .toArray();

    const submissionMap = new Map();
    submissions.forEach((s) => {
      const key = s.assignmentId || s.assignmentTitle;
      if (key) submissionMap.set(key, s);
    });

    // Filter assignments strictly for this student:
    // 1. If individual assignment: studentId or studentEmail matches this student
    // 2. If batch/course assignment: course matches student's enrolled courses or batches
    const matchingAssignments = allAssignments.filter((a) => {
      if (a.assignTo === 'INDIVIDUAL') {
        const targetId = (a.studentId || '').trim();
        const targetEmail = (a.studentEmail || '').toLowerCase().trim();
        return (
          (targetId && (targetId === userId || (userDoc?._id && targetId === userDoc._id.toString()))) ||
          (targetEmail && targetEmail === userEmail)
        );
      }

      // Course / Batch assignment
      if (userEnrolledTokens.size === 0) return true; // Show all if student not yet restricted

      const cTitle = (a.courseTitle || '').toLowerCase().trim();
      const cId = (a.courseId || '').toLowerCase().trim();

      // Direct match
      if (userEnrolledTokens.has(cTitle) || userEnrolledTokens.has(cId)) return true;

      // Normalized title check (ignoring colon vs hyphen)
      const normCTitle = cTitle.replace(/\s*[:\-]\s*/g, ' ').replace(/\s+/g, ' ');
      if (userEnrolledTokens.has(normCTitle)) return true;

      // Extract base course ID and folderId (e.g. "6adc64785465a234dc1abf77?folderId=mf-1792834196421")
      const [baseCourseId, queryPart] = cId.split('?');
      if (baseCourseId && userEnrolledTokens.has(baseCourseId)) {
        if (queryPart && queryPart.includes('folderid=')) {
          const match = queryPart.match(/folderid=([^&]+)/);
          const fId = match ? match[1].toLowerCase() : '';
          if (fId && userEnrolledTokens.has(fId)) return true;
        } else {
          return true;
        }
      }

      // Split course title into course and batch (e.g. "JAVA: BOBBY" or "JAVA - BOBBY")
      const parts = cTitle.split(/[:\-]/).map((p: string) => p.trim()).filter(Boolean);
      if (parts.length > 0) {
        const coursePart = parts[0];
        const batchPart = parts[1] || '';
        if (userEnrolledTokens.has(coursePart)) {
          if (!batchPart || userEnrolledTokens.has(batchPart)) {
            return true;
          }
        }
      }

      return false;
    });

    const result = matchingAssignments.map((a) => {
      const aId = a.id || a._id?.toString();
      const sub = submissionMap.get(aId) || submissionMap.get(a.title);
      return {
        id: aId,
        title: a.title,
        assignTo: a.assignTo || 'COURSE',
        courseId: a.courseId,
        courseTitle: a.courseTitle,
        pdfUrl: a.pdfUrl,
        pdfFileName: a.pdfFileName || 'assignment.pdf',
        description: a.description,
        dueDate: a.dueDate,
        maxScore: a.maxScore,
        mentorName: a.mentorName,
        createdAt: a.createdAt,
        submission: sub
          ? {
              id: sub.id || sub._id?.toString(),
              submissionPdfUrl: sub.submissionPdfUrl,
              submissionPdfName: sub.submissionPdfName,
              submissionUrl: sub.submissionUrl,
              studentNote: sub.studentNote,
              grade: sub.grade,
              feedback: sub.feedback,
              status: sub.status || 'SUBMITTED',
              submittedAt: sub.submittedAt,
            }
          : null,
      };
    });

    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error('Error in student assignments GET:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['STUDENT', 'ROLE_STUDENT', 'ADMIN', 'ROLE_ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p9');
    if (rbacDenied) return rbacDenied;

    const body = await req.json();
    const {
      assignmentId,
      assignmentTitle,
      courseId,
      courseTitle,
      submissionPdfUrl,
      submissionPdfName,
      submissionUrl,
      studentNote,
    } = body;

    if (!submissionPdfUrl && !submissionUrl && !studentNote) {
      return NextResponse.json({ error: 'Please upload a submission PDF or provide notes/link' }, { status: 400 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();
    const db = await getDb();

    // Check if submission already exists for this student & assignment
    const existingSub = await db.collection('assignment_submissions').findOne({
      $and: [
        {
          $or: [
            ...(assignmentId ? [{ assignmentId }] : []),
            ...(assignmentTitle ? [{ assignmentTitle }] : []),
          ],
        },
        {
          $or: [
            ...(userId ? [{ studentId: userId }] : []),
            ...(userEmail ? [{ studentEmail: userEmail }] : []),
          ],
        },
      ],
    });

    if (existingSub && (existingSub.status === 'GRADED' || existingSub.grade != null)) {
      return NextResponse.json(
        { error: 'This assignment has already been evaluated and graded. Resubmission is not permitted.' },
        { status: 400 }
      );
    }

    const submissionData = {
      assignmentId: assignmentId || '',
      assignmentTitle: assignmentTitle || 'Assignment',
      courseId: courseId || '',
      courseTitle: courseTitle || '',
      studentId: userId,
      studentName: user.name || 'Student',
      studentEmail: userEmail,
      submissionPdfUrl: (submissionPdfUrl || '').trim(),
      submissionPdfName: submissionPdfName || '',
      submissionUrl: (submissionUrl || '').trim(),
      studentNote: (studentNote || '').trim(),
      status: 'SUBMITTED',
      submittedAt: Date.now(),
    };

    if (existingSub) {
      await db.collection('assignment_submissions').updateOne(
        { _id: existingSub._id },
        { $set: submissionData }
      );

      return NextResponse.json(
        {
          success: true,
          submission: { ...submissionData, id: existingSub._id.toString() },
        },
        { status: 200 }
      );
    }

    const res = await db.collection('assignment_submissions').insertOne(submissionData);

    return NextResponse.json(
      {
        success: true,
        submission: { ...submissionData, id: res.insertedId.toString() },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error in student assignments POST:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
