import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MentorProfile } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString();

    const profileCol = await getCollection<MentorProfile>('mentor_profiles');
    let profile: any = await profileCol.findOne({ userId });

    if (!profile) {
      profile = {
        userId,
        displayName: user.name,
        contactEmail: user.email,
        professionalTitle: 'Senior Engineering Mentor',
        expertise: 'Distributed Systems & Web Architecture',
        bio: 'Passionate software lead guiding aspiring engineers to architectural excellence.',
        hourlyRate: 85,
        kycStatus: 'VERIFIED',
        totalEarnings: 2840,
        pendingBalance: 1420,
        rating: 4.9,
        reviewCount: 38,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
    }

    return NextResponse.json({
      ...profile,
      id: profile.id || profile._id?.toString(),
    });
  } catch (error: any) {
    console.error('Error fetching mentor settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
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
      { $set: { ...body, updatedAt: Date.now() } },
      { upsert: true }
    );

    const updated = await profileCol.findOne({ userId });
    return NextResponse.json(updated);
  } catch (error: any) {
    console.error('Error updating mentor settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
