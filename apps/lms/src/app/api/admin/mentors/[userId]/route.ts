import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest, AuthResult } from '@/lib/server/auth';
import { ObjectId } from 'mongodb';

export async function DELETE(
  req: Request,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const authResult: AuthResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']).catch(() => ({
      authenticated: false,
      error: 'Unauthorized',
      status: 401,
    }));
    if (!authResult.authenticated && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const { userId } = await context.params;
    if (!userId) {
      return NextResponse.json({ error: 'Mentor identifier is required' }, { status: 400 });
    }

    const url = new URL(req.url);
    const emailParam = url.searchParams.get('email')?.toLowerCase().trim();

    const db = await getDb();
    const profilesCol = db.collection('mentor_profiles');
    const usersCol = db.collection('users');

    const currentAdminEmail = (authResult.user?.email || '').toLowerCase().trim();
    const currentAdminId = authResult.user?.id || authResult.user?._id?.toString() || '';

    // 1. Gather all potential identifiers for matching
    const queryIds: string[] = [userId];
    const queryEmails: string[] = [];

    if (emailParam) queryEmails.push(emailParam);
    if (userId.includes('@')) queryEmails.push(userId.toLowerCase().trim());

    // 2. Query existing mentor_profiles to discover additional email / userId
    const profileOr: Record<string, unknown>[] = [
      { id: userId },
      { userId: userId },
      { contactEmail: userId },
      { email: userId },
      { mentorIdNumber: userId },
    ];
    if (ObjectId.isValid(userId)) {
      profileOr.unshift({ _id: new ObjectId(userId) });
    }
    if (emailParam) {
      profileOr.push({ contactEmail: emailParam }, { email: emailParam });
    }

    const matchedProfiles = await profilesCol.find({ $or: profileOr }).toArray();
    matchedProfiles.forEach((p) => {
      if (p.userId) queryIds.push(String(p.userId));
      if (p.contactEmail) queryEmails.push(String(p.contactEmail).toLowerCase().trim());
      if (p.email) queryEmails.push(String(p.email).toLowerCase().trim());
    });

    // 3. Build user matching query
    const userOr: Record<string, unknown>[] = [];
    queryIds.forEach((id) => {
      userOr.push({ id });
      if (ObjectId.isValid(id)) {
        userOr.push({ _id: new ObjectId(id) });
      }
    });
    queryEmails.forEach((em) => {
      userOr.push({ email: em });
      userOr.push({ email: new RegExp(`^${em}$`, 'i') });
    });

    // Safeguard: Never delete the active logged in admin user
    const matchedUsers = await usersCol.find({ $or: userOr }).toArray();
    const safeUserIdsToDelete: ObjectId[] = [];
    const deletedUserEmails: string[] = [];

    for (const u of matchedUsers) {
      const uEmail = String(u.email || '').toLowerCase().trim();
      const uId = u._id.toString();
      if (uEmail === currentAdminEmail || uId === currentAdminId) {
        // Skip current admin
        continue;
      }
      safeUserIdsToDelete.push(u._id);
      if (uEmail) deletedUserEmails.push(uEmail);
    }

    // 4. Delete from mentor_profiles
    const profileDeleteRes = await profilesCol.deleteMany({ $or: profileOr });

    // 5. Delete from users collection (permanent deletion of mentor user records)
    let userDeleteCount = 0;
    if (safeUserIdsToDelete.length > 0) {
      const userDelRes = await usersCol.deleteMany({ _id: { $in: safeUserIdsToDelete } });
      userDeleteCount = userDelRes.deletedCount;
    }

    // 6. Clean up all associated mentor collections
    const allEmails = Array.from(new Set([...queryEmails, ...deletedUserEmails]));
    const allIds = Array.from(new Set([...queryIds, ...safeUserIdsToDelete.map(id => id.toString())]));

    const cleanupOr: Record<string, unknown>[] = [];
    allIds.forEach((id) => {
      cleanupOr.push({ mentorId: id }, { userId: id });
    });
    allEmails.forEach((em) => {
      cleanupOr.push({ mentorEmail: em }, { email: em }, { contactEmail: em });
    });

    if (cleanupOr.length > 0) {
      await Promise.allSettled([
        db.collection('mentor_attendance_records').deleteMany({ $or: cleanupOr }),
        db.collection('admin_mentor_attendance').deleteMany({ $or: cleanupOr }),
        db.collection('mentor_invitations').deleteMany({ $or: cleanupOr }),
        db.collection('mentor_live_classes').deleteMany({ $or: cleanupOr }),
        db.collection('mentor_course_resources').deleteMany({ $or: cleanupOr }),
        db.collection('mentor_student_issues').deleteMany({ $or: cleanupOr }),
        db.collection('mentor_transactions').deleteMany({ $or: cleanupOr }),
        db.collection('mentor_monthly_reports').deleteMany({ $or: cleanupOr }),
      ]);
    }

    return NextResponse.json({
      success: true,
      deletedMentorProfiles: profileDeleteRes.deletedCount,
      deletedUsers: userDeleteCount,
      message: 'Mentor profile and database records deleted successfully',
    });
  } catch (err: unknown) {
    console.error('Error deleting mentor profile & user:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
