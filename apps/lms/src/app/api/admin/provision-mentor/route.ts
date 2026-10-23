import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { hashPassword } from '@/lib/server/password';
import { User, MentorProfile } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { name, email, password, professionalTitle, expertise } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const usersCol = await getCollection<User>('users');

    const existing = await usersCol.findOne({ email: cleanEmail });
    if (existing) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }

    const hashedPassword = await hashPassword(password);
    const now = Date.now();

    const mentorUser: User = {
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashedPassword,
      role: 'MENTOR',
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    };

    const res = await usersCol.insertOne(mentorUser);
    const userId = res.insertedId.toString();

    const profileCol = await getCollection<MentorProfile>('mentor_profiles');
    await profileCol.insertOne({
      userId,
      displayName: name.trim(),
      contactEmail: cleanEmail,
      professionalTitle: professionalTitle || 'Senior Mentor',
      expertise: expertise || 'Software Engineering',
      hourlyRate: 80,
      kycStatus: 'VERIFIED',
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({
      success: true,
      id: userId,
      name: mentorUser.name,
      email: cleanEmail,
      role: 'MENTOR',
    });
  } catch (error: any) {
    console.error('Error provisioning mentor:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
