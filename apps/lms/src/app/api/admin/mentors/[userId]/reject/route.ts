import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MentorProfile, User } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const reason = body?.reason || 'Mentor access revoked by administrator';

    const db = await getDb();
    const profilesCol = db.collection<MentorProfile>('mentor_profiles');
    const usersCol = db.collection<User>('users');

    let objId: ObjectId | null = null;
    try {
      if (ObjectId.isValid(userId)) {
        objId = new ObjectId(userId);
      }
    } catch {
      // not ObjectId
    }

    // 1. Locate mentor profile to find email and linked user ID
    const mentorProfile = await profilesCol.findOne({
      $or: [
        ...(objId ? [{ _id: objId as any }] : []),
        { id: userId },
        { userId: userId },
        { contactEmail: userId.toLowerCase().trim() },
        { email: userId.toLowerCase().trim() },
      ],
    });

    const targetEmail = (
      mentorProfile?.contactEmail ||
      (mentorProfile as any)?.email ||
      (userId.includes('@') ? userId : '')
    )
      .toLowerCase()
      .trim();
    const targetUserId = mentorProfile?.userId || (objId ? objId.toString() : userId);

    const now = Date.now();

    // 2. Revoke in mentor_profiles
    const mentorProfileOrConditions: any[] = [
      ...(objId ? [{ _id: objId as any }] : []),
      { id: userId },
      { userId: userId },
      ...(targetUserId ? [{ userId: targetUserId }, { id: targetUserId }] : []),
      ...(targetEmail ? [{ contactEmail: targetEmail }, { email: targetEmail }] : []),
    ];

    await profilesCol.updateMany(
      { $or: mentorProfileOrConditions },
      {
        $set: {
          kycStatus: 'REVOKED',
          status: 'REVOKED',
          isRevoked: true,
          revocationReason: reason,
          revokedAt: now,
          updatedAt: now,
        },
      }
    );

    // 3. Revoke corresponding user in users collection to block login immediately
    const userOrConditions: any[] = [];
    if (objId) userOrConditions.push({ _id: objId as any });
    if (targetUserId) {
      userOrConditions.push({ id: targetUserId });
      try {
        if (ObjectId.isValid(targetUserId)) {
          userOrConditions.push({ _id: new ObjectId(targetUserId) as any });
        }
      } catch {}
    }
    if (targetEmail) {
      userOrConditions.push({ email: targetEmail });
    }

    if (userOrConditions.length > 0) {
      await usersCol.updateMany(
        { $or: userOrConditions },
        {
          $set: {
            status: 'REVOKED',
            isRevoked: true,
            revocationReason: reason,
            revokedAt: now,
            updatedAt: now,
          },
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Mentor access revoked and account login blocked successfully.',
      revokedEmail: targetEmail,
    });
  } catch (error: any) {
    console.error('Error revoking mentor access:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
