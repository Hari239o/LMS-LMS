import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MentorProfile } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString();
    const body = await req.json();

    const profileCol = await getCollection<MentorProfile>('mentor_profiles');
    await profileCol.updateOne(
      { userId },
      {
        $set: {
          kycStatus: 'VERIFIED',
          kycData: body,
          updatedAt: Date.now(),
        } as any,
      },
      { upsert: true }
    );

    return NextResponse.json({ success: true, message: 'KYC documents successfully verified' });
  } catch (error: any) {
    console.error('Error submitting popup KYC:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
