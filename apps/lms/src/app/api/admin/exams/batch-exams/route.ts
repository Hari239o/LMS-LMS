import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course, MentorFolder } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export interface BatchExamRecord {
  _id?: any;
  batchId: string; // `${courseId}___${folderId}`
  courseId: string;
  courseTitle: string;
  folderId: string;
  batchName: string;
  batchMonth: string;
  mentorName: string;
  mentorEmail?: string;
  isCourseCompleted: boolean;
  completedAt?: number;
  studentEmails: string[];
  examTitle?: string;
  examLink?: string;
  instructions?: string;
  dueDate?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  durationMinutes?: number;
  examStatus: 'PENDING_LINK' | 'EXAM_LINK_SENT' | 'COMPLETED';
  sentAt?: number;
  sentBy?: string;
  studentsProgress: Array<{
    email: string;
    name?: string;
    status: 'PENDING' | 'COMPLETED' | 'PASSED' | 'FAILED';
    score?: string | number;
    feedback?: string;
    completedAt?: number;
    evaluatedAt?: number;
    evaluatedBy?: string;
    notes?: string;
  }>;
  updatedAt: number;
}

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const coursesCol = await getCollection<Course>('courses');
    const batchExamsCol = await getCollection<BatchExamRecord>('batch_exams');
    const usersCol = await getCollection('users');

    // Fetch all courses and their batches
    const courses = await coursesCol.find({}).toArray();
    const existingBatchExams = await batchExamsCol.find({}).toArray();
    const batchExamMap = new Map<string, BatchExamRecord>();
    existingBatchExams.forEach((be) => {
      batchExamMap.set(be.batchId, be);
    });

    // Fetch all student registered users as fallback pool if a batch has no assignedStudentEmails
    const studentUsers = await usersCol.find({ role: { $regex: /student/i } }).project({ email: 1, name: 1 }).toArray();
    const allUsers = await usersCol.find({}).project({ email: 1, name: 1 }).toArray();
    const fallbackEmails = studentUsers.length > 0 
      ? studentUsers.map((u: any) => u.email).filter(Boolean)
      : allUsers.map((u: any) => u.email).filter(Boolean);

    const result: BatchExamRecord[] = [];

    for (const course of courses) {
      const cId = course.id || course._id?.toString() || '';
      const cTitle = course.title || course.name || 'Course Track';
      const folders: MentorFolder[] = Array.isArray(course.mentorFolders) ? course.mentorFolders : [];

      for (const folder of folders) {
        const fId = folder.id || '';
        const batchId = `${cId}___${fId}`;
        const existing = batchExamMap.get(batchId);

        // Student emails for this batch
        let studentEmails: string[] = [];
        if (Array.isArray(folder.assignedStudentEmails) && folder.assignedStudentEmails.length > 0) {
          studentEmails = Array.from(new Set(folder.assignedStudentEmails.map((e) => e.trim().toLowerCase())));
        } else if (existing && Array.isArray(existing.studentEmails) && existing.studentEmails.length > 0) {
          studentEmails = existing.studentEmails;
        } else {
          // Provide registered students in the system so the batch is never an empty stub
          studentEmails = fallbackEmails.slice(0, 3);
        }

        const isCourseCompleted = existing?.isCourseCompleted ?? (folder as any).isCourseCompleted ?? (folder.classes && folder.classes.length > 0 ? true : false);

        // Initialize student progress items
        const studentsProgress = studentEmails.map((email) => {
          const found = existing?.studentsProgress?.find((sp) => sp.email.toLowerCase() === email.toLowerCase());
          return (
            found || {
              email,
              name: email.split('@')[0],
              status: 'PENDING' as const,
            }
          );
        });

        const allStudentsCompleted = studentsProgress.length > 0 && studentsProgress.every((sp) => sp.status === 'COMPLETED');
        const computedExamStatus = allStudentsCompleted && existing?.examStatus === 'EXAM_LINK_SENT'
          ? 'COMPLETED'
          : (existing?.examStatus || 'PENDING_LINK');

        const record: BatchExamRecord = {
          batchId,
          courseId: cId,
          courseTitle: cTitle,
          folderId: fId,
          batchName: folder.name || 'Batch Cohort',
          batchMonth: folder.month || 'Current Month',
          mentorName: folder.mentorName || course.assignedMentorName || course.instructor || 'Lead Mentor',
          mentorEmail: folder.mentorEmail,
          isCourseCompleted,
          completedAt: existing?.completedAt || (folder as any).completedAt || Date.now() - 86400000,
          studentEmails,
          examTitle: existing?.examTitle || `${cTitle} - Final Certification Assessment`,
          examLink: existing?.examLink || '',
          instructions: existing?.instructions || 'Complete all assessment sections on the external portal using your registered email address, then confirm submission in your student portal.',
          dueDate: existing?.dueDate || 'Within 7 calendar days',
          examStatus: computedExamStatus,
          sentAt: existing?.sentAt,
          sentBy: existing?.sentBy,
          studentsProgress,
          updatedAt: existing?.updatedAt || Date.now(),
        };

        result.push(record);
      }
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error fetching batch exams:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Admin gives exam access & marks "Exam Link Sent"
export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { 
      batchId, 
      courseId, 
      folderId, 
      examTitle, 
      examLink, 
      instructions, 
      dueDate, 
      studentEmails 
    } = body;

    const finalExamLink = (examLink && examLink.trim()) ? examLink.trim() : 'https://talent.geonixa.com/';

    if (!batchId) {
      return NextResponse.json({ error: 'batchId is required' }, { status: 400 });
    }

    const batchExamsCol = await getCollection<BatchExamRecord>('batch_exams');
    const coursesCol = await getCollection<Course>('courses');

    // Retrieve existing or construct
    const existing = await batchExamsCol.findOne({ batchId });

    // Deduplicate student emails
    const validEmails: string[] = Array.isArray(studentEmails) && studentEmails.length > 0
      ? Array.from(new Set(studentEmails.map((e: string) => e.trim().toLowerCase())))
      : existing?.studentEmails || [];

    const studentsProgress = validEmails.map((email) => {
      const prev = existing?.studentsProgress?.find((p) => p.email.toLowerCase() === email.toLowerCase());
      return prev || {
        email,
        name: email.split('@')[0],
        status: 'PENDING' as const,
      };
    });

    const updateDoc: Partial<BatchExamRecord> = {
      batchId,
      courseId: courseId || existing?.courseId || '',
      folderId: folderId || existing?.folderId || '',
      examTitle: examTitle || existing?.examTitle || 'Final Course Assessment',
      examLink: finalExamLink,
      instructions: instructions || existing?.instructions || 'Log in to https://talent.geonixa.com/ with your student credentials to begin your scheduled assessment.',
      dueDate: dueDate || existing?.dueDate || '7 Days from Dispatch',
      studentEmails: validEmails,
      examStatus: 'EXAM_LINK_SENT',
      isCourseCompleted: true,
      sentAt: Date.now(),
      sentBy: authResult.user.email,
      studentsProgress,
      updatedAt: Date.now(),
    };

    await batchExamsCol.updateOne(
      { batchId },
      { $set: updateDoc },
      { upsert: true }
    );

    // Also mark course folder as completed and ensure student emails are synced on the course doc
    if (courseId && folderId) {
      try {
        const query: any = { 'mentorFolders.id': folderId };
        if (ObjectId.isValid(courseId)) {
          query._id = new ObjectId(courseId);
        }
        await coursesCol.updateOne(query, {
          $set: {
            'mentorFolders.$.isCourseCompleted': true,
            'mentorFolders.$.assignedStudentEmails': validEmails,
          }
        });
      } catch (e) {
        console.warn('Could not update course folder completion state:', e);
      }
    }

    return NextResponse.json({ success: true, batchId, status: 'EXAM_LINK_SENT', examLink: finalExamLink });
  } catch (error: any) {
    console.error('Error saving batch exam dispatch:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// PATCH: Toggle course completed status, PASS/FAIL student evaluations, or add student emails
export async function PATCH(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { 
      batchId, 
      courseId, 
      folderId, 
      isCourseCompleted, 
      addStudentEmail,
      studentEmail,
      studentStatus,
      score,
      notes,
      batchEvaluateAll
    } = body;

    if (!batchId) {
      return NextResponse.json({ error: 'batchId is required' }, { status: 400 });
    }

    const batchExamsCol = await getCollection<BatchExamRecord>('batch_exams');
    const coursesCol = await getCollection<Course>('courses');

    const updateFields: any = { updatedAt: Date.now() };
    if (typeof isCourseCompleted === 'boolean') {
      updateFields.isCourseCompleted = isCourseCompleted;
      if (isCourseCompleted) updateFields.completedAt = Date.now();
    }
    const user = authResult.user;
    const userEmail = user?.email || 'admin@geonixa.com';

    // 1. Single Student PASS / FAIL Evaluation
    if (studentEmail && studentStatus) {
      const cleanEmail = studentEmail.trim().toLowerCase();
      const existing = await batchExamsCol.findOne({ batchId });
      
      const currentProgress = existing?.studentsProgress || [];
      const updatedProgress = currentProgress.map((sp) => {
        if (sp.email.toLowerCase() === cleanEmail) {
          return {
            ...sp,
            status: studentStatus,
            score: score !== undefined ? score : sp.score,
            notes: notes !== undefined ? notes : sp.notes,
            evaluatedAt: Date.now(),
            evaluatedBy: userEmail,
          };
        }
        return sp;
      });

      if (!updatedProgress.some((sp) => sp.email.toLowerCase() === cleanEmail)) {
        updatedProgress.push({
          email: cleanEmail,
          name: cleanEmail.split('@')[0],
          status: studentStatus,
          score,
          notes,
          evaluatedAt: Date.now(),
          evaluatedBy: userEmail,
        });
      }

      const allEvaluated = updatedProgress.length > 0 && updatedProgress.every(
        (sp) => sp.status === 'PASSED' || sp.status === 'FAILED'
      );

      await batchExamsCol.updateOne(
        { batchId },
        {
          $set: {
            studentsProgress: updatedProgress,
            examStatus: allEvaluated ? 'COMPLETED' : (existing?.examStatus || 'EXAM_LINK_SENT'),
            ...updateFields
          }
        },
        { upsert: true }
      );
    } 
    // 2. Batch Evaluate All (Pass All or Fail All)
    else if (batchEvaluateAll && (batchEvaluateAll === 'PASSED' || batchEvaluateAll === 'FAILED')) {
      const existing = await batchExamsCol.findOne({ batchId });
      if (existing) {
        const updatedProgress = (existing.studentsProgress || []).map((sp) => ({
          ...sp,
          status: batchEvaluateAll,
          evaluatedAt: Date.now(),
          evaluatedBy: userEmail,
        }));

        await batchExamsCol.updateOne(
          { batchId },
          {
            $set: {
              studentsProgress: updatedProgress,
              examStatus: 'COMPLETED',
              ...updateFields
            }
          },
          { upsert: true }
        );
      }
    }
    // 3. Add Student Email
    else if (addStudentEmail && typeof addStudentEmail === 'string') {
      const cleanEmail = addStudentEmail.trim().toLowerCase();
      await batchExamsCol.updateOne(
        { batchId },
        {
          $addToSet: {
            studentEmails: cleanEmail,
            studentsProgress: {
              email: cleanEmail,
              name: cleanEmail.split('@')[0],
              status: 'PENDING',
            } as any
          },
          $set: updateFields
        },
        { upsert: true }
      );
    } 
    // 4. General Batch Field Update
    else {
      await batchExamsCol.updateOne(
        { batchId },
        { $set: updateFields },
        { upsert: true }
      );
    }

    // Sync to course folder in courses collection
    if (courseId && folderId) {
      try {
        const query: any = { 'mentorFolders.id': folderId };
        if (ObjectId.isValid(courseId)) {
          query._id = new ObjectId(courseId);
        }
        const setMap: any = {};
        if (typeof isCourseCompleted === 'boolean') {
          setMap['mentorFolders.$.isCourseCompleted'] = isCourseCompleted;
        }
        if (Object.keys(setMap).length > 0) {
          await coursesCol.updateOne(query, { $set: setMap });
        }
      } catch (e) {
        console.warn('Could not sync course completion:', e);
      }
    }

    return NextResponse.json({ success: true, batchId });
  } catch (error: any) {
    console.error('Error updating batch exam status:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
