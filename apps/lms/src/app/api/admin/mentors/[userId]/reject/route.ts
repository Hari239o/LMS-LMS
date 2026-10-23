import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MentorProfile } from '@/lib/server/types';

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
    await profilesCol.updateOne(
      { userId },
      { $set: { kycStatus: 'REJECTED', updatedAt: Date.now() } }
    );

    return NextResponse.json({ success: true, message: 'Mentor KYC rejected' });
  } catch (error: any) {
    console.error('Error rejecting mentor:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
