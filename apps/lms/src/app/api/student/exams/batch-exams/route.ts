import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { BatchExamRecord } from '@/app/api/admin/exams/batch-exams/route';

export const dynamic = 'force-dynamic';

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
      return NextResponse.json(
        { error: authResult.error || 'Unauthorized' },
        { status: authResult.status || 401 }
      );
    }

    const roleUpper = String(authResult.user.role || '').toUpperCase();
    const isPrivileged = roleUpper.includes('ADMIN') || roleUpper.includes('MENTOR');
    const userEmail = (authResult.user.email || '').toLowerCase().trim();

    const url = new URL(req.url);
    const queryEmail = (url.searchParams.get('email') || '').trim().toLowerCase();
    const effectiveEmail = isPrivileged && queryEmail ? queryEmail : userEmail;

    const batchExamsCol = await getCollection<BatchExamRecord>('batch_exams');

    // Retrieve batch exams that have had links dispatched or completed
    const allDispatched = await batchExamsCol
      .find({ examStatus: { $in: ['EXAM_LINK_SENT', 'COMPLETED'] } })
      .sort({ sentAt: -1 })
      .toArray();

    // If student email is known, filter for exams assigned to this student or return dispatched
    const studentExams = allDispatched.map((exam) => {
      const myProgress = exam.studentsProgress?.find(
        (sp) => sp.email.toLowerCase() === effectiveEmail
      );

      return {
        batchId: exam.batchId,
        courseId: exam.courseId,
        courseTitle: exam.courseTitle,
        folderId: exam.folderId,
        batchName: exam.batchName,
        batchMonth: exam.batchMonth,
        mentorName: exam.mentorName,
        examTitle: exam.examTitle,
        examLink: exam.examLink,
        instructions: exam.instructions,
        dueDate: exam.dueDate,
        scheduledDate: exam.scheduledDate || (exam.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(exam.dueDate) ? exam.dueDate : undefined),
        scheduledTime: exam.scheduledTime || '10:00 AM',
        durationMinutes: exam.durationMinutes || 90,
        sentAt: exam.sentAt,
        isCompletedByStudent: myProgress?.status === 'COMPLETED',
        studentCompletedAt: myProgress?.completedAt,
        examStatus: exam.examStatus,
      };
    });

    return NextResponse.json(studentExams);
  } catch (error: any) {
    console.error('Error in student batch exams GET:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Step 3 - Student marks external exam as completed
export async function POST(req: Request) {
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
      return NextResponse.json(
        { error: authResult.error || 'Unauthorized' },
        { status: authResult.status || 401 }
      );
    }

    const body = await req.json();
    const { batchId, studentEmail, notes } = body;

    if (!batchId) {
      return NextResponse.json({ error: 'batchId is required' }, { status: 400 });
    }

    const roleUpper = String(authResult.user.role || '').toUpperCase();
    const isPrivileged = roleUpper.includes('ADMIN') || roleUpper.includes('MENTOR');
    const authEmail = (authResult.user.email || '').toLowerCase().trim();
    const requestedEmail = typeof studentEmail === 'string' ? studentEmail.trim().toLowerCase() : '';
    const resolvedEmail = isPrivileged && requestedEmail ? requestedEmail : authEmail;

    if (!resolvedEmail) {
      return NextResponse.json({ error: 'Student email is required to record completion' }, { status: 400 });
    }

    const batchExamsCol = await getCollection<BatchExamRecord>('batch_exams');
    const existing = await batchExamsCol.findOne({ batchId });

    if (!existing) {
      return NextResponse.json({ error: 'Batch exam not found' }, { status: 404 });
    }

    const now = Date.now();
    let foundProgress = false;
    const updatedProgress = (existing.studentsProgress || []).map((sp) => {
      if (sp.email.toLowerCase() === resolvedEmail) {
        foundProgress = true;
        return {
          ...sp,
          status: 'COMPLETED' as const,
          completedAt: now,
          notes: notes || 'Submitted on external exam portal',
        };
      }
      return sp;
    });

    // If student wasn't in studentsProgress yet, append them
    if (!foundProgress) {
      updatedProgress.push({
        email: resolvedEmail,
        name: resolvedEmail.split('@')[0],
        status: 'COMPLETED',
        completedAt: now,
        notes: notes || 'Submitted on external exam portal',
      });
    }

    // Check if all students completed
    const allCompleted = updatedProgress.length > 0 && updatedProgress.every((sp) => sp.status === 'COMPLETED');

    await batchExamsCol.updateOne(
      { batchId },
      {
        $set: {
          studentsProgress: updatedProgress,
          ...(allCompleted ? { examStatus: 'COMPLETED' } : {}),
          updatedAt: now,
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: 'Exam marked as completed successfully',
      completedAt: now,
      studentEmail: resolvedEmail,
    });
  } catch (error: any) {
    console.error('Error in student batch exam submission:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
