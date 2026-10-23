import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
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

    const profilesCol = await getCollection<MentorProfile>('mentor_profiles');
    const usersCol = await getCollection<User>('users');

    await profilesCol.updateOne(
      { userId },
      { $set: { kycStatus: 'VERIFIED', updatedAt: Date.now() } },
      { upsert: true }
    );

    let userFilter: any = {};
    try {
      userFilter = { _id: new ObjectId(userId) };
    } catch {
      userFilter = { id: userId };
    }
    await usersCol.updateOne(userFilter, {
      $set: { status: 'Active', updatedAt: Date.now() },
    });

    return NextResponse.json({ success: true, message: 'Mentor KYC approved' });
  } catch (error: any) {
    console.error('Error approving mentor:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
