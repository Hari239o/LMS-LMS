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

    const body = await req.json();
    const profilesCol = await getCollection<MentorProfile>('mentor_profiles');
    await profilesCol.updateOne(
      { userId },
      {
        $set: {
          kycStatus: 'CHANGES_REQUESTED',
          notes: body.notes || 'Additional verification required.',
          updatedAt: Date.now(),
        } as any,
      }
    );

    return NextResponse.json({ success: true, message: 'Changes requested from mentor' });
  } catch (error: any) {
    console.error('Error requesting changes:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
