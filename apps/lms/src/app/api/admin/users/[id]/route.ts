import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User } from '@/lib/server/types';
import { ObjectId, Document, UpdateFilter } from 'mongodb';

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cleanId = (id || '').trim();
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const currentAdmin = authResult.user;
    if (currentAdmin.id === cleanId || currentAdmin._id?.toString() === cleanId) {
      return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 });
    }

    const db = await getDb();
    const usersCol = db.collection<User>('users');
    const filter = ObjectId.isValid(cleanId)
      ? { $or: [{ _id: new ObjectId(cleanId) }, { id: cleanId }] }
      : { id: cleanId };

    const targetUser = await usersCol.findOne(filter as Record<string, unknown>);
    if (!targetUser) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const roleUpper = String(targetUser.role || '').toUpperCase();
    if (roleUpper.includes('ADMIN')) {
      return NextResponse.json({ error: 'Cannot delete administrator accounts from student directory' }, { status: 400 });
    }

    const emailLower = (targetUser.email || '').trim().toLowerCase();
    const escapedEmail = emailLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const emailRegex = emailLower ? new RegExp(`^${escapedEmail}$`, 'i') : null;
    const targetIds = Array.from(
      new Set([cleanId, targetUser.id, targetUser._id?.toString()].filter(Boolean) as string[])
    );

    // 1. Delete user account from MongoDB users collection
    await usersCol.deleteOne(filter as Record<string, unknown>);

    // 2. Clean up all course, batch, progress, attendance, submission, and notification records
    const pullEmailConditions = emailLower ? [emailLower, targetUser.email] : [];
    const emailMatches = emailRegex ? [{ email: emailRegex }, { studentEmail: emailRegex }, { userEmail: emailRegex }] : [];
    const idMatches = targetIds.length
      ? [{ userId: { $in: targetIds } }, { studentId: { $in: targetIds } }]
      : [];
    const combinedFilter = [...emailMatches, ...idMatches];

    await Promise.all([
      db.collection('courses').updateMany(
        {},
        {
          $pull: {
            enrolledStudents: { $in: [...pullEmailConditions, ...targetIds] },
            assignedStudentEmails: { $in: pullEmailConditions },
            assignedStudentIds: { $in: targetIds },
            'mentorFolders.$[].assignedStudentEmails': { $in: pullEmailConditions },
            'mentorFolders.$[].assignedStudentIds': { $in: targetIds },
            'mentorFolders.$[].enrolledStudents': { $in: [...pullEmailConditions, ...targetIds] },
          },
        } as unknown as UpdateFilter<Document>
      ).catch(() => {}),
      emailLower
        ? db.collection('batches').updateMany(
            {},
            { $pull: { studentEmails: { $regex: `^${escapedEmail}$`, $options: 'i' } } } as unknown as UpdateFilter<Document>
          ).catch(() => {})
        : Promise.resolve(),
      ...(combinedFilter.length > 0
        ? [
            'course_progress',
            'attendance_records',
            'notifications',
            'password_reset_codes',
            'subscriptions',
            'assignment_submissions',
            'mentor_assignment_submissions',
            'mentor_project_submissions',
            'mentor_exam_submissions',
            'course_ratings',
            'support_tickets',
            'mentor_student_issues',
          ].map((colName) =>
            db.collection(colName).deleteMany({ $or: combinedFilter }).catch(() => {})
          )
        : []),
    ]);

    return NextResponse.json({
      success: true,
      deletedUserId: cleanId,
      email: emailLower,
      message: 'Student account and related records deleted permanently from database',
    });
  } catch (error: unknown) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cleanId = (id || '').trim();
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Forbidden' },
        { status: authResult.status || 403 }
      );
    }

    if (!cleanId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const rawMobile =
      typeof body.mobile === 'string'
        ? body.mobile.trim()
        : typeof body.phone === 'string'
          ? body.phone.trim()
          : '';
    const cleanMobile = rawMobile.slice(0, 32);

    const db = await getDb();
    const usersCol = db.collection<User>('users');
    const filter = ObjectId.isValid(cleanId)
      ? { $or: [{ _id: new ObjectId(cleanId) }, { id: cleanId }] }
      : { id: cleanId };

    const existing = await usersCol.findOne(filter as Record<string, unknown>);
    if (!existing) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    await usersCol.updateOne(filter as Record<string, unknown>, {
      $set: {
        mobile: cleanMobile,
        phone: cleanMobile,
        updatedAt: Date.now(),
      },
    });

    return NextResponse.json({
      success: true,
      id: cleanId,
      mobile: cleanMobile,
      phone: cleanMobile,
    });
  } catch (error: unknown) {
    console.error('Error updating student mobile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
